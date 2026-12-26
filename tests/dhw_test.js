// Mechanical 7: hot water mixing, heater power and draw-off against a hand calculation.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the hot water calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="dhwmix"]').length)===1);
let r=await calc('dhwmix',{q:9,tm:40,th:60,tc:10,min:8,eta:100});
ck('9 l/min shower at 40 °C from 60/10 °C: 60% hot – 5.40 / 3.60 l/min',num(r,'Hot water share')===60&&val(r,'Hot / cold flow')==='5.40 / 3.60 l/min',r.rows);
ck('instantaneous power 18.84 kW; 8 minutes uses 43.2 litres of stored hot water, 2.51 kWh',num(r,'Instantaneous heater')===18.84&&num(r,'Stored hot water')===43.2&&num(r,'Energy of the draw-off')===2.51,r.rows);
r=await calc('dhwmix',{tm:65});ck('a mixed temperature above the hot supply is refused',/hot > mixed > cold/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
