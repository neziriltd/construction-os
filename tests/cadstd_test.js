// CAD standards: DIMSTYLE, DIMOVERRIDE, STYLE, FIELD / UPDATEFIELD, ETRANSMIT, and the AutoCAD command register following what really runs.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
const ans={'Name of the new dimension style':'Metres','Dimension text':'Approx <>','Name of the new text style':'Notes 3.5'};
p.on('dialog',d=>{const m=d.message();if(d.type()==='confirm'){d.accept();return}const k=Object.keys(ans).find(k=>m.startsWith(k));d.accept(k?ans[k]:'')});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,260);
const run=f=>p.evaluate(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
// a dimension of 2450 mm, before any style: 2450
const d0=await run(()=>{const X=CADX;X.W.ents.push({t:'d',a:[0,0,2450,0],o:500,ly:'0'});X.typed('UPDATEFIELD');const e=X.W.ents[X.W.ents.length-1];return {ds:e.ds,txt:COS_DIMTXT(e,2450),dxf:/\n2450\r?\n/.test(X.toDXF())}});
ck('a new dimension takes the Standard style and reads 2450',d0.ds==='Standard'&&d0.txt==='2450'&&d0.dxf,d0);
// a Metres style: factor 0.001, 3 decimals, suffix " m", text height 250
await run(()=>{CADX.typed('DIMSTYLE')});ck('DIMSTYLE opens the dimension styles',await run(()=>/Dimension styles/.test(document.querySelector('#sheet').textContent)));
await run(()=>{H.cadDsNew()});await p.waitForTimeout(200);
await run(()=>{document.querySelector('#ds_dec').value='3';document.querySelector('#ds_lf').value='0.001';document.querySelector('#ds_suf').value=' m';document.querySelector('#ds_h').value='250';H.cadDsSave()});
const d1=await run(()=>{const X=CADX;X.W.ents.push({t:'d',a:[0,-2000,2450,-2000],o:500,ly:'0'});X.typed('UPDATEFIELD');const e=X.W.ents[X.W.ents.length-1];const dxf=X.toDXF();const old=X.W.ents.find(x=>x.t==='d'&&x.a[1]===0);return {ds:e.ds,txt:COS_DIMTXT(e,2450),old:COS_DIMTXT(old,2450),inDxf:dxf.includes('2.450 m'),h250:/\n40\r?\n250\r?\n[\s\S]{0,400}2\.450 m/.test(dxf)}});
ck('new dimensions use the current Metres style: 2.450 m',d1.ds==='Metres'&&d1.txt==='2.450 m'&&d1.inDxf,d1);
ck('the older dimension keeps its own style',d1.old==='2450',d1);
ck('DXF text height follows the style (250)',d1.h250,d1);
// apply the style to a selected dimension
const d2=await run(()=>{const X=CADX;const i=X.W.ents.findIndex(x=>x.t==='d'&&x.a[1]===0);X.C.sel.clear();X.C.sel.add(i);X.typed('DIMSTYLE');document.querySelector('#ds_pick').value='Metres';H.cadDsApply();return COS_DIMTXT(X.W.ents[i],2450)});
ck('Apply to selected switches a dimension to Metres',d2==='2.450 m',d2);
// DIMOVERRIDE keeps the measured value where <> is
const d3=await run(()=>{const X=CADX;const i=X.W.ents.findIndex(x=>x.t==='d'&&x.a[1]===0);X.C.sel.clear();X.C.sel.add(i);X.typed('DIMOVERRIDE');return {t:COS_DIMTXT(X.W.ents[i],2450),dxf:X.toDXF().includes('Approx 2.450 m')}});
ck('DIMOVERRIDE: Approx <> shows Approx 2.450 m, also in DXF',d3.t==='Approx 2.450 m'&&d3.dxf,d3);
const dw=await run(()=>{const r=COS_DWG.parse(COS_DWGW.fromCad(CADX.W));return (r.ents||[]).filter(e=>e.t==='t').map(e=>e.s||e.txt||e.v)});ck('the saved DWG reads back with the styled dimension text',dw.includes('2.450 m')&&dw.includes('Approx 2.450 m'),dw);
// STYLE: new text takes the style's height
await run(()=>{CADX.C.sel.clear();CADX.typed('STYLE');H.cadTsNew()});await p.waitForTimeout(200);
await run(()=>{document.querySelector('#ts_h').value='350';H.cadTsSave()});
const t1=await run(()=>{const X=CADX;X.W.ents.push({t:'t',p:[0,5000],s:'Kerb line',h:100,ly:'0'});X.typed('UPDATEFIELD');const e=X.W.ents[X.W.ents.length-1];return {st:e.st,h:e.h}});
ck('STYLE: new text uses Notes 3.5 at 350 mm',t1.st==='Notes 3.5'&&t1.h===350,t1);
// FIELD: area of a rectangle that updates itself
const f1=await run(()=>{const X=CADX;X.W.ents.push({t:'p',p:[0,10000,2000,10000,2000,13000,0,13000],cl:1,ly:'0'});const i=X.W.ents.length-1;X.C.sel.clear();X.C.sel.add(i);X.typed('FIELD');const opt=[...document.querySelectorAll('#fl_k option')].map(o=>o.value);document.querySelector('#fl_k').value='area';document.querySelector('#fl_pre').value='Area: ';H.cadFldGo();X.click([500,11000]);const e=X.W.ents[X.W.ents.length-1];return {opt,s:e.s,fld:e.fld}});
ck('FIELD offers area for a selected shape and places "Area: 6.00 m²"',f1.opt.includes('area')&&f1.s==='Area: 6.00 m²'&&/^area:/.test(f1.fld),f1);
const f2=await run(()=>{const X=CADX;const r=X.W.ents.find(e=>e.t==='p'&&e.p[1]===10000);r.p=[0,10000,4000,10000,4000,13000,0,13000];X.typed('UPDATEFIELD');return X.W.ents.find(e=>e.fld&&/^area:/.test(e.fld)).s});
ck('when the shape grows, the field reads 12.00 m²',f2==='Area: 12.00 m²',f2);
const f3=await run(()=>{const X=CADX;X.C.sel.clear();X.typed('FIELD');document.querySelector('#fl_k').value='date';document.querySelector('#fl_pre').value='Printed ';H.cadFldGo();X.click([500,15000]);return X.W.ents[X.W.ents.length-1].s});
ck('a date field shows today',f3==='Printed '+new Date().toLocaleDateString('en-GB'),f3);
// ETRANSMIT: one zip with DXF, DWG and the transmittal list
const z=await run(async()=>{let got=null;const k=download;download=(n,bl)=>{got={n,bl}};try{CADX.typed('ETRANSMIT');for(let i=0;i<40&&!got;i++)await new Promise(r=>setTimeout(r,150))}finally{download=k}if(!got)return null;const JS=await getJSZip();const zz=await JS.loadAsync(got.bl);const names=Object.keys(zz.files);const t=await zz.file('transmittal.txt').async('string');return {n:got.n,names,t}});
ck('ETRANSMIT gives a zip with the DXF, the DWG and the transmittal',z&&/transmittal\.zip$/.test(z.n)&&z.names.some(n=>/\.dxf$/.test(n))&&z.names.some(n=>/\.dwg$/.test(n))&&/Transmittal/.test(z.t)&&/Units: millimetres/.test(z.t),z);
// aliases and the register
ck('XBIND opens the references sheet',await run(()=>{CADX.typed('XBIND');return /Attach|reference/i.test((document.querySelector('#sheet')||{}).textContent||'')}));
const reg=await run(()=>{try{closeSheet()}catch(e){}const S=c=>(GLX.CMDREG.find(r=>r.cmd===c)||{}).status;return {ds:S('DIMSTYLE'),st:S('STYLE'),fl:S('FIELD'),et:S('ETRANSMIT'),xr:S('XREF'),box:S('BOX'),xb:S('XBIND'),vp:S('VPORTS'),plan:S('OTRACK')}});
ck('the AutoCAD register shows the new and existing commands as implemented',reg.ds==='Implemented'&&reg.st==='Implemented'&&reg.fl==='Implemented'&&reg.et==='Implemented'&&reg.xr==='Implemented'&&reg.box==='Implemented'&&reg.xb==='Implemented'&&reg.vp==='Implemented',reg);
ck('every AutoCAD command in the register now runs in C-OS CAD',await run(()=>GLX.CMDREG.length>=140&&GLX.CMDREG.every(x=>x.status==='Implemented')),reg);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
