// Civil 7: local site grid Helmert fit against an exact known transformation (scale 0.9999, rotation 15°).
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const CPS='A, 100, 100, 562315.704, 182018.462\nB, 300, 100, 562508.869, 182070.221\nC, 300, 250, 562470.050, 182215.095\nD, 100, 250, 562276.885, 182163.337';
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the site grid calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="sitegrid"]').length)===1);
let r=await calc('sitegrid',{cps:CPS,pts:'P1, 200, 175',dir:'fwd'});
ck('fit recovers scale 0.9999 and rotation 15°',near(num(r,'Scale factor'),0.9999,0.000005)&&near(parseFloat(val(r,'Rotation')),15,0.0005),r.rows);
const p1=val(r,'P1 on the national grid').match(/E ([\d.]+)\s+N ([\d.]+)/);ck('site point 200, 175 → E 562392.877 N 182116.779 (±3 mm)',p1&&near(+p1[1],562392.877,0.003)&&near(+p1[2],182116.779,0.003),r.rows.slice(-2));
ck('residuals under 3 mm on good control',r.rows.filter(x=>x[0].startsWith('Residual')).every(x=>x[1].split(' / ').every(v=>Math.abs(parseFloat(v))<3)),r.rows);
r=await calc('sitegrid',{cps:CPS,pts:'Q, 562392.877, 182116.779',dir:'inv'});const q=val(r,'Q on the site grid').match(/E ([\d.]+)\s+N ([\d.]+)/);ck('and back again: 200.000, 175.000 (±3 mm)',q&&near(+q[1],200,0.003)&&near(+q[2],175,0.003),r.rows.slice(-1));
r=await calc('sitegrid',{cps:CPS.replace('562470.050','562470.250'),pts:''});ck('a wrong control point shows up as large residuals (RMS over 50 mm)',parseFloat(val(r,'RMS'))>50,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
