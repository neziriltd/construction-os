// Mechanical 2: radiator sizing at real temperatures and heat source size, against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('both calculators are on the page once',await p.evaluate(()=>['radsize','boiler'].every(k=>document.querySelectorAll('#main [data-k="'+k+'"]').length===1)));
let r=await calc('radsize',{Q:1200,tf:55,tr:45,ti:21,n:1.3});
ck('1200 W at 55/45 °C into 21 °C: ΔT 29 K, factor 0.493, needs 2436 W at ΔT50, 103.2 kg/h',num(r,'Mean water')===29&&num(r,'Correction')===0.493&&num(r,'Radiator output needed')===2436&&/^103\.2 kg\/h/.test(val(r,'Water flow')),r.rows);
r=await calc('radsize',{Q:800,tf:75,tr:65});ck('800 W at 75/65 °C: ΔT 49 K, needs 821 W',num(r,'Mean water')===49&&num(r,'Radiator output needed')===821,r.rows);
r=await calc('radsize',{tf:40,tr:45});ck('return hotter than flow is refused',/flow > return/.test(r.rows.map(x=>x[0]).join()),r.rows);
r=await calc('boiler',{rooms:9.5,dhw:2,pipe:5,pre:10});ck('9.5 kW rooms + 5% pipes + 10% heat-up + 2 kW hot water = 12.97 kW',num(r,'Heat source output')===12.97,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
