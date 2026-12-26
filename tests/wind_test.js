// Structural 3: wind to EN 1991-1-4 (recommended values) against an independent hand calculation.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the wind calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="wind"]').length)===1);
let r=await calc('wind',{vb0:26,cdir:1,cseason:1,ter:'II',h:10,b:20,d:10,rho:1.226});
ck('terrain II, 10 m, 26 m/s: qp 0.975 kN/m², ce 2.352',num(r,'Peak velocity pressure')===0.975&&num(r,'Exposure factor')===2.352,r.rows);
ck('h/d = 1: cpe +0.80 / −0.50, net 1.267 kN/m², force on 20 × 10 m = 253.4 kN',val(r,'cpe windward')==='0.80 / -0.50'&&num(r,'Net pressure')===1.267&&num(r,'Total horizontal force')===253.4,r.rows);
r=await calc('wind',{ter:'IV',h:6,b:30,d:15});ck('terrain IV, 6 m (below zmin 10 m): qp 0.487, ce 1.176; h/d 0.4 gives cpe +0.72 / −0.34 and 93.0 kN',num(r,'Peak velocity pressure')===0.487&&num(r,'Exposure factor')===1.176&&val(r,'cpe windward')==='0.72 / -0.34'&&num(r,'Total horizontal force')===93.0&&/z = 10\.0 m/.test(r.rows.map(x=>x[0]).join()),r.rows);
r=await calc('wind',{ter:'0',h:30,b:10,d:10});ck('sea exposure, 30 m tall: qp 1.506, ce 3.635, h/d 3 gives cpe −0.60 leeward, 632.7 kN',num(r,'Peak velocity pressure')===1.506&&num(r,'Exposure factor')===3.635&&val(r,'cpe windward')==='0.80 / -0.60'&&num(r,'Total horizontal force')===632.7,r.rows);
ck('the working says it uses recommended values and to use the National Annex',/recommended values/.test(r.t)&&/National Annex/.test(r.t),r.t.slice(-250));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
