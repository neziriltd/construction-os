// MEP 4: pump selection from catalogue curves – duty, operating point and power by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
const CAT='P-A 40-160, 0:24, 3:22, 6:18, 9:12, 62, 640\nP-B 50-160, 0:28, 4:26, 8:22, 12:15, 68, 780\nP-C 50-200, 0:38, 5:36, 10:31, 15:22, 70, 1150\nP-D 32-125, 0:16, 2:15, 4:12, 6:8, 55, 420';
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* duty 6 l/s at 20 m + 5 % = 21 m; P-B: 24 m at 6 l/s (between 4:26 and 8:22). System H = 8 + 12(Q/6)²; pump H = 30 − Q →
   Q²/3 + Q − 22 = 0 → Q = 6.76 l/s, H = 23.2 m; P = 9.81 × 0.00676 × 23.24 ÷ 0.68 = 2.27 kW */
let r=await calc('pumpsel',{qd:6,hd:20,hs:8,mg:5,ov:30,cat:CAT});
ck('P-B suits: 24.0 m at the duty, runs at 6.76 l/s and 23.2 m, 2.27 kW',val(r,'1. P-B 50-160')==='head at duty 24.0 m · runs at 6.76 l/s, 23.2 m · 2.27 kW · £780'&&/Suggested: P-B 50-160/.test(r.t),r.rows);
ck('P-A too small, P-C too big, P-D too small – each with the reason',val(r,'P-A 40-160 – not suitable')==='head 18.0 m – short of 21.0 m'&&val(r,'P-C 50-200 – not suitable')==='head 35.0 m – more than 30 % oversize'&&/P-D 32-125 – not suitable/.test(r.t),r.rows);
r=await calc('pumpsel',{qd:6,hd:20,hs:8,mg:5,ov:80,cat:CAT});
ck('with 80 % oversize allowed P-C also suits and the lower-power pump is ranked first',/1\. P-B/.test(r.rows.map(x=>x[0]).join('|'))&&/2\. P-C 50-200/.test(r.rows.map(x=>x[0]).join('|')),r.rows);
r=await calc('pumpsel',{qd:20,hd:20,hs:8,mg:5,ov:30,cat:CAT});
ck('a duty beyond every curve finds no pump and says so',/No pump in the list meets the duty/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
