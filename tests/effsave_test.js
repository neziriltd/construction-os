// Mechanical 8: equipment efficiency – energy, cost, carbon and payback, with a speed drive – against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the efficiency calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="effsave"]').length)===1);
let r=await calc('effsave',{P:15,e1:88,e2:93,h:4000,load:75,spd:100,tar:0.25,cf:0.207,cost:3000});
ck('15 kW at 75%, 4000 h: 51136 → 48387 kWh, 2749 kWh (5.4%) saved, £687/yr, 0.57 t, payback 4.4 years',num(r,'Energy now')===51136&&num(r,'Energy after')===48387&&val(r,'Energy saved')==='2749 (5.4%) kWh/yr'&&num(r,'Cost saved')===687&&num(r,'Carbon saved')===0.57&&num(r,'Simple payback')===4.4,r.rows);
r=await calc('effsave',{spd:80});ck('with a drive at 80% speed: 24774 kWh, 26362 kWh and £6591/yr saved, payback 0.5 years',num(r,'Energy after')===24774&&num(r,'Cost saved')===6591&&num(r,'Simple payback')===0.5,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
