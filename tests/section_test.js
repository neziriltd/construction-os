// Architecture 7: SECTIONCUT draws a 2D section along a cut line through WALL walls, openings and room floor slabs.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async(sel,ok,v)=>{await p.waitForTimeout(200);await p.evaluate(([sel,ok,v])=>{const I=[...document.querySelectorAll(sel)];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act='+ok+']').click()},[sel,ok,v]);await p.waitForTimeout(400)};
const rects=()=>run(()=>CADX.W.ents.filter(e=>e.ly==='A-SECT'&&e.t==='p'&&e.cl).map(e=>e.p.map(Math.round)).map(b=>[b[0],b[1],b[4],b[5]]));
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
await run(()=>{window.__t=[];const o=toast;toast=function(m){window.__t.push(String(m));return o.apply(this,arguments)};const X=CADX,W=X.W.ents,ly=X.C.layer;
 W.push({t:'p',p:[0,0,10000,0,10000,8000,0,8000],cl:1,ly},{t:'l',a:[6000,0,6000,8000],ly});
 W.push({t:'p',p:[150,150,5850,150,5850,7850,150,7850],cl:1,ly},{t:'t',p:[2500,4000],s:'Kitchen',h:200,ly});
 W.push({t:'p',p:[6150,150,9850,150,9850,7850,6150,7850],cl:1,ly},{t:'t',p:[8000,4000],s:'Bedroom',h:200,ly});
 X.C.sel=new Set([0,1]);X.typed('WALL')});
await fill('.m3_in','m3Ok',[300,2700,'centre']);
await run(()=>{CADX.C.sel=new Set();CADX.typed('door')});await fill('.d_in','dOk',[900,100,'3000,0',0,null,null]);
await run(()=>CADX.typed('window'));await fill('.d_in','dOk',[1200,100,'10000,2000',90]);
const t0=await run(()=>{CADX.C.sel=new Set();CADX.typed('SECTIONCUT');return window.__t.slice(-1)[0]});ck('without a selected line it explains what to do',/select it, then type SECTIONCUT/.test(t0),t0);
await run(()=>{const X=CADX;X.W.ents.push({t:'l',a:[-1000,2000,11000,2000],ly:X.C.layer});X.C.sel=new Set([X.W.ents.length-1]);X.typed('SECTIONCUT')});
await fill('.d_in','dOk',['A-A','30000,0',150]);
const S1=await run(()=>({s:CADX.C.lastSect&&{nw:CADX.C.lastSect.nw,no:CADX.C.lastSect.no,nf:CADX.C.lastSect.nf},t:window.__t.slice(-1)[0],tx:CADX.W.ents.filter(e=>e.ly==='A-SECT'&&e.t==='t').map(e=>e.s),gl:CADX.W.ents.filter(e=>e.ly==='A-SECT'&&e.t==='l').map(e=>e.a.map(Math.round))}));
const R1=await rects();const has=(x0,y0,x1,y1)=>R1.some(r=>r[0]===x0&&r[1]===y0&&r[2]===x1&&r[3]===y1);
ck('section A-A cuts 2 walls, 1 window and 2 floor slabs',S1.s&&S1.s.nw===2&&S1.s.no===1&&S1.s.nf===2,S1);
ck('the outer and internal walls are drawn full height (2.7 m) where the line crosses them',has(30850,0,31150,2700)&&has(36850,0,37150,2700),R1);
ck('the right wall is cut through the window: wall below the 900 sill, lintel from 2.1 m, glass line, no full-height wall',has(40850,0,41150,900)&&has(40850,2100,41150,2700)&&!has(40850,0,41150,2700)&&S1.gl.some(a=>a[0]===41000&&a[1]===900&&a[3]===2100),R1);
ck('150 mm floor slabs under the kitchen and the bedroom',has(31150,-150,36850,0)&&has(37150,-150,40850,0),R1);
ck('ground line, level marks and title',S1.gl.some(a=>a[1]===0&&a[3]===0&&a[0]===29000&&a[2]===43000)&&S1.tx.includes('+0.000')&&S1.tx.includes('+2.700')&&S1.tx.includes('SECTION A-A')&&S1.tx.includes('Kitchen'),S1);
// through the door
await run(()=>{const X=CADX;X.W.ents.push({t:'l',a:[3000,-1000,3000,9000],ly:X.C.layer});X.C.sel=new Set([X.W.ents.length-1]);X.typed('SECTIONCUT')});
await fill('.d_in','dOk',['B-B','60000,0',0]);
const S2=await run(()=>CADX.C.lastSect&&{nw:CADX.C.lastSect.nw,no:CADX.C.lastSect.no,nf:CADX.C.lastSect.nf});const R2=await rects();
ck('section B-B through the door: lintel over the opening only, the far wall full height, no slabs when 0',S2.nw===1&&S2.no===1&&S2.nf===0&&R2.some(r=>r[0]===60850&&r[1]===2100&&r[2]===61150&&r[3]===2700)&&!R2.some(r=>r[0]===60850&&r[1]===0&&r[3]===2700)&&R2.some(r=>r[0]===68850&&r[1]===0&&r[2]===69150&&r[3]===2700),{S2,R2:R2.filter(r=>r[0]>=60000)});
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
