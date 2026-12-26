// Architecture 8: ROOF on a rectangular outline – hipped, gable and mono-pitch, in plan and as a closed 3D solid, against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async v=>{await p.waitForTimeout(200);await p.evaluate(v=>{const I=[...document.querySelectorAll('.d_in')];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act=dOk]').click()},v);await p.waitForTimeout(400)};
const last=()=>run(()=>{const S=(CADX.W.solids||[]).filter(s=>s.from==='roof');const s=S[S.length-1];const P=s.pos;let v=0,zmax=-1e9,zmin=1e9;for(let i=0;i<P.length;i+=9){const a=P.slice(i,i+3),b=P.slice(i+3,i+6),c=P.slice(i+6,i+9);v+=(a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;[a,b,c].forEach(q=>{zmax=Math.max(zmax,q[2]);zmin=Math.min(zmin,q[2])})}
 const L=CADX.W.ents.filter(e=>e.ly==='A-ROOF');return {n:S.length,v:v/1e9,zmax,zmin,k:s.k,roof:s.roof,lines:L.filter(e=>e.t==='l').map(e=>e.a.map(Math.round)),eaves:L.filter(e=>e.t==='p').map(e=>e.p.map(Math.round)).pop(),t:window.__t.slice(-1)[0]}});
const sel=f=>run(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
await run(()=>{window.__t=[];const o=toast;toast=function(m){window.__t.push(String(m));return o.apply(this,arguments)};const X=CADX,ly=X.C.layer;
 X.W.ents.push({t:'p',p:[0,0,6000,0,6000,3000,3000,3000,3000,6000,0,6000],cl:1,ly});X.C.sel=new Set([X.W.ents.length-1]);X.typed('ROOF')});
const t0=await run(()=>window.__t.slice(-1)[0]);ck('an L-shaped outline is refused with an explanation',/Select a rectangular closed outline/.test(t0),t0);
await run(()=>{const X=CADX;X.W.ents.push({t:'p',p:[0,0,10000,0,10000,8000,0,8000],cl:1,ly:X.C.layer});X.C.sel=new Set([X.W.ents.length-1]);X.typed('ROOF')});
await fill(['hip',35,300,2700]);let r=await last();
const has=(L,x1,y1,x2,y2)=>L.some(a=>(a[0]===x1&&a[1]===y1&&a[2]===x2&&a[3]===y2)||(a[0]===x2&&a[1]===y2&&a[2]===x1&&a[3]===y1));
ck('hipped 35°, 300 overhang: eaves 10.6 × 8.6 m, ridge 4000→6000 along y = 4000 and four hips in plan',r.eaves&&r.eaves.join()==='-300,-300,10300,-300,10300,8300,-300,8300'&&has(r.lines,4000,4000,6000,4000)&&has(r.lines,-300,-300,4000,4000)&&has(r.lines,10300,8300,6000,4000)&&r.lines.length===5,r);
ck('hipped: ridge 3.011 m above 2.7 m eaves; closed solid of 100.12 m³ (W·h/6·(2L + ridge))',Math.abs(r.zmax-(2700+3010.92))<1&&r.zmin===2700&&Math.abs(r.v-100.12)<0.05&&r.k==='mesh',r);
ck('hipped: 91.16 m² on plan and 111.29 m² of slope in the notice',/91\.16 m² on plan, 111\.29 m² of roof slope, ridge 3\.01 m/.test(r.t),r.t);
await run(()=>{const X=CADX;X.W.ents.push({t:'p',p:[0,0,10000,0,10000,8000,0,8000],cl:1,ly:X.C.layer});X.C.sel=new Set([X.W.ents.length-1]);X.typed('roof')});
await fill(['gable',35,300,2700]);r=await last();
ck('gable: full-length ridge and a closed solid of L·W·h/2 = 137.23 m³',has(r.lines,-300,4000,10300,4000)&&Math.abs(r.v-137.23)<0.05,r);
// a rotated building, mono-pitch, no overhang
await run(()=>{const X=CADX,a=Math.PI/6,R=(x,y)=>[x*Math.cos(a)-y*Math.sin(a)+50000,x*Math.sin(a)+y*Math.cos(a)];const P=[R(0,0),R(10000,0),R(10000,8000),R(0,8000)].flat();X.W.ents.push({t:'p',p:P,cl:1,ly:X.C.layer});X.C.sel=new Set([X.W.ents.length-1]);X.typed('roof')});
await fill(['mono',15,0,3000]);r=await last();
ck('mono-pitch 15° on a building turned 30°: high side 2.144 m up, volume L·W·h/2 = 85.74 m³',Math.abs(r.zmax-(3000+2143.6))<1&&Math.abs(r.v-85.74)<0.05&&r.roof.type==='mono-pitch',r);
ck('three roofs in the 3D workspace',r.n===3,r.n);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
