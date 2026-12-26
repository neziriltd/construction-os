// Structural 19: snow drift at a roof step and a parapet (EN 1991-1-3 recommended values) against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const S0={type:'step',sk:0.5,h:3,b1:10,b2:6,a:0,g:2,Ce:1,Ct:1};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the snow drift calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="snowdrift"]').length)===1);
let r=await calc('snowdrift',S0);
ck('3 m step, roofs 10 + 6 m, sk 0.5: μw 2.667, μ2 2.667, peak 1.333 kN/m², 0.400 away, ls 6 m',num(r,'μw')===2.667&&num(r,'μ2 at the step')===2.667&&num(r,'Peak snow')===1.333&&num(r,'Snow load away')===0.4&&num(r,'Drift length')===6,r.rows);
r=await calc('snowdrift',{...S0,h:1.5,a:40});
ck('1.5 m step under a 40° roof: μw capped 4.0, μs 0.267, μ2 4.267, peak 2.133, ls 5 m minimum',num(r,'μw')===4&&num(r,'μs')===0.267&&num(r,'μ2 at the step')===4.267&&num(r,'Peak snow')===2.133&&num(r,'Drift length')===5,r.rows);
r=await calc('snowdrift',{...S0,type:'proj',h:1});
ck('1 m parapet: μ2 capped 2.0, peak 1.000, ls 5 m',num(r,'μ2 at the parapet')===2&&num(r,'Peak snow')===1&&num(r,'Drift length')===5,r.rows);
ck('the national annex caution is shown',await p.evaluate(()=>/National Annex/.test(document.querySelector('#cl_out').innerText)),'');
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
