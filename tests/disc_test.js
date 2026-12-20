// CAD discipline tools: door, window, stair, room tags (+ existing room schedule), ISO bolt / nut / washer, tolerance frame, electrical
// symbols, wire numbers, cable schedule, duct and pipe double lines, valves, flanges, line list, raster tracing, DO instructions.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(async()=>{window.__dl=[];download=function(n,blob){window.__dl.push({n,blob})};const id=await ofCreate('cad',{title:'Disc',data:{cad:{ents:[{t:'l',a:[0,0,5000,0],ly:'Walls'},{t:'p',p:[0,0,4000,0,4000,3000,0,3000],cl:1,ly:'Walls'},{t:'p',p:[0,10000,6000,10000,6000,14000],ly:'0'}],layers:[{n:'0',c:'#fff',on:true},{n:'Walls',c:'#fff',on:true}],grid:1000}},noOpen:true});CADX.C.id=id;CADX.C.loaded=null;go('cad');await new Promise(r=>setTimeout(r,1500))});
const fill=async(vals)=>p.evaluate(v=>{Object.entries(v).forEach(([k,x])=>{const i=document.querySelector('.d_in[data-k="'+k+'"]');if(i)i.value=x});H.dOk()},vals);
// architecture
await p.evaluate(()=>{CADX.C.sel=new Set([0]);CADX.runCmd('door')});await p.waitForTimeout(150);const pre=await p.evaluate(()=>[document.querySelector('.d_in[data-k=at]').value,document.querySelector('.d_in[data-k=ang]').value]);await fill({});
const D=await p.evaluate(()=>{const E=CADX.W.ents.filter(e=>e.ly==='Doors');const arc=E.find(e=>e.t==='p');const n=arc.p.length;const r=Math.hypot(arc.p[n-2]-(2500-450),arc.p[n-1]-50);return {n:E.length,r,pre:null}});
ck('DOOR uses the selected wall: middle and angle; swing arc radius = door width',pre[0]==='2500,0'&&pre[1]==='0'&&D.n===4&&near(D.r,900,0.01),{pre,D});
const S=await p.evaluate(()=>{const s=CADDISC.stair({w:1000,rise:2700,maxr:190,go:250,at:[0,0],ang:0});return {n:s.n,r:s.r,lines:s.E.filter(e=>e.t==='l').length,ok:s.ok,txt:s.E.find(e=>e.t==='t').s}});
ck('STAIR: 2700 rise with 190 max riser → 15 risers of 180, 13 tread lines inside, label',S.n===15&&near(S.r,180,1e-9)&&S.lines===13&&S.ok&&/^UP 15R @ 180/.test(S.txt),S);
const T=await p.evaluate(async()=>{CADX.C.sel=new Set([1]);CADX.runCmd('roomtag');await new Promise(r=>setTimeout(r,150));document.querySelector('.d_in[data-k=names]').value='Kitchen';H.dOk();const t=CADX.W.ents.filter(e=>e.ly==='Room tags').map(e=>e.s);CADX.runCmd('roomsched');await new Promise(r=>setTimeout(r,200));const sh=document.body.innerText;closeSheet();return {t,sh:/Kitchen/.test(sh)&&/12/.test(sh)}});
ck('ROOMTAG writes name and 12.00 m² inside; the room schedule picks it up',JSON.stringify(T.t)==='["Kitchen","12.00 m²"]'&&T.sh,T);
// mechanical
const M=await p.evaluate(()=>{const b=CADDISC.bolt({size:'M12',len:50,at:[0,0],ang:0});const head=b[0].p;const n=CADDISC.nut({size:'M20',at:[0,0],ang:0});const hx=n[0].p;const flats=Math.abs(hx[3]-hx[11]);const w=CADDISC.washer({size:'M16',at:[0,0]});const f=CADDISC.tolFrame({kind:'perpendicularity',tol:'0.05',dia:'no',datums:'A',at:[0,0],h:3.5});
 return {k:Math.abs(head[2]-head[0]),e:Math.abs(head[5]-head[3]),shank:b[3].p,flats,nutR:n[2].r,wOD:w[0].r*2,f:f.filter(x=>x.t==='t').map(x=>x.s)}});
