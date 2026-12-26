// Structural 10: lateral-torsional buckling (EC3 6.3.2.2) against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the LTB calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="ltb"]').length)===1);
let r=await calc('ltb',{L:6,C1:1.13,Iz:1452,It:37.1,Iw:0.312,Wy:1283,fy:355,curve:'b',gm1:1,M:250});
ck('6 m, C1 1.13: Mcr 226.4 kNm, λLT 1.418, χLT 0.374, Mb,Rd 170.4 kNm – 250 kNm fails',num(r,'Elastic critical')===226.4&&num(r,'Slenderness')===1.418&&num(r,'Reduction')===0.374&&num(r,'Buckling resistance')===170.4&&/Over/.test(val(r,'Result')),r.rows);
r=await calc('ltb',{C1:1.0});ck('uniform moment C1 1.0: Mcr 200.3, Mb,Rd 154.6 kNm',num(r,'Elastic critical')===200.3&&num(r,'Buckling resistance')===154.6,r.rows);
r=await calc('ltb',{L:2,C1:1.13});ck('restraints at 2 m: Mcr 1357.1, χLT 0.847, Mb,Rd 385.9 – passes',num(r,'Elastic critical')===1357.1&&num(r,'Reduction')===0.847&&num(r,'Buckling resistance')===385.9&&/MEd ≤/.test(val(r,'Result')),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
