// Structural 13–14: EC8 lateral force method and thermal actions against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the seismic calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="seismic"]').length)===1);
let r=await calc('seismic',{agR:0.15,gI:1,gt:'C',q:3.9,Ct:'0.075',H:15,floors:'400, 400, 400, 400, 300',hs:3});
ck('15 m concrete frame, ground C: T1 0.572 s on the plateau, Sd 1.085 m/s²',num(r,'Fundamental period')===0.572&&/^1\.085/.test(val(r,'Design spectrum')),r.rows);
ck('1900 t, λ 0.85: base shear 1751.9 kN (9.40% of weight)',num(r,'Total mass')===1900&&num(r,'Correction')===0.85&&num(r,'Base shear Fb')===1751.9&&num(r,'Base shear / weight')===9.4,r.rows);
ck('storey forces 127.4 / 254.8 / 382.2 / 509.6 / 477.8 kN',[1,2,3,4,5].map(i=>num(r,'Storey '+i+' force')).join()==='127.4,254.8,382.2,509.6,477.8',r.rows);
r=await calc('seismic',{Ct:'0.050',H:40});ck('40 m other structure: T1 0.795 s past TC, Sd 0.818 m/s²',num(r,'Fundamental period')===0.795&&/^0\.818/.test(val(r,'Design spectrum')),r.rows);
r=await calc('thermal',{mat:'steel',L:40,A:53.8,T0:10,Tmax:45,Tmin:-15,joint:25});
ck('40 m steel, +35/−25 K: movement 16.8 / 12.0 mm, restrained 88.2 / 63.0 N/mm², 475 / 339 kN, 25 mm joint enough',val(r,'Free expansion')==='16.8 / 12.0 mm'&&val(r,'Stress if fully')==='88.2 / 63.0 N/mm²'&&val(r,'Force if fully')==='475 / 339 kN'&&/Enough/.test(val(r,'Joint gap')),r.rows);
r=await calc('thermal',{mat:'conc',L:30,joint:10});ck('30 m concrete: 10.5 mm expansion – a 10 mm joint is too small',val(r,'Free expansion').startsWith('10.5')&&/Too small/.test(val(r,'Joint gap')),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
