// CAD: our own DGN V7 reader – checked against GDAL's reading of the same files (fixtures made with GDAL plus spec-built arcs, circle, ellipse and text; see fx/dgn_mk.py).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();
p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept());
const ck=(k,ok,info)=>{R[k]=ok?'ok':'FAIL '+JSON.stringify(info===undefined?'':info).slice(0,600)};const MIX=path.join(__dirname,'fx','dgn_mix.dgn'),D3=path.join(__dirname,'fx','dgn_3d.dgn');
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
try{
// 1. the reader itself, against GDAL's values
const r=await p.evaluate(b=>{const x=COS_DGN.parse(new Uint8Array(b));return {u:x.units,dim:x.dim,n:x.count,warn:x.warn,e:x.ents.map(e=>({t:e.t,ly:e.ly,a:e.a,p:e.p,c:e.c,r:e.r,a1:e.a1,a2:e.a2,s:e.s,h:e.h,rot:e.rot,cl:e.cl}))}},[...fs.readFileSync(MIX)]);
const near=(a,b,t=0.01)=>Math.abs(a-b)<=t;const E=r.e;
ck('units m / cm, 2D, 9 elements, nothing skipped',r.u.master==='m'&&r.u.sub==='cm'&&r.dim===2&&r.n===9&&!r.warn.length,r);
ck('line string 0,0 → 1000,500 m read in mm',E[0].t==='p'&&E[0].p.join()==='0,0,1000000,500000',E[0]);
ck('shape is a closed 4-point outline',E[2].t==='p'&&E[2].cl===1&&E[2].p.length===8&&E[2].p.join()==='100000,100000,200000,100000,200000,180000,100000,180000',E[2]);
ck('arc: centre 300,300 m, r 50 m, 30°→120° (GDAL: starts 343.301,325)',E[4].t==='a'&&E[4].ly==='Level 7'&&near(E[4].c[0],300000)&&near(E[4].r,50000)&&near(E[4].a1,30)&&near(E[4].a2,120),E[4]);
ck('clockwise arc from 0° by 45° becomes 315°→0°',E[5].t==='a'&&near(E[5].a1,315)&&near(E[5].a2,0),E[5]);
ck('equal-axis ellipse is a circle r 25 m',E[6].t==='c'&&near(E[6].r,25000)&&near(E[6].c[1],500000),E[6]);
ck('rotated ellipse starts at 634.641, 220 m like GDAL',E[7].t==='p'&&E[7].cl===1&&near(E[7].p[0],634641,1)&&near(E[7].p[1],220000,1),E[7].p&&E[7].p.slice(0,4));
ck('text "Site Office" at 700,100 m, 2.5 m high, 15°',E[8].t==='t'&&E[8].s==='Site Office'&&E[8].p.join()==='700000,100000'&&near(E[8].h,2500,0.5)&&near(E[8].rot,15),E[8]);
const r3=await p.evaluate(b=>{const x=COS_DGN.parse(new Uint8Array(b));return {dim:x.dim,p:x.ents.map(e=>e.p.join())}},[...fs.readFileSync(D3)]);
ck('3D file: three elements, X and Y as GDAL',r3.dim===3&&r3.p[0]==='10000,20000,300000,400000'&&r3.p[2]==='50000,50000,80000,50000,80000,90000,50000,90000',r3);
// 2. C-OS CAD: Import as new drawing takes a .dgn
await p.evaluate(()=>go('cadlist'));await p.waitForTimeout(600);
let fc=p.waitForEvent('filechooser');await p.evaluate(()=>document.querySelector('[data-act=cadImpNew]').click());let ch=await fc;
ck('the CAD import picker accepts .dgn',/\.dgn/.test(await ch.element().evaluate(i=>i.accept).catch(()=>'')),'');await ch.setFiles(MIX);await p.waitForTimeout(2500);
const w=await p.evaluate(()=>({n:CADX.W.ents.length,t:CADX.W.ents.map(e=>e.t).join(''),ly:CADX.W.layers.map(l=>l.n).join(',')}));
ck('the DGN opens in C-OS CAD with all 9 elements and its levels as layers',w.n>=9&&/a/.test(w.t)&&/c/.test(w.t)&&/t/.test(w.t)&&/Level 7/.test(w.ly)&&/Level 9/.test(w.ly),w);
// 3. Drawings: a .dgn opens in the viewer with the scale set
await p.evaluate(()=>go('drawings'));await p.waitForTimeout(800);
fc=p.waitForEvent('filechooser');await p.evaluate(()=>document.querySelector('#dw_up, #dw_up2').closest('label').click());ch=await fc;
ck('the Drawings picker accepts .dgn',/\.dgn/.test(await ch.element().evaluate(i=>i.accept).catch(()=>'')),'');await ch.setFiles(MIX);await p.waitForTimeout(4000);
const sh=await p.evaluate(()=>{const s=document.querySelector('.sheet, #sheet');return s?s.innerText:''});
ck('Drawings turns the DGN into a drawing ready to save, scale from the file',/dgn_mix\.pdf/.test(sh)&&/Upload drawing/.test(sh),sh.slice(0,300));
await p.evaluate(()=>{try{closeSheet()}catch(e){}});
// 4. a V8 file is recognised and explained
const v8=Buffer.alloc(1024);v8.set([0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1]);
const msg=await p.evaluate(async b=>{const f=new File([new Uint8Array(b)],'new.dgn');try{await COS_DGN_CONV(f);return 'no error'}catch(e){return e.message}},[...v8]);
ck('a DGN V8 file gets a clear message',/DGN V8/.test(msg),msg);
}catch(e){R.EXC=String(e)}
R.errs=errs.filter(e=>!/ResizeObserver|favicon/.test(e)).slice(0,5);console.log(JSON.stringify(R,null,1));await b.close()})();
