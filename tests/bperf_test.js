// Architecture 15: daylight factor, annual heating energy and reverberation time, checked against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* 5 × 4 × 2.4 m living room: A = 2(20 + 12 + 9.6) = 83.2 m²; ADF = 0.7 × 2.4 × 80 ÷ (83.2 × 0.75) = 2.15 % ≥ 1.5 %; depth 5/4 + 5/2.1 = 3.63 ≤ 4.00 */
let r=await calc('adf',{room:'living',dl:5,dw:4,dh:2.4,Aw:2.4,dt:0.7,th:80,dr:0.5,hw:2.1});
ck('ADF 2.15 % for the living room, depth check 3.63 ≤ 4.00',val(r,'Average daylight factor')==='2.15 %'&&val(r,'Room depth check')==='3.63 ≤ 4.00'&&/Enough daylight/.test(r.t),r.rows);
r=await calc('adf',{room:'kitchen',dl:7,dw:3,dh:2.4,Aw:1.2,dt:0.7,th:60,dr:0.5,hw:2.1});
ck('a small window in a deep kitchen fails both checks',/Not enough daylight/.test(r.t)&&/too deep/.test(r.t),r.rows);
/* UA 66.4 + y 0.05 × 266 = 13.3 + 0.33 × 0.5 × 360 = 59.4 → 139.1 W/K; × 2200 × 24 / 1000 = 7344 kWh; − 2500 = 4844; ÷ 0.9 = 5383 */
r=await calc('annualheat',{hv:360,ach:0.5,hr:0,tb:0.05,dd:2200,gains:2500,eff:90});
ck('heat loss 139.1 W/K, 7344 kWh before gains, 4844 after, 5383 kWh delivered',val(r,'Heat loss coefficient')==='139.1 W/K'&&val(r,'Annual heating need before')==='7344 kWh'&&val(r,'Annual heating need after')==='4844 kWh'&&val(r,'Delivered')==='5383 kWh',r.rows);
r=await calc('annualheat',{hr:80});
ck('80 % heat recovery cuts the ventilation loss to 11.9 W/K',val(r,'Ventilation')==='11.9 W/K',r.rows);
/* A = 15 + 35 + 2.4 + 2.16 + 0.2 + 5 = 59.76; Sabine 0.161 × 150 ÷ 59.76 = 0.40 s */
r=await calc('reverb',{rv:150,surf:'Floor carpet, 50, 0.3\nCeiling tiles, 50, 0.7\nWalls plaster, 80, 0.03\nWindows, 12, 0.18\nDoor, 2, 0.1',extra:5,tmax:0.8});
ck('reverberation time 0.40 s by Sabine, within 0.8 s',val(r,'Reverberation time – Sabine')==='0.40 s'&&/Within 0\.80 s/.test(r.t),r.rows);
r=await calc('reverb',{surf:'Floor, 50, 0.02\nCeiling, 50, 0.02\nWalls, 80, 0.03',extra:0,tmax:0.8});
ck('a hard room is flagged with the absorption to add',/More than 0\.80 s – add about \d+\.\d m² sabins/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
