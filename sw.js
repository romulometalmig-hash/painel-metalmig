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
