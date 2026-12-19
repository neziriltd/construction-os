// G-5 part 3: BOUNDARY, HATCH inside separate lines, GRADIENT, REGION, POLAR, ATTDEF/ATTEDIT/BATTMAN, BCOUNT.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
const refs=['MH12','MH13','MH14'];let ri=0;
const ans={'Hatch line spacing':'100','Hatch angle':'45','Two colours':'#ff0000,#0000ff,90','Polar tracking':'45','Attribute tag':'mh ref','Question to ask':'Manhole ref','Default value':'MH?'};
p.on('dialog',d=>{const m=d.message();if(d.type()==='confirm'){d.accept();return}if(m.startsWith('Manhole ref')){d.accept(refs[ri++]||'X');return}const k=Object.keys(ans).find(k=>m.startsWith(k));d.accept(k?ans[k]:'')});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,260);
const run=f=>p.evaluate(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
const area=pts=>{let a=0;const n=pts.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;a+=pts[2*i]*pts[2*j+1]-pts[2*j]*pts[2*i+1]}return Math.abs(a)/2};
// a 10 m x 5 m rectangle drawn as 4 separate lines, split by a line at x = 4 m
const r1=await run(()=>{const X=CADX,W=X.W.ents,ly=X.C.layer;[[0,0,10000,0],[10000,0,10000,5000],[10000,5000,0,5000],[0,5000,0,0],[4000,0,4000,5000]].forEach(a=>W.push({t:'l',a,ly}));
 const n0=W.length;X.typed('BOUNDARY');X.click([2000,2500]);const b1=X.W.ents[X.W.ents.length-1];const n1=X.W.ents.length;X.click([20000,2500]);const out=X.W.ents.length===n1;
 X.setTool('hatch');X.click([7000,2500]);const h=X.W.ents[X.W.ents.length-1];
 X.typed('GRADIENT');X.click([2000,2500]);const g=X.W.ents[X.W.ents.length-1];
 return {b1:{t:b1.t,cl:b1.cl,p:b1.p},added:n1-n0,out,h:{t:h.t,b:h.b,n:(h.sg||[]).length},g:{t:g.t,gr:g.gr,b:g.b}}});
ck('BOUNDARY traces the area closed by separate lines',r1.added===1&&r1.b1.t==='p'&&r1.b1.cl===1&&Math.abs(area(r1.b1.p)-20e6)<1,r1.b1);
ck('BOUNDARY refuses a point outside every area',r1.out);
ck('HATCH fills an area closed by separate lines',r1.h.t==='h'&&Math.abs(area(r1.h.b)-30e6)<1&&r1.h.n>10,{a:area(r1.h.b||[]),n:r1.h.n});
ck('GRADIENT fills with the chosen colours',r1.g.t==='h'&&r1.g.gr&&r1.g.gr.c1==='#ff0000'&&r1.g.gr.c2==='#0000ff'&&r1.g.gr.a===90&&Math.abs(area(r1.g.b)-20e6)<1,r1.g);
// region from a loop of 4 lines
const r2=await run(()=>{const X=CADX,ly=X.C.layer;const W=X.W.ents;const s=W.length;[[0,20000,3000,20000],[3000,20000,3000,22000],[3000,22000,0,22000],[0,22000,0,20000]].forEach(a=>W.push({t:'l',a,ly}));X.C.sel=new Set([s,s+1,s+2,s+3]);const n0=X.W.ents.length;X.typed('REGION');const L=X.W.ents;const last=L[L.length-1];return {d:L.length-n0,t:last.t,cl:last.cl,p:last.p}});
ck('REGION turns a closed loop of lines into one closed shape',r2.d===-3&&r2.t==='p'&&r2.cl===1&&Math.abs(area(r2.p)-6e6)<1,r2);
// polar tracking
const r3=await run(()=>{const X=CADX;X.typed('POLAR');X.setTool('line');X.click([0,40000]);X.click([1000,41040]);const e=X.W.ents[X.W.ents.length-1];X.C.polar=0;X.setTool('select');return e.a});
ck('POLAR snaps a nearly-45° line to 45°',Math.abs((r3[2]-r3[0])-(r3[3]-r3[1]))<0.5&&r3[2]>900,r3);
// attributes and block count
const r4=await run(async()=>{const X=CADX;X.typed('ATTDEF');X.click([0,0]);const at=X.W.ents.pop();X.W.blocks=X.W.blocks||{};X.W.blocks.MH={ents:[{t:'c',c:[0,0],r:600,ly:X.C.layer},at]};
 X.C.blk='MH';X.click([50000,0]);X.C.blk='MH';X.click([60000,0]);const T=X.W.ents.filter(e=>e.t==='t'&&e.att);const before=T.map(e=>e.s);
 X.setTool('attedit');const t0=T[0];X.click([t0.p[0]+20,t0.p[1]+20]);const after=X.W.ents.filter(e=>e.t==='t'&&e.att).map(e=>e.s);
 X.typed('BCOUNT');await new Promise(r=>setTimeout(r,100));const cnt=X.C.lastCount;const sh1=document.querySelector('#sheet').textContent;closeSheet();X.typed('BATTMAN');await new Promise(r=>setTimeout(r,100));const sh2=document.querySelector('#sheet').textContent;closeSheet();
 return {tag:at.att,def:at.s,vals:before,bi:[...new Set(X.W.ents.filter(e=>e.bn==='MH').map(e=>e.bi))].length,after,cnt,sh1:/MH/.test(sh1),sh2:/MH_REF/.test(sh2)}});
ck('ATTDEF makes a tagged attribute with a default',r4.tag&&r4.tag.tag==='MH_REF'&&r4.tag.pr==='Manhole ref'&&r4.def==='MH?',r4);
ck('placing a block asks each attribute',r4.vals.join(',')==='MH12,MH13',r4.vals);
ck('ATTEDIT changes the value',r4.after.includes('MH14')&&!r4.after.includes('MH12'),r4.after);
ck('BCOUNT counts placed blocks',r4.bi===2&&r4.cnt&&r4.cnt.MH===2&&r4.sh1,r4);ck('BATTMAN lists block attributes',r4.sh2);
// export, register, palette
const r5=await run(async()=>{const X=CADX;const dxf=X.toDXF();H.cadCmds();await new Promise(r=>setTimeout(r,100));const n=document.querySelectorAll('#cad_cl .item').length;closeSheet();
 const reg=ENGX.engAll().filter(i=>['Gradient','Boundary','Region','Polar tracking','Attributes'].includes(i.n)&&i.app.includes('CAD')).map(i=>i.s).join('');return {dxf:dxf.length>500&&/HATCH|LINE/.test(dxf),n,impl:GLX.CMDREG.filter(r=>r.status==='Implemented').length,reg}});
ck('drawing with a gradient still exports to DXF',r5.dxf);ck('commands palette lists the new commands',r5.n>=54,r5.n);ck('register counts at least 100 implemented',r5.impl>=100,r5.impl);ck('engineering register marks them live',r5.reg==='yyyyy',r5.reg);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
