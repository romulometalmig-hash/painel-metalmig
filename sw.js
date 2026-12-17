const C='metalmig-v1';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(clients.claim())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r.url,{cache:'no-cache'}).then(x=>{if(x&&x.ok){const c=x.clone();caches.open(C).then(k=>k.put(r,c))}return x}).catch(()=>caches.match(r,{ignoreSearch:true})))});
// ===== v299 · avisos (push) com o aplicativo fechado =====
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){try{d={b:e.data.text()}}catch(__){}}
 const t=d.t||'Metalmig',o={body:d.b||'Você tem uma novidade na Metalmig.',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'metalmig',renotify:true,data:{u:d.u||'',a:d.a||''}};
 e.waitUntil(self.registration.showNotification(t,o))});
self.addEventListener('notificationclick',e=>{e.notification.close();const dd=e.notification.data||{},u=dd.u||'./',a=dd.a||'';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if(c.url&&c.url.indexOf(u.split('#')[0].split('?')[0])>=0&&'focus' in c){try{c.postMessage({push:'abrir',a})}catch(_){}return c.focus()}}
  return clients.openWindow(u+(a?(u.indexOf('?')>=0?'&':'?')+'abrir='+a+'#abrir-'+a:''))}))});   // v303: ?abrir= também (o painel troca o # ao abrir)
// ===== v419 · envio do pedido em segundo plano (Android/notebook: Chrome e Edge) =====
// O aplicativo guarda o pedido pronto (já com o PDF) em nx_bg/q. Quando volta a internet, este trecho envia mesmo com o aplicativo fechado.
// O servidor ignora repetição (mesmo pedido e mesma versão), então enviar duas vezes nunca duplica.
function bgIdb(){return new Promise((ok,er)=>{const q=indexedDB.open('nx_bg',1);q.onupgradeneeded=()=>{try{q.result.createObjectStore('q')}catch(e){}try{q.result.createObjectStore('ok')}catch(e){}};q.onsuccess=()=>ok(q.result);q.onerror=()=>er(q.error)})}
function bgReq(db,st,mode,fn){return new Promise((ok,er)=>{const t=db.transaction(st,mode);let r;try{r=fn(t.objectStore(st))}catch(e){er(e);return}t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>er(t.error);t.onabort=()=>er(t.error)})}
async function bgEnviar(){
  const db=await bgIdb(),keys=await bgReq(db,'q','readonly',s=>s.getAllKeys());
  let falhou=false,algum=false;
  for(const k of keys){
    const it=await bgReq(db,'q','readonly',s=>s.get(k));if(!it||!it.u||!it.body){await bgReq(db,'q','readwrite',s=>s.delete(k));continue}
    try{
      const r=await fetch(it.u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:it.body});
      const j=await r.json();
      if(j&&j.ok){await bgReq(db,'ok','readwrite',s=>s.put({id:it.id,rep:it.rep,ver:it.ver,rev:it.rev,ts:Date.now()},k));await bgReq(db,'q','readwrite',s=>s.delete(k));algum=true}
      else{await bgReq(db,'q','readwrite',s=>s.delete(k))}   // recusado pelo servidor: não insiste (o aplicativo cuida quando abrir)
    }catch(e){falhou=true}
  }
  if(algum){const cs=await clients.matchAll({type:'window',includeUncontrolled:true});cs.forEach(c=>{try{c.postMessage({bg:'ok'})}catch(e){}})}
  if(falhou)throw new Error('sem rede')   // o navegador tenta de novo sozinho
}
self.addEventListener('sync',e=>{if(e.tag==='mm-ped')e.waitUntil(bgEnviar())});
