// MEP 3: sprinkler first sizing checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* OH1: 5 mm/min over 72 m² = 360 l/min; 12 m²/head → 6 heads; remote head 60 l/min, (60/80)² = 0.56 bar;
   friction 6.05e5 × 60 × 360^1.85 ÷ (120^1.85 × 65^4.87) = 0.41 bar; lift 8 m = 0.78 bar; pump 360 l/min at 1.76 bar; tank 21.6 m³ */
let r=await calc('sprinkler',{hz:'OH1',cov:12,kf:80,pd:65,pl:60,pc:120,lift:8});
ck('OH1: 6 heads, remote head 60 l/min at 0.56 bar',val(r,'Heads operating')==='6'&&val(r,'Flow at the most remote head')==='60.0 l/min'&&val(r,'Pressure at the most remote head')==='0.56 bar',r.rows);
ck('friction 0.41 bar, pump 360 l/min at 1.76 bar, tank 21.6 m³',val(r,'Friction in the supply pipe')==='0.41 bar'&&val(r,'Pump duty')==='360 l/min at 1.76 bar'&&val(r,'Tank for 60 min')==='21.6 m³',r.rows);
r=await calc('sprinkler',{hz:'OH3',cov:12,kf:80,pd:50,pl:60,pc:120,lift:8});
ck('OH3 (216 m²) through a 50 mm pipe: 1080 l/min at over 6 m/s is flagged',val(r,'Design flow')==='1080 l/min'&&/Velocity over 6 m\/s/.test(r.t),r.rows);
r=await calc('sprinkler',{hz:'LH',cov:25,kf:57,pd:50,pl:30,pc:120,lift:4});
ck('light hazard: 25 m² per head is more than 21 m² – flagged; 30-minute tank',/More than 21 m² per head/.test(r.t)&&/Tank for 30 min/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
