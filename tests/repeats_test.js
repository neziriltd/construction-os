// Survey: repeated readings – mean, spread and outlier rejection.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);return {rows}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the repeated readings calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="repeats"]').length)===1);
let r=await calc('repeats',{rule:'chauv'});
ck('Chauvenet rejects 25.431 and keeps 5, mean 25.4134',val(r,'Readings kept')==='5'&&/25.4310/.test(val(r,'Rejected'))&&near(num(r,'Mean'),25.4134,0.00005),r.rows);
r=await calc('repeats',{rule:'none'});ck('keeping every reading: mean 25.4163 and spread over the limit',near(num(r,'Mean'),25.4163,0.00005)&&/over/.test(val(r,'Spread')),r.rows);
r=await calc('repeats',{txt:'10, 12',rule:'none',tol:0,dp:3});ck('two readings: s = 1.414 and standard error 1.000',near(num(r,'Standard deviation'),1.414,0.0005)&&near(num(r,'Standard error'),1,0.0005),r.rows);
r=await calc('repeats',{txt:'5'});ck('one reading is not enough',/at least two/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
