// Civil 15: culvert schedule – Manning capacity, depth, proportion full and velocity, checked independently.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const r=await calc('culvsched',{});
ck('C1 Ø600 at 1 in 200: full-bore 0.434 m³/s',/^1 in 200 · full 0\.434 m³\/s/.test(val(r,'Culvert C1 (Ø600, 18.0 m)')||''),r.rows);
ck('C2 box 1500×900 at 1 in 400 carries 1.20 m³/s at 525 mm deep (58 %), 1.52 m/s',/^525 mm deep \(58 % full\) · 1\.52 m\/s/.test(val(r,'  at 1.200 m³/s')||val(r,'at 1.200 m³/s')||''),r.rows);
ck('C3 Ø450 at 1 in 2500 cannot carry 0.35 m³/s (about 0.06 m³/s) and is flagged',/C3: design flow 0\.350 m³\/s is more than the barrel can carry \(0\.06\d m³\/s\)/.test(r.t),r.t.slice(-500));
ck('a culvert that rises is refused',/rises 50 mm/.test((await calc('culvsched',{list:'X, pipe, 300, 10, 10.00, 10.05, 0.01, 0.013'})).t));
const lo=await calc('culvsched',{list:'L, pipe, 900, 30, 10.00, 9.97, 0.02, 0.013'});ck('a slow flow is flagged below the self-cleansing velocity',/velocity 0\.\d\d m\/s below 0\.75 m\/s/.test(lo.t),lo.t.slice(-300));
ck('the greatest flow of a pipe is a little more than full-bore',await p.evaluate(()=>{const c={t:'pipe',D:0.6};const C=CIV15.cap(c,0.005,0.013);return C.Qmax>C.Qfull&&C.Qmax/C.Qfull<1.1&&C.yQmax>0.9*0.6}));
ck('the schedule is drawn with a check for each culvert',await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return !!s&&/Culvert schedule/.test(s.textContent)}));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
