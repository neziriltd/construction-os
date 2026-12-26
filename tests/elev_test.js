// Architecture 11: ELEVATION from walls, openings in the face being looked at, and roofs.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,700);
const run=f=>p.evaluate(f);
const fill=async(sel,ok,v)=>{await p.waitForTimeout(200);await p.evaluate(([sel,ok,v])=>{const I=[...document.querySelectorAll(sel)];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act='+ok+']').click()},[sel,ok,v]);await p.waitForTimeout(400)};
const elev=()=>run(()=>{const E=CADX.W.ents.filter(e=>e.ly==='A-ELEV');const n=CADX.__en||0;CADX.__en=E.length;const N=E.slice(n);return {P:N.filter(e=>e.t==='p').map(e=>({cl:!!e.cl,p:e.p.map(Math.round)})),T:N.filter(e=>e.t==='t').map(e=>e.s),L:N.filter(e=>e.t==='l').map(e=>e.a.map(Math.round)),g:CADX.C.lastElev,t:window.__t.slice(-1)[0]}});
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
await run(()=>{window.__t=[];const o=toast;toast=function(m){window.__t.push(String(m));return o.apply(this,arguments)};const X=CADX,W=X.W.ents,ly=X.C.layer;
 W.push({t:'p',p:[0,0,10000,0,10000,8000,0,8000],cl:1,ly},{t:'l',a:[6000,0,6000,8000],ly});X.C.sel=new Set([0,1]);X.typed('WALL')});
await fill('.m3_in','m3Ok',[300,2700,'centre']);
await run(()=>{CADX.C.sel=new Set();CADX.typed('door')});await fill('.d_in','dOk',[900,100,'3000,0',0,null,null]);
await run(()=>CADX.typed('window'));await fill('.d_in','dOk',[1200,100,'10000,2000',90]);
await run(()=>CADX.typed('window'));await fill('.d_in','dOk',[1000,100,'6000,4000',90]);/* internal wall – never on an outside face */
await run(()=>{const X=CADX;X.W.ents.push({t:'p',p:[0,0,10000,0,10000,8000,0,8000],cl:1,ly:X.C.layer});X.C.sel=new Set([X.W.ents.length-1]);X.typed('roof')});await fill('.d_in','dOk',['hip',35,300,2700]);
await run(()=>CADX.typed('ELEVATION'));await fill('.d_in','dOk',['south (seen from the south)','50000,0']);
let e=await elev();const wall=e.P.find(x=>!x.cl),ops=e.P.filter(x=>x.cl);
ck('south elevation: wall outline 10.3 m wide and 2.7 m high from x = 50150 (eaves at 50000)',wall&&wall.p.join()==='50150,0,50150,2700,60450,2700,60450,0',wall);
ck('south: the door is shown 900 × 2100 at its place; the east window and the internal window are not',e.g.nd===1&&e.g.nw===0&&ops.some(x=>x.p.join()==='52850,0,53750,0,53750,2100,52850,2100'),{nd:e.g.nd,nw:e.g.nw,ops});
ck('south: hipped roof seen as a trapezoid from 2.7 m eaves to the ridge at 5.711 m',ops.some(x=>x.p.length===8&&x.p.includes(5711)&&x.p.includes(50000)&&x.p.includes(60600)&&x.p.includes(54300)&&x.p.includes(56300)),ops);
ck('south: ground line, level marks and title',e.L.some(a=>a[1]===0&&a[3]===0)&&e.T.includes('SOUTH ELEVATION')&&e.T.includes('+2.700')&&e.T.includes('+5.711'),e.T);
await run(()=>CADX.typed('elevation'));await fill('.d_in','dOk',['east (seen from the east)','80000,0']);
e=await elev();const ops2=e.P.filter(x=>x.cl);
ck('east: the window (1400–2600, sill 900, head 2100) and no doors',e.g.nw===1&&e.g.nd===0&&ops2.some(x=>x.p.join()==='81700,900,82900,900,82900,2100,81700,2100'),{g:e.g,ops2});
ck('east: the hipped end is a triangle with its apex at mid-depth',ops2.some(x=>x.p.length===6&&x.p.includes(5711)&&x.p.includes(84300)),ops2);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
