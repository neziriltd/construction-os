// Mechanical 4: cooling load – sensible and latent, SHR and supply air – against a hand calculation.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the cooling load calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="coolload"]').length)===1);
let r=await calc('coolload',{A:50,ppl:6,ps:75,pl:55,lt:8,eq:15,sol:900,fab:250,fa:60,dT:7,dw:2,sup:8});
ck('fresh air 60 l/s: sensible 507 W, latent 353 W',val(r,'Fresh air sensible')==='507 / 353 W',r.rows);
ck('sensible 3257 W, latent 683 W, total 3.94 kW (79 W/m²), SHR 0.83',num(r,'Total sensible')===3257&&num(r,'Total latent')===683&&num(r,'Total cooling')===3.94&&num(r,'Load per m²')===79&&num(r,'Sensible heat ratio')===0.83,r.rows);
ck('supply air for the room sensible load at 8 K: 285 l/s',num(r,'Supply air')===285,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
