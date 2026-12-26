// Structural 16: raft strip on elastic ground (Winkler, Hetényi) against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the raft calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="raftwink"]').length)===1);
let r=await calc('raftwink',{P:500,b:1,h:0.3,L:12,E:30,k:20,qa:150});
ck('300 mm raft, 500 kN: 1/λ 1.92 m, λL 6.26 flexible, 6.52 mm, 130.4 kPa, 239.6 kNm, 250 kN, pass',num(r,'Characteristic')===1.92&&val(r,'λL').startsWith('6.26 – flexible')&&num(r,'Settlement')===6.52&&num(r,'Peak ground')===130.4&&num(r,'Moment')===239.6&&num(r,'Shear')===250&&/✓ PASS/.test(r.t),r.rows);
r=await calc('raftwink',{P:500,b:1,h:1.2,L:3,E:30,k:20,qa:150});
ck('1.2 m thick, 3 m long: λL 0.55 rigid, 166.7 kPa over 150 – fail, 8.33 mm',val(r,'λL').startsWith('0.55 – rigid')&&num(r,'Ground pressure (rigid')===166.7&&num(r,'Settlement (rigid)')===8.33&&/✗ FAIL/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
