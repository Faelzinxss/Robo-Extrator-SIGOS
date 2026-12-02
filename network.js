(() => {
  if (window.__sigosChecklistBridge038) return;
  window.__sigosChecklistBridge038 = true;
  const api = SIGOS_CONFIG.api;
  const checklist = /^\/api\/atividade\/mobile\/checklist\/(\d+)$/i;
  const nativeFetch = window.fetch.bind(window);
  const activities = new Map();
  const samples = new Map();
  let reference;
  let listingState = 'Nenhuma consulta de listagem capturada.';
  let checklistState = 'Nenhuma consulta de Checklist capturada.';
  let listSequence=0, listingPage=null;
  let imageResponses=0;
  let lastBaixaFields=[];
  const imageUrls=[];
  function parseJson(body) {
    const text=body.trimStart();
    const prefix=")]}',";
    return JSON.parse(text.startsWith(prefix)?text.slice(prefix.length).trimStart():text);
  }

  function visit(value, callback) {
    if (!value || typeof value !== 'object') return;
    callback(value);
    for (const child of Object.values(value)) visit(child, callback);
  }

  // Reúne, de um valor arbitrário, strings que parecem URL ou caminho de arquivo.
  const imageLike = /^https?:\/\/|\/|\.(jpe?g|png|gif|webp|bmp|heic|heif|tiff?|pdf)(\?|#|$)/i;
  function collectUrls(value, out) {
    if (value == null) return;
    if (typeof value === 'string') {
      const text = value.trim();
      if (text && imageLike.test(text)) out.add(text);
      return;
    }
    if (typeof value === 'object') for (const child of Object.values(value)) collectUrls(child, out);
  }
  const absolute = ref => { try { return new URL(ref, api).href; } catch { return null; } };

  function readBaixa(payload) {
    const templates = [];
    visit(payload, item => {
      if (String(item.template).trim().toLowerCase() === 'baixa') templates.push(item);
    });
    if (templates.length !== 1) throw Error('Checklist sem Baixa única.');
    const items = [];
    const photoRefs = [];
    const debug = [];
    visit(templates[0], item => {
      if (typeof item.label !== 'string' || !Object.hasOwn(item,'valor')) return;
      if (debug.length < 80) {
        const valorKind = item.valor===null ? 'null' : Array.isArray(item.valor) ? 'array' : typeof item.valor;
        let valorPreview;
        try { valorPreview = JSON.stringify(item.valor).slice(0,160); }
        catch { valorPreview = String(item.valor).slice(0,160); }
        debug.push({rotulo:item.label, tipo:String(item.type??''), valorKind, valorPreview, valoresLen:Array.isArray(item.valores)?item.valores.length:0});
      }
      if (/^(foto|imagem|arquivo|anexo)/i.test(String(item.type))) {
        const urls = new Set();
        collectUrls(item.valor, urls);
        collectUrls(item.valores, urls);
        for (const raw of urls) {
          const href = absolute(raw);
          if (href) photoRefs.push({label:item.label, url:href});
        }
        return;
      }
      if (item.valor !== null && typeof item.valor === 'object') throw Error('Resposta estruturada precisa de validação pela tela.');
      const options = Array.isArray(item.valores) ? item.valores : [];
      const option = options.find(choice => choice?.value != null && String(choice.value) === String(item.valor));
      items.push([item.label, String(option?.text ?? item.valor ?? '')]);
    });
    if (!items.length) throw Error('Checklist sem respostas identificáveis.');
    const template=templates[0];
    const profile=JSON.stringify([template.idTemplate,template.idAtividadeTipo,template.guidVersao??null,items.map(([label])=>label)]);
    return {fields:items,photos:photoRefs,profile,debug};
  }

  window.fetch = function(input, init) {
    let url;
    try { url = new URL(input instanceof Request ? input.url : input, location.href); }
    catch { return nativeFetch(input, init); }
    const match = url.origin === api && url.pathname.match(checklist);
    const listing = url.origin === api && /\/ServicosEncerrados$/i.test(url.pathname);
    const sequence=listing?++listSequence:0;
    if (listing) listingState = 'Consulta de listagem capturada, aguardando resposta.';
    if (match) checklistState = 'Consulta de Checklist capturada, aguardando resposta.';
    let request;
    if (match) {
      try { request = new Request(input, init); } catch { /* The page retains its original request. */ }
    }
    const result = nativeFetch(input, init);
    if (!listing && !match) {
      // Contabiliza respostas de imagem apenas para o diagnóstico (sem ler o corpo).
      result.then(response => {
        try {
          if (response.ok && (response.headers.get('content-type')??'').startsWith('image/')) {
            imageResponses++;
            if(imageUrls.length<20) imageUrls.push(url.href);
          }
        } catch { /* resposta opaca ou sem cabeçalhos legíveis */ }
      }, () => {});
      return result;
    }
    const report=message=>{
      if(listing) listingState=message;
      if(match) checklistState=message;
    };
    return result.then(async response => {
      if (!response.ok) {
        if (listing) listingState = 'A listagem retornou HTTP '+response.status+'.';
        if (match) checklistState = 'O Checklist retornou HTTP '+response.status+'.';
        return response;
      }
      let copy;
      try { copy=response.clone(); }
      catch {
        report(response.bodyUsed?'O corpo da resposta já havia sido consumido.':'Não foi possível duplicar a resposta.');
        return response;
      }
      // Angular can cancel its fetch signal when the original body finishes.
      // Read our copy before handing the original back to the application.
      try {
        const body=await copy.text();
        let payload;
        try { payload=parseJson(body); }
        catch {
          report('O corpo recebido não é JSON válido ('+body.length+' caracteres; tipo '+(copy.headers.get('content-type')??'ausente')+').');
          return response;
        }
        if (listing) {
          let count=0;
          const ids=[];
          let total;
          visit(payload, row => {
            if (!/^\d+$/.test(String(row.numBa ?? ''))) return;
            ids.push(String(row.numBa));
            if(Number.isInteger(Number(row.totRows))&&row.totRows!=null) total=Number(row.totRows);
            if (!/^\d+$/.test(String(row.atvId ?? ''))) return;
            activities.set(String(row.numBa), {id:String(row.atvId), name:row.nomStat, code:row.statSgl});
            count++;
          });
          listingState='Última resposta da listagem: '+count+' OS com numBa e atvId.';
          if(sequence===listSequence) listingPage={sequence,ids,total};
        }
        if (match) {
          if (request?.method !== 'GET') {
            checklistState='Checklist capturado sem uma requisição GET reutilizável.';
            return response;
          }
          try {
            const sample=readBaixa(payload);
            reference={request,url};
            samples.set(match[1],sample);
            lastBaixaFields=sample.debug||[];
            checklistState='Checklist interpretado: '+sample.fields.length+' campos, '+sample.photos.length+' foto(s).';
          } catch (error) {
            samples.set(match[1],{reason:error.message});
            checklistState=error.message;
          }
        }
      } catch(error) {
        const kind=['AbortError','TypeError','TimeoutError'].includes(error?.name)?error.name:'erro de leitura';
        report('Falha ao ler o corpo duplicado antes de devolver a resposta ('+kind+').');
      }
      return response;
    },error=>{
      report('A solicitação de rede falhou antes de receber a resposta.');
      throw error;
    });
  };

  window.addEventListener('message', async event => {
    if (event.source !== window || event.origin !== location.origin) return;
    const {type, key, os, operation, arg} = event.data ?? {};
    if (type !== 'sigos-extractor-request-v038' || typeof key !== 'string') return;
    const reply = result => window.postMessage({type:'sigos-extractor-result-v038',key,result},location.origin);
    if(operation==='listing') return reply({sequence:listSequence,page:listingPage});
    if(operation==='photoDiag'){
      let count=0;
      const detail=[];
      for(const [atv,sample] of samples){
        if(!Array.isArray(sample?.photos)) continue;
        count+=sample.photos.length;
        if(detail.length<5) detail.push({
          atividade:atv,
          fotos:sample.photos.length,
          rotulos:[...new Set(sample.photos.map(photo=>photo.label))],
          exemplo:sample.photos[0]?.url??null
        });
      }
      return reply({
        checklistFindingsCount:count,
        imageResponsesCount:imageResponses,
        amostrasComFoto:detail,
        checklistsCapturados:samples.size,
        camposRecentes:lastBaixaFields,
        urlsDeImagem:imageUrls,
        listing:listingState,
        checklist:checklistState
      });
    }
    if(operation==='photo'){
      if(typeof arg!=='string'||!arg) return reply({ok:false,reason:'URL de foto ausente.'});
      const timeout=AbortSignal.timeout(15000);
      try{
        const response=await nativeFetch(arg,{credentials:'include',signal:timeout});
        if(!response.ok) return reply({ok:false,reason:'A foto retornou HTTP '+response.status+'.',httpStatus:response.status});
        const bytes=await response.arrayBuffer();
        return reply({ok:true,mime:response.headers.get('content-type')??'',bytes});
      }catch(error){
        return reply({ok:false,reason:timeout.aborted?'A foto excedeu 15 segundos.':'Falha de rede ao baixar a foto.'});
      }
    }
    if(!/^\d+$/.test(os)) return;
    const fail = reason => reply({reason,listing:listingState,checklist:checklistState});
    const activity = activities.get(os);
    if (!activity) return fail('OS sem vínculo com atvId na listagem capturada.');
    if (operation === 'sample') {
      const sample = samples.get(activity.id);
      if (!Array.isArray(sample?.fields)) return fail(sample?.reason || 'Checklist capturado sem correspondência com o atvId da listagem.');
      return reply(sample);
    }
    if (operation !== 'read') return;
    if (!reference) return fail('Falta a consulta de referência.');
    const started=performance.now();
    const timeout=AbortSignal.timeout(1000);
    try {
      const url = new URL(reference.url);
      url.pathname = url.pathname.replace(/\d+$/,activity.id);
      const request = new Request(url,reference.request);
      const response = await nativeFetch(request,{signal:timeout});
      if (!response.ok) return reply({reason:'Consulta direta retornou HTTP '+response.status+'.',
        httpStatus:response.status,elapsedMs:Math.round(performance.now()-started)});
      const payload = parseJson(await response.text());
      if (!Array.isArray(payload) || !payload.some(item=>String(item.idAtividade)===activity.id && String(item.template).toLowerCase()==='baixa')) return fail('A resposta direta não confirmou o ID da atividade e o template Baixa.');
      reply({...readBaixa(payload),elapsedMs:Math.round(performance.now()-started)});
    } catch(error) {
      const reason=timeout.aborted?'Consulta direta excedeu 1 segundo.':
        error?.name==='SyntaxError'?'A consulta direta devolveu JSON inválido.':
        'Falha de rede ou leitura na consulta direta.';
      reply({reason,listing:listingState,checklist:checklistState,
        timedOut:timeout.aborted,elapsedMs:Math.round(performance.now()-started)});
    }
  });
})();
