// Mechanical 3: duct pressure loss (Darcy–Weisbach, Colebrook) and fan power against an independent calculation.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the duct calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="ductdp"]').length)===1);
let r=await calc('ductdp',{Q:0.5,shape:'round',D:315,L:30,eps:0.15,K:2.5,rho:1.2,mu:1.81e-5,eta:60});
ck('0.5 m³/s in 315 mm: 6.42 m/s, Re 133990, f 0.0195',num(r,'Air velocity')===6.42&&num(r,'Reynolds')===133990&&num(r,'Friction factor')===0.0195,r.rows);
ck('1.53 Pa/m, 45.9 Pa over 30 m, fittings 61.7 Pa, total 107.6 Pa, fan 90 W',val(r,'Friction loss')==='1.53 Pa/m – 45.9 Pa'&&num(r,'Fitting losses')===61.7&&num(r,'Total pressure loss')===107.6&&num(r,'Fan absorbed power')===90,r.rows);
r=await calc('ductdp',{shape:'rect',a:400,b:250});
ck('400 × 250 rectangular: De 343.3 mm, 5.00 m/s, 0.86 Pa/m, total 63.3 Pa, fan 53 W',num(r,'Equivalent diameter')===343.3&&num(r,'Air velocity')===5&&val(r,'Friction loss')==='0.86 Pa/m – 25.8 Pa'&&num(r,'Total pressure loss')===63.3&&num(r,'Fan absorbed power')===53,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
