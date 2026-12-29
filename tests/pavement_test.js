// CIVIL 23: flexible pavement design checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* Σ1.02^i (20 yr) = 24.297; T = 365×800×24.297×3.5/10⁶ = 24.83 msa; between 10 (170) and 30 (210) on log scale → 203.1 → 205 mm; CBR 4 → 350 capping + 150 sub-base */
let r=await calc('pavement',{pcv:800,pg:2,pyr:20,pwf:3.5,pcbr:4});
ck('24.83 msa, 350 capping, 150 sub-base, 205 asphalt, 705 total',val(r,'Design traffic')==='24.83 msa'&&val(r,'Capping')==='350 mm'&&val(r,'Sub-base')==='150 mm'&&val(r,'Asphalt')==='205 mm'&&val(r,'Total')==='705 mm',r.rows);
/* no growth: 365×100×10×1.2/10⁶ = 0.438 msa → below chart → 100 mm; CBR 20 → no capping, 150 sub-base */
r=await calc('pavement',{pcv:100,pg:0,pyr:10,pwf:1.2,pcbr:20});
ck('light road on good ground: 0.44 msa, no capping, 100 mm asphalt',val(r,'Design traffic')==='0.44 msa'&&val(r,'Capping')==='none'&&val(r,'Asphalt')==='100 mm',r.rows);
r=await calc('pavement',{pcv:20000,pg:3,pyr:40,pwf:4,pcbr:2});
ck('traffic beyond the chart and soft subgrade are flagged',/beyond the chart/.test(r.t)&&/below CBR 2.5/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
