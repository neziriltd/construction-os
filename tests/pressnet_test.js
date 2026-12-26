// Civil 10: pressure network (Hazen–Williams, Newton–Raphson) against hand values and an independent scipy solution.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const DEMO={res:'R1, 60',jn:'A, 0, 20\nB, 10, 22\nC, 15, 18',pp:'P1, R1, A, 500, 250, 120\nP2, A, B, 400, 150, 120\nP3, A, C, 400, 150, 120\nP4, B, C, 300, 100, 120',pmin:15};
const row=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:''};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the pressure network calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="pressnet"]').length)===1);
let r=await calc('pressnet',{res:'R1, 50',jn:'A, 20, 10',pp:'P1, R1, A, 1000, 200, 120',pmin:15});
ck('one 200 mm pipe, 1 km, 20 l/s: loss 2.72 m, head 47.28 m, pressure 37.28 m',/loss 2.72 m/.test(row(r,'P1'))&&/head 47.28 m · pressure 37.28 m/.test(row(r,'Node A')),r.rows);
r=await calc('pressnet',{res:'R1, 50',jn:'A, 0, 0\nB, 20, 0',pp:'P0, R1, A, 1, 1000, 150\nP1, A, B, 500, 150, 120\nP2, A, B, 500, 150, 120',pmin:15});
ck('two equal parallel pipes share 20 l/s: 10 l/s each, loss 1.53 m',/^10.00 l\/s/.test(row(r,'P1'))&&/^10.00 l\/s/.test(row(r,'P2'))&&/loss 1.53 m/.test(row(r,'P1')),r.rows);
r=await calc('pressnet',DEMO);
ck('looped demo matches scipy: 25.00 / 11.93 / 13.07 / 1.93 l/s',row(r,'P1').startsWith('25.00 l/s')&&row(r,'P2').startsWith('11.93 l/s')&&row(r,'P3').startsWith('13.07 l/s')&&row(r,'P4').startsWith('1.93 l/s'),r.rows);
ck('node pressures 39.31 / 35.61 / 39.29 m, pass at 15 m',/pressure 39.31/.test(row(r,'Node A'))&&/pressure 35.61/.test(row(r,'Node B'))&&/pressure 39.29/.test(row(r,'Node C'))&&/✓ PASS/.test(r.t),r.rows);
r=await calc('pressnet',{...DEMO,pmin:36});ck('a minimum of 36 m flags node B',/✗ FAIL/.test(r.t)&&/1 node/.test(row(r,'Result')),r.rows);
r=await calc('pressnet',{...DEMO,pp:'P1, R1, X, 500, 250, 120'});ck('a pipe to an unknown node is refused',/not listed: P1/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
