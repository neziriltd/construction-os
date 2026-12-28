// Civil 14: manhole schedule – depths, drops, backdrops, backfalls, gradients and cover, checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const r=await calc('mhsched',{});
ck('pipe gradients from inverts: P1 1 in 200, P4 1 in 250',/fall 150 mm · 1 in 200/.test(val(r,'Pipe P1')||'')&&/fall 100 mm · 1 in 250/.test(val(r,'Pipe P4')||''),r.rows);
ck('S2 depth 12.300 − 10.990 = 1.310 m',/^depth 1\.310 m · lowest invert 10\.990/.test(val(r,'Manhole S2')||''),r.rows);
ck('S3 has two pipes in and drops of 40 and 600 mm',/in P2, P3/.test(val(r,'Manhole S3')||'')&&val(r,'Drop from P2 at S3')==='40 mm'&&val(r,'Drop from P3 at S3')==='600 mm',r.rows);
ck('600 mm drop is not more than the 600 mm threshold: no backdrop',!/backdrop needed/.test(r.t),r.t.slice(0,300));
ck('cover 12.100 − 11.400 − 0.150 = 0.55 m at S3 is flagged under 0.9 m',/pipe P3: cover 0\.55 m at its downstream end \(S3\) is less than 0\.90 m/.test(r.t),r.t.slice(-600));
ck('a pipe naming a manhole not in the list is flagged',/pipe P3 names S5, which is not in the manhole list/.test(r.t));
const r2=await calc('mhsched',{bd:500});ck('with a 500 mm threshold the 600 mm drop needs a backdrop',/S3: drop of 600 mm from pipe P3 – backdrop needed/.test(r2.t),r2.t.slice(-500));
const r3=await calc('mhsched',{mh:'A, 10.0\nB, 10.0\nC, 10.0\nD, 10.0',pp:'P1, A, B, 150, 9.0, 8.9, 20\nP2, B, C, 150, 8.95, 8.9, 20\nP3, C, D, 150, 8.80, 8.85, 20'});
ck('backfall through a manhole and a rising pipe are both flagged',/B: outgoing invert is 50 mm above incoming pipe P1 \(backfall\)/.test(r3.t)&&/pipe P3 does not fall from C to D/.test(r3.t),r3.t.slice(-600));
ck('the schedule is drawn',await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return !!s&&/Manhole schedule/.test(s.textContent)}));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
