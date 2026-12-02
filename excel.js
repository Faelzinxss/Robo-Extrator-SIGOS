// Uma célula pode ser uma string/number OU {text, href} para virar hyperlink.
// Se dirHandle for passado, o arquivo é gravado nessa pasta (para os links
// relativos às fotos funcionarem); senão, baixa pelo navegador.
globalThis.saveSigosExcel = async (sheets, filename, dirHandle) => {
  const encoder = new TextEncoder();
  const ns = 'http://schemas.openxmlformats.org';
  const main = ns + '/spreadsheetml/2006/main';
  const office = ns + '/officeDocument/2006/relationships';
  const pkg = ns + '/package/2006';
  const xml = value => String(value ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const colLetter = n => { let s=''; while(n>0){ const m=(n-1)%26; s=String.fromCharCode(65+m)+s; n=Math.floor((n-1)/26);} return s; };
  const rels = items => '<Relationships xmlns="'+pkg+'/relationships">'+items.map(([type,target],i) =>
    '<Relationship Id="rId'+(i+1)+'" Type="'+office+'/'+type+'" Target="'+target+'"/>').join('')+'</Relationships>';
  const files = {
    '[Content_Types].xml': '<Types xmlns="'+pkg+'/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>',
    '_rels/.rels': rels([['officeDocument','xl/workbook.xml']]),
    'xl/_rels/workbook.xml.rels': rels(sheets.map((_,i)=>['worksheet','worksheets/sheet'+(i+1)+'.xml'])),
    'xl/workbook.xml': '<workbook xmlns="'+main+'" xmlns:r="'+office+'"><sheets>'+sheets.map(([name],i)=>'<sheet name="'+xml(name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'
  };
  for (const [i,[,rows]] of sheets.entries()) {
    const hyperlinks=[];
    const sheetRels=[];
    const sheetData=rows.map((row,r)=>'<row r="'+(r+1)+'">'+row.map((value,c)=>{
      const ref=colLetter(c+1)+(r+1);
      let text=value, href;
      if(value&&typeof value==='object'){ text=value.text; href=value.href; }
      if(href){
        const rid='rId'+(sheetRels.length+1);
        sheetRels.push('<Relationship Id="'+rid+'" Type="'+office+'/hyperlink" Target="'+xml(href)+'" TargetMode="External"/>');
        hyperlinks.push('<hyperlink ref="'+ref+'" r:id="'+rid+'"/>');
      }
      return '<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xml(text)+'</t></is></c>';
    }).join('')+'</row>').join('');
    files['xl/worksheets/sheet'+(i+1)+'.xml'] = '<worksheet xmlns="'+main+'" xmlns:r="'+office+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="'+rows[0].length+'" width="25" customWidth="1"/></cols><sheetData>'+sheetData+'</sheetData>'+(hyperlinks.length?'<hyperlinks>'+hyperlinks.join('')+'</hyperlinks>':'')+'</worksheet>';
    if(sheetRels.length) files['xl/worksheets/_rels/sheet'+(i+1)+'.xml.rels']='<Relationships xmlns="'+pkg+'/relationships">'+sheetRels.join('')+'</Relationships>';
  }
  const crcTable = Array.from({length:256},(_,n)=>{
    for(let i=0;i<8;i++) n=(n>>>1)^((n&1)?0xedb88320:0);
    return n;
  });
  const local=[], central=[];
  let offset=0, directorySize=0;
  for (const [name, content] of Object.entries(files)) {
    const path=encoder.encode(name), data=encoder.encode(content);
    let crc=0xffffffff;
    for(const byte of data) crc=(crc>>>8)^crcTable[(crc^byte)&255];
    crc=(crc^0xffffffff)>>>0;
    const head=new DataView(new ArrayBuffer(30));
    head.setUint32(0,0x04034b50,true);
    head.setUint16(4,20,true);
    head.setUint32(14,crc,true);
    head.setUint32(18,data.length,true);
    head.setUint32(22,data.length,true);
    head.setUint16(26,path.length,true);
    local.push(head.buffer,path,data);
    const entry=new DataView(new ArrayBuffer(46));
    entry.setUint32(0,0x02014b50,true);
    entry.setUint16(4,20,true);
    entry.setUint16(6,20,true);
    entry.setUint32(16,crc,true);
    entry.setUint32(20,data.length,true);
    entry.setUint32(24,data.length,true);
    entry.setUint16(28,path.length,true);
    entry.setUint32(42,offset,true);
    central.push(entry.buffer,path);
    offset+=30+path.length+data.length;
    directorySize+=46+path.length;
  }
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,Object.keys(files).length,true);
  end.setUint16(10,Object.keys(files).length,true);
  end.setUint32(12,directorySize,true);
  end.setUint32(16,offset,true);
  const blob=new Blob([...local,...central,end.buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  if(dirHandle){
    try{
      const fh=await dirHandle.getFileHandle(filename,{create:true});
      const writable=await fh.createWritable();
      await writable.write(blob);
      await writable.close();
      return {saved:'folder'};
    }catch{ /* cai para o download comum */ }
  }
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
  link.download=filename;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  return {saved:'download'};
};
