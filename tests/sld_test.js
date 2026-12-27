// Electrical 6: single-line diagram drawn from the board list – boxes, feeds and error reporting.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const SL='MSB, SUPPLY, 400, 4c 240mm² SWA\nDB-L1, MSB, 100, 4c 35mm² SWA\nDB-L2, MSB, 100, 4c 35mm² SWA\nWelfare cabin, DB-L1, 63, 3c 16mm² SWA\nTower crane, MSB, 125, 4c 50mm² SWA\nSite lighting, DB-L2, 32, 3c 6mm² SWA';
const svg=()=>p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return s?{box:s.querySelectorAll('rect.sld-box').length,feeds:s.querySelectorAll('path').length,txt:s.textContent}:null});
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the single-line diagram is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="sld"]').length)===1);
let r=await calc('sld',{L:SL});let S=await svg();
ck('6 items over 3 levels, all reached – pass',val(r,'Items drawn')==='6'&&val(r,'Levels')==='3'&&/✓ PASS/.test(r.t),r.rows);
ck('diagram: supply plus 6 boxes, 6 feeds, ratings and cables shown',S&&S.box===7&&S.feeds===6&&/400A/.test(S.txt)&&/Tower crane/.test(S.txt)&&/3c 6mm/.test(S.txt),S);
r=await calc('sld',{L:SL+'\nPump, DB-X, 20, 3c 2.5mm²'});ck('an item fed from an unlisted board is reported – fail',/Pump/.test(val(r,'Fed from a board')||'')&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('sld',{L:'A, B, 10, x\nB, A, 10, y'});ck('a loop is reported',r.rows.some(x=>/loop or not reached/.test(x[0])),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
