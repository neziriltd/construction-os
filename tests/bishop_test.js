// Geotechnical 2: Bishop's simplified method – against the exact φ = 0 moment solution and an independent 4000-slice implementation.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the circular slip calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="bishop"]').length)===1);
let r=await calc('bishop',{H:8,beta:30,c:40,phi:0,g:19,ru:0,mode:'one',xc:4,yc:14,R:14.6,Fmin:1.3});
ck('undrained cu 40 kPa: F within 0.5% of the exact φ = 0 moment solution 1.934',near(num(r,'Factor of safety'),1.934,0.01),r.rows);
r=await calc('bishop',{c:10,phi:25,mode:'one',xc:4,yc:14,R:14.6});ck('c′ 10 kPa, φ′ 25°: F 1.694 (independent 4000-slice Bishop 1.694)',near(num(r,'Factor of safety'),1.694,0.004),r.rows);
r=await calc('bishop',{c:10,phi:25,ru:0.3,mode:'one',xc:4,yc:14,R:14.6});ck('with ru 0.3: F 1.267 – below 1.3',near(num(r,'Factor of safety'),1.267,0.004)&&/Below/.test(val(r,'Result')),r.rows);
r=await calc('bishop',{c:10,phi:25,ru:0,mode:'search'});ck('critical circle search finds a lower F (1.617) than the trial circle, through the toe',near(num(r,'Factor of safety'),1.617,0.004)&&/^0\.00 →/.test(val(r,'Slip from')),r.rows);
r=await calc('bishop',{c:0,phi:0});ck('no strength at all is refused',/some strength/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
