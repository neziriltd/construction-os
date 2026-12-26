// Structural 21: sway stability αcr, shear-building modal analysis (checked against numpy eigenvalues) and SDOF harmonic response.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the three calculators are on the page once',await p.evaluate(()=>['swaystab','modal','sdof'].every(k=>document.querySelectorAll('#main [data-k="'+k+'"]').length===1)));
let r=await calc('swaystab',{H:50,V:2000,h:4000,d:8});ck('αcr 12.50 – first order',num(r,'αcr')===12.5&&/first-order/.test(val(r,'Approach'))&&/✓ PASS/.test(r.t),r.rows);
r=await calc('swaystab',{H:50,V:2000,h:4000,d:25});ck('αcr 4.00 – amplify by 1.333',num(r,'αcr')===4&&num(r,'Sway amplifier')===1.333,r.rows);
r=await calc('swaystab',{H:50,V:2000,h:4000,d:40});ck('αcr 2.50 – second order, fail',num(r,'αcr')===2.5&&/second-order/.test(val(r,'Approach'))&&/✗ FAIL/.test(r.t),r.rows);
r=await calc('modal',{st:'10, 10000\n10, 10000'});
ck('2 storeys: 3.111 Hz and 8.143 Hz, mode 1 shape 0.618, 1.000, 94.7 %',val(r,'Mode 1 frequency').startsWith('3.111 Hz / 0.321 s')&&val(r,'Mode 1 shape').startsWith('0.618, 1.000')&&num(r,'Mode 1 effective')===94.7&&val(r,'Mode 2 frequency').startsWith('8.143 Hz')&&num(r,'Mode 2 effective')===5.3,r.rows);
r=await calc('modal',{st:'20, 40000\n15, 30000\n10, 20000'});
ck('3 storeys match numpy: 3.636 / 8.365 / 11.856 Hz, mode 1 shape 0.372, 0.739, 1.000, 86.3 %',val(r,'Mode 1 frequency').startsWith('3.636 Hz')&&val(r,'Mode 2 frequency').startsWith('8.365 Hz')&&val(r,'Mode 3 frequency').startsWith('11.856 Hz')&&val(r,'Mode 1 shape').startsWith('0.372, 0.739, 1.000')&&num(r,'Mode 1 effective')===86.3,r.rows);
r=await calc('sdof',{m:2,k:500,z:0.05,f:2,F:1});
ck('2 t on 500 kN/m: fn 2.516 Hz, r 0.795, DAF 2.654, amplitude 5.308 mm, phase 12.2°',num(r,'Natural frequency')===2.516&&num(r,'Frequency ratio')===0.795&&num(r,'Dynamic amplification')===2.654&&num(r,'Steady dynamic')===5.308&&num(r,'Phase lag')===12.2,r.rows);
r=await calc('sdof',{m:2,k:500,z:0.05,f:2.5,F:1});ck('near resonance is flagged',/✗ FAIL/.test(r.t)&&/resonance/.test(val(r,'Note')),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
