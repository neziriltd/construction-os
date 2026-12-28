// PDF tools 6: auto area from the drawing's own lines, arc length, snapshot, linking drawing numbers, and a new revision (slip sheet) that carries markups across.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const up=async(name,b64,mime,dname)=>{await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',{name,mimeType:mime,buffer:Buffer.from(b64,'base64')});await p.waitForTimeout(800);
 await p.evaluate(n=>{const i=document.querySelector('#dw_n');if(i)i.value=n;const b=document.querySelector('[data-act=dwUpload]');b&&b.click()},dname);await p.waitForTimeout(4000)};
try{
// 1) a plan picture: one closed room, and an open space beside it
const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=1000;c.height=800;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1000,800);g.strokeStyle='#000';g.lineWidth=4;g.strokeRect(100,100,400,300);
 g.beginPath();g.moveTo(600,100);g.lineTo(900,100);g.lineTo(900,400);g.stroke();g.font='20px Arial';g.fillStyle='#000';g.fillText('KITCHEN',250,250);return c.toDataURL('image/png').split(',')[1]});
await up('room.png',png,'image/png','Room plan');
ck('the plan picture opens',await p.evaluate(()=>S.view==='drawing'&&DV.W===1000&&DV.H===800),await p.evaluate(()=>[S.view,DV.W,DV.H]));
await p.evaluate(()=>setScale(0.01,'1 unit = 10 mm'));await p.waitForTimeout(300);
ck('menus offer the new tools',await p.evaluate(()=>{const f=n=>(DVMENU.find(g=>g[0]===n)||[])[1].map(r=>r[0]);return f('Measure').includes('dvDfill')&&f('Measure').includes('dvArc')&&f('Markup').includes('dvSnap')&&f('Document').includes('dvAutoLink')&&f('File').includes('dvSlip')}));
await p.evaluate(()=>H.dvDfill());ck('auto area shows its helper with Close gaps',await p.evaluate(()=>DV.tool==='dfill'&&/Tap inside a room/.test(document.querySelector('#dv_ctx').textContent)&&/Close gaps/.test(document.querySelector('#dv_ctx').textContent)));
const A=await p.evaluate(()=>{DV_TAPX.dfill(180,320);const a=Object.values(DV.items).filter(i=>i.t==='area'&&i.auto);return a.map(i=>({m2:unitsArea(i.pts)*1e-4,n:i.pts.length/2}))});
// inside face of a 4-unit line round 100..500 × 100..400 is 396 × 296 = 11.72 m²; the words inside the room do not break it
ck('auto area finds the room: about 11.72 m² (within 1.5%), traced as a simple outline',A.length===1&&Math.abs(A[0].m2-11.7216)/11.7216<0.015&&A[0].n<=12,A);
const leak=await p.evaluate(()=>{DV_TAPX.dfill(750,300);return [Object.values(DV.items).filter(i=>i.t==='area').length,(document.querySelector('#toast')||{}).textContent||'']});
ck('an open space is refused, not measured',leak[0]===1&&/isn’t closed/.test(leak[1]),leak);
const onl=await p.evaluate(()=>{DV_TAPX.dfill(100,250);return (document.querySelector('#toast')||{}).textContent||''});ck('a tap on a line asks for a tap inside',/on a line/.test(onl),onl);
ck('the auto area counts in the legend and Excel totals like any area',await p.evaluate(()=>PDF2.legRows(DV.page).some(r=>/^Area × 1$/.test(r.l)&&/^11\.\d\d m²$/.test(r.v))),await p.evaluate(()=>PDF2.legRows(DV.page)));
// 2) arc length: half circle of radius 100 units = 3.14 m
await p.evaluate(()=>H.dvArc());ck('arc tool asks for the start',await p.evaluate(()=>/start of the arc/.test(document.querySelector('#dv_ctx').textContent)));
await p.evaluate(()=>{DV_TAPX.arcm(100,600)});ck('then a point on the arc',await p.evaluate(()=>/point on the arc/.test(document.querySelector('#dv_ctx').textContent)));
await p.evaluate(()=>{DV_TAPX.arcm(200,500);DV_TAPX.arcm(300,600)});
const ar=await p.evaluate(()=>{const it=Object.values(DV.items).find(i=>i.arc);return it&&{t:it.t,m:unitsLen(it.pts)*0.01,txt:it.txt}});
ck('arc is kept as a polylength of 3.14 m with its radius 1.00 m',ar&&ar.t==='plen'&&Math.abs(ar.m-Math.PI)<0.005&&/R 1\.00 m/.test(ar.txt),ar);
ck('three points in a line are refused',await p.evaluate(()=>{const n=Object.values(DV.items).length;DV_TAPX.arcm(0,700);DV_TAPX.arcm(50,700);DV_TAPX.arcm(100,700);return Object.values(DV.items).length===n&&/straight line/.test(document.querySelector('#toast').textContent)}));
ck('maths: circle through three points',await p.evaluate(()=>{const g=PDF6.arc3([0,0],[1,1],[2,0]);return Math.abs(g.r-1)<1e-9&&Math.abs(g.len-Math.PI)<1e-9}));
// 3) snapshot
await p.evaluate(()=>{H.dvSnap();DV_TAPX.snap(80,80);DV_TAPX.snap(520,420)});await p.waitForTimeout(800);
const sn=await p.evaluate(async()=>{const img=document.querySelector('#sheet img');let got=null;const k=download;download=(n,bl)=>{got={n,size:bl.size,type:bl.type}};try{H.dvSnapSave()}finally{download=k}return {img:!!img&&img.naturalWidth,txt:document.querySelector('#sheet').textContent,got}});
ck('snapshot shows the picture with its size and downloads a PNG',sn.img===440&&/440 × 340 px/.test(sn.txt)&&sn.got&&/snapshot\.png$/.test(sn.got.n)&&sn.got.type==='image/png'&&sn.got.size>500,sn);
await p.evaluate(()=>{try{closeSheet()}catch(e){}});
// 4) link drawing numbers: a PDF that mentions A-101, and a drawing called "A-101 Ground floor plan"
const pdf=await p.evaluate(async()=>{const J=await getJsPDF();const d=new J({unit:'pt',format:'a4'});d.setFontSize(14);d.text('General notes',60,80);d.text('For the kitchen layout refer to A-101.',60,120);d.text('Drainage: see A-1010 (not in this project)',60,160);const ab=d.output('arraybuffer');let s='';const a=new Uint8Array(ab);for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)});
const tgt=await p.evaluate(async()=>{const pid=(Object.values(Store.drawings)[0]||{}).projectId;const d={id:uid(),name:'A-101 Ground floor plan',rev:'C01',projectId:pid,kind:'pdf',pages:1,createdAt:Date.now(),by:me()};await Store.put('drawings',d);return d.id});
await up('notes.pdf',pdf,'application/pdf','S-001 General notes');
await p.evaluate(()=>H.dvAutoLink());await p.waitForTimeout(2500);
const L=await p.evaluate(()=>({its:Object.values(DV.items).filter(i=>i.t==='hlink'),sheet:(document.querySelector('#sheet')||{}).textContent||''}));
ck('one link is made, to the A-101 drawing, over the words on the page',L.its.length===1&&L.its[0].k==='draw'&&L.its[0].url===tgt&&L.its[0].page===1&&L.its[0].pts[0]>200&&L.its[0].pts[2]<300&&L.its[0].pts[2]-L.its[0].pts[0]<60&&L.its[0].pts[1]>100&&L.its[0].pts[1]<125,L);
ck('A-1010 is not mistaken for A-101',L.its.every(i=>i.txt==='A-101'));
ck('the result lists what was linked',/1 link added/.test(L.sheet)&&/A-101/.test(L.sheet),L.sheet.slice(0,200));
await p.evaluate(()=>{try{closeSheet()}catch(e){}H.dvAutoLink()});await p.waitForTimeout(2500);
ck('running it again adds no duplicates',await p.evaluate(()=>Object.values(DV.items).filter(i=>i.t==='hlink').length===1));
ck('drawing numbers: found in names, not in plain words',await p.evaluate(()=>PDF6.dwgCode('A-101 Ground floor plan')==='A-101'&&PDF6.dwgCode('Ground floor')===''&&PDF6.dwgCode('2B-ARC-ZZ-01-DR-A-1001 GA')==='2B-ARC-ZZ-01-DR-A-1001'));
// 5) new revision (slip sheet)
await p.evaluate(()=>{try{closeSheet()}catch(e){}dvAdd({t:'len',pts:[60,200,300,200],c:'#2563eb'})});const oldId=await p.evaluate(()=>DV.id);const nOld=await p.evaluate(()=>Object.values(DV.items).length);
await p.evaluate(()=>H.dvSlip());await p.setInputFiles('#ss_f',{name:'notes-c02.pdf',mimeType:'application/pdf',buffer:Buffer.from(pdf,'base64')});await p.evaluate(()=>{document.querySelector('#ss_r').value='C02';H.dvSlipGo(document.querySelector('[data-act=dvSlipGo]'))});await p.waitForTimeout(5000);
const ss=await p.evaluate(o=>({cur:DV.id,doc:DV.doc&&{name:DV.doc.name,rev:DV.doc.rev,prev:DV.doc.prevId},old:Store.drawings[o]&&Store.drawings[o].supersededBy,n:Object.values(DV.items).length,carried:Object.values(DV.items).every(i=>i.carried)}),oldId);
ck('the new revision is current, same name, rev C02, linked to the old one',ss.cur!==oldId&&ss.doc&&ss.doc.name==='S-001 General notes'&&ss.doc.rev==='C02'&&ss.doc.prev===oldId,ss);
ck('the old revision is marked superseded by the new one',ss.old===ss.cur,ss);
ck('every markup is carried across',ss.n===nOld&&ss.carried,{ss,nOld});
await p.evaluate(o=>openDrawing(o),oldId);await p.waitForTimeout(2500);ck('opening the old one says Superseded',await p.evaluate(()=>/Superseded/.test(document.querySelector('#dv_nm').textContent)));
await p.reload();await p.waitForTimeout(6000);ck('the new revision and its markups are kept after reloading',await p.evaluate(c=>{const d=Store.drawings[c];return !!d&&d.rev==='C02'},ss.cur));
await p.evaluate(c=>{try{closeSheet()}catch(e){}openDrawing(c)},ss.cur);await p.waitForTimeout(3000);ck('carried markups load with the new revision',await p.evaluate(n=>Object.values(DV.items).length===n,nOld));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
