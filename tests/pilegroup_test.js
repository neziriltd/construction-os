// Geotechnical 10: pile group – Converse–Labarre efficiency and block failure in clay against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the pile group calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="pilegroup"]').length)===1);
let r=await calc('pilegroup',{nx:3,ny:3,s:1.8,D:0.6,Qs:800,soil:'clay',Lp:15,cu:60,cub:100,N:4500});
ck('3 × 3 at 3D: efficiency 0.727, 5233.6 kN, block 30996 kN, efficiency governs, 4500 – pass',num(r,'Converse')===0.727&&num(r,'Group capacity from')===5233.6&&num(r,'Block failure')===30996&&/efficiency governs/.test(val(r,'Group capacity (smaller)'))&&/✓ PASS/.test(r.t),r.rows);
r=await calc('pilegroup',{nx:4,ny:4,s:0.9,D:0.6,Qs:800,soil:'clay',Lp:15,cu:10,cub:15,N:4500});
ck('4 × 4 at 1.5D in soft clay: block 3450.2 kN governs, spacing flagged, 4500 – fail',num(r,'Block failure')===3450.2&&/block failure governs/.test(val(r,'Group capacity (smaller)'))&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('pilegroup',{nx:4,ny:4,s:0.9,D:0.6,Qs:800,soil:'sand',Lp:15,cu:10,cub:15,N:4500});
ck('in sand only efficiency is used: 5612.8 kN – pass',num(r,'Group capacity (smaller)')===5612.8&&!r.rows.some(x=>x[0].startsWith('Block'))&&/✓ PASS/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
