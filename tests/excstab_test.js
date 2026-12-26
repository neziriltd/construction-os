// Geotechnical 7: excavation stability – Taylor vertical cut in clay and safe batter in sand against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the excavation stability calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="excstab"]').length)===1);
let r=await calc('excstab',{soil:'clay',H:3,g:19,cu:40,q:10,F:1.3});
ck('clay cu 40, 3 m, 10 kPa: F 2.29, critical depth 7.54 m, cracks 4.21 m, adequate',num(r,'Factor of safety')===2.29&&num(r,'Critical depth')===7.54&&num(r,'Tension crack')===4.21&&/✓ PASS/.test(r.t),r.rows);
r=await calc('excstab',{soil:'clay',H:4,g:19,cu:20,q:10,F:1.3});
ck('soft clay cu 20, 4 m: F 0.89 – not adequate',num(r,'Factor of safety')===0.89&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('excstab',{soil:'gran',H:3,phi:35,gs:20,F:1.3});
ck('sand φ 35, F 1.3: dry batter 28.3° (1.86 : 1), seepage 15.3° (3.64 : 1)',val(r,'Steepest batter – dry').startsWith('28.3° (1.86 : 1)')&&val(r,'Steepest batter – water').startsWith('15.3° (3.64 : 1)'),r.rows);
ck('batter plan widths 5.57 / 10.93 m for 3 m',val(r,'Plan width').startsWith('5.57 / 10.93'),r.rows);
ck('the page says it is not a temporary works design',await p.evaluate(()=>/not a temporary works design/.test(document.querySelector('#cl_out').innerText)),'');
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
