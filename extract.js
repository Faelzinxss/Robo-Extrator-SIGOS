(() => {
  const previous=document.querySelector('#sigos-export-panel');
  if(previous?.dataset.version==='0.3.8') return;
  previous?.remove();
  const host=document.createElement('div');
  host.id='sigos-export-panel';
  host.dataset.version='0.3.8';
  document.body.append(host);
  const panel=host.attachShadow({mode:'open'});
  panel.innerHTML=`
    <style>
      :host{--ink:#eaf1ff;--muted:#a8b8d0;--line:#344665;--surface:#15243a;--blue:#87b9ff;position:fixed;z-index:2147483647;right:20px;bottom:20px;width:min(412px,calc(100vw - 32px));font:14px/1.45 "Segoe UI",system-ui,sans-serif;color:var(--ink);color-scheme:dark}
      *{box-sizing:border-box}
      .shell{max-height:calc(100vh - 40px);overflow:auto;border-radius:20px;border:1px solid var(--line);background:#101c30;box-shadow:0 22px 62px #0b142e65,0 3px 12px #0b142e40}
      header{display:flex;align-items:center;gap:12px;padding:16px 18px;background:linear-gradient(115deg,#20395d,#132139 74%);border-bottom:1px solid var(--line)}
      .mark{width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:#294971;color:#b3d7ff;flex:none;font-size:22px;font-weight:700}
      h2{margin:0;font-size:21px;letter-spacing:-.04em;line-height:1.15}
      .subtitle{margin:3px 0 0;color:#b9cbe3;font-size:12px}
      .body{padding:16px 18px 18px}
      .dates{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
      label{display:grid;gap:5px;min-width:0;font-weight:600;color:#c9d7ec;font-size:12px}
      input,button{font:inherit}
      input:not([type=checkbox]){width:100%;min-height:44px;min-width:0;padding:8px 10px;background:#1a2b44;color:var(--ink);border:1px solid #49617e;border-radius:10px;font-size:14px}
      .settings{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-top:12px}
      .check{display:flex;align-items:center;gap:8px;min-height:44px}
      .check input{width:17px;height:17px;accent-color:var(--blue)}
      button{min-height:44px;padding:8px 14px;border:1px solid transparent;border-radius:10px;font-weight:700;cursor:pointer;transition:background .15s ease}
      button:disabled{opacity:.58;cursor:default}
      button:focus-visible,input:focus-visible{outline:3px solid #9ac7ff;outline-offset:2px}
      #close{margin-left:auto;background:transparent;color:var(--ink);min-width:44px;padding:3px 10px;font-size:22px;font-weight:400}
      #close:hover:enabled,#stop:hover:enabled,#diag:hover:enabled{background:#264266}
      #stop,#diag{background:#1a2b44;color:var(--ink);border-color:#49617e}
      #run,#save{background:#9ac5ff;color:#0a2344;flex:1}
      #run:hover:enabled,#save:hover:enabled{background:#c3ddff}
      .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
      .telemetry{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px;margin-top:14px}
      .progress-head{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:650}
      #percentage{font-variant-numeric:tabular-nums;font-size:22px;color:#b0d3ff;letter-spacing:-.04em}
      progress{appearance:none;display:block;width:100%;height:8px;overflow:hidden;border:0;border-radius:999px;background:#314560;margin:7px 0 10px}
      progress::-webkit-progress-bar{background:#314560;border-radius:999px}
      progress::-webkit-progress-value{background:linear-gradient(90deg,#629cff,#6de1ce);border-radius:999px;transition:width .2s ease}
      .telemetry{--state-color:#b0d3ff}
      .telemetry[data-state=complete]{--state-color:#8ce6ce}
      .telemetry[data-state=partial],.telemetry[data-state=error]{--state-color:#ffce8d}
      #phase{color:var(--state-color)}
      #status{margin:0;color:var(--muted);font-size:12px;overflow-wrap:anywhere}
      [hidden]{display:none!important}
      @media(max-width:360px){:host{right:12px;bottom:12px;width:calc(100vw - 24px)}header,.body{padding-left:12px;padding-right:12px}}
      @media(prefers-reduced-motion:reduce){*,progress::-webkit-progress-value{transition:none!important}}
    </style>
    <section class="shell" aria-labelledby="title">
      <header>
        <span class="mark" aria-hidden="true">↳</span>
        <div><h2 id="title">Extrator SIGOS</h2><p class="subtitle">Serviços Encerrados</p></div>
        <button id="close" type="button" aria-label="Fechar painel" title="Fechar painel">×</button>
      </header>
      <form class="body">
        <div class="dates">
          <label>Data inicial<input id="start" type="date" required value="2026-11-01"></label>
          <label>Data final<input id="end" type="date" required value="2026-11-17"></label>
        </div>
        <div class="settings">
          <label class="check"><input id="resume" type="checkbox"> Salvar progresso</label>
          <label class="check"><input id="photos" type="checkbox"> Baixar fotos</label>
        </div>
        <div class="telemetry" id="telemetry">
          <div class="progress-head"><span id="phase">Pronto para extrair</span><span id="percentage" aria-hidden="true">0%</span></div>
          <progress id="progress" value="0" max="100" aria-label="Progresso da extração"></progress>
          <p id="status" role="status" aria-live="polite">Escolha um período de até 30 dias.</p>
        </div>
        <div class="actions">
          <button id="run" type="submit">Iniciar extração</button>
          <button id="stop" type="button" hidden>Parar</button>
          <button id="save" type="button" hidden>Baixar Excel</button>
          <button id="diag" type="button">Diagnóstico fotos</button>
        </div>
      </form>
    </section>`;
  const ui=id=>panel.getElementById(id);
  function showProgress(state,title,message,processed=0,total=0) {
    const percentage=state==='complete'?100:total?Math.min(99,Math.floor(processed*100/total)):0;
    ui('telemetry').dataset.state=state;
    ui('phase').textContent=title;
    ui('percentage').textContent=percentage+'%';
    ui('progress').value=percentage;
    ui('status').textContent=message;
  }
  const visible=el=>Boolean(el?.getClientRects().length && getComputedStyle(el).visibility==='visible');
  const select=(selector,root=document)=>[...root.querySelectorAll(selector)].filter(visible);
  const normalize=value=>String(value??'').replace(/[-]/g,'').replace(/\s+/g,' ').trim();
  const label=value=>normalize(value).replace(/[:*\s]+$/,'');
  const named=(selector,name,root=document)=>select(selector,root).find(el=>label(el.textContent)===name || el.getAttribute('aria-label')===name);
  const wait=async (read,message,timeout=15000)=>{
    const until=Date.now()+timeout;
    do {
      const result=read();
      if(result) return result;
      await new Promise(resolve=>setTimeout(resolve,100));
    } while(Date.now()<until);
    throw Error(message);
  };
  const dialog=()=>select('[role="dialog"], .p-dialog').find(el=>normalize(el.textContent).startsWith('Dados da OS'));
  const closeDialog=async ()=>{
    const modal=dialog();
    if(!modal) return;
    const close=select('button',modal).find(el=>/close|fechar/i.test(el.getAttribute('aria-label')??'') || /(?:header-close|close-button)/.test(el.className));
    if(!close) throw Error('Feche a janela Dados da OS para continuar.');
    close.click();
    await wait(()=>!dialog(),'A janela da OS não fechou.');
  };
  const table=()=>select('table').find(el=>[...el.querySelectorAll('thead th')].some(th=>label(th.textContent)==='OS'));
  const summary=()=>normalize(document.querySelector('.p-paginator-current')?.textContent || select('span').find(el=>/^Mostrando \d+ a \d+ de \d+ registros$/.test(normalize(el.textContent)))?.textContent);
  const busy=()=>select('.p-datatable-loading-overlay, .p-datatable-mask, table[aria-busy="true"]').length>0;
  function pageRange() {
    const match=summary().match(/^Mostrando ([\d.]+) a ([\d.]+) de ([\d.]+) registros$/);
    if(!match) return null;
    const [first,last,total]=match.slice(1).map(value=>Number(value.replaceAll('.','')));
    return {first,last,total};
  }
  function tableIds() {
    const grid=table();
    if(!grid) return null;
    const headers=[...grid.querySelectorAll('thead tr:first-child th')];
    let index=0;
    for(const header of headers){
      if(label(header.textContent)==='OS') break;
      index+=header.colSpan;
    }
    return [...grid.querySelectorAll('tbody tr')].map(row=>normalize(row.cells[index]?.textContent)).filter(id=>/^\d+$/.test(id));
  }
  function listReady(range) {
    if(busy()) return false;
    const ids=tableIds();
    if(!ids) return false;
    if(!range) return true;
    return ids.length===(range.total?range.last-range.first+1:0);
  }
  async function waitFreshListing(previous,message) {
    const deadline=Date.now()+15000;
    while(Date.now()<deadline){
      const result=await requestChecklist('','listing');
      const page=result?.page, range=pageRange(), ids=tableIds();
      if(page&&page.sequence>previous&&page.sequence===result.sequence&&ids&&listReady(range)&&
        (page.total===undefined||page.total===(range?.total??0))&&
        [...ids].sort().join(',')===[...page.ids].sort().join(',')) return;
      await new Promise(resolve=>setTimeout(resolve,120));
    }
    throw Error(message);
  }
  const paginator=()=>select('.p-paginator, [data-pc-name="paginator"]').at(-1)??document;
  const enabled=button=>button&&!button.disabled&&button.getAttribute('aria-disabled')!=='true';
  function pageButton(direction,page) {
    const root=paginator();
    const control=select('.p-paginator-'+direction+', [data-pc-section="'+direction+'"]',root).find(enabled);
    const names=direction==='next'?['Next Page','Próxima página']:['First Page','Primeira página'];
    return control??names.map(name=>named('button',name,root)).find(enabled)??
      select('.p-paginator-page, [data-pc-section="pagebutton"]',root)
        .find(button=>enabled(button)&&label(button.textContent)===String(page));
  }
  async function setRowsPerPage() {
    const findTrigger=()=>select('select,[role="combobox"]',paginator()).find(el=>
      /rows per page|registros por página|linhas por página/i.test(el.getAttribute('aria-label')??'')||
      el.matches('.p-paginator-rpp-dropdown,[data-pc-section="rowperpagedropdown"]')||
      el.closest('.p-paginator-rpp-dropdown,[data-pc-section="rowperpagedropdown"]'));
    const trigger=findTrigger();
    const current=el=>normalize(el?.value||el?.getAttribute('aria-valuetext')||
      el?.querySelector('.p-select-label,.p-dropdown-label,[data-pc-section="label"]')?.textContent||el?.textContent);
    if(!trigger){
      if(!summary()) return;
      throw Error('Não encontrei o seletor de registros por página.');
    }
    if(current(trigger)==='100') return;
    const previous=(await requestChecklist('','listing')).sequence??0;
    if(trigger instanceof HTMLSelectElement){
      const option=[...trigger.options].find(item=>normalize(item.textContent)==='100');
      if(!option||option.disabled) throw Error('A opção de 100 registros por página está indisponível.');
      trigger.value=option.value;
      trigger.dispatchEvent(new Event('change',{bubbles:true}));
    }else{
      trigger.click();
      const option=await wait(()=>{
        const id=trigger.getAttribute('aria-controls')||trigger.getAttribute('aria-owns');
        const menu=id&&document.getElementById(id);
        const lists=visible(menu)?[menu]:select('[role="listbox"],.p-select-list,.p-dropdown-items');
        return lists.flatMap(list=>select('[role="option"],.p-select-option,.p-dropdown-item',list))
          .find(item=>enabled(item)&&normalize(item.textContent)==='100');
      },'Não encontrei a opção de 100 registros por página.',3500);
      option.click();
    }
    await waitFreshListing(previous,'O SIGOS não atualizou a tabela após selecionar 100 registros por página.');
    await wait(()=>{
      if(busy()||current(findTrigger())!=='100') return false;
      const range=pageRange();
      if(!range) return !summary()&&listReady(null);
      return range.first<=1&&range.last===Math.min(range.total,100)&&listReady(range);
    },'O SIGOS não confirmou os 100 registros por página. Selecione 100 no rodapé e tente novamente.');
  }
  const formatDate=value=>value.split('-').reverse().join('/');
  const filterPanel=()=>select('[role="dialog"], .p-drawer, .p-sidebar').find(el=>
    normalize(el.textContent).startsWith('Selecione os Filtros'));
  const calendar=()=>select('.p-datepicker-panel,.p-datepicker-calendar-container,[data-pc-name="datepicker"][data-pc-section="panel"],.p-datepicker').find(el=>
    el.querySelector('table,[role="grid"]'));
  const monthNames=[
    ['janeiro','january','jan'],['fevereiro','february','fev','feb'],['março','march','mar'],
    ['abril','april','abr','apr'],['maio','may','mai'],['junho','june','jun'],['julho','july','jul'],
    ['agosto','august','ago','aug'],['setembro','september','set','sep'],['outubro','october','out','oct'],
    ['novembro','november','nov'],['dezembro','december','dez','dec']
  ];
  function monthShown(picker) {
    const month=picker?.querySelector('.p-datepicker-select-month,.p-datepicker-month,[data-pc-section="selectmonth"]');
    const year=picker?.querySelector('.p-datepicker-select-year,.p-datepicker-year,[data-pc-section="selectyear"]');
    const index=monthNames.findIndex(names=>names.includes(normalize(month?.textContent).toLowerCase().replace(/\.$/,'')));
    const value=normalize(year?.textContent);
    return index>=0&&/^\d{4}$/.test(value)?Number(value)*12+index:null;
  }
  async function selectCalendarDay(iso) {
    const [year,month,day]=iso.split('-').map(Number);
    const desired=year*12+month-1;
    for(let step=0;step<240;step++){
      const picker=await wait(calendar,'Calendário do SIGOS indisponível.',2500);
      const shown=monthShown(picker);
      if(shown===null) throw Error('Não consegui identificar o mês exibido no calendário.');
      if(shown===desired){
        const candidates=select('td span,td button,[data-pc-section="day"]',picker).filter(el=>
          normalize(el.textContent)===String(day)&&enabled(el)&&
          !el.closest('.p-datepicker-other-month,[data-p-other-month="true"],[data-p-othermonth="true"],.p-disabled,[aria-disabled="true"]'));
        const exact=candidates.find(el=>{
          const cell=el.closest('td');
          return [el.getAttribute('data-date'),cell?.getAttribute('data-date'),el.getAttribute('aria-label')].some(value=>
            value===iso||value===formatDate(iso));
        });
        const target=exact??(candidates.length===1?candidates[0]:null);
        if(!target) throw Error('O dia '+formatDate(iso)+' não está disponível no calendário.');
        target.click();
        return;
      }
      const direction=desired>shown?'next':'prev';
      const change=select('.p-datepicker-'+direction+'-button,.p-datepicker-'+direction+',[data-pc-section="'+direction+'button"]',picker).find(enabled);
      if(!change) throw Error('O calendário não permite navegar ao período selecionado.');
      change.click();
      await wait(()=>{const current=monthShown(calendar());return current!==null&&current!==shown;},
        'O calendário não mudou de mês.',1500);
    }
    throw Error('O período está fora do alcance do calendário.');
  }
  async function setCalendarRange(period,start,end,desired) {
    if(!calendar()){
      const wrapper=period.closest('.p-datepicker,.p-calendar,[data-pc-name="datepicker"]')??period.parentElement;
      const trigger=select('button',wrapper).find(enabled);
      if(trigger) trigger.click();
      else {period.focus();period.click();}
    }
    await selectCalendarDay(start);
    await selectCalendarDay(end);
    await wait(()=>normalize(period.value)===desired,'O calendário não confirmou o período solicitado.',2000);
  }
  async function applyFilter(start,end) {
    if(!filterPanel()){
      const open=named('button','Filtros');
      if(!open) throw Error('Abra Serviços Encerrados no SIGOS.');
      open.click();
    }
    const filter=await wait(filterPanel,'Painel de filtros indisponível.');
    const period=select('input',filter).find(el=>/\d{2}\/\d{2}\/\d{4}\s*-\s*\d{2}\/\d{2}\/\d{4}/.test(el.value)) ||
      [...filter.querySelectorAll('label')].find(el=>label(el.textContent)==='Período')?.parentElement.querySelector('input');
    if(!period) throw Error('Campo Período não localizado.');
    const desired=formatDate(start)+' - '+formatDate(end);
    if(normalize(period.value)!==desired) {
      try {await setCalendarRange(period,start,end,desired);}
      catch(error){
        throw Error(error.message+' Selecione '+desired+' no SIGOS, clique em Filtrar e tente novamente.');
      }
    }
    const submit=named('button','Filtrar',filter);
    if(!submit) throw Error('Botão Filtrar não localizado.');
    const previous=(await requestChecklist('','listing')).sequence??0;
    submit.click();
    await wait(()=>!visible(filter)&&!busy()&&table(),'O SIGOS não concluiu a consulta. Confira o período no painel.');
    await waitFreshListing(previous,'Não consegui confirmar que a lista foi atualizada com o novo período.');
    await setRowsPerPage();
    if (summary() && !summary().startsWith('Mostrando 1 a')) {
      const first=pageButton('first',1);
      if(!first) throw Error('O controle da primeira página não foi encontrado.');
      const beforeFirst=(await requestChecklist('','listing')).sequence??0;
      first.click();
      await waitFreshListing(beforeFirst,'O SIGOS não confirmou os dados da primeira página.');
      await wait(()=>!busy()&&summary().startsWith('Mostrando 1 a'),'A primeira página não carregou.');
    }
  }
  function pageRows(start,end) {
    const grid=table();
    const headers=[...grid.querySelectorAll('thead tr:first-child th')];
    let col=0;
    const positions=new Map();
    for(const th of headers){positions.set(label(th.textContent),col); col+=th.colSpan;}
    if(!positions.has('OS')||!positions.has('Data Execução')||!positions.has('Status')) throw Error('Colunas OS, Status ou Data Execução não localizadas.');
    return [...grid.querySelectorAll('tbody tr')].flatMap(row=>{
      const cell=row.cells[positions.get('OS')];
      const id=normalize(cell?.textContent);
      if(!/^\d+$/.test(id)) return [];
      const date=normalize(row.cells[positions.get('Data Execução')]?.textContent).match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
      const iso=date&&[date[3],date[2],date[1]].join('-');
      if(!iso||iso<start||iso>end) throw Error('A lista contém OS fora do período informado. Confira o filtro antes de continuar.');
      const icon=cell.querySelector('button, a, [role="button"], .pi-search, [class*="search"]');
      if(!icon) throw Error('Lupa não localizada para a OS '+id+'.');
      return [{
        id,icon,
        listStatus:normalize(row.cells[positions.get('Status')]?.textContent),
        registration:normalize(row.cells[positions.get('Matrícula')]?.textContent),
        generated:formatSigosDateTime(row.cells[positions.get('Data Geração')]?.textContent),
        executionEnd:formatSigosDateTime(row.cells[positions.get('Data Execução')]?.textContent)
      }];
    });
  }
  function formatSigosDateTime(value) {
    const text=normalize(value);
    const parts=text.match(/^(\d{2})[-/](\d{2})[-/](\d{4}) (\d{2}:\d{2})(?::\d{2})?$/);
    return parts?parts.slice(1,4).join('/')+' '+parts[4]:'';
  }
  function general(modal,name) {
    const exact=select('label, strong, b, span, div',modal).filter(el=>label(el.textContent)===name).at(-1);
    const separate=exact?.nextElementSibling;
    if(separate) return normalize(separate.textContent);
    if(exact?.parentElement) {
      const text=normalize(exact.parentElement.textContent);
      if(text.startsWith(name)) return text.slice(name.length).replace(/^[:\s]+/,'');
    }
    return '';
  }
  function fields(scope){
    const rows=new Map(), counts=new Map();
    for(const input of select('input:not([type="hidden"]), textarea, select, [role="combobox"]',scope)){
      if(input.parentElement.closest('select,[role="combobox"]')) continue;
      const direct=input.id ? scope.querySelector('label[for="'+CSS.escape(input.id)+'"]') : null;
      let wrapper=input.parentElement, key=label(direct?.textContent);
      while(!key&&wrapper&&wrapper!==scope){
        const caption=[...wrapper.querySelectorAll('label')].filter(visible);
        if(caption.length===1) key=label(caption[0].textContent);
        if(!key) key=label([...wrapper.children].find(el=>el!==input&&el.children.length===0&&/:\s*$/.test(normalize(el.textContent)))?.textContent);
        wrapper=wrapper.parentElement;
      }
      if(!key) throw Error('Um campo da Baixa ficou sem rótulo.');
      const count=(counts.get(key)??0)+1;
      counts.set(key,count);
      let value=input.value ?? normalize(input.textContent);
      if(input instanceof HTMLSelectElement) value=input.selectedOptions[0]?.textContent?.trim()??'';
      if(input.type==='checkbox'||input.type==='radio') value=input.checked?'Sim':'Não';
      rows.set(count>1?key+' ('+count+')':key,value);
    }
    return rows;
  }

  let photoDirHandle=null;
  function sanitizeName(name) {
    return String(name||'foto').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^a-zA-Z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40)||'foto';
  }
  function extFromMime(mime) {
    const map={'image/jpeg':'jpg','image/jpg':'jpg','image/png':'png','image/gif':'gif','image/webp':'webp','image/bmp':'bmp','image/heic':'heic','image/heif':'heif','image/tiff':'tif','application/pdf':'pdf'};
    return map[String(mime).split(';')[0].trim().toLowerCase()]||'';
  }
  function extFromUrl(url) {
    const match=String(url).split(/[?#]/)[0].match(/\.([a-z0-9]{2,5})$/i);
    return match?match[1].toLowerCase():'';
  }
  // Baixa as fotos pelas URLs vindas do JSON do checklist, buscadas no contexto
  // da página (com cookies) para evitar canvas tainting e problemas de CORS.
  async function savePhotosFromApi(osId,photoRefs) {
    if(!photoDirHandle||!photoRefs?.length) return [];
    const osFolder=await photoDirHandle.getDirectoryHandle('OS_'+osId,{create:true});
    const saved=[];
    let index=1;
    for(const ref of photoRefs){
      try{
        const blob=await fetchPhotoBlob(ref.url);
        const ext=extFromMime(blob.type)||extFromUrl(ref.url)||'jpg';
        const fileName=sanitizeName(ref.label||'foto')+'_'+index+'.'+ext;
        const fh=await osFolder.getFileHandle(fileName,{create:true});
        const writable=await fh.createWritable();
        await writable.write(blob);
        await writable.close();
        saved.push('OS_'+osId+'/'+fileName);
        index++;
      }catch(error){
        diagnostics.push([osId,'Foto API',error?.message||'Falha ao baixar foto da API',ref.url||'','','']);
      }
    }
    return saved;
  }
  // Força o lazy-load rolando os contêineres e espera as imagens decodificarem.
  async function settleDomImages(containers) {
    for(const root of containers){ try{ root.scrollTop=root.scrollHeight; }catch{} }
    const deadline=Date.now()+3000;
    while(Date.now()<deadline){
      const imgs=containers.flatMap(root=>select('img',root));
      if(imgs.length&&imgs.every(img=>img.complete)) break;
      await new Promise(resolve=>setTimeout(resolve,150));
    }
    for(const root of containers){ try{ root.scrollTop=0; }catch{} }
  }
  // Busca os bytes da imagem direto (com cookies). Em conteúdo privilegiado
  // (host_permissions), essa requisição ignora o CORS que travava o canvas.
  async function fetchPhotoBlob(url) {
    if(String(url).startsWith('data:')){
      const res=await fetch(url);
      return await res.blob();
    }
    // O download é feito no service worker (background.js), que no MV3 é quem
    // consegue buscar cross-origin sem esbarrar no CORS. Só o próprio SIGOS
    // precisa dos cookies de sessão; o Azure Blob usa URL pré-assinada.
    const sigos=[SIGOS_CONFIG.api,SIGOS_CONFIG.site].some(base=>base&&String(url).startsWith(base));
    const reply=await chrome.runtime.sendMessage({type:'sigos-fetch-photo',url,sigos});
    if(!reply?.ok) throw Error(reply?.reason||'Falha ao baixar a foto.');
    const binary=atob(reply.dataBase64);
    const bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
    return new Blob([bytes],{type:reply.mime||'application/octet-stream'});
  }
  // Reúne, para cada <img> renderizada, a melhor URL: um link de download
  // próximo (foto cheia), senão o próprio src.
  function domPhotoUrls(containers) {
    const seen=new Set();
    const urls=[];
    for(const root of containers){
      for(const img of select('img',root)){
        const src=img.currentSrc||img.src||'';
        if(!src) continue;
        if((img.naturalWidth||0)<48||(img.naturalHeight||0)<48) continue;
        const near=img.closest('figure,div,li,td,a')||img.parentElement;
        const anchor=near&&[...near.querySelectorAll('a[href]')]
          .map(a=>a.href).find(href=>/\.(jpe?g|png|gif|webp|bmp|heic|heif|tiff?)(\?|#|$)/i.test(href)||/download|imagem|foto|anexo|arquivo/i.test(href));
        const url=anchor||src;
        if(seen.has(url)) continue;
        seen.add(url);
        urls.push({url,alt:label(img.getAttribute('alt')||img.getAttribute('aria-label')||img.title||'')});
      }
    }
    return urls;
  }
  async function captureDomPhotos(osId,modal,scope) {
    if(!photoDirHandle) return [];
    const containers=[scope,modal].filter(Boolean);
    await settleDomImages(containers);
    const refs=domPhotoUrls(containers);
    if(!refs.length) return [];
    const osFolder=await photoDirHandle.getDirectoryHandle('OS_'+osId,{create:true});
    const savedNames=[];
    let index=1;
    for(const {url,alt} of refs){
      try{
        const blob=await fetchPhotoBlob(url);
        const ext=extFromMime(blob.type)||extFromUrl(url)||'jpg';
        const fileName=(alt?sanitizeName(alt):'foto')+'_'+index+'.'+ext;
        const fh=await osFolder.getFileHandle(fileName,{create:true});
        const w=await fh.createWritable();
        await w.write(blob);
        await w.close();
        savedNames.push('OS_'+osId+'/'+fileName);
        index++;
      }catch(err){
        diagnostics.push([osId,'Foto DOM',err?.message||'Falha ao salvar imagem DOM',url||'','','']);
      }
    }
    return savedNames;
  }
  // Estratégia de fotos: 1) URLs do checklist via rede; 2) fallback pelo DOM.
  async function capturePhotos(osId,modal,scope) {
    let reply=await requestChecklist(osId,'sample');
    if(!Array.isArray(reply?.photos)&&[reply?.listing,reply?.checklist].some(value=>value?.includes('aguardando resposta'))){
      await new Promise(resolve=>setTimeout(resolve,350));
      reply=await requestChecklist(osId,'sample');
    }
    if(Array.isArray(reply?.photos)&&reply.photos.length){
      const saved=await savePhotosFromApi(osId,reply.photos);
      if(saved.length) return saved;
    }
    return await captureDomPhotos(osId,modal,scope);
  }

  async function collect(id,icon,shouldPhotos) {
    icon.click();
    const modal=await wait(dialog,'O detalhe da OS não abriu.');
    const identification=await wait(()=>{
      const number=general(modal,'Número da OS'), status=general(modal,'Status');
      return number&&status&&{number,status};
    },'Número ou status da aba Geral não localizado.');
    if(identification.number!==id) throw Error('O número de Geral diverge da linha selecionada.');
    const registration=general(modal,'Matrícula');
    const generated=general(modal,'Geração da OS');
    const executionEnd=general(modal,'Fim Execução Real');
    const tab=await wait(()=>named('[role="tab"],button,a','Baixa',modal)??
      select('[role="tab"],button,a',modal).find(el=>el.id.endsWith('_tab_tab-0')),
      'A aba Baixa não apareceu após 8 segundos.',8000);
    tab.click();
    const scope=await wait(()=>{
      const linked=tab.getAttribute('aria-controls')||tab.id.replace('_tab_tab-0','_tabpanel_tab-0');
      const controlled=linked&&document.getElementById(linked);
      const active=visible(controlled)&&modal.contains(controlled)?controlled:
        select('[role="tabpanel"],.p-tabpanel,.p-tabview-panel',modal).find(el=>
          /Observação|Exportar Imagens para/.test(el.textContent));
      return active&&select('textarea, select, input:not([type="hidden"]), [role="combobox"]',active).length&&active;
    },'Os campos da aba Baixa não carregaram.');
    const data=fields(scope);
    if(!data.size) throw Error('Nenhum campo da Baixa pôde ser lido.');
    const photos=shouldPhotos?await capturePhotos(id,modal,scope):[];
    return {id,status:identification.status,registration,generated,executionEnd,data,photos};
  }
  function requestChecklist(os,operation,arg) {
    return new Promise(resolve=>{
      const key=crypto.randomUUID();
      const finish=value=>{
        clearTimeout(timeout);
        window.removeEventListener('message',receive);
        resolve(value);
      };
      const receive=event=>{
        if(event.source!==window||event.origin!==location.origin||event.data?.type!=='sigos-extractor-result-v038'||event.data.key!==key) return;
        finish(event.data.result??{reason:'O componente 0.3.8 respondeu sem diagnóstico.'});
      };
      const limit=operation==='photo'?20000:1500;
      const timeout=setTimeout(()=>finish({reason:'A inspeção de rede não respondeu em '+(limit/1000)+' segundo(s).',timedOut:true,elapsedMs:limit}),limit);
      window.addEventListener('message',receive);
      window.postMessage({type:'sigos-extractor-request-v038',key,os,operation,arg},location.origin);
    });
  }
  function checklistRecord(id,result,status) {
    if(!status||!Array.isArray(result?.fields)) return null;
    const data=new Map(), counts=new Map();
    for(const [raw,value] of result.fields){
      const field=label(raw);
      if(!field) return null;
      const count=(counts.get(field)??0)+1;
      counts.set(field,count);
      data.set(count>1?field+' ('+count+')':field,String(value??''));
    }
    return {id,status,data,photos:[]};
  }
  const sameColumns=(data,keys)=>data.size===keys.size&&[...data.keys()].every(key=>keys.has(key));
  function yesNo(value) {
    const code=normalize(value).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
    if(['s','sim','true','1'].includes(code)) return 'Sim';
    if(['n','nao','false','0'].includes(code)) return 'Não';
    return null;
  }
  function applyYesNo(record,fields) {
    const data=new Map(record.data);
    for(const key of fields){
      const value=data.get(key);
      if(value==='') continue;
      const mapped=yesNo(value);
      if(!mapped) return null;
      data.set(key,mapped);
    }
    return {...record,data};
  }
  let diagnostics=[];
  function diagnose(id,stage,result,reason=result?.reason) {
    diagnostics.push([id,stage,reason||'Resposta inválida do Checklist.',result?.listing??'',result?.checklist??'',result?.elapsedMs??'']);
  }
  function differences(page, sample) {
    const missing=[...page.data.keys()].filter(key=>!sample.data.has(key));
    const extra=[...sample.data.keys()].filter(key=>!page.data.has(key));
    const changed=[...page.data].filter(([key,value])=>sample.data.has(key)&&normalize(sample.data.get(key))!==normalize(value)).map(([key])=>key);
    return [
      page.status===sample.status?'':'Status diferente',
      missing.length?'Só na tela: '+missing.join(', '):'',
      extra.length?'Só no Checklist: '+extra.join(', '):'',
      changed.length?'Valores diferentes em: '+changed.join(', '):''
    ].filter(Boolean).join(' · ');
  }
  let running=false, stop=false, records=[], errors=[], period=[], expected=0, fast=0, elapsed=0;
  let metrics={};
  async function checkpointKey(entries,period,total) {
    const bytes=new TextEncoder().encode(JSON.stringify([period,total,entries.map(({id,listStatus})=>[id,listStatus])]));
    const digest=await crypto.subtle.digest('SHA-256',bytes);
    return 'sigos-progress-v3-'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  }
  ui('close').onclick=()=>host.remove();
  ui('diag').onclick=async()=>{
    ui('diag').disabled=true;
    try{
      const info=await requestChecklist('','photoDiag');
      const modal=dialog();
      const root=modal||document;
      info.dom={
        modalAberto:Boolean(modal),
        imagens:select('img',root).map(img=>({
          src:(img.currentSrc||img.src||'').slice(0,220),
          alt:img.getAttribute('alt')||'',
          w:img.naturalWidth||0,h:img.naturalHeight||0
        })).slice(0,40),
        linksDownload:[...new Set([...root.querySelectorAll('a[href]')].map(a=>a.href)
          .filter(href=>/\.(jpe?g|png|gif|webp|bmp|heic|heif|tiff?|pdf|zip)(\?|#|$)/i.test(href)||/download|imagem|foto|anexo|arquivo/i.test(href)))].slice(0,40)
      };
      const text=JSON.stringify(info,null,2);
      const resumo=(info.checklistFindingsCount??'?')+' foto(s) no checklist · '+
        (info.imageResponsesCount??'?')+' imagem(ns) na rede · '+
        (info.checklistsCapturados??0)+' checklist(s) capturado(s).';
      try{
        await navigator.clipboard.writeText(text);
        showProgress('running','Diagnóstico copiado',resumo+' Detalhes na área de transferência.');
      }catch{
        console.log('SIGOS_PHOTO_DIAG:',text);
        showProgress('running','Diagnóstico no console',resumo+' Veja F12 > Console.');
      }
    }finally{
      ui('diag').disabled=false;
    }
  };
  ui('stop').onclick=()=>{
    stop=true;
    ui('stop').disabled=true;
    ui('phase').textContent='Parando extração';
  };
  ui('save').onclick=async()=>{
    const columns=[...new Set(records.flatMap(row=>[...row.data.keys()]))];
    const base=['Número da OS','Status','Matrícula','Geração da OS','Fim Execução Real',...columns];
    const haveFolder=Boolean(photoDirHandle);
    const maxPhotos=records.reduce((max,row)=>Math.max(max,(row.photos??[]).length),0);
    let header, rows;
    if(haveFolder&&maxPhotos){
      header=[...base,...Array.from({length:maxPhotos},(_,i)=>'Foto '+(i+1))];
      rows=[header,...records.map(row=>{
        const cells=[row.id,row.status,row.registration??'',row.generated??'',row.executionEnd??'',...columns.map(key=>row.data.get(key)??'')];
        const photos=row.photos??[];
        for(let i=0;i<maxPhotos;i++) cells.push(photos[i]?{text:photos[i],href:photos[i]}:'');
        return cells;
      })];
    }else{
      header=[...base,'Fotos'];
      rows=[header,...records.map(row=>[row.id,row.status,row.registration??'',row.generated??'',row.executionEnd??'',...columns.map(key=>row.data.get(key)??''),(row.photos??[]).join(' | ')])];
    }
    const control=[['Início','Fim','Registros no SIGOS','OS exportadas','Falhas','Via Checklist','Tempo (s)','Versão'],[...period,expected||'',records.length,errors.length,fast,elapsed,'0.3.8']];
    control.push([],['Consultas simultâneas','OS retomadas','Consultas diretas','Listagem (s)','Tela (s)','Soma dos tempos da API (s)'],
      [metrics.parallel,metrics.resumed,metrics.requests,(metrics.listMs/1000).toFixed(2),(metrics.screenMs/1000).toFixed(2),(metrics.apiMs/1000).toFixed(2)]);
    if(errors.length) control.push(['OS','Motivo'],...errors);
    if(diagnostics.length) control.push([],['OS','Etapa da API','Resultado','Listagem','Checklist','Tempo da API (ms)'],...diagnostics);
    const filename='SIGOS_'+period.join('_')+'.xlsx';
    const result=await globalThis.saveSigosExcel([['Ordens de Serviço',rows],['Controle',control]],filename,haveFolder?photoDirHandle:null);
    if(result?.saved==='folder'){
      showProgress('complete','Excel salvo na pasta',filename+' foi salvo junto das pastas OS_. Abra-o dali para os links das fotos funcionarem.');
    }
  };
  panel.querySelector('form').onsubmit=async event=>{
    event.preventDefault();
    if(running) return;
    const start=ui('start').value, end=ui('end').value;
    const days=(Date.parse(end)-Date.parse(start))/86400000+1;
    if(!Number.isFinite(days)||days<1||days>30){
      showProgress('error','Revise o período','Informe um intervalo válido de até 30 dias.');
      return;
    }
    const wantPhotos=ui('photos').checked;
    photoDirHandle=null;
    if(wantPhotos){
      if(typeof window.showDirectoryPicker!=='function'){
        showProgress('error','Pasta não suportada','O navegador não suporta seleção de pasta (showDirectoryPicker).');
        return;
      }
      try{
        photoDirHandle=await window.showDirectoryPicker({mode:'readwrite'});
      }catch{
        showProgress('error','Pasta não selecionada','Escolha uma pasta para guardar as fotos ou desmarque "Baixar fotos".');
        return;
      }
    }
    running=true; stop=false;records=[];errors=[];diagnostics=[];period=[start,end];expected=0;fast=0;elapsed=0;
    const began=performance.now();
    const parallel=3;
    metrics={parallel,resumed:0,requests:0,listMs:0,screenMs:0,apiMs:0};
    const resume=ui('resume').checked;
    let processed=0;
    let key, checkpointError='', lastSaved=0;
    const saved=new Map();
    function remember(record) {
      records.push(record);
      if(key) saved.set(record.id,{...record,data:[...record.data],photos:record.photos??[]});
    }
    async function saveProgress() {
      if(!key||lastSaved===saved.size||checkpointError) return;
      try {
        await chrome.storage.local.set({[key]:[...saved.values()]});
        lastSaved=saved.size;
      }catch{
        checkpointError='O Edge não conseguiu salvar o progresso local.';
        errors.push(['Retomada',checkpointError]);
      }
    }
    let checked=0;
    const verifiedColumns=new Map();
    const statuses=new Map();
    let consecutiveTimeouts=0, rateLimited=false;
    const controls=['run','close','start','end','resume','photos'].map(ui);
    for(const control of controls) control.disabled=true;
    ui('stop').hidden=false;ui('stop').disabled=false;ui('save').hidden=true;
    showProgress('running','Aplicando filtros','Aguardando a listagem de OS.');
    const seen=new Set();
    try{
      await closeDialog();
      let listStarted=performance.now();
      await applyFilter(start,end);
      metrics.listMs+=performance.now()-listStarted;
      expected=Number(summary().match(/ de ([\d.]+) registros/)?.[1].replaceAll('.',''))||0;
      if(resume){
        key=await checkpointKey(pageRows(start,end),period,expected);
        try{
          const stored=(await chrome.storage.local.get(key))[key]??[];
          for(const row of stored) saved.set(row.id,row);
          lastSaved=saved.size;
        }catch{
          key=undefined;
          errors.push(['Retomada','O Edge não conseguiu ler o progresso local.']);
        }
      }
      let page=1;
      const reportPage=()=>showProgress('running',stop?'Parando extração':'Extraindo · Página '+page,
        processed+(expected?' de '+expected:'')+' OS processadas · '+records.length+' exportáveis',processed,expected);
      reportPage();
      while(!stop){
        await wait(()=>listReady(pageRange()),
          'Página '+page+': a quantidade de OS carregadas não corresponde ao rodapé do SIGOS.');
        const entries=pageRows(start,end);
        if(!entries.length&&expected) throw Error('A tabela não apresentou as OS esperadas.');
        const prefetched=new Map();
        for(const [index,entry] of entries.entries()){
          if(stop) break;
          const {id,listStatus,registration,generated,executionEnd}=entry;
          if(seen.has(id)) continue;
          seen.add(id);
          reportPage();
          const cached=saved.get(id);
          if(cached&&normalize(cached.status.replace(/\s*\([^()]+\)\s*$/,''))===listStatus){
            records.push({...cached,data:new Map(cached.data),photos:cached.photos??[]});
            statuses.set(listStatus,cached.status);
            metrics.resumed++;
            processed++;
            reportPage();
            continue;
          }
          const status=statuses.get(listStatus);
          if(!wantPhotos&&status&&verifiedColumns.size&&(prefetched.has(id)||(!rateLimited&&consecutiveTimeouts<2))){
            if(!prefetched.has(id)){
              const batch=entries.slice(index,index+parallel).filter(row=>
                (row.id===id||(!seen.has(row.id)&&!saved.has(row.id)))&&statuses.has(row.listStatus)&&!prefetched.has(row.id));
              for(const row of batch){
                metrics.requests++;
                const started=performance.now();
                prefetched.set(row.id,requestChecklist(row.id,'read').then(reply=>{
                  metrics.apiMs+=performance.now()-started;
                  return reply;
                }));
              }
            }
            const reply=await prefetched.get(id);
            prefetched.delete(id);
            if(reply?.httpStatus===429) rateLimited=true;
            consecutiveTimeouts=reply?.timedOut?consecutiveTimeouts+1:0;
            const result=checklistRecord(id,reply,status);
            const candidate=result&&verifiedColumns.get(reply.profile);
            const profile=candidate&&sameColumns(result.data,candidate.keys)&&candidate;
            const mapped=profile&&applyYesNo(result,profile.yesNoFields);
            if(mapped&&profile.generalMatches&&registration&&generated&&executionEnd){
              remember({...mapped,registration,generated,executionEnd});
              fast++;
              processed++;
              reportPage();
              if(saved.size-lastSaved>=10) await saveProgress();
              continue;
            }
            diagnose(id,'Consulta direta',reply,mapped?'Matrícula, geração ou fim da execução precisa ser conferido em Geral.':
              profile?'Resposta de Sim/Não fora do formato validado.':
              result?'Colunas diferentes da amostra validada.':reply?.reason);
            if(consecutiveTimeouts===2) diagnose(id,'Consulta direta',null,'Após duas demoras consecutivas, o restante da página será coletado pela tela.');
            if(reply?.httpStatus===429) diagnose(id,'Consulta direta',null,'O SIGOS limitou as consultas. O restante da página será coletado pela tela.');
          }
          const screenStarted=performance.now();
          let failure;
          for(let attempt=0;attempt<2&&!stop;attempt++){
            try{
              const row=entry.icon.isConnected?entry:pageRows(start,end).find(item=>item.id===id);
              if(!row) throw Error('A OS saiu da página.');
              const fromPage=await collect(id,row.icon,wantPhotos);
              if((checked<3||verifiedColumns.size)&&listStatus){
                checked++;
                if(normalize(fromPage.status.replace(/\s*\([^()]+\)\s*$/,''))===listStatus){
                  statuses.set(listStatus,fromPage.status);
                }
                let reply=await requestChecklist(id,'sample');
                if(!reply?.fields&&[reply?.listing,reply?.checklist].some(value=>value?.includes('aguardando resposta'))){
                  await new Promise(resolve=>setTimeout(resolve,350));
                  reply=await requestChecklist(id,'sample');
                }
                const sample=checklistRecord(id,reply,statuses.get(listStatus));
                const yesNoFields=new Set();
                if(sample){
                  for(const [key,value] of fromPage.data){
                    if(['Sim','Não'].includes(value)&&yesNo(sample.data.get(key))===value) yesNoFields.add(key);
                  }
                }
                const mapped=sample&&applyYesNo(sample,yesNoFields);
                const difference=mapped?differences(fromPage,mapped):null;
                if(mapped&&!difference&&reply.profile){
                  const generalMatches=Boolean(registration&&generated&&executionEnd&&registration===fromPage.registration&&
                    generated===formatSigosDateTime(fromPage.generated)&&executionEnd===formatSigosDateTime(fromPage.executionEnd));
                  verifiedColumns.set(reply.profile,{keys:new Set(fromPage.data.keys()),yesNoFields,generalMatches});
                }
                diagnose(id,'Validação da amostra',reply,sample?(difference||'API validada para os campos da amostra.'):
                  reply?.reason||'O status da listagem não corresponde ao texto em Geral.');
              }
              remember(fromPage);
              failure=null;
              break;
            }catch(error){failure=error;}
            finally{await closeDialog();}
          }
          metrics.screenMs+=performance.now()-screenStarted;
          if(saved.size-lastSaved>=10) await saveProgress();
          if(failure) errors.push([id,failure.message]);
          if(failure||records.at(-1)?.id===id) processed++;
          reportPage();
        }
        await Promise.all(prefetched.values());
        await saveProgress();
        if(stop) break;
        const old=summary();
        const current=old.match(/ a ([\d.]+) de ([\d.]+) registros/);
        const remaining=current?Number(current[2].replaceAll('.',''))-Number(current[1].replaceAll('.','')):
          Math.max(0,expected-seen.size);
        if(current&&remaining===0){
          if(expected&&seen.size!==expected) throw Error('O SIGOS chegou à última página, mas só '+seen.size+' de '+expected+' OS foram localizadas.');
          break;
        }
        const next=pageButton('next',page+1);
        if(!next){
          if(remaining>0) throw Error('Página '+page+': controle para avançar indisponível. Restam '+remaining+' registros.');
          break;
        }
        const beforeNext=(await requestChecklist('','listing')).sequence??0;
        next.click();
        listStarted=performance.now();
        await waitFreshListing(beforeNext,'Página '+page+': o SIGOS não confirmou os dados da próxima página.');
        const lastIds=entries.map(row=>row.id).join(',');
        await wait(()=>listReady(pageRange())&&(!old||summary()!==old)&&pageRows(start,end).map(row=>row.id).join(',')!==lastIds,
          'Página '+page+': os dados da próxima página não carregaram.');
        metrics.listMs+=performance.now()-listStarted;
        page++;
        consecutiveTimeouts=0;
        rateLimited=false;
      }
      const complete=!stop&&errors.length===0&&(!expected||records.length===expected);
      if(complete&&key) await chrome.storage.local.remove(key);
      showProgress(complete?'complete':'partial',complete?'Coleta concluída':'Coleta parcial',
        records.length+' OS prontas · '+fast+' via Checklist · '+errors.length+' falhas.',processed,expected);
    }catch(error){
      showProgress('error','Extração interrompida',error.message+(records.length?' '+records.length+' OS disponíveis no Excel parcial.':''),processed,expected);
      errors.push(['Consulta',error.message]);
    }finally{
      await saveProgress();
      running=false;
      elapsed=Math.round((performance.now()-began)/100)/10;
      for(const control of controls) control.disabled=false;
      ui('stop').hidden=true;ui('save').hidden=!records.length&&!errors.length;
    }
  };
})();