ck('BOLT M12: head 7.5 high, 20.78 across corners, shank Ø12 × 50',near(M.k,7.5,1e-9)&&near(M.e,18/Math.cos(Math.PI/6),0.001)&&JSON.stringify(M.shank)==='[0,-6,50,-6,50,6,0,6]',M);
ck('NUT M20 30 across flats; WASHER M16 OD 30; tolerance frame ⊥ | 0.05 | A',near(M.flats,30,0.01)&&M.nutR===15&&M.wOD===30&&JSON.stringify(M.f)==='["⊥","0.05","A"]',M);
// electrical
const E=await p.evaluate(()=>{const s=CADDISC.elSym({kind:'breaker',tag:'Q1',at:[0,0],ang:0,u:300});const W=CADX.W;W.ents.push({t:'l',a:[0,0,2000,0],ly:'Cables'},{t:'p',p:[0,0,1000,0,1000,1000],ly:'Cables'});const i1=W.ents.length-2;CADX.C.sel=new Set([i1,i1+1]);CADX.runCmd('wirenum');return {n:s.length,tag:s.find(e=>e.t==='t').s}});
await p.waitForTimeout(150);await fill({pre:'W',start:'10'});
const E2=await p.evaluate(()=>{const W=CADX.W;window.__dl=[];const rows=CADX.RUN.cablesched();return {wires:W.ents.filter(e=>e.wire).map(e=>e.wire),rows,file:window.__dl[0]&&window.__dl[0].n}});
ck('ELSYM breaker with tag Q1; WIRENUM W10, W11; cable schedule with lengths',E.tag==='Q1'&&E.n>=6&&JSON.stringify(E2.wires)==='["W10","W11"]'&&E2.rows[1][3]==='2.00'&&E2.rows[2][3]==='2.00'&&E2.file==='Cable schedule.csv',{E,E2});
// MEP & piping
const P=await p.evaluate(()=>{const W=CADX.W;CADX.C.sel=new Set([2]);const pe=CADDISC.pipe({dn:100,svc:'CW',area:'100',no:7});const lines=pe.filter(e=>e.t==='p');const a=lines[0].p,b=lines[1].p;const w=Math.abs(a[1]-b[1]);const label=pe.find(e=>e.t==='t').s;W.ents.push(...pe);
 const corner=[a[2],a[3],b[2],b[3]];CADX.C.sel=new Set([0]);const du=CADDISC.duct({w:400,h:300,svc:'SA'});const dw=Math.abs(du[0].p[1]-du[1].p[1]);W.ents.push(...du);window.__dl=[];const rows=CADDISC.lineList('pipe');const v=CADDISC.valve({kind:'globe',at:[0,0],ang:0,s:300,tag:'V-101'});
 return {w,label,corner,dw,rows,file:window.__dl[0].n,v:v.map(e=>e.t).join(),mep:W.ents[2].mep}});
ck('PIPE DN100: double line 114.3 apart, mitred corner, line number 100-CW-007',near(P.w,114.3,1e-6)&&P.label==='DN100 100-CW-007'&&near(P.corner[0],6000-57.15,0.01)&&near(P.corner[1],10000+57.15,0.01),P);
ck('DUCT 400 wide; VALVE globe with tag; LINELIST with line, size, length 10.00 m',near(P.dw,400,1e-6)&&P.v==='p,c,t'&&P.file==='Line list.csv'&&P.rows[1].join()==='100-CW-007,DN100,114.3,CW,10.00',P);
// raster tracing: black square 100×100 px on white, 10 mm per px
const RT=await p.evaluate(async()=>{const cv=document.createElement('canvas');cv.width=300;cv.height=200;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,300,200);g.fillStyle='#000';g.fillRect(50,50,100,100);g.beginPath();g.arc(230,100,40,0,7);g.fill();
 const blob=await new Promise(r=>cv.toBlob(r,'image/png'));const E=await CADDISC.rasterTrace(blob,{mm:10,th:128,tol:1.5});const sq=E.find(e=>e.p.length===8);const xs=sq?sq.p.filter((_,i)=>i%2===0):[],ys=sq?sq.p.filter((_,i)=>i%2):[];return {n:E.length,sq:sq&&[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],circ:E.find(e=>e!==sq).p.length}});
ck('RASTERTRACE: a square and a disc become 2 closed outlines; square traced as 4 corners at scale',RT.n===2&&RT.sq&&near(RT.sq[0],500,10)&&near(RT.sq[1],1490,10)&&near(RT.sq[2],500,10)&&near(RT.sq[3],1500,10)&&RT.circ>16,RT);
// DO
const DOR=await p.evaluate(()=>{const r=CADDISC.doParse('rectangle 6m by 4m at 0,0\ncircle radius 500 at 3000,2000\nline from 0,0 to 5000,0\ngrid 3 by 2 at 6m by 7.5m\n6-sided polygon radius 1m at 10m,0\n4 circles radius 100, 1m apart at 0,5m\ntext "Store" at 1000,1000 height 300\nmake me a sandwich');const E=r.E;
 return {n:E.length,rect:E[0].p,circ:[E[1].c,E[1].r],line:E[2].a,grid:E.filter(e=>e.ly==='Grid'&&e.t==='l').length,poly:E.find(e=>e.t==='p'&&e.p.length===12)?1:0,row:E.filter(e=>e.t==='c'&&e.r===100).map(e=>e.c[0]),txt:E.find(e=>e.t==='t'&&e.s==='Store'),miss:r.miss}});
ck('DO: rectangle 6 × 4 m, circle, line, 3 × 2 grid (5 gridlines), hexagon, row of circles, text',JSON.stringify(DOR.rect)==='[0,0,6000,0,6000,4000,0,4000]'&&JSON.stringify(DOR.circ)==='[[3000,2000],500]'&&JSON.stringify(DOR.line)==='[0,0,5000,0]'&&DOR.grid===5&&DOR.poly===1&&JSON.stringify(DOR.row)==='[0,1000,2000,3000]'&&DOR.txt&&DOR.txt.h===300,DOR);
ck('DO says which instructions it did not understand',JSON.stringify(DOR.miss)==='["make me a sandwich"]',DOR.miss);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
