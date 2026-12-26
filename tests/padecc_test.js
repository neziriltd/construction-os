// Structural 8: pad footing with eccentric load – corner pressures, uplift peak and sliding – against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the eccentric pad calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="padecc"]').length)===1);
let r=await calc('padecc',{N:800,Mx:120,My:0,H:40,L:3,B:2.5,t:0.6,ds:0.4,gs:18,qa:200,mu:0.45});
ck('3 × 2.5 m pad: weight 166.5 kN, V 966.5 kN, eL 0.124 m, pressures 160.9 / 96.9 kPa',num(r,'Pad and soil')===166.5&&num(r,'Total vertical')===966.5&&val(r,'Corner pressures')==='160.9 / 96.9 kPa'&&/Yes/.test(val(r,'Bearing within')),r.rows);
ck('sliding 0.45 × 966.5 / 40 = 10.87',num(r,'Sliding factor')===10.87,r.rows);
r=await calc('padecc',{Mx:500});ck('500 kNm: eL 0.517 > L/6, contact 2.95 m, peak 262.3 kPa – over 200',num(r,'Peak pressure')===262.3&&/contact length 2\.95 m/.test(r.rows.map(x=>x[0]).join())&&/No/.test(val(r,'Bearing within')),r.rows);
r=await calc('padecc',{Mx:120,My:80});ck('moments both ways: corners 186.5 / 71.3 kPa',val(r,'Corner pressures')==='186.5 / 71.3 kPa',r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
