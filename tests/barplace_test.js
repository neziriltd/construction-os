// Structural 22: bar placement and bends (EC2 8.2, 8.3) against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const B0={b:300,c:30,dl:10,phi:20,n:4,dg:20,s:150,sr:1,fck:30,acc:0.85};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the bar placement calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="barplace"]').length)===1);
let r=await calc('barplace',B0);
ck('300 wide, 4 H20: 220 mm available, min gap 25, 5 fit, gap 46.7 – pass',num(r,'Width available')===220&&num(r,'Minimum clear')===25&&val(r,'Most bars')==='5'&&num(r,'Clear gap')===46.7&&/✓ PASS/.test(r.t),r.rows);
ck('H20 at 150: mandrel 7φ 140, crushing 308, use 308 (15.4φ)',num(r,'Minimum mandrel')===140&&num(r,'Mandrel to avoid')===308&&val(r,'Mandrel diameter to use').startsWith('308 (15.4φ)'),r.rows);
r=await calc('barplace',{...B0,n:6});ck('6 H20 do not fit – fail',/✗ FAIL/.test(r.t)&&/too many bars/.test(val(r,'Result')),r.rows);
r=await calc('barplace',{...B0,phi:12,n:3,dg:10,s:200,sr:0.5});ck('H12 half-stressed at 200: min gap 20, 7 fit, mandrel 4φ 48, crushing 75 governs',num(r,'Minimum clear')===20&&val(r,'Most bars')==='7'&&num(r,'Minimum mandrel')===48&&num(r,'Mandrel to avoid')===75,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
