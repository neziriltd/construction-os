// Geotechnical 5: consolidation over time (Terzaghi) and elastic settlement (Steinbrenner) against hand values and the textbook square-footing factor.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('both settlement calculators are on the page once',await p.evaluate(()=>['settime','elastic'].every(k=>document.querySelectorAll('#main [data-k="'+k+'"]').length===1)));
let r=await calc('settime',{sf:80,H:6,dr:'double',cv:2,t:1,U:90});
ck('6 m clay, double drainage, cv 2 m²/yr, 1 year: Tv 0.2222, U 53.2%, 42.6 mm of 80',num(r,'Drainage path')===3&&num(r,'Time factor')===0.2222&&num(r,'Degree of consolidation')===53.2&&num(r,'Settlement reached')===42.6,r.rows);
ck('90% consolidation at Tv 0.848: 3.82 years',num(r,'Time to 90%')===3.82,r.rows);
r=await calc('settime',{dr:'single',t:1,U:90});ck('single drainage: d 6 m, Tv 0.0556, 90% takes 15.26 years',num(r,'Drainage path')===6&&num(r,'Time factor')===0.0556&&num(r,'Time to 90%')===15.26,r.rows);
r=await calc('elastic',{q:150,B:2,L:2,E:30,nu:0.3});ck('square footing: corner factor 0.561 (textbook 0.56; centre 1.12)',num(r,'Corner influence')===0.561,r.rows);
r=await calc('elastic',{q:150,B:2,L:3,E:30,nu:0.3});ck('2 × 3 m at 150 kPa on E 30 MPa: corner 6.2, centre 12.4, rigid 9.9 mm',num(r,'Settlement at a corner')===6.2&&num(r,'Settlement at the centre')===12.4&&num(r,'Settlement of a rigid')===9.9,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
