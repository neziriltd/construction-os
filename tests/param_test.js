// Architecture 18: PARAMEDIT – façades, furniture, trees and grids redrawn in place from changed values.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async v=>{await p.waitForTimeout(200);await p.evaluate(v=>{const I=[...document.querySelectorAll('.d_in')];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act=dOk]').click()},v);await p.waitForTimeout(400)};
const vals=()=>p.evaluate(()=>[...document.querySelectorAll('.d_in')].map(i=>i.value));
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
await run(()=>{CADX.W.ents=[{t:'l',a:[0,-5000,100,-5000],ly:'0'}];CADX.typed('FACADE')});await fill([18000,'3600,3200,3200',1500,40,900,400,'0,0']);
await run(()=>{const X=CADX;X.C.sel.clear();X.C.sel.add(X.W.ents.findIndex(e=>e.win));X.typed('PARAMEDIT')});
const v=await vals();ck('PARAMEDIT opens the values the façade was made from',v[0]==='18000'&&v[1]==='3600,3200,3200'&&v[3]==='40',v);
await fill([12000,null,null,30,null,null,null]);
const F=await run(()=>{const E=CADX.W.ents;const fac=E.filter(e=>e.pk==='facade');return {win:fac.filter(e=>e.win).length,groups:[...new Set(fac.map(e=>e.pg))].length,other:E.filter(e=>!e.pk).length,po:fac[0].po.w}});
ck('the façade is redrawn 12 m wide (8 bays × 3 floors = 24 windows), the old one gone, other lines kept',F.win===24&&F.groups===1&&F.other===1&&F.po===12000,F);
const g=await run(()=>{const E=CADX.W.ents.filter(e=>e.win);let a=0;E.forEach(e=>{const p=e.p;a+=Math.abs((p[2]-p[0])*(p[5]-p[3]))});return a/1e6});
ck('glazing now 30 % of 12 × 10 m = 36.0 m²',Math.abs(g-36)<0.05,g);
ck('one undo brings the old façade back',await run(()=>{H.cadUndo();return CADX.W.ents.filter(e=>e.win).length===36}));
await run(()=>{CADX.W.ents=[];CADX.typed('FURNITURE')});await fill(['Single bed 900×1900','0,0',0]);
await run(()=>{const X=CADX;X.C.sel.clear();X.C.sel.add(0);X.typed('PARAMEDIT')});await fill(['Sofa 2000×900','1000,1000',0]);
ck('a furniture item can be swapped for another and moved',await run(()=>{const E=CADX.W.ents;return E.every(e=>e.furn==='Sofa 2000×900')&&E[0].p[0]===1000&&E[0].p[1]===1000}));
await run(()=>{CADX.W.ents=[];CADX.typed('GRIDLINES')});await fill(['6000,6000','5000','0,0',1500,800]);
await run(()=>{const X=CADX;X.C.sel.clear();X.C.sel.add(0);X.typed('PARAMEDIT')});await fill(['6000,6000,6000',null,null,null,null]);
ck('a grid can be changed to four numbered lines',await run(()=>CADX.W.ents.filter(e=>e.t==='l'&&e.grid&&e.grid.k==='x').length===4));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
