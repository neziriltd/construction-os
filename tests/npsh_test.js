// Mechanical 6: NPSH available against steam-table vapour pressures and densities.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the NPSH calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="npsh"]').length)===1);
let r=await calc('npsh',{pa:101.325,hs:2,hf:0.8,t:60,req:3,mar:0.5});
ck('60 °C water: density 983.2 kg/m³, vapour pressure 19.87 kPa (steam tables 19.9)',num(r,'Water density')===983.2&&num(r,'Vapour pressure')===19.87,r.rows);
ck('flooded suction +2 m, 0.8 m losses: NPSHa 9.65 m – no cavitation against 3.5 m',num(r,'NPSH available')===9.65&&/No cavitation/.test(val(r,'Result')),r.rows);
r=await calc('npsh',{hs:-1,hf:0.5,t:80,req:4,mar:0.5});ck('80 °C, lift 1 m: NPSHa 4.17 m – cavitation risk against 4.5 m',num(r,'NPSH available')===4.17&&/Cavitation risk/.test(val(r,'Result')),r.rows);
r=await calc('npsh',{t:120});ck('temperatures over 100 °C are refused',/1–100/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
