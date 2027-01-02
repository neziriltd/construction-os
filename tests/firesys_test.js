// Fire alarm: cause and effect matrix checks and standby battery sizing.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);return {rows}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('both fire alarm tools are on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="fcause"]').length===1&&document.querySelectorAll('#main [data-k="fbatt"]').length===1));
let r=await calc('fcause',{});
ck('the demo matrix: Z4 opens the stair vent after 30 s and Z3 shuts the gas',/Smoke vent in stair \(after 30 s\)/.test(val(r,'Z4'))&&/Gas valve shut/.test(val(r,'Z3'))&&!/Gas/.test(val(r,'Z1')),r.rows);
r=await calc('fcause',{zones:'Z1 Office\nZ2 Store',fx:'Sounders = Z1\nAHU shutdown = Z2 Z9'});
ck('a zone with no alarm and an unknown zone are both flagged',/no alarm/.test(JSON.stringify(r.rows.find(x=>x[0].startsWith('Z2'))))&&/^Z9/.test(val(r,'Effect "AHU shutdown" names unknown')),r.rows);
r=await calc('fbatt',{I1:0.35,I2:2.2,T1:24,T2:0.5,D:1.75,k:1.25});
ck('battery: 8.40 + 1.93 Ah × 1.25 = 12.91 Ah, 17 Ah fitted',near(num(r,'Capacity needed'),12.91,0.005)&&/^17 Ah/.test(val(r,'Battery to fit')),r.rows);
r=await calc('fbatt',{I1:3});ck('too big for every size given is flagged',/none of the sizes/.test(val(r,'Battery to fit')),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
