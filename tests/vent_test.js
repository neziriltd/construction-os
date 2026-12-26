// Mechanical 5: ventilation rate – air changes, per person and CO2 dilution – against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the ventilation calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="ventrate"]').length)===1);
let r=await calc('ventrate',{A:60,H:2.7,ach:2,ppl:8,pp:10,pa:0,G:0.005,cmax:1000,cout:420});
ck('162 m³ room: 2 ach = 90.0 l/s, 8 people = 80.0 l/s, CO₂ 1000 ppm = 69.0 l/s – air changes govern',num(r,'By air changes')===90&&num(r,'By occupants')===80&&num(r,'To hold CO₂')===69&&num(r,'Fresh air needed')===90&&val(r,'Governed by')==='air changes',r.rows);
ck('at 90 l/s the room holds 864 ppm CO₂',num(r,'Steady CO₂')===864,r.rows);
r=await calc('ventrate',{ppl:20});ck('20 people: 200 l/s per person governs, CO₂ 920 ppm',num(r,'Fresh air needed')===200&&val(r,'Governed by')==='per person / per m²'&&num(r,'Steady CO₂')===920,r.rows);
r=await calc('ventrate',{ppl:20,pp:5,cmax:800});ck('20 people at 5 l/s with an 800 ppm limit: CO₂ governs at 263.2 l/s',num(r,'Fresh air needed')===263.2&&val(r,'Governed by')==='CO₂ limit',r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
