// CAD commands 8: PDFATTACH, IMPORT, MLEADERSTYLE, REFEDIT, SHELL, CHAMFEREDGE, FILLETEDGE.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
const ans={'Text height of new leaders':'300','Leader text':'Gully GY1','Which page':'1'};
p.on('dialog',d=>{const m=d.message();if(d.type()==='confirm'){d.accept();return}const k=Object.keys(ans).find(k=>m.startsWith(k));d.accept(k?ans[k]:'')});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,260);
const run=f=>p.evaluate(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
// PDFATTACH: the page's lines go onto a grey, locked layer
const fc=p.waitForEvent('filechooser');await run(()=>CADX.typed('PDFATTACH'));const ch=await fc;await ch.setFiles(__dirname+'/fx/test_drawing.pdf');await p.waitForTimeout(4000);
const pa=await run(()=>{const W=CADX.W;const L=W.layers.find(l=>l.n==='PDF underlay');const on=W.ents.filter(e=>e.ly==='PDF underlay').length;return {lock:L&&L.lock,c:L&&L.c,on,other:W.ents.filter(e=>e.ly!=='PDF underlay').length}});
ck('PDFATTACH puts the page on a locked grey layer “PDF underlay”',pa.lock===true&&pa.c==='#94a3b8'&&pa.on>0&&pa.other===0,pa);
const fc2=p.waitForEvent('filechooser');await run(()=>CADX.typed('PDFIMPORT'));const ch2=await fc2;await ch2.setFiles(__dirname+'/fx/test_drawing.pdf');await p.waitForTimeout(4000);
ck('a plain PDFIMPORT afterwards stays editable on its own layers',await run(()=>CADX.W.ents.some(e=>e.ly!=='PDF underlay')));
// IMPORT lists the file kinds
ck('IMPORT offers drawings, PDF, underlay, 3D, GIS and survey',await run(()=>{CADX.typed('IMPORT');const t=document.querySelector('#sheet').textContent;const ok=/DXF, DWG or DGN/.test(t)&&/PDF page – lines/.test(t)&&/underlay/.test(t)&&/3D model/.test(t)&&/GIS/.test(t)&&/Survey/.test(t);closeSheet();return ok}));
// MLEADERSTYLE: new leaders use 300 mm text
const ml=await run(()=>{const X=CADX;X.W.ents=[];X.typed('MLEADERSTYLE');X.setTool('mleader');X.click([0,0]);X.click([2000,1000]);const t=X.W.ents.find(e=>e.t==='t');return {h:t&&t.h,s:t&&t.s,mls:X.W.mls}});
ck('MLEADERSTYLE 300: the leader text is 300 mm high',ml.h===300&&ml.s==='Gully GY1',ml);
// REFEDIT opens the referenced drawing
const re=await run(async()=>{const X=CADX;const me=X.C.id;const ids=Object.values(Store.office).filter(d=>d.kind==='cad'&&d.id!==me).map(d=>d.id);let other=ids[0];if(!other){other=await ofCreate('cad',{title:'Site boundary',data:{cad:{ents:[{t:'l',a:[0,0,5000,0],ly:'0'}],layers:[{n:'0',c:'#e2e8f0',on:true}],grid:1000}},noOpen:true})}
 X.W.xrefs=[{doc:other,name:'Site boundary',ins:[0,0],s:1,rot:0}];X.W.ents.push({t:'l',a:[0,0,100,0],ly:'Site boundary|0'});X.C.sel.clear();X.C.sel.add(X.W.ents.length-1);X.typed('REFEDIT');await new Promise(r=>setTimeout(r,1500));return {now:X.C.id,other,back:X.C.refBack===me}});
ck('REFEDIT opens the referenced drawing to change it',re.now===re.other&&re.back,re);
await run(()=>{CADX.C.id=CADX.C.refBack;CADX.C.loaded=null;render()});await p.waitForTimeout(1500);
// SHELL, CHAMFEREDGE, FILLETEDGE with exact volumes
const v=await run(async()=>{const X=CADX,M=CAD3D;const {T}=await M.get3();try{closeSheet()}catch(e){}const set=(k,val)=>{const i=[...document.querySelectorAll('.m3_in')].find(x=>x.dataset.k===k);if(i)i.value=String(val)};const vol=s=>((M.massOf(T,s)||{}).vol_m3||0)*1e9;
 const box=()=>{X.typed('BOX');set('x',0);set('y',0);set('z',0);set('w',1000);set('d',1000);set('h',1000);M.M3.ok();return M.sols()[M.sols().length-1]};
 X.W.solids=[];const b1=box();M.M3.sel=[b1.id];X.typed('SHELL');set('t',100);set('open','yes');M.M3.ok();for(let i=0;i<50;i++){await new Promise(r=>setTimeout(r,200));if(M.sols().length===1&&M.sols()[0].k==='mesh')break}
 const sh=vol(M.sols()[0]);
 X.W.solids=[];const b2=box();M.M3.sel=[b2.id];X.typed('CHAMFEREDGE');set('v',100);M.M3.ok();const ch=vol(M.sols()[0]);
 X.W.solids=[];const b3=box();M.M3.sel=[b3.id];X.typed('FILLETEDGE');set('v',100);M.M3.ok();const fi=vol(M.sols()[0]);
 X.W.solids=[];const b4=box();M.M3.sel=[b4.id];X.typed('FILLETEDGE');set('v',600);M.M3.ok();const big=M.sols()[0].k;
 return {sh,ch,fi,big}});
// open-top shell: 1000³ − 800×800×900 = 0.424 m³
ck('SHELL 100 mm with an open top leaves 0.424 m³',Math.abs(v.sh-4.24e8)/4.24e8<1e-3,v);
ck('CHAMFEREDGE 100 on the 4 vertical edges: 0.98 m³ exactly',Math.abs(v.ch-9.8e8)<1e3,v);
// rounded: 1 − 4·(r² − πr²/4) = 0.99142 m³; 16 segments a corner are within 0.01 %
ck('FILLETEDGE r100: 0.9914 m³ within 0.01 %',Math.abs(v.fi-9.9142e8)/9.9142e8<1e-4,v);
ck('a radius bigger than half the side is refused and the box kept',v.big==='box',v);
ck('maths: chamfer of a 10×10 square by 1 cuts 4 × 0.5',await run(()=>{const P=CAD8.cornerCut([[0,0],[10,0],[10,10],[0,10]],'chamfer',1,16);let a=0;for(let i=0;i<P.length;i++){const j=(i+1)%P.length;a+=P[i][0]*P[j][1]-P[j][0]*P[i][1]}return P.length===8&&Math.abs(a/2-98)<1e-9}));
const reg=await run(()=>{const S=c=>(GLX.CMDREG.find(r=>r.cmd===c)||{}).status;return ['PDFATTACH','IMPORT','MLEADERSTYLE','REFEDIT','SHELL','CHAMFEREDGE','FILLETEDGE'].map(c=>c+':'+S(c))});
ck('the register shows these commands as implemented',reg.every(x=>/Implemented$/.test(x)),reg);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
