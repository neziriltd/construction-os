// Structural 12: 2D frame/truss stiffness analysis against closed-form solutions (beams, truss, cantilever) and equilibrium.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the frame analysis is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="frame2d"]').length)===1);
let r=await calc('frame2d',{model:'N 1 0 0 pin\nN 2 5 0 rollx\nM 1 1 2 frame 210 50 8000\nW 1 -5'});
ck('simply supported 5 m, 5 kN/m: reactions 12.50, largest moment 15.63 kNm (wL²/8) at mid-span',val(r,'Node 1 reaction')==='0.00 / 12.50 kN / 0.00 kNm'&&/\/ 15\.63 kNm at 2\.50 m/.test(val(r,'Member 1 end moments')),r.rows);
r=await calc('frame2d',{model:'N 1 0 0 fix\nN 2 2.5 0 free\nN 3 5 0 fix\nM 1 1 2 frame 210 50 8000\nM 2 2 3 frame 210 50 8000\nW 1 -5\nW 2 -5'});
ck('fixed both ends: end moment −10.42 (wL²/12), mid-span +5.21 (wL²/24), mid deflection 0.48 mm (wL⁴/384EI)',/^start -10\.42, end 5\.21/.test(val(r,'Member 1 end moments'))&&/-0\.48 mm/.test(val(r,'Node 2 displacement')),r.rows);
r=await calc('frame2d',{model:'N 1 0 0 pin\nN 2 4 0 rollx\nN 3 2 2 free\nM 1 1 2 truss 210 10\nM 2 1 3 truss 210 10\nM 3 2 3 truss 210 10\nP 3 0 -10 0'});
ck('triangle truss with 10 kN at the apex: tie +5.00 tension, rafters 7.07 compression',val(r,'Member 1 (truss')==='5.00 kN tension'&&val(r,'Member 2 (truss')==='-7.07 kN compression'&&val(r,'Member 3 (truss')==='-7.07 kN compression',r.rows);
r=await calc('frame2d',{model:'N 1 0 0 fix\nN 2 3 0 free\nM 1 1 2 frame 210 50 8000\nP 2 0 -10 0'});
ck('cantilever 3 m, 10 kN at the tip: deflection 5.36 mm (PL³/3EI), root moment 30.00 kNm',/-5\.36 mm/.test(val(r,'Node 2 displacement'))&&val(r,'Node 1 reaction')==='0.00 / 10.00 kN / 30.00 kNm',r.rows);
r=await calc('frame2d',{model:await p.evaluate(()=>F2_DEMO)});r.svg=await p.evaluate(()=>!!document.querySelector('#cl_out svg line'));
ck('portal frame example: reactions balance the 10 kN sideways and 90 kN of load, with a drawing',val(r,'Check: Σ reactions')==='-10.00 / 90.00 kN'&&r.svg,r.rows.slice(-3));
r=await calc('frame2d',{model:'N 1 0 0 free\nN 2 3 0 free\nM 1 1 2 frame 210 50 8000\nP 2 0 -10 0'});ck('an unsupported structure is refused as a mechanism',/mechanism/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
