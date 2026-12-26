// Electrical 3: point-by-point illuminance and uniformity against an independent implementation and the I0/h² check.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the point-by-point calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="ptlight"]').length)===1);
let r=await calc('ptlight',{W:6,L:8,nx:2,ny:3,hm:2.1,I0:1200,n:1,mf:0.8,Ereq:300,Ureq:0.6});
ck('6 × 8 m, 2 × 3 luminaires: Eav 234 lx, min/max 98 / 325, uniformity 0.42 – too dark',num(r,'Average illuminance')===234&&val(r,'Minimum / maximum')==='98 / 325 lx'&&num(r,'Uniformity')===0.42&&/Too dark/.test(val(r,'Result')),r.rows);
r=await calc('ptlight',{nx:3,ny:4});ck('3 × 4 luminaires: Eav 448 lx, uniformity 0.47 – too uneven for 0.6',num(r,'Average illuminance')===448&&num(r,'Uniformity')===0.47&&/Too uneven/.test(val(r,'Result')),r.rows);
const one=await p.evaluate(()=>{const c=CL_BY.ptlight;const r=c.run({W:0.001,L:0.001,nx:1,ny:1,hm:2.1,I0:1200,n:1,mf:1,Ereq:0,Ureq:0});return parseFloat(r.rows.find(x=>x[0].startsWith('Average'))[1])});
ck('directly under one luminaire E = I0/h² = 272 lx',one===272,one);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
