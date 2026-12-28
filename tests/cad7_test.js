// CAD commands 7: SNAP, LIMITS, PLAN, ZOOMALL, BEDIT/BSAVE/BCLOSE, TORUS, WEDGE, PYRAMID, PRESSPULL, SLICE.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
let ans={'Snap spacing':'250','Drawing limits':'0,0,42000,29700','Block name':'Gully','Edit which block':'Gully','Save the':'yes','Insert which block':'Gully'};
p.on('dialog',d=>{const m=d.message();if(d.type()==='confirm'){d.accept();return}const k=Object.keys(ans).find(k=>m.startsWith(k));d.accept(k?ans[k]:'')});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,260);
const run=f=>p.evaluate(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
// SNAP 250: a click at 260,740 lands on 250,750 whatever the zoom
const s1=await run(()=>{const X=CADX;X.C.grid=false;X.C.osnap=false;X.typed('SNAP');const q=CADSNAP(260,740),q2=CADSNAP(1010,740);X.C.v.z*=7;const q3=CADSNAP(1010,740);return {on:X.C.snapOn,sp:X.W.snap,a:[...q.slice(0,2),...q2.slice(0,2)],q3}});
ck('SNAP 250 puts points on the 250 mm spacing at any zoom',s1.on&&s1.sp===250&&s1.a[0]===250&&s1.a[1]===750&&s1.a[2]===1000&&s1.q3[0]===1000,s1);
ans={'Snap spacing':'0','Drawing limits':'0,0,42000,29700','Block name':'Gully','Edit which block':'Gully','Insert which block':'Gully'};
const s2=await run(()=>{const X=CADX;X.typed('SNAP');X.setTool('line');X.click([263,741]);X.click([1013,741]);const e=X.W.ents[X.W.ents.length-1];return {on:X.C.snapOn,a:e.a}});
ck('SNAP 0 turns it off',!s2.on&&s2.a[0]===263,s2);
// LIMITS and PLAN
const l=await run(()=>{const X=CADX;X.typed('LIMITS');const lim=X.W.lim;X.C.v.cx=99999;X.typed('PLAN');return {lim,cx:X.C.v.cx,cy:X.C.v.cy}});
ck('LIMITS stores the sheet and PLAN fits it',l.lim&&l.lim.join()==='0,0,42000,29700'&&l.cx===21000&&l.cy===14850,l);
// BEDIT: a block of one 1000 mm line placed twice; edit it to two lines, both copies update and keep their place
const be=await run(()=>{const X=CADX;const W=X.W;W.ents=[];W.blocks={Gully:{ents:[{t:'l',a:[0,0,1000,0],ly:'0'}]}};X.C.blk='Gully';X.click([5000,5000]);X.C.blk='Gully';X.click([20000,3000]);const n0=W.ents.length;
 X.C.sel.clear();X.typed('BEDIT');const inEd=W.ents.length===1&&W.ents[0].a[2]===1000;W.ents.push({t:'l',a:[0,0,0,500],ly:'0'});X.typed('BSAVE');
 const L=W.ents.filter(e=>e.bn==='Gully');const at=L.map(e=>e.a.join(',')).sort();return {n0,inEd,n:L.length,at,def:W.blocks.Gully.ents.length,groups:new Set(L.map(e=>e.bi)).size}});
ck('BEDIT shows only the block, BSAVE updates both copies in place',be.n0===2&&be.inEd&&be.n===4&&be.def===2&&be.groups===2&&be.at.includes('5000,5000,6000,5000')&&be.at.includes('5000,5000,5000,5500')&&be.at.includes('20000,3000,20000,3500'),be);
const bc=await run(()=>{const X=CADX;const n=X.W.ents.length;X.typed('BEDIT');X.W.ents.push({t:'c',c:[0,0],r:100,ly:'0'});X.typed('BCLOSE');return {back:X.W.ents.length===n,def:X.W.blocks.Gully.ents.length}});
ck('BCLOSE leaves the block as it was',bc.back&&bc.def===2,bc);
// 3D solids: volumes
const v=await run(async()=>{const X=CADX;const M=CAD3D;const {T}=await M.get3();const add=(k,o)=>{const f=document.querySelectorAll('.m3_in');Object.entries(o).forEach(([key,val])=>{const i=[...document.querySelectorAll('.m3_in')].find(x=>x.dataset.k===key);if(i)i.value=String(val)});M.M3.ok()};
 X.typed('WEDGE');add('wedge',{w:2000,d:1000,h:600});X.typed('PYRAMID');add('pyr',{n:4,r:1000,h:900});X.typed('TORUS');add('torus',{R:1000,r:100});
 const S=M.sols();const vol=k=>{const s=S.find(x=>x.k===k);const m=s&&M.massOf(T,s);return m&&m.vol_m3*1e9};return {w:vol('wedge'),p:vol('pyr'),t:vol('torus'),kinds:S.map(s=>s.k)}});
ck('WEDGE 2000×1000×600 has volume 0.6 m³',v.w&&Math.abs(v.w-6e8)/6e8<1e-6,v);
ck('PYRAMID with 4 sides (corner radius 1000, height 900) has volume 0.6 m³',v.p&&Math.abs(v.p-6e8)/6e8<1e-6,v);
ck('TORUS R1000 r100 is about 2π²·R·r² = 0.197 m³',v.t&&Math.abs(v.t-2*Math.PI*Math.PI*1000*100*100)/(2*Math.PI*Math.PI*1e7)<0.01,v);
// PRESSPULL a closed rectangle into a solid
const pp=await run(()=>{const X=CADX;const M=CAD3D;try{closeSheet()}catch(e){}X.W.ents.push({t:'p',p:[0,0,3000,0,3000,2000,0,2000],cl:1,ly:'0'});X.C.sel.clear();X.C.sel.add(X.W.ents.length-1);X.typed('PRESSPULL');const i=[...document.querySelectorAll('.m3_in')].find(x=>x.dataset.k==='h');if(i)i.value='500';M.M3.ok();return M.sols().some(s=>s.k==='extrude'&&s.h===500)});
ck('PRESSPULL pulls a closed shape up 500 mm',pp);
// SLICE a 1000 mm box at level 400, keep both
const sl=await run(async()=>{const X=CADX;const M=CAD3D;const {T}=await M.get3();try{closeSheet()}catch(e){}X.W.solids=[];X.typed('BOX');const set=(k,v)=>{const i=[...document.querySelectorAll('.m3_in')].find(x=>x.dataset.k===k);if(i)i.value=String(v)};set('w',1000);set('d',1000);set('h',1000);M.M3.ok();
 const id=M.sols()[0].id;M.M3.sel=[id];X.typed('SLICE');set('how','level');set('z',400);set('keep','both');M.M3.ok();for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,200));if(M.sols().length===2&&M.sols().every(s=>s.k==='mesh'))break}
 const S=M.sols();return S.map(s=>({n:s.n,v:((M.massOf(T,s)||{}).vol_m3||0)*1e9}))});
ck('SLICE at 400 gives a 0.6 m³ top and a 0.4 m³ bottom',sl.length===2&&sl.some(s=>/above/.test(s.n)&&Math.abs(s.v-6e8)/6e8<1e-3)&&sl.some(s=>/below/.test(s.n)&&Math.abs(s.v-4e8)/4e8<1e-3),sl);
const reg=await run(()=>{const S=c=>(GLX.CMDREG.find(r=>r.cmd===c)||{}).status;return ['SNAP','LIMITS','PLAN','BEDIT','TORUS','WEDGE','PYRAMID','PRESSPULL','SLICE'].map(c=>c+':'+S(c))});
ck('the register shows the new commands as implemented',reg.every(x=>/Implemented$/.test(x)),reg);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
