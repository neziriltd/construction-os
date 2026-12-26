// Geotechnical 8: groundwater – dewatering flow (equivalent well, Sichardt, Dupuit–Thiem) against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the dewatering calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="dewater"]').length)===1);
let r=await calc('dewater',{aq:'unc',k:0.0001,H:10,D:6,s:4,L:20,B:10,qw:3});
ck('unconfined 20 × 10 m, k 1e-4, 4 m drawdown: re 7.98 m, R0 120 m, 7.25 l/s (26.1 m³/h), 3 wells, 626 m³/day',num(r,'Equivalent radius')===7.98&&num(r,'Radius of influence')===120&&val(r,'Flow to pump').startsWith('7.25 l/s  (26.1 m³/h)')&&val(r,'Wells needed')==='3'&&num(r,'Water to discharge')===626,r.rows);
r=await calc('dewater',{aq:'con',k:0.0001,H:10,D:6,s:4,L:20,B:10,qw:3});
ck('confined 6 m thick: 5.43 l/s (19.6 m³/h), 2 wells',val(r,'Flow to pump').startsWith('5.43 l/s  (19.6 m³/h)')&&val(r,'Wells needed')==='2',r.rows);
r=await calc('dewater',{aq:'unc',k:0.0001,H:3,D:6,s:4,L:20,B:10,qw:3});ck('a drawdown deeper than the aquifer is refused',/less than the water table/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
