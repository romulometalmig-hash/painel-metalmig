
// ===== v299 · Avisos (push) com o aplicativo fechado: representante ativa; gestor envia ao passar clientes =====
(function(){try{
 if(window.__dg299)return;window.__dg299=1;
 const PUB='__PUB__',L0=localStorage;
 const rd=k=>{try{return L0.getItem(k)}catch(e){return null}},wr=(k,v)=>{try{L0.setItem(k,v)}catch(e){}};
 const cfg=()=>{try{return JSON.parse(rd('metalmig_bkp_drvcfg')||'null')||{}}catch(e){return{}}};
 const Es=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=(s+p).replace(/-/g,'+').replace(/_/g,'/'),x=atob(r),u=new Uint8Array(x.length);for(let i=0;i<x.length;i++)u[i]=x.charCodeAt(i);return u};
 const sbx=(n,a,t)=>{const c=cfg().sb;if(!c||!c.u||!c.k)return Promise.reject(new Error('sem supabase'));const ct=new AbortController(),tm=setTimeout(()=>ct.abort(),t||15000);
  return fetch(c.u.replace(/\/$/,'')+n,{method:'POST',headers:{'apikey':c.k,'Authorization':'Bearer '+c.k,'Content-Type':'application/json'},body:JSON.stringify(a),signal:ct.signal}).then(async r=>{let j=null;try{j=await r.json()}catch(e){}if(!r.ok)throw new Error((j&&(j.message||j.error))||('HTTP '+r.status));return j}).finally(()=>clearTimeout(tm))};
 const toast=(m,ok)=>{try{let d=document.getElementById('dgpush_t');if(!d){d=document.createElement('div');d.id='dgpush_t';d.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:2147483200;background:'+(ok===false?'#7a2e0e':'#14532d')+';color:#fff;border-radius:12px;padding:11px 14px;font-size:14px;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:520px;margin:0 auto';document.body.appendChild(d)}d.style.background=ok===false?'#7a2e0e':'#14532d';d.textContent=m;clearTimeout(d._t);d._t=setTimeout(()=>d.remove(),4500)}catch(e){}};

 // ---------------- representante ----------------
 if(D.rm){
  const K_SNZ='mm_push_snz',K_TS='mm_push_ts',K_NEG='mm_push_neg';
  const cod=()=>String((D.bk&&D.bk.c)||'');
  const habil=()=>{const p=cfg().push;return Array.isArray(p)&&(p.indexOf('*')>=0||p.map(String).indexOf(cod())>=0)};
  const suporta=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),stand=(navigator.standalone===true)||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
  const snz=()=>(+rd(K_SNZ)||0)>Date.now();
  async function salvar(sub){const j=await sbx('/rest/v1/rpc/sb_push',{p_k:D.bk.k,p_rep:cod(),p_acao:'salvar',p_dados:{sub:sub.toJSON?sub.toJSON():sub,pg:location.pathname,disp:/iPhone|iPad|iPod/.test(navigator.userAgent)?'iPhone':/Android/.test(navigator.userAgent)?'Android':'Computador',v:(typeof NX_VER!=='undefined'?NX_VER:'')}});
   if(!j||!j.ok)throw new Error((j&&j.erro)||'recusado');wr(K_TS,String(Date.now()));return true}
  async function inscreve(){const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(PUB)});return sub}
  function fecha(){const d=document.getElementById('dgpush');if(d)d.remove()}
  function card(h,bs){fecha();const d=document.createElement('div');d.id='dgpush';d.style.cssText='position:fixed;inset:0;z-index:2147483100;background:rgba(10,25,45,.55);display:flex;align-items:flex-end;justify-content:center;padding:14px;padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))';
   d.innerHTML='<div style="background:#fff;color:#14233f;border-radius:16px;padding:18px 16px;width:min(480px,100%);box-shadow:0 10px 40px rgba(0,0,0,.35);font-family:system-ui,Arial;line-height:1.4">'+h+'<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">'+bs.map((b,i)=>'<button type="button" data-a="'+b[0]+'" style="flex:1;min-width:130px;border:'+(i?'1px solid #c5d0e3':'0')+';border-radius:12px;padding:13px;font-weight:700;font-size:15px;background:'+(i?'#fff':'#1F4E78')+';color:'+(i?'#1F4E78':'#fff')+';cursor:pointer">'+b[1]+'</button>').join('')+'</div></div>';
   document.body.appendChild(d);return d}
  const adia=d=>wr(K_SNZ,String(Date.now()+d*864e5));
  function pergunta(){const d=card('<div style="font-size:19px;font-weight:800">🔔 Receba aviso quando a Metalmig passar clientes para você</div><div style="font-size:14.5px;color:#4a566b;margin-top:8px">Quando a Metalmig passar ou indicar um cliente para você, o aviso chega no seu celular, mesmo com o programa fechado. Você só precisa tocar em <b>Ativar avisos</b> e depois em <b>Permitir</b>.</div>',[['ok','Ativar avisos'],['no','Agora não']]);
   d.querySelector('[data-a=no]').onclick=()=>{adia(3);fecha()};
   d.querySelector('[data-a=ok]').onclick=async()=>{const b=d.querySelector('[data-a=ok]');b.disabled=true;b.textContent='Aguarde…';
    try{const p=await Notification.requestPermission();if(p!=='granted'){fecha();if(p==='denied')bloqueado();else adia(1);return}
     const sub=await inscreve();try{await salvar(sub);fecha();toast('✔ Avisos ativados. Você será avisado dos novos clientes.')}catch(e){wr(K_NEG,'1');fecha();toast('Avisos ativados neste aparelho, mas não consegui registrar agora. Tento de novo sozinho.',false)}}
    catch(e){fecha();toast('Não consegui ativar os avisos: '+(e&&e.message||e),false)}}}
  function bloqueado(){const d=card('<div style="font-size:18px;font-weight:800">🔕 Os avisos estão bloqueados neste aparelho</div><div style="font-size:14.5px;color:#4a566b;margin-top:8px">Para receber, libere nas configurações: toque no <b>cadeado</b> (ou nos três pontinhos ⋮ → Configurações do site) ao lado do endereço, escolha <b>Notificações</b> e marque <b>Permitir</b>. Depois feche e abra o programa.</div>',[['ok','Entendi']]);
   d.querySelector('[data-a=ok]').onclick=()=>{adia(14);fecha()}}
  function instalar(){const d=card('<div style="font-size:18px;font-weight:800">📲 Para receber avisos no iPhone, instale o programa</div><div style="font-size:14.5px;color:#4a566b;margin-top:8px">No iPhone os avisos só funcionam com o programa na tela inicial.<br>1. Toque no botão <b>Compartilhar</b> (quadrado com seta, embaixo).<br>2. Toque em <b>Adicionar à Tela de Início</b>.<br>3. Abra o Metalmig pelo ícone novo e toque em <b>Ativar avisos</b>.</div>',[['ok','Entendi'],['no','Agora não']]);
   d.querySelector('[data-a=ok]').onclick=()=>{adia(7);fecha()};d.querySelector('[data-a=no]').onclick=()=>{adia(7);fecha()}}
  async function iniciar(){try{
   if(!habil()||!suporta()||navigator.onLine===false)return;
   const perm=Notification.permission;
   if(perm==='granted'){ // já ativou: confirma o registro a cada 2 dias ou se falhou antes
    const ts=+rd(K_TS)||0;if(Date.now()-ts>2*864e5||rd(K_NEG)==='1'){try{const sub=await inscreve();await salvar(sub);try{L0.removeItem(K_NEG)}catch(e){}}catch(e){}}return}
   if(snz())return;
   if(perm==='denied'){bloqueado();return}
   if(ios&&!stand){instalar();return}
   pergunta()}catch(e){console.error('lcPush',e)}}
  window.lcPushAbrir=a=>{try{if(a==='mpr'&&typeof setView==='function')setView('mpr')}catch(e){}};
  try{navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.push==='abrir')window.lcPushAbrir(e.data.a)})}catch(e){}
  try{const m=/^#abrir-(\w+)/.exec(location.hash||'');if(m)setTimeout(()=>window.lcPushAbrir(m[1]),2500)}catch(e){}
  window.lcPushIniciar=iniciar;setTimeout(iniciar,6000);
 }

 // ---------------- gestor / diretoras: avisa o representante ao passar cliente ----------------
 if(!D.rm){
  const GKV='__GK__',Q=new Map();
  window.lcPushAviso=function(rep,tipo){try{
   if(!rep||!GKV)return;const c=cfg();if(!(Array.isArray(c.push)&&(c.push.indexOf('*')>=0||c.push.map(String).indexOf(String(rep))>=0)))return;
   const k=rep+'|'+(tipo||'rep');let q=Q.get(k);if(!q){q={n:0,rep,tipo:tipo||'rep',t:null};Q.set(k,q)}q.n++;clearTimeout(q.t);
   q.t=setTimeout(async()=>{Q.delete(k);const n=q.n,novo=q.tipo==='novo';
    const corpo=novo?(n>1?'A Metalmig indicou '+n+' clientes novos para você':'A Metalmig indicou 1 cliente novo para você'):(n>1?'A Metalmig passou '+n+' clientes para você':'A Metalmig passou 1 cliente para você');
    try{const j=await sbx('/functions/v1/enviar-aviso',{k:GKV,rep:String(rep),titulo:'Metalmig',corpo,a:'mpr',tag:'repasse-'+rep},20000);
     const nm=(typeof nmCod==='function')?nmCod(rep):'';window.__lcPushLast={ok:!!(j&&j.ok),j,t:Date.now()};
     if(j&&j.ok&&j.enviados>0)toast('🔔 Aviso enviado'+(nm?' a '+nm:'')+'.');
     else if(j&&j.ok)toast('Esse representante ainda não ativou os avisos no aparelho dele.',false)}
    catch(e){window.__lcPushLast={ok:false,erro:String(e&&e.message||e),t:Date.now()}}},5000)}catch(e){console.error('lcPushAviso',e)}};
  // loja nova direcionada pela aba "CNPJs da Receita"
  try{const o=window.lcCnpjEnviar;if(typeof o==='function'&&!o.__p){const w=async function(x,a){const r=await o.apply(this,arguments);try{if(a&&a.c&&!(r===false))window.lcPushAviso(+a.c,'novo')}catch(e){}return r};w.__p=1;window.lcCnpjEnviar=w}}catch(e){}
 }
}catch(e){console.error('v299',e)}})();
