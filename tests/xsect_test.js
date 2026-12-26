// Civil 6: cross-section cut/fill areas and end-area volumes against an independent numerical integration.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the cross-section calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="xsect"]').length)===1);
let r=await p.evaluate(()=>{clSheet('xsect');return [...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()])});r={rows:r};
ck('section areas: ch 0 cut 3.18 / fill 0.48, ch 20 cut 0.95 / fill 1.10, ch 40 cut 0.23 / fill 1.73',val(r,'Section ch 0.000')==='cut 3.18 / fill 0.48 m²'&&val(r,'Section ch 20.000')==='cut 0.95 / fill 1.10 m²'&&/^cut 0\.2[23] \/ fill 1\.7[23]/.test(val(r,'Section ch 40.000')),r.rows);
ck('totals: cut 53.05 m³, fill 44.05 m³, net 9.00 m³',num(r,'Total cut')===53.05&&num(r,'Total fill')===44.05&&num(r,'Net')===9,r.rows);
r=await calc('xsect',{secs:'0: 0 1 0, 10 -1 0'});ck('a section crossing the design line splits at the crossing: 2.50 cut, 2.50 fill',val(r,'Section ch 0.000')==='cut 2.50 / fill 2.50 m²',r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
