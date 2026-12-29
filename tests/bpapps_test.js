// Ownership Phase 4: the Platform blueprint lists every application with its status worked out from repository evidence
// (blueprint.json from tools/blueprint.js); owner overrides (Failed / Blocked / Deprecated, developer, release, issues) are kept.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(6000);
try{
const j=await p.evaluate(async()=>(await fetch('/blueprint.json')).json());const ids=await p.evaluate(()=>Object.keys(APPS).sort());
ck('the register holds exactly the applications in the app (none missing, none extra)',JSON.stringify(j.apps.map(a=>a.id).sort())===JSON.stringify(ids),[j.apps.length,ids.length]);
ck('every application has a status from the nine',j.apps.every(a=>['Planned','In Development','Partially Complete','Testing','Verified','Deployed','Failed','Blocked','Deprecated'].includes(a.status)));
const cos=j.apps.find(a=>a.id==='cos');ck('an application with its own release check is Deployed and names the check',cos&&cos.status==='Deployed'&&cos.ci.includes('orgs_test'),cos);
const cad=j.apps.find(a=>a.id==='engcad');ck('an engineering app counts its register items and lists what is left',cad&&cad.eng.y>50&&cad.status==='Partially Complete'&&cad.missing.length===cad.eng.p+cad.eng.n,cad&&cad.eng);
await p.evaluate(()=>{try{closeSheet()}catch(e){}go('blueprint')});await p.waitForTimeout(2500);
let t=await p.evaluate(()=>document.querySelector('#main').innerText);ck('Platform blueprint opens with the Applications register and keeps the document requirements',/Applications/.test(t)&&/Deployed/.test(t)&&/Requirements from your documents/.test(t),t.slice(0,400));
await p.evaluate(()=>{H.bpAEd({dataset:{id:'cos'}})});await p.waitForTimeout(400);await p.evaluate(()=>{$('#bpa_s').value='Blocked';$('#bpa_d').value='A. Developer';$('#bpa_r').value='Construction-OS 2027';$('#bpa_i').value='Waiting for partner approval';return H.bpASave({dataset:{id:'cos'}})});await p.waitForTimeout(1200);
const o=await p.evaluate(()=>(Store.c().bpOv||{})['app:cos']);ck('owner override saved',o&&o.s==='Blocked'&&o.dev==='A. Developer'&&o.rel==='Construction-OS 2027',o);
t=await p.evaluate(()=>document.querySelector('#main').innerText);ck('…and shown as set by the owner',/Blocked \(set by you\)/.test(t)&&/A\. Developer/.test(t));
await p.evaluate(()=>{LS.set('bpAF','Blocked');render(true)});await p.waitForTimeout(400);const rows=await p.evaluate(()=>document.querySelectorAll('.tbl tr').length-1);ck('filter by status',rows===1,rows);
await p.evaluate(()=>LS.set('bpAF',''));
const st=await p.evaluate(async()=>(await fetch('/api/status')).json());ck('the server reports its live build (empty on the test server)',st.build&&typeof st.build.commit==='string',st.build);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
