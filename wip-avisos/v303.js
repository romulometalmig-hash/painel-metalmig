
// ===== v303 · Aviso de pedido novo para o gestor, diretoras e retaguarda (sem dados na tela bloqueada) =====
(function(){try{
 if(window.__dg303||typeof D==='undefined')return;window.__dg303=1;
 const rd=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
 const cfg=()=>{try{return JSON.parse(rd('metalmig_bkp_drvcfg')||'null')||{}}catch(e){return{}}};
 if(D.rm){ // representante: quando a Metalmig recebe o pedido, avisa a equipe (1 vez por pedido)
  const cod=()=>String((D.bk&&D.bk.c)||''),K='mm_pednovo';
  async function novo(id){try{if(!D.bk||!D.bk.k)return;let L=[];try{L=JSON.parse(rd(K)||'[]')||[]}catch(e){}const k=cod()+'-'+id;if(L.indexOf(k)>=0)return;
   const c=cfg().sb;if(!c||!c.u||!c.k)return;
   const r=await fetch(c.u.replace(/\/$/,'')+'/functions/v1/aviso-pedido',{method:'POST',headers:{'apikey':c.k,'Authorization':'Bearer '+c.k,'Content-Type':'application/json'},body:JSON.stringify({k:D.bk.k,rep:cod(),tipo:'novo'})});
   const j=await r.json();window.__lcPedNovoLast=j;if(j&&j.ok){L.push(k);try{localStorage.setItem(K,JSON.stringify(L.slice(-300)))}catch(e){}}}catch(e){window.__lcPedNovoLast={ok:false,erro:String(e)}}}
  const o0=window.lcPushPed;window.lcPushPed=function(tipo,id){try{if(tipo==='recebido')novo(id)}catch(e){}if(o0)return o0.apply(this,arguments)};
  window.lcPedNovo=novo;
  try{const m=/[?&]abrir=(\w+)/.exec(location.search||'');if(m&&!/^#abrir-/.test(location.hash||''))setTimeout(()=>{try{window.lcPushAbrir&&lcPushAbrir(m[1])}catch(e){}},2600)}catch(e){}
 }else{ // gestor e diretoras
  const GKV='__GK__',quem=(window.PESSOA||'Gestor');
__EQ__
  const EQ=lcEquipePush({quem,v:(typeof NX_VER!=='undefined'?NX_VER:''),chave:()=>GKV,sb:async()=>cfg().sb,abrir:()=>{let n=0;const vai=()=>{try{if(typeof VIEW!=='undefined'&&VIEW==='prec')return;setView('prec')}catch(e){}if(++n<6)setTimeout(vai,1500)};vai()}});
  window.lcEquipe303=EQ;
  setInterval(()=>{try{if(typeof VIEW!=='undefined'&&VIEW==='saude'&&!document.getElementById('eqpush')){const o=document.getElementById('v2out');if(!o)return;const c=EQ.card();const a=document.getElementById('dg302')||document.getElementById('dg301');if(a)a.after(c);else o.prepend(c)}}catch(e){console.error('dg303',e)}},800);
 }
}catch(e){console.error('v303',e)}})();
