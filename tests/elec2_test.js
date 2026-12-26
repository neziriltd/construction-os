// Electrical 2: circuit design (Ib ≤ In ≤ Iz, voltage drop) and adiabatic cpc size against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('both calculators are on the page once',await p.evaluate(()=>['circuit','cpc'].every(k=>document.querySelectorAll('#main [data-k="'+k+'"]').length===1)));
let r=await calc('circuit',{ph:'1',P:7.2,pf:1,div:1,It:47,Ca:1,Cg:1,Ci:1,fuse:'mcb',mv:7.3,L:20,lim:5});
ck('7.2 kW single-phase: Ib 31.3 A, 32 A device, Iz 47 A – passes',num(r,'Design current')===31.3&&num(r,'Protective device')===32&&num(r,'Derated capacity')===47&&/Yes/.test(val(r,'Ib ≤ In ≤ Iz')),r.rows);
ck('voltage drop 7.3 × 31.3 × 20 m = 4.57 V (1.99%)',val(r,'Voltage drop')==='4.57 V (1.99%)'&&/Yes/.test(val(r,'Within')),r.rows);
r=await calc('circuit',{ph:'3',P:30,pf:0.85,It:60,Cg:0.8});
ck('30 kW three-phase at pf 0.85: Ib 50.9 A, 63 A device, Iz 60 × 0.8 = 48 A – fails',num(r,'Design current')===50.9&&num(r,'Protective device')===63&&num(r,'Derated capacity')===48&&/No/.test(val(r,'Ib ≤ In ≤ Iz')),r.rows);
r=await calc('circuit',{ph:'1',P:4,pf:1,It:27,Cg:1,fuse:'rew'});
ck('BS 3036 fuse: Iz = 27 × 0.725 = 19.6 A < 20 A device – fails',num(r,'Derated capacity')===19.6&&num(r,'Protective device')===20&&/No/.test(val(r,'Ib ≤ In ≤ Iz')),r.rows);
r=await calc('cpc',{U0:230,Zs:0.8,t:0.1,k:'115',S:2.5});
ck('Zs 0.8 Ω, 0.1 s, k 115: I 288 A, S 0.79 mm² – 2.5 mm² is large enough',num(r,'Fault current')===288&&num(r,'Minimum cpc')===0.79&&num(r,'Smallest standard')===1&&/Large enough/.test(val(r,'Result')),r.rows);
r=await calc('cpc',{Zs:0.1,t:0.4,S:10});
ck('Zs 0.1 Ω, 0.4 s: I 2300 A, S 12.65 mm², next 16 – 10 mm² too small',num(r,'Fault current')===2300&&num(r,'Minimum cpc')===12.65&&num(r,'Smallest standard')===16&&/Too small/.test(val(r,'Result')),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
