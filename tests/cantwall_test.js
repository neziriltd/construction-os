// Geotechnical 4: RC cantilever retaining wall stability against a hand calculation.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the cantilever wall calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="cantwall"]').length)===1);
let r=await calc('cantwall',{Ht:4,B:2.8,bt:0.6,ts:0.3,tb:0.4,g:19,phi:30,q:10,gc:25,mu:0.5,qa:150,Fot:2,Fsl:1.5});
ck('4 m wall: Ka 0.333, thrust 50.7 / 13.3 kN/m, Mo 94.2 kNm/m',num(r,'Ka')===0.333&&val(r,'Active thrust')==='50.7 / 13.3 kN/m'&&num(r,'Overturning moment')===94.2,r.rows);
ck('weights 27.0 / 28.0 / 130.0 kN/m, Mr 299.9: overturning 3.18 ✅, sliding 1.44 ❌',val(r,'Weight: stem')==='27.0 / 28.0 / 130.0 kN/m'&&num(r,'Restoring moment')===299.9&&val(r,'Overturning factor')==='3.18 ✅'&&val(r,'Sliding factor')==='1.44 ❌',r.rows);
ck('e 0.288 m inside the middle third: bearing 106.8 / 25.3 kPa – within 150',num(r,'Eccentricity')===0.288&&val(r,'Bearing pressure max')==='106.8 / 25.3 kPa'&&/Yes/.test(val(r,'Bearing within')),r.rows);
r=await calc('cantwall',{B:1.8,bt:0.3});ck('narrow 1.8 m base: e 0.643 outside B/6, peak 330.0 kPa, overturning 1.35 – fails',num(r,'Eccentricity')===0.643&&val(r,'Bearing pressure max')==='330.0 / 0.0 kPa'&&val(r,'Overturning factor')==='1.35 ❌'&&/No/.test(val(r,'Bearing within')),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
