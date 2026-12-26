// Structural 17: composite beam – plastic moment with the neutral axis in slab, flange and web, and studs, against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const SEC={ha:453.4,bf:189.9,tf:12.7,tw:8.5,fy:355,fck:30,d:19,hs:100,fu:450};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the composite beam calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="compbeam"]').length)===1);
let r=await calc('compbeam',{...SEC,L:9,sp:3,w:80,hc:130});
ck('130 mm slab, 9 m: axis in the slab, Mpl 953.5 kNm ≥ 810, pass',/in the slab/.test(val(r,'Plastic neutral'))&&num(r,'Plastic moment')===953.5&&num(r,'Design moment')===810&&/✓ PASS/.test(r.t),r.rows);
ck('stud PRd 81.7 kN (81.7 / 83.1), 37 each half span (74)',val(r,'Stud resistance').startsWith('81.7 (81.7 / 83.1)')&&val(r,'Studs for full').startsWith('37 each half span (74 in all)'),r.rows);
r=await calc('compbeam',{...SEC,L:9,sp:1.5,w:80,hc:60});
ck('60 mm slab, 1.5 m: axis in the top flange, Mpl 718.8 kNm < 810 – fail',/top flange/.test(val(r,'Plastic neutral'))&&num(r,'Plastic moment')===718.8&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('compbeam',{...SEC,L:6,sp:0.5,w:80,hc:60});
ck('narrow slab: axis in the web, Mpl 624.9 kNm (SCI web formula)',/in the web/.test(val(r,'Plastic neutral'))&&num(r,'Plastic moment')===624.9,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
