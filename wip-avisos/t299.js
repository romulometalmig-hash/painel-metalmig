const {chromium}=require('playwright');const fs=require('fs');
const DJ=JSON.parse(fs.readFileSync('/home/claude/painel-metalmig/drive.json','utf8'));DJ.push=['*'];
(async()=>{const b=await chromium.launch();
// ---- representante
{const c=await b.newContext({viewport:{width:480,height:900},serviceWorkers:'block'});
const calls=[];
await c.route('**/drive.json*',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(DJ)}));
await c.route('https://script.google.com/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true}'}));
await c.route('https://*.supabase.co/**',async r=>{const u=r.request().url();calls.push(u.replace(/^https:\/\/[^/]+/,'')+' '+(r.request().postData()||'').slice(0,400));r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:'{"ok":true}'})});
await c.addInitScript(`(()=>{try{
 let perm='default';
 window.Notification=function(){};Notification.requestPermission=async()=>{perm='granted';return 'granted'};Object.defineProperty(Notification,'permission',{get:()=>perm});
 window.PushManager=function(){};
 const fake={endpoint:'https://push.example/abc',toJSON(){return{endpoint:this.endpoint,keys:{p256dh:'P',auth:'A'}}}};
 const reg={pushManager:{getSubscription:async()=>null,subscribe:async(o)=>{window.__subOpt=o;return fake}}};
 Object.defineProperty(navigator,'serviceWorker',{value:{ready:Promise.resolve(reg),register:async()=>reg,getRegistrations:async()=>[],addEventListener(){}},configurable:true});
}catch(e){}})()`);
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('http://localhost:8765/rep-02467fe1.html',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1500);try{await p.fill('#i','2026');await p.click('#ok')}catch(e){}
for(let i=0;i<40;i++){await p.waitForTimeout(1000);if(await p.evaluate(()=>!!document.getElementById('dgpush')).catch(()=>false))break}
console.log('REP card:',await p.evaluate(()=>(document.getElementById('dgpush')||{innerText:'(sem card)'}).innerText.replace(/\n+/g,' | ')));
await p.click('#dgpush [data-a=ok]');await p.waitForTimeout(2500);
console.log('REP depois:',await p.evaluate(()=>({card:!!document.getElementById('dgpush'),toast:(document.getElementById('dgpush_t')||{}).textContent,key:window.__subOpt&&window.__subOpt.applicationServerKey&&window.__subOpt.applicationServerKey.length})));
console.log('REP supabase:',calls);console.log('errs',errs);await c.close()}
// ---- gestor
{const c=await b.newContext({viewport:{width:480,height:900},serviceWorkers:'block'});const calls=[];
await c.route('**/drive.json*',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(DJ)}));
await c.route('https://script.google.com/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true}'}));
await c.route('https://*.supabase.co/**',async r=>{const u=r.request().url();calls.push(u.replace(/^https:\/\/[^/]+/,'')+' '+(r.request().postData()||'').slice(0,300));r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:'{"ok":true,"enviados":1}'})});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('http://localhost:8765/g-36ba00ab23.html',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1500);await p.fill('#i','2026');await p.click('#ok');
for(let i=0;i<40;i++){await p.waitForTimeout(1000);if(await p.evaluate(()=>typeof NX_VER!=='undefined'&&!!window.lcPushAviso).catch(()=>false))break}
await p.waitForTimeout(2500);
await p.evaluate(()=>{localStorage.setItem('metalmig_bkp_drvcfg',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('metalmig_bkp_drvcfg')||'{}'),{push:['*']})));lcPushAviso(20002,'rep');lcPushAviso(20002,'rep');lcPushAviso(20002,'rep')});
await p.waitForTimeout(7500);
console.log('GESTOR:',calls,await p.evaluate(()=>({ver:NX_VER,toast:(document.getElementById('dgpush_t')||{}).textContent})));console.log('errs',errs);await c.close()}
await b.close()})();
