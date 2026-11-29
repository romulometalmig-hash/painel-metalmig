
// ===== v300 · Avisos de pedido (recebido / digitado) + etapas Enviado → Recebido → Digitado no cartão do pedido =====
(function(){try{
 if(window.__dg300)return;window.__dg300=1;
 const rd=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
 const cfg=()=>{try{return JSON.parse(rd('metalmig_bkp_drvcfg')||'null')||{}}catch(e){return{}}};
 const naLista=c=>{const p=cfg().push;return Array.isArray(p)&&(p.indexOf('*')>=0||p.map(String).indexOf(String(c))>=0)};
 const sbx=(n,a)=>{const c=cfg().sb;if(!c||!c.u||!c.k)return Promise.reject(new Error('sem supabase'));const ct=new AbortController(),tm=setTimeout(()=>ct.abort(),20000);
  return fetch(c.u.replace(/\/$/,'')+n,{method:'POST',headers:{'apikey':c.k,'Authorization':'Bearer '+c.k,'Content-Type':'application/json'},body:JSON.stringify(a),signal:ct.signal}).then(r=>r.json()).finally(()=>clearTimeout(tm))};
 const toast=(m)=>{try{let d=document.getElementById('dgpush_t');if(!d){d=document.createElement('div');d.id='dgpush_t';d.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:2147483200;background:#14532d;color:#fff;border-radius:12px;padding:11px 14px;font-size:14px;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:520px;margin:0 auto';document.body.appendChild(d)}d.textContent=m;clearTimeout(d._t);d._t=setTimeout(()=>d.remove(),4500)}catch(e){}};

 // ---- dentro do aplicativo de pedidos: etapas no cartão + aviso "recebido"
 const ANC="async function exportarDados(){",HOOK="try{ toast('Pedido recebido pela Metalmig ✓'); }catch(e){}";
 const COD=`/* v300 · etapas do pedido */
function lcEtp(){ try{ document.querySelectorAll('.ped[data-ped]').forEach(el=>{ const p=pedidos.find(x=>x.id===+el.dataset.ped); let e=el.querySelector('.etp');
  if(!p||p.rasc){ if(e) e.remove(); return; }
  const rec=!!(p.dg||(p.dr&&(!p.sv||p.dr.ver===p.sv))), st=[['Enviado',true],['Recebido',rec],['Digitado',!!p.dg]];
  const h='<div style="display:flex;align-items:flex-start;margin:8px 0 4px;max-width:360px">'+st.map((s,i)=>(i?'<div style="flex:1;height:3px;margin-top:10px;border-radius:2px;background:'+(s[1]?'#2e7d32':'#d5dbe5')+'"></div>':'')+'<div style="display:flex;flex-direction:column;align-items:center;min-width:66px"><div style="width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;background:'+(s[1]?'#2e7d32':'#c5cdd9')+'">'+(s[1]?'✓':(i+1))+'</div><div style="font-size:12px;margin-top:3px;font-weight:'+(s[1]?'700':'400')+';color:'+(s[1]?'#1b5e20':'#6b7a90')+'">'+s[0]+'</div></div>').join('')+'</div>';
  if(!e){ e=document.createElement('div'); e.className='etp'; const a=el.querySelector('.dbst')||el.querySelector('.l'); if(a) a.insertAdjacentElement('afterend',e); else el.insertBefore(e,el.firstChild); }
  if(e.dataset.h!==h){ e.dataset.h=h; e.innerHTML=h; } }); }catch(e){} }
try{ const mo=new MutationObserver(()=>{ clearTimeout(window.__etpT); window.__etpT=setTimeout(lcEtp,150); }); const mm=document.getElementById('main'); if(mm) mo.observe(mm,{childList:true,subtree:true}); }catch(e){}
setTimeout(lcEtp,800);
`;
 const AV="try{ window.parent.lcPushPed&&window.parent.lcPushPed('recebido',id); }catch(e){}";
 const fix=h=>{h=String(h);if(h.indexOf('function lcEtp')>=0)return h;
  if(h.indexOf(ANC)>=0){const i=h.indexOf(ANC);h=h.slice(0,i)+COD+h.slice(i)}
  if(h.split(HOOK).length===2)h=h.replace(HOOK,HOOK+' '+AV);return h};
 if(typeof apBuild==='function'&&!apBuild.__v300){const ab=apBuild;apBuild=function(){return fix(ab.apply(this,arguments))};apBuild.__v300=1}

 // ---------------- representante: avisa o próprio celular quando a Metalmig recebe o pedido
 if(D.rm){
  const cod=()=>String((D.bk&&D.bk.c)||''),ja=new Set();
  window.lcPushPed=function(tipo,id){try{
   if(tipo!=='recebido'||!D.bk||!D.bk.k||!naLista(cod()))return;
   if(!('Notification' in window)||Notification.permission!=='granted')return;
   const k=String(id);if(ja.has(k))return;ja.add(k);
   sbx('/functions/v1/aviso-pedido',{k:D.bk.k,rep:cod(),tipo:'recebido'}).then(j=>{window.__lcPushPedLast=j}).catch(e=>{window.__lcPushPedLast={ok:false,erro:String(e&&e.message||e)}})}catch(e){}};
  // tocar no aviso de pedido abre "Meus pedidos"
  const ab0=window.lcPushAbrir;
  window.lcPushAbrir=a=>{try{if(a==='ped'){if(typeof setView==='function')setView('pedidos');let n=0;const vai=()=>{try{const f=document.getElementById('appFr'),w=f&&f.contentWindow;if(w&&typeof w.eval==='function'&&w.eval("typeof render==='function'")){w.eval("tab='mes';render()");return}}catch(e){}if(++n<20)setTimeout(vai,500)};setTimeout(vai,600);return}}catch(e){}if(ab0)ab0(a)};
 }

 // ---------------- gestor / diretoras: avisa o representante quando o pedido é marcado como digitado
 if(!D.rm){
  const GKV='__GK__';
  window.lcPushPedDig=function(rep){try{
   if(!rep||!GKV||!naLista(rep))return;
   sbx('/functions/v1/aviso-pedido',{k:GKV,rep:String(rep),tipo:'digitado'}).then(j=>{window.__lcPushPedLast=j;if(j&&j.ok&&j.enviados>0)toast('🔔 O representante recebeu o aviso no celular.')}).catch(e=>{window.__lcPushPedLast={ok:false,erro:String(e&&e.message||e)}})}catch(e){}};
 }
}catch(e){console.error('v300',e)}})();
