/* v303 · aviso de pedido novo neste aparelho (Débora): ativar, testar, desligar */
var lcEq303=null;
(function(){try{
__EQ__
 var sbc=null;async function sb(){if(sbc)return sbc;try{var r=await fetch('drive.json?t='+Date.now(),{cache:'no-store'});var j=await r.json();sbc=j&&j.sb}catch(e){}return sbc}
 lcEq303=lcEquipePush({quem:'Débora',v:'v303',chave:function(){return GK},sb:sb,abrir:function(){try{carregar()}catch(e){}}});
 window.lcEquipe303=lcEq303;
 function poe(){try{if(document.getElementById('eqpush'))return;var c=lcEq303.card();c.style.margin='10px auto';c.style.maxWidth='900px';document.body.appendChild(c)}catch(e){}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',poe);else setTimeout(poe,1500);
}catch(e){console.error('ret303',e)}})();
