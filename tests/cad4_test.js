// G-5 CAD commands: POINT, XLINE, RAY, DONUT, REVCLOUD, DIVIDE, MEASURE, LENGTHEN, OVERKILL, REVERSE, DRAWORDER,
// MATCHPROP, DIMANGULAR, DIMRADIUS, DIMDIAMETER, CENTERMARK, MLEADER, LIST, ID, UNITS, PURGE, layer commands, DXF point round trip.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
const ans={'Number of equal':'4','Distance between':'2500','Change the length':'-2000','Leader text':'Gully GY1','Inner and outer':'500,1000','Merge which':'Temp','Into which':'Drainage','Delete which':'Logistics'};
p.on('dialog',d=>{const m=d.message();if(d.type()==='confirm'){d.accept();return}const k=Object.keys(ans).find(k=>m.startsWith(k));d.accept(k?ans[k]:'')});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,220);
const run=f=>p.evaluate(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
const r1=await run(()=>{const X=CADX,W=()=>X.W.ents;const n0=W().length;
 X.typed('PO');X.click([1000,2000]);const pt=W()[W().length-1];
 X.typed('XLINE');X.click([0,0]);X.click([1000,0]);const xl=W()[W().length-1];
 X.setTool('ray');X.click([0,0]);X.click([0,1000]);const ray=W()[W().length-1];
 X.setTool('revcloud');X.click([0,0]);X.click([6000,3000]);const rc=W()[W().length-1];
 X.setTool('dimangular');X.click([0,0]);X.click([5000,0]);X.click([0,5000]);const ang=W()[W().length-1];
 return {pt,xl:xl.a,ray:ray.a,rc:{t:rc.t,cl:rc.cl,n:rc.p.length},ang:ang.s,btn:!!document.querySelector('[data-act=cadCmds]')}});
ck('POINT by typing PO',r1.pt.t==='pt'&&r1.pt.c[0]===1000&&r1.pt.c[1]===2000,r1.pt);ck('XLINE 1 km each way',r1.xl[0]===-1e6&&r1.xl[2]===1e6&&r1.xl[1]===0,r1.xl);ck('RAY 1 km one way',r1.ray[1]===0&&r1.ray[3]===1e6,r1.ray);
ck('REVCLOUD closed cloud',r1.rc.t==='p'&&r1.rc.cl===1&&r1.rc.n>40,r1.rc);ck('DIMANGULAR 90°',r1.ang==='90°',r1.ang);ck('Commands button',r1.btn);
// divide / measure / lengthen on a 10 m line
const r2=await run(()=>{const X=CADX,W=()=>X.W.ents;X.setTool('line');X.click([0,-5000]);X.click([10000,-5000]);X.C.pts=[];const i=W().length-1;
 X.C.sel=new Set([i]);X.typed('DIVIDE');const dv=W().filter(e=>e.t==='pt'&&e.c[1]===-5000).map(e=>e.c[0]).sort((a,b)=>a-b);
 X.C.sel=new Set([i]);X.typed('MEASURE');const ms=W().filter(e=>e.t==='pt'&&e.c[1]===-5000).length;
 X.C.sel=new Set([i]);X.typed('LENGTHEN');const ln=W()[i].a.slice();X.C.sel=new Set([i]);X.typed('REVERSE');const rv=W()[i].a.slice();return {dv,ms,ln,rv,len:X.lenOf(W()[i])}});
ck('DIVIDE into 4',JSON.stringify(r2.dv)==='[2500,5000,7500]',r2.dv);ck('MEASURE every 2.5 m',r2.ms===3+4,r2.ms);ck('LENGTHEN -2 m',r2.ln[2]===8000,r2.ln);ck('REVERSE',r2.rv[0]===8000&&r2.rv[2]===0,r2.rv);
// circle dims
const r3=await run(()=>{const X=CADX,W=()=>X.W.ents;X.setTool('circle');X.click([20000,0]);X.click([21000,0]);
 X.setTool('dimradius');X.click([21000,0]);const rad=W()[W().length-1].s;X.setTool('dimdiameter');X.click([20000,1000]);const dia=W()[W().length-1].s;const n=W().length;X.setTool('centermark');X.click([19000,0]);const cm=W().length-n;
 X.typed('DONUT');X.click([30000,0]);const dn=W().slice(-2).map(e=>e.r);
 X.setTool('mleader');X.click([30000,0]);X.click([33000,2000]);const ml=W()[W().length-1].s;return {rad,dia,cm,dn,ml}});
ck('DIMRADIUS',r3.rad==='R 1000',r3.rad);ck('DIMDIAMETER',r3.dia==='Ø 2000',r3.dia);ck('CENTERMARK two lines',r3.cm===2);ck('DONUT two circles',JSON.stringify(r3.dn)==='[250,500]',r3.dn);ck('MLEADER text',r3.ml==='Gully GY1',r3.ml);
// overkill, draworder, matchprop
const r4=await run(()=>{const X=CADX,W=()=>X.W.ents;X.setTool('line');X.click([0,9000]);X.click([5000,9000]);X.C.pts=[];X.click([0,9000]);X.click([5000,9000]);X.C.pts=[];X.setTool('line');X.click([5000,9000]);X.click([0,9000]);X.C.pts=[];
 const before=W().length;X.typed('OVERKILL');const gone=before-W().length;
 const last=W().length-1;X.C.sel=new Set([last]);X.typed('DRAWORDER');X.C.sel=new Set([W().length-1]);X.runCmd('back');const first=W()[0].a&&W()[0].a[1];
 W()[0].ly='Drainage';const src=0;X.setTool('matchprop');const q=W().findIndex(e=>e.t==='pt');const pt=W()[q];X.click([W()[0].a[0]+1,W()[0].a[1]]);X.click(pt.c);return {gone,first,mp:W()[q].ly}});
ck('OVERKILL removes duplicate lines (also reversed) and duplicate points',r4.gone===5,r4.gone);ck('DRAWORDER back',r4.first===9000,r4.first);ck('MATCHPROP layer',r4.mp==='Drainage',r4.mp);
// layers
const r5=await run(()=>{const X=CADX,W=X.W;W.layers.push({n:'Temp',c:'#fff',on:true});W.ents.push({t:'l',a:[0,0,1,1],ly:'Temp'});const iD=W.ents.findIndex(e=>e.ly==='Drainage');
 X.C.sel=new Set([iD]);X.typed('LAYISO');const iso=W.layers.filter(l=>l.on).map(l=>l.n);X.typed('LAYUNISO');const back=W.layers.filter(l=>!l.on).length;
 X.C.sel=new Set([iD]);X.typed('LAYLOCK');const lk=W.layers.find(l=>l.n==='Drainage').lock;X.typed('LAYULK');const ulk=!W.layers.find(l=>l.n==='Drainage').lock;
 X.C.sel=new Set([iD]);X.typed('LAYOFF');const off=!W.layers.find(l=>l.n==='Drainage').on;X.typed('LAYON');
 X.typed('LAYMRG');const mrg=!W.layers.some(l=>l.n==='Temp')&&W.ents.filter(e=>e.ly==='Drainage').length>=2;W.ents.push({t:'l',a:[0,0,2,2],ly:'Logistics'});X.typed('LAYDEL');const del=!W.layers.some(l=>l.n==='Logistics')&&!W.ents.some(e=>e.ly==='Logistics');
 const nL=W.layers.length;X.typed('PURGE');return {iso,back,lk,ulk,off,mrg,del,purged:nL-W.layers.length}});
ck('LAYISO',JSON.stringify(r5.iso)==='["Drainage"]',r5.iso);ck('LAYUNISO',r5.back===0);ck('LAYLOCK / LAYULK',r5.lk&&r5.ulk);ck('LAYOFF',r5.off);ck('LAYMRG',r5.mrg);ck('LAYDEL',r5.del);ck('PURGE empty layers',r5.purged>0,r5.purged);
// locked layer can't be picked
const r6=await run(()=>{const X=CADX,W=X.W;const i=W.ents.findIndex(e=>e.t==='pt');W.layers.find(l=>l.n===W.ents[i].ly).lock=true;X.setTool('matchprop');X.C.mpSrc=null;X.click(W.ents[i].c);const picked=X.C.mpSrc;W.layers.forEach(l=>delete l.lock);
 const dxf=X.toDXF();const back=CADX.fromDXF?null:null;return {picked,pt:/\nPOINT\r?\n/.test(dxf),n:(dxf.match(/\nPOINT\r/g)||[]).length}});
ck('locked layer cannot be selected',r6.picked==null||r6.picked===undefined,r6.picked);ck('DXF writes POINT',r6.pt&&r6.n===5,r6);
const r7=await run(()=>{const ents=CADX.fromDXF(CADX.toDXF());const arr=Array.isArray(ents)?ents:(ents.ents||ents.out||[]);return {pts:arr.filter(e=>e.t==='pt').length}});ck('DXF reads POINT back',r7.pts===5,r7);
const r8=await run(async()=>{CADX.C.sel=new Set([0]);CADX.typed('LIST');await new Promise(r=>setTimeout(r,100));const l=/Line|Polyline|Circle/.test(document.querySelector('#sheet').textContent);closeSheet();H.cadCmds();await new Promise(r=>setTimeout(r,100));const n=document.querySelectorAll('#cad_cl .item').length;closeSheet();
 go('global');H.glTab({dataset:{t:'cmd'}});await new Promise(r=>setTimeout(r,300));return {l,n,impl:GLX.CMDREG.filter(r=>r.status==='Implemented').length}});
ck('LIST shows properties',r8.l);ck('commands palette',r8.n>=30,r8.n);ck('register counts the new commands',r8.impl>=75,r8.impl);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
