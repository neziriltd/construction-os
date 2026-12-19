// G-5 part 2: MLINE, DIMCONTINUE, DIMBASELINE, CENTERLINE, TABLE, DATAEXTRACTION, WBLOCK, AUDIT, VIEW, REGEN, QSAVE, PLOT, ORTHO, GRID, OSNAP.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
const ans={'Distance between the two lines':'300','Rows, columns':'2,3,2000,500','Cell text':'Item|Qty|Unit;Kerb|25|m'};
p.on('dialog',d=>{const m=d.message();if(d.type()==='confirm'){d.accept();return}const k=Object.keys(ans).find(k=>m.startsWith(k));d.accept(k?ans[k]:'')});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,260);
const run=f=>p.evaluate(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
// MLINE: an L-shaped 300 mm wall, corner joined
const r1=await run(()=>{const X=CADX,W=()=>X.W.ents;const n0=W().length;X.typed('MLINE');X.click([0,0]);X.click([10000,0]);X.click([10000,5000]);X.finish();const L=W().slice(n0);return {n:L.length,a:L.map(e=>e.a)}});
const A=r1.a;const near=(x,y)=>Math.abs(x-y)<0.5;
ck('MLINE draws two lines per segment',r1.n===4,r1);
ck('MLINE lines are 300 mm apart',A[0]&&near(A[0][1],150)&&near(A[1][1],-150),A.slice(0,2));
ck('MLINE corner joined (mitred)',A[0]&&A[2]&&near(A[0][2],A[2][0])&&near(A[0][3],A[2][1])&&near(A[1][2],A[3][0])&&near(A[1][3],A[3][1])&&(near(A[0][2],9850)||near(A[0][2],10150)),A);
// dimensions
const r2=await run(()=>{const X=CADX,W=()=>X.W.ents;W().push({t:'d',a:[0,0,3000,0],o:-1000,ly:X.C.layer});const n0=W().length;
 X.typed('DCO');X.click([7000,0]);X.click([12000,0]);const co=W().slice(n0).map(e=>({a:e.a,o:e.o,t:e.t}));
 W().push({t:'d',a:[0,-20000,2000,-20000],o:-1000,ly:X.C.layer});const n1=W().length;X.typed('DIMBASELINE');X.click([5000,-20000]);X.click([9000,-20000]);const bl=W().slice(n1).map(e=>({a:e.a,o:e.o}));
 return {co,bl}});
ck('DIMCONTINUE chains from the last dimension',r2.co.length===2&&r2.co[0].t==='d'&&r2.co[0].a[0]===3000&&r2.co[0].a[2]===7000&&r2.co[1].a[0]===7000&&r2.co[1].a[2]===12000&&r2.co[0].o===-1000,r2.co);
ck('DIMBASELINE measures from the same first point, stepped out',r2.bl.length===2&&r2.bl[0].a[0]===0&&r2.bl[1].a[0]===0&&r2.bl[1].a[2]===9000&&r2.bl[1].o<r2.bl[0].o&&r2.bl[0].o<-1000,r2.bl);
// centre line
const r3=await run(()=>{const X=CADX,W=X.W.ents;W.push({t:'l',a:[0,50000,10000,50000],ly:X.C.layer},{t:'l',a:[10000,54000,0,54000],ly:X.C.layer});X.C.sel=new Set([W.length-2,W.length-1]);X.typed('CENTERLINE');const e=W[W.length-1];return e.a});
ck('CENTERLINE halfway between, 10% past each end',r3[1]===52000&&r3[3]===52000&&Math.abs(r3[0]+1000)<1&&Math.abs(r3[2]-11000)<1,r3);
// table
const r4=await run(()=>{const X=CADX,W=()=>X.W.ents;const n0=W().length;X.typed('TABLE');X.click([0,100000]);const L=W().slice(n0);return {lines:L.filter(e=>e.t==='l').length,texts:L.filter(e=>e.t==='t').map(e=>e.s)}});
ck('TABLE draws the grid',r4.lines===(2+1)+(3+1),r4);ck('TABLE fills the cells',r4.texts.join('|')==='Item|Qty|Unit|Kerb|25|m',r4.texts);
// data extraction + write block
const r5=await run(async()=>{const files={};window.download=(n,bl)=>{files[n]=bl};const X=CADX,W=X.W.ents;W.push({t:'p',p:[0,0,4000,0,4000,2500,0,2500],cl:1,ly:X.C.layer});X.C.sel=new Set([W.length-1]);X.typed('DX');
 const csv=await files['Drawing data extraction.csv'].text();X.C.sel=new Set([W.length-1]);X.typed('WBLOCK');const dxf=await files['Selection.dxf'].text();return {csv,dxf:dxf.length,poly:(dxf.match(/^POLYLINE\r?$/mg)||[]).length,lines:(dxf.match(/^LINE\r?$/mg)||[]).length}});
ck('DATAEXTRACTION lists length and area',/Polyline \(closed\)/.test(r5.csv)&&/"13000"/.test(r5.csv)&&/"10\.000"/.test(r5.csv)&&/Totals by layer/.test(r5.csv),r5.csv.slice(0,300));
ck('WBLOCK saves only the selection as DXF',r5.dxf>100&&r5.poly===1&&r5.lines===0,{dxf:r5.dxf,poly:r5.poly,lines:r5.lines});
// audit
const r6=await run(()=>{const X=CADX,W=X.W.ents;const n=W.length;W.push({t:'c',c:[0,0],r:0,ly:X.C.layer},{t:'l',a:[0,NaN,1,1],ly:X.C.layer},{t:'t',p:[0,0],s:'  ',h:100,ly:X.C.layer},{t:'l',a:[0,0,5,5],ly:'NoSuchLayer'});X.typed('AUDIT');return {n0:n,n1:W.length===undefined?X.W.ents.length:X.W.ents.length,last:X.W.ents[X.W.ents.length-1].ly}});
ck('AUDIT removes broken objects and fixes missing layers',r6.n1===r6.n0+1&&r6.last==='0',r6);
// views, toggles, plot
const r7=await run(async()=>{const X=CADX;X.C.v.cx=1234;X.C.v.cy=567;X.C.v.z=0.2;X.typed('VIEW');await new Promise(r=>setTimeout(r,100));document.querySelector('#cv_n').value='Entrance';H.cadViewSave();X.C.v.cx=0;X.C.v.z=0.05;H.cadViewGo({dataset:{k:'Entrance'}});const back=X.C.v.cx===1234&&X.C.v.z===0.2;
 const o0=X.C.ortho;X.typed('ORTHO');const o1=X.C.ortho;const g0=X.C.grid;X.typed('GRID');const g1=X.C.grid;X.typed('PLOT');await new Promise(r=>setTimeout(r,100));const plot=/Export/.test(document.querySelector('#sheet').textContent);closeSheet();
 X.typed('REGEN');X.typed('QSAVE');H.cadCmds();await new Promise(r=>setTimeout(r,100));const n=document.querySelectorAll('#cad_cl .item').length;closeSheet();
 return {back,ortho:o0!==o1,grid:g0!==g1,plot,n,impl:GLX.CMDREG.filter(r=>r.status==='Implemented').length,saved:!!(X.W.views&&X.W.views.Entrance)}});
ck('VIEW saves and restores a named view',r7.back&&r7.saved,r7);ck('ORTHO and GRID toggle',r7.ortho&&r7.grid,r7);ck('PLOT opens the print-to-scale sheet',r7.plot);
ck('commands palette lists the new commands',r7.n>=46,r7.n);ck('register counts at least 92 implemented',r7.impl>=92,r7.impl);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
