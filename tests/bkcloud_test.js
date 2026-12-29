// Cloud-only backups: the app never asks to save a backup to this phone/computer; the backup screen shows the automatic
// cloud copy (or says plainly that cloud storage still has to be linked), and "Back up now" runs in the cloud.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
let dl=0;p.on('download',()=>dl++);
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(13000);
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
try{
const pop=await run(()=>{const s=document.querySelector('#sheetWrap:not(.hidden)');return s?s.textContent.slice(0,200):''});
ck('no "your backup is due – save to this computer" popup, ever',!/backup is due|to this (phone|computer)/i.test(pop),pop);
ck('nothing was downloaded to the device',dl===0,dl);
const cfg=await run(async()=>{const c=clone(Store.c());c.backup=Object.assign({},c.backup||{},{dest:'device'});await Store.putCfg(c);return bkCfg().dest});
ck('an old "This phone / computer" setting is read as the cloud',cfg==='cloud',cfg);
const api=await run(async()=>{const r=await fetch('/api/backups',{credentials:'same-origin'});return {s:r.status,j:await r.json()}});
ck('the server reports its cloud backups (no storage linked on this test server)',api.s===200&&api.j.bucket===null,api);
const k0=await run(async()=>{const r=await fetch('/api/backups',{credentials:'same-origin'});return (await r.json()).keep});
ck('backups are kept without limit by default',k0===0,k0);
const k1=await run(async()=>{const a=await fetch('/api/backups/keep',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({days:90})});const b=await fetch('/api/backups/keep',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({days:3})});const c=await fetch('/api/backups/keep',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({days:0})});const g=await (await fetch('/api/backups',{credentials:'same-origin'})).json();return {a:a.status,b:b.status,c:c.status,keep:g.keep}});
ck('the owner can set 90 days, 3 days is refused, and unlimited can be set back',k1.a===200&&k1.b===400&&k1.c===200&&k1.keep===0,k1);
await run(()=>go('backup'));await p.waitForTimeout(1500);
const S=await run(()=>{const s=document.querySelector('#sheet');return {card:!!s.querySelector('.bkcloud'),t:s.textContent,dev:[...s.querySelectorAll('[data-act=bkDest]')].map(x=>x.textContent)}});
ck('backup screen shows the cloud status first',S.card,S.t.slice(0,300));
ck('it says plainly that cloud storage has to be linked (owner step), nothing goes to a device',/waiting for storage/i.test(S.t)&&/BACKUP/.test(S.t)&&/nothing is saved to any device/i.test(S.t),S.t.slice(0,500));
ck('no "This phone / computer" destination offered',!S.dev.some(x=>/phone|computer/i.test(x))&&!/This phone \/ computer/.test(S.t),S.dev);
const now=await run(async()=>{let m='';const t0=window.toast;window.toast=x=>{m=String(x)};try{await bkRun()}catch(e){m=e.message}window.toast=t0;return m});
ck('"Back up now" goes to the cloud and explains the missing storage honestly',/R2 bucket/i.test(now),now);
ck('still nothing downloaded',dl===0,dl);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
