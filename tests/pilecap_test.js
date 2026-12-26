// Structural 15: pile caps (truss method and shear) against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the pile cap calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="pilecap"]').length)===1);
let r=await calc('pilecap',{np:'4',N:3000,s:1800,phi:600,c:450,h:900,cov:75,edge:150,fck:32,fyk:500});
ck('4 piles, 3000 kN: d 809, cap 2700 square, tie 834 kN, As 1919 mm² per tie',num(r,'Effective depth')===809&&val(r,'Cap plan size')==='2700 × 2700 mm'&&num(r,'Tie force')===834&&num(r,'Tension steel')===1919,r.rows);
ck('shear: av 495 mm, β 0.306, 459 ≤ VRd,c 792 kN – adequate',val(r,'av and reduction')==='495 mm, 0.306'&&val(r,'β·VEd')==='459 / 792 kN'&&/adequate/.test(val(r,'Result'))&&!/not/.test(val(r,'Result')),r.rows);
r=await calc('pilecap',{np:'2',N:1500});ck('2 piles, 1500 kN: same tie 834 kN; shear 229 ≤ 266 kN',num(r,'Tie force')===834&&val(r,'β·VEd')==='229 / 266 kN',r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
