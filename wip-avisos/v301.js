
// ===== v301 · Saúde da sincronização (gestor e diretoras): quem não sincroniza há dias, pedidos sem enviar, versão antiga =====
;(function(){try{if(window.__dg301)return;if(typeof D==='undefined'||D.rm)return;window.__dg301=1;
 const GK='__GK__',L0=localStorage,gs=k=>{try{return L0.getItem(k)}catch(e){return null}};
 const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const p2=n=>String(n).padStart(2,'0'),hm=t=>{const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())};
 const dias=t=>Math.floor((Date.now()-t)/864e5);
 const ha=t=>{if(!t)return'nunca';const m=(Date.now()-t)/6e4;return m<60?'há '+Math.max(1,Math.round(m))+' min':m<1440?'há '+Math.round(m/60)+' h':'há '+Math.floor(m/1440)+(Math.floor(m/1440)===1?' dia':' dias')};
 const nome=r=>String(r[1]||'').replace(/\s*-?\s*INATIVO/i,'').trim();
 const LIM=2; // dias sem sincronizar para entrar na lista
 const st=document.createElement('style');st.textContent=`
#dg_rs{display:none!important}
#dg301{border:1px solid #cfd8e8;border-radius:14px;background:#fff;padding:14px;margin:8px 0 14px;font-family:inherit;color:#14233f}
#dg301 .t3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 4px}
#dg301 .tl{border-radius:12px;padding:10px 8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}
#dg301 .tl b{display:block;font-size:26px;line-height:1.1}
#dg301 .tl span{display:block;font-size:12.5px;margin-top:2px;line-height:1.25}
#dg301 .ok{background:#e8f5e9;color:#1b5e20}#dg301 .al{background:#fff4e5;color:#8a4b00}#dg301 .ru{background:#fdecea;color:#b71c1c}
#dg301 h4{margin:14px 0 4px;font-size:15px}
#dg301 .ln{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid #eef1f6;font-size:14px}
#dg301 .ln small{color:#667;font-size:12.5px;text-align:right}
#dg301 .vz{color:#2e7d32;font-size:14px;padding:4px 0}
#dg301 .bt{border:1px solid #c3d1e6;background:#eef3fa;color:#1f4e78;border-radius:10px;padding:9px 12px;font-weight:700;font-size:13.5px;cursor:pointer}
@media (max-width:420px){#dg301 .tl b{font-size:22px}#dg301 .tl span{font-size:11.5px}}`;document.head.appendChild(st);
 const url=()=>{let u=(gs('metalmig_bkp_syncurl')||'').trim();if(!u){try{const c=JSON.parse(gs('metalmig_bkp_drvcfg')||'null');u=(D.bk&&D.bk.u)||(c&&c.u)||''}catch(e){}}return u};
 const post0=async o=>{const u=url();if(!u)throw new Error('sem endereço do Google');const ct=new AbortController(),t=setTimeout(()=>ct.abort(),25000);
  try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o),signal:ct.signal});const j=await r.json();if(!j||!j.ok)throw new Error((j&&j.erro)||'falha');return j}finally{clearTimeout(t)}};
 const post=o=>window.lcSBVisto?window.lcSBVisto(o,post0):post0(o);
 async function atual(){try{const r=await fetch('versao.json?'+Date.now(),{cache:'no-store'});const j=await r.json();if(j&&j.v)return j.v}catch(e){}return typeof NX_VER!=='undefined'?NX_VER:''}
 window.lcSaudeSync=function(V,cur){ // separa os problemas (usado na tela e nos testes)
  const L=D.reps.filter((r,i)=>i&&r[2]).map(r=>{const v=V[r[0]]||V[String(r[0])]||{};return{r,v,nv:Math.max(+v.nuvem||0,+v.sync||0)}});
  const sinc=L.filter(x=>!x.nv||dias(x.nv)>=LIM).sort((a,b)=>(a.nv||0)-(b.nv||0));
  const fila=L.filter(x=>(+x.v.fila||0)>0).sort((a,b)=>(+b.v.fila)-(+a.v.fila));
  const vers=L.filter(x=>!x.v.v||x.v.v!==cur).sort((a,b)=>String(a.v.v||'').localeCompare(String(b.v.v||'')));
  return{L,sinc,fila,vers}};
 function texto(S,cur){const l=['Saúde da sincronização – '+new Date().toLocaleDateString('pt-BR')];
  l.push('','Sem sincronizar há '+LIM+' dias ou mais: '+(S.sinc.length?S.sinc.map(x=>nome(x.r)+' ('+(x.nv?dias(x.nv)+' dias':'nunca')+')').join(', '):'ninguém'));
  l.push('Pedidos sem enviar: '+(S.fila.length?S.fila.map(x=>nome(x.r)+' ('+x.v.fila+')').join(', '):'ninguém'));
  l.push('Versão antiga (atual '+cur+'): '+(S.vers.length?S.vers.map(x=>nome(x.r)+' ('+(x.v.v||'nunca abriu')+')').join(', '):'ninguém'));return l.join('\n')}
 async function monta(b){const body=b.querySelector('.bd');body.innerHTML='<div style="color:#667;font-size:14px;padding:6px 0">Consultando…</div>';
  let j,cur;try{[j,cur]=await Promise.all([post({k:GK,t:'visto_lista'}),atual()])}catch(e){body.innerHTML='<div style="color:#c62828;font-size:14px">Não consegui consultar agora. Confira a internet e toque em Atualizar.</div><div style="margin-top:8px"><button class="bt" data-a="r">🔄 Atualizar</button></div>';body.querySelector('[data-a=r]').onclick=()=>monta(b);return}
  const S=lcSaudeSync(j.visto||{},cur),cls=n=>n?(n>=3?'ru':'al'):'ok';
  const tile=(id,n,t)=>'<button class="tl '+cls(n)+'" data-go="'+id+'"><b>'+(n||'✔')+'</b><span>'+t+'</span></button>';
  const lista=(id,tit,arr,lin,vazio)=>'<h4 id="'+id+'">'+tit+'</h4>'+(arr.length?arr.map(x=>'<div class="ln"><b>'+E(nome(x.r))+'</b><small>'+lin(x)+'</small></div>').join(''):'<div class="vz">✔ '+vazio+'</div>');
  body.innerHTML='<div style="font-size:12.5px;color:#667">Consultado às '+hm(Date.now())+' · de '+S.L.length+' representantes ativos · os dados chegam quando o representante abre o programa.</div>'
   +'<div class="t3">'+tile('s301a',S.sinc.length,'sem sincronizar há '+LIM+'+ dias')+tile('s301b',S.fila.length,'com pedidos sem enviar')+tile('s301c',S.vers.length,'em versão antiga')+'</div>'
   +lista('s301a','⏳ Não sincronizam há '+LIM+' dias ou mais',S.sinc,x=>(x.nv?'última vez '+ha(x.nv):'nunca sincronizou')+(x.v.t?' · abriu '+ha(x.v.t):''),'Todos sincronizaram nos últimos '+LIM+' dias.')
   +lista('s301b','📤 Pedidos sem enviar (parados no aparelho)',S.fila,x=>x.v.fila+(+x.v.fila===1?' pedido':' pedidos')+' · visto '+ha(x.v.t),'Nenhum pedido parado nos aparelhos.')
   +lista('s301c','🔄 Versão antiga (atual: '+E(cur)+')',S.vers,x=>x.v.v?'está na '+E(x.v.v)+' · abriu '+ha(x.v.t):'nunca abriu o programa','Todos estão na versão atual.')
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="bt" data-a="r">🔄 Atualizar</button><button class="bt" data-a="c">📋 Copiar resumo (WhatsApp)</button></div>';
  body.querySelector('[data-a=r]').onclick=()=>monta(b);
  body.querySelector('[data-a=c]').onclick=e=>{const t=texto(S,cur);try{navigator.clipboard.writeText(t).then(()=>{e.target.textContent='✔ Copiado'},()=>{e.target.textContent='Não consegui copiar'})}catch(x){e.target.textContent='Não consegui copiar'}};
  body.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>{const a=body.querySelector('#'+x.dataset.go);if(a)a.scrollIntoView({behavior:'smooth',block:'start'})})}
 function cria(){const o=document.getElementById('v2out');if(!o||document.getElementById('dg301'))return;
  const b=document.createElement('div');b.id='dg301';b.innerHTML='<div style="font-size:17px;font-weight:800">🩺 Saúde da sincronização dos representantes</div><div class="bd"></div>';
  const hd=o.querySelector('.vmh');if(hd)hd.after(b);else o.prepend(b);monta(b)}
 window.lcSaude301=cria;
 setInterval(()=>{try{if(typeof VIEW!=='undefined'&&VIEW==='saude')cria()}catch(e){console.error('dg301',e)}},800);
}catch(e){console.error('dg301',e)}})();
