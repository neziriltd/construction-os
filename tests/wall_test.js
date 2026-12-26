// Architecture 2: WALL turns centrelines into walls (mitred corners, T-junctions open, ends capped, core hatched) and BUILDMODEL
// raises them with floor and roof slabs under and over the named rooms. Fixture: a 10 x 8 m house (centrelines) split by
// one internal wall, with a kitchen and a bedroom drawn as closed outlines on the inner faces.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async v=>{await p.waitForTimeout(200);await p.evaluate(v=>{const I=[...document.querySelectorAll('.m3_in')];v.forEach((x,i)=>{if(I[i])I[i].value=String(x)});document.querySelector('[data-act=m3Ok]').click()},v);await p.waitForTimeout(400)};
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
const t0=await run(()=>{window.__t=[];const o=toast;toast=function(m){window.__t.push(String(m));return o.apply(this,arguments)};CADX.C.sel=new Set();CADX.typed('WALL');return window.__t.slice(-1)[0]||''});
ck('WALL with nothing selected explains what to do',/select them, then type WALL/.test(t0),t0);
await run(()=>{const X=CADX,W=X.W.ents,ly=X.C.layer;
 W.push({t:'p',p:[0,0,10000,0,10000,8000,0,8000],cl:1,ly},{t:'l',a:[6000,0,6000,8000],ly});
 W.push({t:'p',p:[150,150,5850,150,5850,7850,150,7850],cl:1,ly},{t:'t',p:[2500,4000],s:'Kitchen',h:200,ly});
 W.push({t:'p',p:[6150,150,9850,150,9850,7850,6150,7850],cl:1,ly},{t:'t',p:[8000,4000],s:'Bedroom',h:200,ly});
 X.C.sel=new Set([0,1]);X.typed('WALL')});
await fill([300,2700,'centre']);
const G=await run(()=>{const E=CADX.W.ents;const F=E.filter(e=>e.t==='l'&&e.wall&&!e.wall.cl).map(e=>e.a.map(Math.round));const H=E.filter(e=>e.t==='h'&&e.wall);
 const area=b=>{let a=0;const n=b.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;a+=b[2*i]*b[2*j+1]-b[2*j]*b[2*i+1]}return Math.abs(a)/2};
 return {F,nh:H.length,A:H.reduce((s,h)=>s+area(h.b),0),cl:E.filter(e=>e.wall&&e.wall.cl).map(e=>e.ly),lw:CADX.C.lastWall,lays:CADX.W.layers.map(l=>l.n),t:window.__t.slice(-1)[0]}});
