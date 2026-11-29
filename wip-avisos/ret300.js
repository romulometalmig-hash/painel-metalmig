
/* v300 · aviso no celular do representante quando a retaguarda marca o pedido como digitado (sem cliente nem valor) */
function pushDig(rep){try{fetch('drive.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(c){var p=c&&c.push,sb=c&&c.sb;
 if(!sb||!sb.u||!sb.k||!Array.isArray(p)||!(p.indexOf('*')>=0||p.map(String).indexOf(String(rep))>=0))return;
 return fetch(sb.u.replace(/\/$/,'')+'/functions/v1/aviso-pedido',{method:'POST',headers:{'apikey':sb.k,'Authorization':'Bearer '+sb.k,'Content-Type':'application/json'},body:JSON.stringify({k:GK,rep:String(rep),tipo:'digitado'})}).then(function(r){return r.json()}).then(function(j){window.__lcPushPedLast=j})}).catch(function(e){window.__lcPushPedLast={ok:false,erro:String(e)}})}catch(e){}}
try{window.lcPushDig=pushDig}catch(e){}
