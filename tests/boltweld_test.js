// Structural 20: bolt group and fillet welds under eccentric shear (EC3-1-8) against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const BG={nr:3,nc:2,p1:70,p2:60,V:150,e:100,d:'20',gr:'8.8',t:10,fu:410,e1:40,e2:40};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('both connection calculators are on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="boltgrp"]').length===1&&document.querySelectorAll('#main [data-k="filletw"]').length===1));
let r=await calc('boltgrp',BG);
ck('6 × M20 8.8, 150 kN at 100 mm: Σr² 25000, worst bolt 60.11 kN, Fv 94.08, Fb 84.21, utilisation 0.71 – pass',num(r,'Polar')===25000&&num(r,'Worst bolt')===60.11&&num(r,'Bolt shear')===94.08&&num(r,'Bearing resistance')===84.21&&num(r,'Utilisation')===0.71&&/✓ PASS/.test(r.t),r.rows);
r=await calc('boltgrp',{...BG,V:220});ck('220 kN: worst bolt 88.16 kN over 84.21 – fail',num(r,'Worst bolt')===88.16&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('filletw',{L:200,b:10,V:150,e:100,s:6,fu:410,bw:'0.85'});
ck('6 mm welds, 2 × 200 mm, 150 kN at 100 mm: Fw 0.936 kN/mm, worst 1.197 – fail',num(r,'Resistance per mm')===0.936&&num(r,'Worst force')===1.197&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('filletw',{L:200,b:10,V:150,e:100,s:8,fu:410,bw:'0.85'});
ck('8 mm welds: Fw 1.248 kN/mm, utilisation 0.96 – pass',num(r,'Resistance per mm')===1.248&&num(r,'Utilisation')===0.96&&/✓ PASS/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