const has=(x1,y1,x2,y2)=>G.F.some(a=>(a[0]===x1&&a[1]===y1&&a[2]===x2&&a[3]===y2)||(a[0]===x2&&a[1]===y2&&a[2]===x1&&a[3]===y1));
ck('7 wall pieces and 2 junction pieces are hatched on layer A-WALL-PATT',G.nh===9&&G.lays.includes('A-WALL-PATT'),{nh:G.nh,lays:G.lays});
ck('hatched wall area is exactly the plan area of 300 mm walls (13.11 m²)',Math.abs(G.A/1e6-13.11)<0.005,G.A/1e6);
ck('outer corner is mitred to (-150,-150) and the outer face runs to the next corner',has(-150,-150,6000,-150)&&has(6000,-150,10150,-150),G.F.filter(a=>a[1]===-150));
ck('the internal wall meets the outer wall as a T: inner face stops at 5850 and restarts at 6150, nothing across the opening',has(150,150,5850,150)&&has(6150,150,9850,150)&&!G.F.some(a=>a[1]===150&&a[3]===150&&Math.min(a[0],a[2])<6000&&Math.max(a[0],a[2])>6000),G.F.filter(a=>a[1]===150&&a[3]===150));
ck('internal wall faces run between the inner faces of the outer walls',has(5850,150,5850,7850)&&has(6150,150,6150,7850),G.F.filter(a=>a[0]===5850||a[0]===6150));
ck('no open ends, so no end caps; centrelines kept on layer A-WALL-CL',G.F.length===14&&G.cl.length===2&&G.cl.every(l=>l==='A-WALL-CL'),{n:G.F.length,cl:G.cl});
ck('notice gives the length and thickness',/7 walls · 44\.00 m long · 300 mm thick/.test(G.t||''),G.t);
// a free-standing wall: both ends capped
await run(()=>{const X=CADX;X.W.ents.push({t:'l',a:[20000,0,24000,0],ly:X.C.layer});X.C.sel=new Set([X.W.ents.length-1]);X.typed('WALL')});
await fill([100,1200,'left']);
const G2=await run(()=>CADX.W.ents.filter(e=>e.t==='l'&&e.wall&&!e.wall.cl&&e.wall.th===100).map(e=>e.a.map(Math.round)));
const h2=(x1,y1,x2,y2)=>G2.some(a=>(a[0]===x1&&a[1]===y1&&a[2]===x2&&a[3]===y2)||(a[0]===x2&&a[1]===y2&&a[2]===x1&&a[3]===y1));
ck('a free-standing wall drawn on its left face has both faces and both ends capped',G2.length===4&&h2(20000,0,24000,0)&&h2(20000,-100,24000,-100)&&h2(20000,0,20000,-100),G2);
// BUILDMODEL
await run(()=>{try{closeSheet()}catch(e){}CADX.typed('BUILDMODEL')});await fill([150,200,'brick',0]);await p.waitForTimeout(1500);
const B=await run(()=>{const S=(CADX.W.solids||[]).filter(s=>s.from==='build3d');const area=P=>{let a=0;for(let i=0;i<P.length;i++){const j=(i+1)%P.length;a+=P[i][0]*P[j][1]-P[j][0]*P[i][1]}return Math.abs(a)/2};
 return {n:S.length,walls:S.filter(s=>/^Wall/.test(s.n)).length,fl:S.filter(s=>/^Floor/.test(s.n)).map(s=>[s.n,s.h,s.z]),rf:S.filter(s=>/^Roof/.test(s.n)).map(s=>[s.n,s.h,s.z]),hs:[...new Set(S.filter(s=>/^Wall/.test(s.n)).map(s=>s.h))],mat:[...new Set(S.filter(s=>/^Wall/.test(s.n)).map(s=>s.mat))],vol:S.filter(s=>/^Wall/.test(s.n)&&s.h===2700).reduce((t,s)=>t+area(s.pts)*s.h,0),open:!!document.querySelector('#m3')||!!document.querySelector('canvas.m3,.m3wrap,[id^=m3]'),t:window.__t.slice(-1)[0]}});
ck('BUILDMODEL raises 10 walls (the 9 house pieces and the free wall) in brick at their heights',B.walls===10&&B.hs.includes(2700)&&B.hs.includes(1200)&&B.mat[0]==='brick',B);
ck('house wall volume is 13.11 m² × 2.7 m = 35.40 m³',Math.abs(B.vol/1e9-35.397)<0.01,B.vol/1e9);
ck('a 150 mm floor slab under and a 200 mm roof slab over each named room',B.fl.length===2&&B.fl.every(f=>f[1]===150&&f[2]===-150)&&B.rf.length===2&&B.rf.every(r=>r[1]===200&&r[2]===2700)&&B.fl.some(f=>/Kitchen/.test(f[0])),B);
ck('the notice says where openings come from',/doors and windows placed on WALL walls leave openings/.test(B.t||''),B.t);
await run(()=>{try{closeSheet()}catch(e){}try{H.m3Close&&H.m3Close()}catch(e){}CADX.typed('BUILDMODEL')});await fill([0,0,'concrete',0]);await p.waitForTimeout(800);
const B2=await run(()=>{const S=(CADX.W.solids||[]).filter(s=>s.from==='build3d');return {n:S.length,mat:[...new Set(S.map(s=>s.mat))]}});
ck('running BUILDMODEL again replaces its own model (no duplicates); 0 means no slabs',B2.n===10&&B2.mat.length===1&&B2.mat[0]==='concrete',B2);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
