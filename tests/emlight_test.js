// Electrical 5: emergency lighting luminaire count against hand counts.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the emergency lighting calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="emlight"]').length)===1);
let r=await calc('emlight',{runs:'24\n18\n9',s:12,pts:8,L:30,W:18,sx:10,dur:3});
ck('runs 24, 18, 9 m at 12 m: 6 on the route, 8 points govern, open area 3 × 2 = 6, total 14',val(r,'Route luminaires to keep')==='6'&&val(r,'Route luminaires to use')==='8'&&val(r,'Open area grid')==='3 × 2 = 6'&&val(r,'Total')==='14',r.rows);
r=await calc('emlight',{runs:'60',s:12,pts:3,L:0,W:0,sx:10,dur:3});ck('one 60 m corridor: 6 luminaires, no open area',val(r,'Route luminaires to use')==='6'&&val(r,'Total')==='6',r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
