// CIVIL 24: roundabout entry capacity checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const GEO='arm, v, e, l, r, phi, D\nA, 3.65, 7.5, 25, 30, 30, 50\nB, 3.65, 7.0, 20, 25, 35, 50\nC, 3.65, 7.5, 25, 30, 30, 50\nD, 3.5, 6.5, 15, 20, 40, 50';
const OD='x, A, B, C, D\nA, 0, 250, 500, 150\nB, 200, 0, 300, 250\nC, 450, 200, 0, 200\nD, 150, 200, 250, 0';
/* Arm A by hand: S = 0.2464, x2 = 6.229, F = 1887.4, tD = 1.3655, fc = 0.6440, k = 1.0163; Qc = C→B 200 + D→B 200 + D→C 250 = 650; Qe = 1.0163 × (1887.4 − 418.6) = 1493 */
let r=await calc('roundabout',{rbg:GEO,rbo:OD,rbl:0.85});
ck('arm A: demand 900, circulating 650, capacity 1493, RFC 0.60',r.rows.some(([l,v])=>l==='Arm A: demand 900, circulating 650'&&v==='capacity 1493 pcu/h · RFC 0.60'),r.rows);
ck('all arms within 0.85',/Every arm within the RFC limit/.test(r.t),r.rows);
r=await calc('roundabout',{rbg:GEO,rbo:OD.replace('D, 150, 200, 250, 0','D, 500, 600, 400, 0'),rbl:0.85});
ck('a heavy arm D (1500 pcu/h) is flagged over the limit',/At least one arm is over/.test(r.t),r.rows);
r=await calc('roundabout',{rbg:GEO,rbo:'x, A, B\nA, 0, 1',rbl:0.85});
ck('a table that does not match the arms is refused',/square turning table/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
