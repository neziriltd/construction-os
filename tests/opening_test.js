// Architecture 3: a door and a window placed on WALL walls snap to the wall, take its thickness, cut the wall faces and hatch,
// and BUILDMODEL leaves the openings in 3D (wall below the sill, lintels above the heads, a glass pane in the window).
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async(sel,ok,v)=>{await p.waitForTimeout(200);await p.evaluate(([sel,ok,v])=>{const I=[...document.querySelectorAll(sel)];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act='+ok+']').click()},[sel,ok,v]);await p.waitForTimeout(400)};
const area=b=>{let a=0;const n=b.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;a+=b[2*i]*b[2*j+1]-b[2*j]*b[2*i+1]}return Math.abs(a)/2};
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
await run(()=>{window.__t=[];const o=toast;toast=function(m){window.__t.push(String(m));return o.apply(this,arguments)};const X=CADX,W=X.W.ents,ly=X.C.layer;
 W.push({t:'p',p:[0,0,10000,0,10000,8000,0,8000],cl:1,ly},{t:'l',a:[6000,0,6000,8000],ly});
 W.push({t:'p',p:[150,150,5850,150,5850,7850,150,7850],cl:1,ly},{t:'t',p:[2500,4000],s:'Kitchen',h:200,ly});
 X.C.sel=new Set([0,1]);X.typed('WALL')});
await fill('.m3_in','m3Ok',[300,2700,'centre']);
const A0=await run(()=>CADX.W.ents.filter(e=>e.t==='h'&&e.wall).reduce((s,h)=>{let a=0;const b=h.b,n=b.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;a+=b[2*i]*b[2*j+1]-b[2*j]*b[2*i+1]}return s+Math.abs(a)/2},0));
// door near the middle of the bottom-left wall, typed slightly off the centreline and with a 100 mm thickness
await run(()=>{CADX.C.sel=new Set();CADX.typed('DOOR')});await fill('.d_in','dOk',[900,100,'3000,40',0,null,null]);
const D1=await run(()=>({op:CADX.C.lastOp,F:CADX.W.ents.filter(e=>e.t==='l'&&e.wall&&!e.wall.cl).map(e=>e.a.map(Math.round)),jam:CADX.W.ents.filter(e=>e.ly==='Doors'&&e.t==='l').map(e=>e.a.map(Math.round)),H:CADX.W.ents.filter(e=>e.t==='h'&&e.wall).map(e=>e.b)}));
ck('the door snaps to the wall centre (3000, 0), takes the 300 mm wall thickness and records a 2.1 m head',D1.op&&D1.op.c[0]===3000&&D1.op.c[1]===0&&D1.op.th===300&&D1.op.z0===0&&D1.op.z1===2100&&D1.op.k==='door',D1.op);
ck('the opening is 900 × 300 mm',D1.op&&Math.abs(area(D1.op.cut)-270000)<1,D1.op&&area(D1.op.cut));
const hasF=(x1,y1,x2,y2)=>D1.F.some(a=>(a[0]===x1&&a[1]===y1&&a[2]===x2&&a[3]===y2)||(a[0]===x2&&a[1]===y2&&a[2]===x1&&a[3]===y1));
ck('both wall faces stop at the door jambs (2550 and 3450) with nothing across the opening',hasF(-150,-150,2550,-150)&&hasF(3450,-150,6000,-150)&&hasF(150,150,2550,150)&&hasF(3450,150,5850,150)&&!D1.F.some(a=>Math.abs(a[1])===150&&a[1]===a[3]&&Math.min(a[0],a[2])<3000&&Math.max(a[0],a[2])>3000),D1.F.filter(a=>Math.abs(a[1])===150));
ck('door jambs run through the full 300 mm wall',D1.jam.some(a=>a[0]===2550&&a[2]===2550&&Math.abs(a[1]-a[3])===300)&&D1.jam.some(a=>a[0]===3450&&a[2]===3450&&Math.abs(a[1]-a[3])===300),D1.jam);
const A1=D1.H.reduce((s,b)=>s+area(b),0);ck('the wall hatch loses exactly the opening (0.27 m²)',Math.abs((A0-A1)-270000)<2,{A0,A1});
// window in the right-hand wall
await run(()=>{CADX.typed('window')});await fill('.d_in','dOk',[1200,100,'10020,2000',90]);
const W1=await run(()=>CADX.C.lastOp);
ck('the window snaps to the right wall (10000, 2000) with a 900 mm sill and 2.1 m head',W1&&W1.k==='window'&&W1.c[0]===10000&&W1.c[1]===2000&&W1.z0===900&&W1.z1===2100&&Math.abs(area(W1.cut)-360000)<1,W1);
// a door on a plain line (not a WALL wall) behaves as before
const before=await run(()=>CADX.C.lastOp.id);
await run(()=>{CADX.W.ents.push({t:'l',a:[20000,0,25000,0],ly:CADX.C.layer});CADX.typed('door')});await fill('.d_in','dOk',[900,100,'22500,0',0,null,null]);
const P2=await run(()=>({id:CADX.C.lastOp.id,ln:CADX.W.ents.filter(e=>e.t==='l'&&e.a[0]===20000&&e.a[2]===25000).length}));
ck('a door on an ordinary line is drawn as before and does not cut it',P2.id===before&&P2.ln===1,P2);
// 3D
await run(()=>CADX.typed('BUILDMODEL'));await fill('.m3_in','m3Ok',[150,0,'brick',0]);await p.waitForTimeout(1500);
const B=await run(()=>{const S=(CADX.W.solids||[]).filter(s=>s.from==='build3d');const ar=P=>{let a=0;for(let i=0;i<P.length;i++){const j=(i+1)%P.length;a+=P[i][0]*P[j][1]-P[j][0]*P[i][1]}return Math.abs(a)/2};
 const by=re=>S.filter(s=>re.test(s.n));return {lint:by(/^Lintel/).map(s=>[Math.round(ar(s.pts)),s.h,s.z,s.mat]),below:by(/^Below/).map(s=>[Math.round(ar(s.pts)),s.h,s.z]),glass:by(/^Glass/).map(s=>[Math.round(ar(s.pts)),s.h,s.z,s.mat]),wallV:by(/^Wall/).reduce((t,s)=>t+ar(s.pts)*s.h,0),t:window.__t.slice(-1)[0]}});
ck('3D: a 600 mm lintel over the door and over the window, starting at 2.1 m',B.lint.length===2&&B.lint.every(l=>l[1]===600&&l[2]===2100)&&B.lint.some(l=>l[0]===270000)&&B.lint.some(l=>l[0]===360000),B.lint);
ck('3D: 900 mm of wall under the window and none under the door',B.below.length===1&&B.below[0][0]===360000&&B.below[0][1]===900&&B.below[0][2]===0,B.below);
ck('3D: one glass pane, 1.2 m high, from the sill',B.glass.length===1&&B.glass[0][1]===1200&&B.glass[0][2]===900&&B.glass[0][3]==='glass',B.glass);
ck('3D: full-height walls exclude both openings',Math.abs(B.wallV-(A0-630000)*2700)<1e6,{v:B.wallV,want:(A0-630000)*2700});
ck('the notice counts openings, lintels and glass',/openings left for 2 doors and windows – 2 lintels, 1 glass panes/.test(B.t||''),B.t);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
