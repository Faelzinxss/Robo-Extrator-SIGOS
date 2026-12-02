// Carrega a configuração (hosts do SIGOS) no service worker.
try {
  importScripts('config.js');
} catch (e) {
  console.error('[Extrator SIGOS] config.js não encontrado. Copie config.example.js para config.js e preencha os hosts.', e);
}

chrome.action.onClicked.addListener(async ({id, url}) => {
  const cfg = globalThis.SIGOS_CONFIG;
  if (!cfg || !url || new URL(url).origin !== cfg.site || new URL(url).pathname !== cfg.pagePath) {
    await chrome.action.setBadgeText({tabId:id, text:'SIGOS'});
    return;
  }
  await chrome.action.setBadgeText({tabId:id, text:''});
  await chrome.scripting.executeScript({target:{tabId:id}, world:'MAIN', files:['config.js','network.js']});
  await chrome.scripting.executeScript({target:{tabId:id}, files:['config.js','excel.js','extract.js']});
});

// Baixa a imagem no service worker: aqui, com host_permissions, o fetch
// cross-origin ignora o CORS (o que não acontece no script de conteúdo no MV3).
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== 'sigos-fetch-photo' || typeof message.url !== 'string') return;
  (async () => {
    try {
      const response = await fetch(message.url, message.sigos ? {credentials:'include'} : {});
      if (!response.ok) { sendResponse({ok:false, reason:'HTTP '+response.status}); return; }
      const bytes = new Uint8Array(await response.arrayBuffer());
      let binary = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      }
      sendResponse({ok:true, mime:response.headers.get('content-type') || '', dataBase64: btoa(binary)});
    } catch (error) {
      sendResponse({ok:false, reason: error?.message || 'Falha de rede ao baixar a foto.'});
    }
  })();
  return true; // resposta assíncrona
});
