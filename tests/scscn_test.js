// Drainage: SCS curve number run-off, Kirpich time of concentration and unit hydrograph peak, checked against hand figures.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);return {rows}},{id,vals});
const num=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?parseFloat(x[1]):NaN};const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the curve number calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="scscn"]').length)===1);
let r=await calc('scscn',{A:50,CN:80,P:60,D:1,tcm:'kirpich',L:1000,sl:1});
ck('S = 63.5 mm and run-off depth 20.19 mm for CN 80 and 60 mm',near(num(r,'Potential retention'),63.5,0.05)&&near(num(r,'Run-off depth'),20.19,0.01),r.rows);
ck('run-off volume over 50 ha is about 10,096 m³',near(num(r,'Run-off volume'),10096,1),r.rows);
ck('Kirpich tc 23.4 min and peak 2.859 m³/s',near(num(r,'Time of concentration'),23.4,0.05)&&near(num(r,'Peak flow'),2.859,0.002),r.rows);
r=await calc('scscn',{P:10});ck('rain below the initial abstraction gives no run-off',num(r,'Run-off depth')===0,r.rows);
r=await calc('scscn',{tcm:'given',tc:60,D:2});ck('a typed-in tc of 60 min with a 2 h storm gives tp 1.6 h',near(num(r,'Time to peak'),1.6,0.001),r.rows);
r=await calc('scscn',{CN:0});ck('a curve number of 0 is refused',/curve number/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
