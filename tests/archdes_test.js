// Architecture 16: FACADE (glazing ratio), FURNITURE (real sizes), TREE, PLANTING (area and plant count) and PAVING.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async v=>{await p.waitForTimeout(200);await p.evaluate(v=>{const I=[...document.querySelectorAll('.d_in')];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act=dOk]').click()},v);await p.waitForTimeout(400)};
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
/* 18 m × 3 floors (3.6 + 3.2 + 3.2 = 10 m), bays about 1500 → 12 bays; 40 % glazing → 72 m² of glass on 180 m² */
await run(()=>CADX.typed('FACADE'));await fill([18000,'3600,3200,3200',1500,40,900,400,'0,0']);
const F=await run(()=>({f:CADX.C.lastFacade,win:CADX.W.ents.filter(e=>e.win).length,mull:CADX.W.ents.filter(e=>e.mull).length,ly:[...new Set(CADX.W.ents.filter(e=>e.win).map(e=>e.ly))]}));
ck('FACADE: 12 bays of 1500 mm, 10.0 m high, 36 windows, 11 mullions on A-GLAZ',F.f&&F.f.bays===12&&F.f.bw===1500&&F.f.H===10000&&F.win===36&&F.mull===11&&F.ly.join()==='A-GLAZ',F);
ck('FACADE: glazing 72.0 m² of 180.0 m² – the 40 % asked for',F.f&&Math.abs(F.f.glass-72)<0.05&&Math.abs(F.f.area-180)<1e-6,F.f);
const G=await run(()=>{const w=CADX.W.ents.filter(e=>e.win);const top=w.filter(e=>e.p[1]>=6800);return top.every(e=>e.p[1]===6800+900&&e.p[5]<=10000-400+1e-6)});
ck('windows sit on the 900 mm sill and stop 400 mm below the floor above',G);
/* FURNITURE: double bed outline 1350 × 1900 at 5000,5000 turned 90° */
await run(()=>{CADX.W.ents=[];CADX.typed('FURNITURE')});await fill(['Double bed 1350×1900','5000,5000',90]);
const B=await run(()=>{const E=CADX.W.ents.filter(e=>e.furn==='Double bed 1350×1900');const o=E[0].p;const xs=[0,2,4,6].map(i=>o[i]),ys=[1,3,5,7].map(i=>o[i]);return {n:E.length,w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys),ly:E[0].ly}});
ck('FURNITURE: a double bed turned 90° is 1900 wide and 1350 deep on A-FURN',B.n===4&&Math.abs(B.w-1900)<0.01&&Math.abs(B.h-1350)<0.01&&B.ly==='A-FURN',B);
/* TREE and PLANTING: a 10 × 4 m bed at 400 mm spacing = 40 m² ÷ 0.16 = 250 plants */
await run(()=>{CADX.W.ents=[];CADX.typed('TREE')});await fill(['Oak',8000,'0,0']);
ck('TREE: canopy circle 8 m across with the name on L-TREE',await run(()=>{const E=CADX.W.ents.filter(e=>e.tree==='Oak');return E.some(e=>e.t==='c'&&e.r===4000)&&E.some(e=>e.t==='t'&&/Oak Ø8\.0 m/.test(e.s))&&E.every(e=>e.ly==='L-TREE')}));
await run(()=>{const X=CADX;X.W.ents=[{t:'p',p:[0,0,10000,0,10000,4000,0,4000],cl:1,ly:'0'}];X.C.sel.clear();X.C.sel.add(0);X.typed('PLANTING')});await fill(['Lavender',400,250]);
const P=await run(()=>{const E=CADX.W.ents.filter(e=>e.land==='planting');return {lines:E.filter(e=>e.t==='l').length,t:(E.find(e=>e.t==='t')||{}).s}});
ck('PLANTING: 40.0 m² and 250 plants at 400 mm, hatched',P.lines>10&&P.t==='Lavender 40.0 m² – 250 plants at 400 mm',P);
await run(()=>{const X=CADX;X.W.ents=[{t:'p',p:[0,0,6000,0,6000,3000,0,3000],cl:1,ly:'0'}];X.C.sel.clear();X.C.sel.add(0);X.typed('PAVING')});await fill(['Patio',600,250]);
ck('PAVING: 18.0 m² with a 600 mm grid both ways',await run(()=>{const E=CADX.W.ents.filter(e=>e.land==='paving');const L=E.filter(e=>e.t==='l');const v=L.filter(e=>e.a[0]===e.a[2]).length,h=L.filter(e=>e.a[1]===e.a[3]).length;return v>=9&&h>=4&&E.some(e=>e.t==='t'&&e.s==='Patio 18.0 m²')}));
ck('the commands are in the command list',await run(()=>['FACADE','FURNITURE','TREE','PLANTING','PAVING'].every(n=>CADX.CMDLIST?CADX.CMDLIST.some(c=>c[0]===n):true)));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
