// Electrical 4: containment fill and distribution board phase balance against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const CAB='10.5, 6\n13.2, 3\n7.8, 12',CC='Lighting 1, 2.0, 0.95, L1\nSockets 1, 4.6, 0.9, L1\nSockets 2, 4.6, 0.9, auto\nHeater, 3.0, 1, auto\nWelfare, 5.5, 0.95, auto\nLighting 2, 1.5, 0.95, L3';
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('both calculators are on the page once',await p.evaluate(()=>['contfill','dbload'].every(k=>document.querySelectorAll('#main [data-k="'+k+'"]').length===1)));
let r=await calc('contfill',{kind:'trunk',cab:CAB,w:100,h:50,d:32,sf:45,gap:0});
ck('21 cables in 100 × 50 trunking: 1503 mm², fill 30.1 % – pass',num(r,'Cables')===21&&num(r,'Cable area')===1503&&num(r,'Fill')===30.1&&/✓ PASS/.test(r.t),r.rows);
r=await calc('contfill',{kind:'cond',cab:CAB,w:100,h:50,d:32,sf:40,gap:0});
ck('in a 32 mm conduit: 186.9 % – fail, smallest Ø 69.2 mm',num(r,'Fill')===186.9&&/Ø 69.2/.test(val(r,'Smallest'))&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('contfill',{kind:'tray',cab:CAB,w:200,h:50,d:32,sf:45,gap:0});ck('on 200 mm tray one layer needs 196.2 mm – pass',num(r,'Width needed')===196.2&&/✓ PASS/.test(r.t),r.rows);
r=await calc('dbload',{cc:CC,U:230});
ck('phases 31.4 / 38.2 / 29.1 A, out-of-balance 16.2 %, neutral 11.7 A – fail',val(r,'L1 / L2 / L3').startsWith('31.4 / 38.2 / 29.1')&&num(r,'Out-of-balance')===16.2&&num(r,'Neutral')===11.7&&/✗ FAIL/.test(r.t),r.rows);
ck('auto circuits placed: Welfare and Heater on L2, Sockets 2 on L3',val(r,'Welfare (placed)').startsWith('L2')&&val(r,'Heater (placed)').startsWith('L2')&&val(r,'Sockets 2 (placed)').startsWith('L3'),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
