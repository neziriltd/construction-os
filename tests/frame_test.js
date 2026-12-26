// Architecture 9: COLUMNS at grid intersections and BEAMS along the grid lines between column faces, in plan and 3D.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async v=>{await p.waitForTimeout(200);await p.evaluate(v=>{const I=[...document.querySelectorAll('.d_in')];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act=dOk]').click()},v);await p.waitForTimeout(400)};
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
const t0=await run(()=>{window.__t=[];const o=toast;toast=function(m){window.__t.push(String(m));return o.apply(this,arguments)};CADX.C.sel=new Set();CADX.typed('COLUMNS');return window.__t.slice(-1)[0]});
ck('COLUMNS with no grid explains what to do',/Draw a grid with GRIDLINES/.test(t0),t0);
await run(()=>CADX.typed('GRIDLINES'));await fill(['6000,6000','5000','0,0',1500,800]);
await run(()=>{CADX.C.sel=new Set();CADX.typed('COLUMNS')});await fill(['square','300',3000,0,'concrete']);
const C1=await run(()=>{const P=CADX.W.ents.filter(e=>e.ly==='S-COLS'&&e.t==='p').map(e=>e.p.map(Math.round));const S=(CADX.W.solids||[]).filter(s=>s.from==='frame'&&/^Column/.test(s.n));return {P,n:S.length,h:[...new Set(S.map(s=>s.h))],hat:CADX.W.ents.filter(e=>e.ly==='S-COLS'&&e.t==='h').length,lc:CADX.C.lastCols,t:window.__t.slice(-1)[0]}});
ck('6 columns, one at each grid intersection, 300 × 300 centred on it, hatched',C1.P.length===6&&C1.hat===6&&C1.P.some(p=>p.join()==='-150,-150,150,-150,150,150,-150,150')&&C1.P.some(p=>p.join()==='11850,4850,12150,4850,12150,5150,11850,5150'),C1.P);
ck('6 column solids 3 m high, 6 × 0.09 m² × 3 m = 1.62 m³ in all',C1.n===6&&C1.h.join()==='3000'&&/1\.620 m³ in all/.test(C1.t),C1);
await run(()=>CADX.typed('BEAMS'));await fill([300,500,3000,'both','concrete']);
const B1=await run(()=>{const P=CADX.W.ents.filter(e=>e.ly==='S-BEAM'&&e.t==='p');const S=(CADX.W.solids||[]).filter(s=>s.from==='frame'&&/^Beam/.test(s.n));return {L:P.map(e=>Math.round(e.beam.L)).sort((a,b)=>a-b),z:[...new Set(S.map(s=>s.z))],h:[...new Set(S.map(s=>s.h))],n:S.length,first:P.map(e=>e.p.map(Math.round)).find(p=>p.join()==='150,150,5850,150,5850,-150,150,-150'),t:window.__t.slice(-1)[0]}});
ck('7 beams: 4 across (5.7 m clear) and 3 up (4.7 m clear) between column faces',B1.n===7&&B1.L.join()==='4700,4700,4700,5700,5700,5700,5700',B1);
ck('beams sit with their top at 3 m (500 deep from 2.5 m) and run face to face',B1.z.join()==='2500'&&B1.h.join()==='500'&&!!B1.first,B1);
ck('notice gives total length and volume (36.9 m, 5.535 m³)',/7 beams 300 × 500 mm, 36\.90 m between column faces – 5\.535 m³/.test(B1.t),B1.t);
// round columns at selected points
await run(()=>{const X=CADX;X.W.ents.push({t:'pt',c:[30000,0],ly:X.C.layer},{t:'pt',c:[34000,0],ly:X.C.layer});X.C.sel=new Set([X.W.ents.length-2,X.W.ents.length-1]);X.typed('columns')});await fill(['round','400',3000,0,'steel']);
const C2=await run(()=>({lc:CADX.C.lastCols,t:window.__t.slice(-1)[0]}));
ck('round columns Ø400 at 2 selected points (area ≈ π·0.2² each)',C2.lc.n===2&&C2.lc.shape==='round'&&Math.abs(C2.lc.vol/1e9-2*Math.PI*0.04*3*0.9936)<0.01,C2);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
