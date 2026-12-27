// Civil 12: as-built survey check against design points with tolerances – hand-calculated offsets.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const DES='P1, 1000.000, 2000.000, 10.000\nP2, 1010.000, 2000.000, 10.050\nP3, 1010.000, 2010.000, 10.100',ASB='P1, 1000.012, 1999.995, 10.004\nP2, 1010.031, 2000.010, 10.042\nP4, 1020.000, 2010.000, 10.200';
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the as-built calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="asbuilt"]').length)===1);
let r=await calc('asbuilt',{des:DES,asb:ASB,tp:25,tz:10});
ck('P1: dE 12.0, dN -5.0, plan 13.0, level +4.0 – within',/^dE 12.0 · dN -5.0 · plan 13.0 · level \+4.0/.test(val(r,'P1')),r.rows);
ck('P2: plan 32.6 over 25 mm, level -8.0',/plan 32.6 · level -8.0/.test(val(r,'P2')),r.rows);
ck('2 checked, 1 within; worst 32.6 / 8.0 mm; P3 not surveyed, P4 has no design – fail',val(r,'Points checked').startsWith('2 / 1')&&val(r,'Largest').startsWith('32.6 / 8.0')&&val(r,'Design points not surveyed').startsWith('P3')&&val(r,'Surveyed points with no').startsWith('P4')&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('asbuilt',{des:DES,asb:ASB+'\nP3, 1010.000, 2010.000, 10.100',tp:40,tz:10});ck('with 40 mm plan tolerance and P3 surveyed exactly, all 3 within – pass',val(r,'Points checked').startsWith('3 / 3')&&/✓ PASS/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
