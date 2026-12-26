// Structural 18: masonry wall – EC6 Annex G vertical resistance and concentrated load bearing against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const W={t:100,h:2600,rho:'0.75',fk:4,gm:2.5,em:0,ei:0,N:80,bl:0,bw:100,a1:0,P:0};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the masonry calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="masonry"]').length)===1);
let r=await calc('masonry',W);
ck('100 mm block, 2.6 m, ρ 0.75, fk 4: slenderness 19.5, Φm 0.641, Φi 0.900, NRd 102.5 kN/m ≥ 80 – pass',val(r,'Effective height').startsWith('1950 mm / 19.5')&&val(r,'Φ mid-height').startsWith('0.641 / 0.900')&&num(r,'Vertical resistance')===102.5&&/✓ PASS/.test(r.t),r.rows);
r=await calc('masonry',{...W,rho:'1.0',em:15,ei:20});
ck('timber floor, 15 mm eccentricity: slenderness 26, Φm 0.220, Φi 0.600, NRd 35.1 < 80 – fail',val(r,'Effective height').startsWith('2600 mm / 26.0')&&val(r,'Φ mid-height').startsWith('0.220 / 0.600')&&num(r,'Vertical resistance')===35.1&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('masonry',{...W,bl:200,bw:100,a1:0,P:30});
ck('200 × 100 bearing at the wall end: β 1.250, NRdc 40.0 kN ≥ 30',num(r,'Bearing enhancement')===1.25&&num(r,'Concentrated resistance')===40&&/✓ PASS/.test(r.t),r.rows);
r=await calc('masonry',{...W,bl:200,bw:100,a1:500,P:45});
ck('bearing 500 mm from the end: β 1.346 (capped at 1.25 + a1/2hc), NRdc 43.1 kN < 45 – fail',num(r,'Bearing enhancement')===1.346&&num(r,'Concentrated resistance')===43.1&&/✗ FAIL/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
