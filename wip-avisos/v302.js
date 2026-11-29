
// ===== v302 · Cópia de segurança diária dos dados da nuvem (Supabase) no Google Drive + Restaurar (gestor e diretoras) =====
;(function(){try{if(window.__dg302)return;if(typeof D==='undefined'||D.rm)return;window.__dg302=1;
 const GK='__GK__',L0=localStorage,gs=k=>{try{return L0.getItem(k)}catch(e){return null}},ss=(k,v)=>{try{L0.setItem(k,v)}catch(e){}};
 const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const p2=n=>String(n).padStart(2,'0'),dh=t=>{if(!t)return'nunca';const d=new Date(+t);return p2(d.getDate())+'/'+p2(d.getMonth()+1)+' às '+p2(d.getHours())+':'+p2(d.getMinutes())};
 const K_TS='mm_sbbk_ts',K_TRY='mm_sbbk_try',K_LOC='mm_sbbk_local',K_ST='mm_sbbk_st';
 const quem=()=>{try{return window.PESSOA||(window.lcQuem?lcQuem():'Gestor')}catch(e){return'Gestor'}};
 const cfg=()=>{try{return JSON.parse(gs('metalmig_bkp_drvcfg')||'null')||{}}catch(e){return{}}};
 const url=()=>{let u=(gs('metalmig_bkp_syncurl')||'').trim();if(!u){const c=cfg();u=(D.bk&&D.bk.u)||c.u||''}return u};
 async function google(o){const u=url();if(!u)throw new Error('sem endereço do Google');const ct=new AbortController(),t=setTimeout(()=>ct.abort(),45000);
  try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({k:GK},o)),signal:ct.signal});const j=await r.json();
   if(!j||!j.ok){const e=new Error((j&&j.erro)||'falha');e.cod=(j&&j.erro)||'';throw e}return j}finally{clearTimeout(t)}}
 async function supa(acao,dados){const c=cfg().sb;if(!c||!c.u||!c.k)throw new Error('sem Supabase');const ct=new AbortController(),t=setTimeout(()=>ct.abort(),30000);
  try{const r=await fetch(c.u.replace(/\/$/,'')+'/rest/v1/rpc/sb_backup',{method:'POST',headers:{'apikey':c.k,'Authorization':'Bearer '+c.k,'Content-Type':'application/json'},body:JSON.stringify({p_k:GK,p_acao:acao,p_dados:dados||null}),signal:ct.signal});
   const j=await r.json();if(!r.ok||!j||!j.ok)throw new Error((j&&(j.erro||j.message))||('HTTP '+r.status));return j}finally{clearTimeout(t)}}
 const semCodigo=e=>/chave|tipo/.test(String(e&&(e.cod||e.message)));   // Google antigo responde "chave"/"tipo" para o pedido novo
 // ---- faz a cópia: Supabase -> aparelho (reserva) -> Google Drive
 async function copiar(){const d=await supa('exportar');ss(K_LOC,JSON.stringify(d));
  let st={t:Date.now(),local:true,drive:false,erro:''};
  try{const r=await google({t:'sbbk_salvar',dados:d,por:quem()});st.drive=true;st.nome=r.nome;ss(K_TS,String(Date.now()))}
  catch(e){st.erro=semCodigo(e)?'codigo':'rede'}
  ss(K_ST,JSON.stringify(st));return st}
 window.lcBackup302={copiar,supa,google};
 // ---- automático: 1 vez por dia, quando gestor ou diretora abre o painel (tenta de novo depois de 1 hora se falhar)
 async function auto(){try{if(navigator.onLine===false)return;const ult=+gs(K_TS)||0,tent=+gs(K_TRY)||0;
  if(Date.now()-ult<20*36e5||Date.now()-tent<36e5)return;ss(K_TRY,String(Date.now()));await copiar();pinta()}catch(e){}}
 setTimeout(auto,45000);setInterval(auto,30*60*1000);
 // ---- tela Saúde do sistema: cartão "Cópia de segurança da nuvem"
 const st=document.createElement('style');st.textContent=`
#dg302{border:1px solid #cfd8e8;border-radius:14px;background:#fff;padding:14px;margin:8px 0 14px;color:#14233f}
#dg302 .bt{border:1px solid #c3d1e6;background:#eef3fa;color:#1f4e78;border-radius:10px;padding:9px 12px;font-weight:700;font-size:13.5px;cursor:pointer}
#dg302 .bt.p{background:#1F4E78;color:#fff;border:0}#dg302 .bt:disabled{opacity:.55}
#dg302 .ln{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:1px solid #eef1f6;font-size:14px}
#dg302 .ms{font-size:14px;margin-top:8px;padding:9px 11px;border-radius:10px}
#dg302 .ok{background:#e8f5e9;color:#1b5e20}#dg302 .al{background:#fff4e5;color:#8a4b00}#dg302 .er{background:#fdecea;color:#b71c1c}`;document.head.appendChild(st);
 let MSG=null,LISTA=null,BUSY=false;
 function estado(){let s={};try{s=JSON.parse(gs(K_ST)||'{}')||{}}catch(e){}return s}
 function pinta(){const b=document.getElementById('dg302');if(!b)return;const s=estado(),ult=+gs(K_TS)||0,ok=ult&&Date.now()-ult<26*36e5;
  let h='<div style="font-size:17px;font-weight:800">💾 Cópia de segurança da nuvem</div>'
   +'<div style="font-size:13px;color:#667;margin:4px 0 8px">Todo dia o painel guarda uma cópia dos dados da nuvem (recados, quem abriu o programa e os celulares com aviso ligado) no seu Google Drive, na pasta “Backups Metalmig”. Ficam as cópias dos últimos 30 dias.</div>'
   +'<div class="ms '+(ok?'ok':(ult?'al':'er'))+'">'+(ok?'✔ Última cópia no Google Drive: '+dh(ult)+'.':ult?'⚠ A última cópia no Google Drive é de '+dh(ult)+'.':'⚠ Ainda não há cópia no Google Drive.')
   +(s.erro==='codigo'?'<br>O Google ainda não tem o código novo (v302). A cópia ficou guardada neste aparelho até o Google atualizar.':s.erro==='rede'?'<br>Na última tentativa não consegui falar com o Google. A cópia ficou guardada neste aparelho.':'')+'</div>'
   +(MSG?'<div class="ms '+MSG[0]+'">'+MSG[1]+'</div>':'')
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="bt p" data-a="cp"'+(BUSY?' disabled':'')+'>💾 Fazer cópia agora</button><button class="bt" data-a="ls"'+(BUSY?' disabled':'')+'>♻️ Restaurar uma cópia</button></div>';
  if(LISTA){h+='<div style="margin-top:10px;font-weight:700">Escolha a cópia para restaurar</div>'
   +'<div style="font-size:12.5px;color:#667;margin:2px 0 4px">Restaurar só devolve o que estiver faltando ou mais antigo na nuvem. Nada do que está lá hoje é apagado.</div>'
   +(LISTA.length?LISTA.map((x,i)=>'<div class="ln"><span>'+E(x.rot)+'</span><button class="bt" data-r="'+i+'"'+(BUSY?' disabled':'')+'>Restaurar</button></div>').join(''):'<div class="ln">Nenhuma cópia encontrada.</div>')}
  b.innerHTML=h;
  b.querySelector('[data-a=cp]').onclick=async()=>{BUSY=true;MSG=['al','Fazendo a cópia…'];pinta();
   try{const s=await copiar();MSG=s.drive?['ok','✔ Cópia guardada no Google Drive ('+E(s.nome)+').']:['al',s.erro==='codigo'?'Cópia guardada só neste aparelho: o Google ainda não tem o código novo (v302).':'Cópia guardada só neste aparelho: não consegui falar com o Google agora.']}
   catch(e){MSG=['er','Não consegui fazer a cópia: '+E(e.message)]}BUSY=false;pinta()};
  b.querySelector('[data-a=ls]').onclick=async()=>{BUSY=true;MSG=['al','Buscando as cópias…'];pinta();LISTA=[];
   try{const j=await google({t:'sbbk_lista'});LISTA=(j.lista||[]).map(x=>({id:x.id,rot:'Cópia de '+x.nome.slice(16,26).split('-').reverse().join('/')+' (Google Drive)'}));MSG=null}
   catch(e){MSG=['al',semCodigo(e)?'O Google ainda não tem o código novo (v302). Dá para restaurar a cópia guardada neste aparelho.':'Não consegui falar com o Google. Dá para restaurar a cópia guardada neste aparelho.']}
   try{const l=JSON.parse(gs(K_LOC)||'null');if(l&&l.t)LISTA.push({loc:1,rot:'Cópia deste aparelho, de '+dh(l.t)})}catch(e){}
   BUSY=false;pinta()};
  b.querySelectorAll('[data-r]').forEach(x=>x.onclick=async()=>{const it=LISTA[+x.dataset.r];if(!it)return;
   if(!confirm('Restaurar a '+it.rot.toLowerCase()+'?\n\nO que estiver faltando na nuvem volta. Nada que está lá hoje é apagado.'))return;
   BUSY=true;MSG=['al','Restaurando…'];pinta();
   try{const d=it.loc?JSON.parse(gs(K_LOC)||'null'):(await google({t:'sbbk_get',id:it.id})).dados;if(!d)throw new Error('cópia vazia');
    const r=await supa('restaurar',d);MSG=['ok','✔ Pronto. Voltaram ou foram atualizados: '+r.recados+' recado(s), '+r.visto+' registro(s) de “abriu o programa” e '+r.aparelhos+' celular(es) com aviso.'];LISTA=null}
   catch(e){MSG=['er','Não consegui restaurar: '+E(e.message)]}BUSY=false;pinta()})}
 function cria(){const o=document.getElementById('v2out');if(!o||document.getElementById('dg302'))return;
  const b=document.createElement('div');b.id='dg302';const a=document.getElementById('dg301');if(a)a.after(b);else{const hd=o.querySelector('.vmh');if(hd)hd.after(b);else o.prepend(b)}pinta()}
 setInterval(()=>{try{if(typeof VIEW!=='undefined'&&VIEW==='saude')cria()}catch(e){console.error('dg302',e)}},800);
}catch(e){console.error('dg302',e)}})();
