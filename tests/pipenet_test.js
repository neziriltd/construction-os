// Civil 11: gravity pipe network – rational method flows added down branches, Colebrook–White capacity, time of flow.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const NET='1.0, 1.2, 60, 150, 225, 0.30, 0\n2.0, 1.2, 45, 120, 225, 0.25, 0\n1.2, OUT, 80, 200, 300, 0.10, 0';
const row=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:''};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the pipe network calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="pipenet"]').length)===1);
let r=await calc('pipenet',{pp:NET,i:50,C:0.9,ks:0.6,vmin:0.75,te:4});
ck('225 at 1:150: Q 37.5 / cap 42.2 l/s, v 1.06 m/s',/^A 0.30 ha · Q 37.5 \/ cap 42.2 l\/s · v 1.06 m\/s/.test(row(r,'Pipe 1.0')),r.rows);
ck('225 at 1:120: cap 47.3 l/s, v 1.19 m/s',/cap 47.3 l\/s · v 1.19 m\/s/.test(row(r,'Pipe 2.0')),r.rows);
ck('300 at 1:200 takes both branches: 0.65 ha, Q 81.3 over cap 78.1, time 6.1 min – fail',/^A 0.65 ha · Q 81.3 \/ cap 78.1 l\/s · v 1.10 m\/s · t 6.1 min/.test(row(r,'Pipe 1.2'))&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('pipenet',{pp:NET.replace('1.2, OUT, 80, 200, 300','1.2, OUT, 80, 150, 300'),i:50,C:0.9,ks:0.6,vmin:0.75,te:4});
ck('steepening the 300 to 1:150 gives capacity 90.3 l/s – pass, outfall 81.3 l/s',/cap 90.3 l\/s/.test(row(r,'Pipe 1.2'))&&row(r,'Outfall from 1.2').startsWith('81.3')&&/✓ PASS/.test(r.t),r.rows);
r=await calc('pipenet',{pp:'A, B, 10, 100, 150, 0.1, 0\nB, A, 10, 100, 150, 0.1, 0',i:50,C:0.9,ks:0.6,vmin:0.75,te:4});ck('a loop is refused',/loops back/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
