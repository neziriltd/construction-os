// Ownership Phase 6: system health history. Every request is counted, server errors become incidents, a broken request body is
// answered 400 (not a server error), only the owner/administrators see it, and incidents are resolved with a note (audited).
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
const bad=await own.request.post(U+'/api/people',{headers:{'content-type':'application/json'},data:'{not json'});ck('a broken request body is answered 400, not a server error',bad.status()===400,bad.status());
for(let i=0;i<5;i++)await O('get','/api/status');
await new Promise(r=>setTimeout(r,400));
const [s,h]=await O('get','/api/health');ck('the owner reads the health history',s===200&&h.day.requests>=6&&h.last24.length===24&&h.month&&h.week,h.day);
ck('a broken body is not counted as a server error',h.day.errors===0&&h.open===0,h.day);
ck('uptime is worked out from real traffic',h.day.uptime===100&&h.day.hoursSeen>=1,h.day);
ck('live checks include the database and a fresh backup',h.checks.database===true&&'backup' in h.checks&&'errorReports' in h.checks,h.checks);
const T=Date.now()%1e6;const [,mk]=await O('post','/api/people',{login:'hc'+T+'@t.co.uk',name:'Hal Crew',level:'crew'});const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:'hc'+T+'@t.co.uk',password:mk.password}});
ck('crew cannot see system health',(await J(await c.request.get(U+'/api/health')))[0]===403);
ck('an unknown incident cannot be resolved',(await O('post','/api/health/999999/resolve',{note:'x'}))[0]===404);
const p=await own.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(6500);
await p.evaluate(()=>{try{closeSheet()}catch(e){}go('syshealth')});await p.waitForTimeout(2500);const tx=await p.evaluate(()=>document.querySelector('#main').innerText);
ck('the screen shows uptime, the last 24 hours, live checks and incidents',/Uptime – 24 h/.test(tx)&&/Last 24 hours/.test(tx)&&/Live checks/.test(tx)&&/Incidents/.test(tx)&&/No incidents recorded/.test(tx),tx.slice(0,400));
ck('the bars chart is drawn',await p.evaluate(()=>document.querySelectorAll('#main svg rect').length===24));
ck('it is listed in the Ownership Centre',await p.evaluate(()=>!!APPS.syshealth&&SEC_V.syshealth==='Ownership Centre'));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
