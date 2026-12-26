// Architecture 10: RAILING, CURTAINWALL and CEILING – posts, bays, transoms and ceiling grid against hand counts, in plan and 3D.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async v=>{await p.waitForTimeout(200);await p.evaluate(v=>{const I=[...document.querySelectorAll('.d_in')];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act=dOk]').click()},v);await p.waitForTimeout(400)};
const sols=re=>p.evaluate(re=>(CADX.W.solids||[]).filter(s=>s.from==='fit'&&new RegExp(re).test(s.n)).map(s=>({n:s.n,h:s.h,z:s.z,mat:s.mat,pts:s.pts.map(q=>q.map(Math.round))})),re);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
await run(()=>{window.__t=[];const o=toast;toast=function(m){window.__t.push(String(m));return o.apply(this,arguments)};const X=CADX;X.W.ents.push({t:'p',p:[0,0,4000,0,4000,3000],ly:X.C.layer});X.C.sel=new Set([X.W.ents.length-1]);X.typed('RAILING')});
await fill([1100,1500,50,50,0,'steel']);
const RL=await run(()=>({lr:CADX.C.lastRail,t:window.__t.slice(-1)[0]}));const posts=await sols('^Post');const rails=await sols('^Rail');
const pc=posts.map(s=>[Math.round((s.pts[0][0]+s.pts[2][0])/2),Math.round((s.pts[0][1]+s.pts[2][1])/2)]);
ck('railing: 6 posts – 4000 split into 3 bays and 3000 into 2, corner shared',RL.lr.posts===6&&['0,0','1333,0','2667,0','4000,0','4000,1500','4000,3000'].every(k=>pc.some(q=>q.join()===k)),pc);
ck('railing: posts 1050 high under a 50 mm rail whose top is at 1100',posts.every(s=>s.h===1050&&s.z===0)&&rails.length===2&&rails.every(s=>s.z===1050&&s.h===50),{posts:posts.slice(0,2),rails});
ck('railing notice: 7.00 m, 6 posts, infill not modelled (honest)',/Railing 7\.00 m long, 6 posts, 1100 mm high – infill not modelled/.test(RL.t),RL.t);
await run(()=>{const X=CADX;X.W.ents.push({t:'l',a:[0,10000,6000,10000],ly:X.C.layer});X.C.sel=new Set([X.W.ents.length-1]);X.typed('CURTAINWALL')});
await fill([3000,1500,'1000,2200',50,150,0]);
const CW=await run(()=>({c:CADX.C.lastCW,t:window.__t.slice(-1)[0]}));const mull=await sols('^Mullion'),glass=await sols('^Glass'),tran=await sols('^Transom');
ck('curtain wall 6 m: 4 bays of 1500, 5 mullions full height, 4 glass panes, 8 transoms at 1.0 and 2.2 m',CW.c.bays===4&&mull.length===5&&mull.every(s=>s.h===3000)&&glass.length===4&&glass.every(s=>s.mat==='glass')&&tran.length===8&&tran.filter(s=>s.z===975).length===4&&tran.filter(s=>s.z===2175).length===4,{c:CW.c,tz:tran.map(s=>s.z)});
ck('curtain wall notice gives the glazing area (18.00 m²)',/4 bays of 1500 mm, 5 mullions, 8 transoms – 18\.00 m² of glazing/.test(CW.t),CW.t);
await run(()=>{const X=CADX,ly=X.C.layer;X.W.ents.push({t:'p',p:[150,150,5850,150,5850,7850,150,7850],cl:1,ly},{t:'t',p:[2500,4000],s:'Kitchen',h:200,ly},{t:'p',p:[6150,150,9850,150,9850,7850,6150,7850],cl:1,ly},{t:'t',p:[8000,4000],s:'Bedroom',h:200,ly});X.C.sel=new Set();X.typed('CEILING')});
await fill([2400,'grid 600',15]);
const CL=await run(()=>({c:CADX.C.lastClg,t:window.__t.slice(-1)[0],L:CADX.W.ents.filter(e=>e.ly==='A-CLNG').map(e=>e.a.map(Math.round))}));const clg=await sols('^Ceiling');
ck('ceiling over both named rooms at 2.4 m, 72.38 m²',clg.length===2&&clg.every(s=>s.z===2400&&s.h===15&&s.mat==='plaster')&&clg.some(s=>/Kitchen/.test(s.n))&&/72\.38 m², 600 grid drawn/.test(CL.t),{clg:clg.map(s=>s.n),t:CL.t});
ck('600 grid: 9 + 12 lines in the kitchen and 6 + 12 in the bedroom (39), each inside its room',CL.c.lines===39&&CL.L.length===39&&CL.L.some(a=>a[0]===750&&a[2]===750&&a[1]===150&&a[3]===7850)&&!CL.L.some(a=>a[0]>5850&&a[0]<6150&&a[0]===a[2]),{n:CL.c.lines,first:CL.L.slice(0,3)});
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
