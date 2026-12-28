// PDF tools 7: viewports (a second scale on a page, used by every measurement inside it everywhere) and spaces (named rooms that group markups).
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept('Kitchen'));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
try{await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',''+__dirname+'/fx/test_drawing.pdf');await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4000);
if(await p.evaluate(()=>S.view)!=='drawing'){await p.evaluate(()=>{const d=Object.values(Store.drawings)[0];openDrawing(d.id)});await p.waitForTimeout(3000)}
// page scale: 1 unit = 10 mm; the detail box is drawn 5× larger (1 unit = 2 mm)
await p.evaluate(()=>setScale(0.01,'1 unit = 10 mm'));await p.waitForTimeout(300);
ck('menus offer viewports and spaces',await p.evaluate(()=>{const f=n=>(DVMENU.find(g=>g[0]===n)||[])[1].map(r=>r[0]);return f('Measure').includes('dvVp')&&f('Measure').includes('dvVpList')&&f('Markup').includes('dvSpaces')}));
await p.evaluate(()=>{dvAdd({t:'len',pts:[50,50,150,50],c:'#2563eb'})});
await p.evaluate(()=>{H.dvVp();DV_TAPX.vport(300,300);DV_TAPX.vport(500,450)});await p.waitForTimeout(300);
ck('a new viewport asks for its name and scale',await p.evaluate(()=>/Viewport/.test(document.querySelector('#sheet').textContent)&&!!document.querySelector('[data-act=dvVpCal]')));
// calibrate: 100 units inside the box = 0.2 m
await p.evaluate(()=>{document.querySelector('#vp_n').value='Detail A';H.dvVpCal();DV_TAPX.vpcal(320,320);DV_TAPX.vpcal(420,320);document.querySelector('#vpc_m').value='0.2';H.dvVpCalSave()});await p.waitForTimeout(300);
const v=await p.evaluate(()=>{const v=Object.values(DV.items).find(i=>i.t==='vport');return v&&{n:v.txt,m:v.sc&&v.sc.m}});
ck('viewport saved with its name and calibrated scale (0.002 m per unit)',v&&v.n==='Detail A'&&Math.abs(v.m-0.002)<1e-12,v);
await p.evaluate(()=>{dvAdd({t:'len',pts:[320,400,420,400],c:'#16a34a'});dvAdd({t:'area',pts:[320,330,370,330,370,380,320,380],c:'#16a34a'})});
const M=await p.evaluate(()=>{const L=Object.values(DV.items);const out=L.find(i=>i.t==='len'&&i.pts[0]===50),inn=L.find(i=>i.t==='len'&&i.pts[0]===320),ar=L.find(i=>i.t==='area');return {out:measValueOf(out),inn:measValueOf(inn),ar:measValueOf(ar),txt:measTextOf(inn),tag:inn.vp&&!out.vp,svg:document.querySelector('#dv_svg').textContent}});
ck('outside the viewport: 100 units = 1.00 m (page scale)',Math.abs(M.out-1)<1e-9,M);
ck('inside the viewport: 100 units = 0.20 m, 50×50 units = 0.01 m²',Math.abs(M.inn-0.2)<1e-9&&Math.abs(M.ar-0.01)<1e-9&&M.tag,M);
ck('labels on the drawing use each scale',/0\.20 m/.test(M.svg)&&/1\.00 m/.test(M.svg)&&/Detail A/.test(M.svg),M.svg.slice(0,300));
const T=await p.evaluate(()=>{const t=pageTotals();const s=dvScaleOf(null);return t.L*s.m});ck('page totals add 1.00 + 0.20 = 1.20 m',Math.abs(T-1.2)<1e-9,T);
const L=await p.evaluate(()=>PDF2.legRows(DV.page));ck('legend uses each scale: green length 0.20 m, blue 1.00 m, area 0.01 m²',L.some(r=>r.c==='#16a34a'&&r.l==='Length × 1'&&r.v==='0.20 m')&&L.some(r=>r.c==='#2563eb'&&r.v==='1.00 m')&&L.some(r=>r.l==='Area × 1'&&r.v==='0.01 m²'),L);
const rows=await p.evaluate(()=>{H.dvpML&&H.dvpML();let got=null;const k=download;download=(n,b)=>{got=n};try{}finally{download=k}const t=document.querySelector('#sheet');return t?t.textContent:''});
// moving the measurement out of the viewport puts it back on the page scale
await p.evaluate(()=>{const it=Object.values(DV.items).find(i=>i.t==='len'&&i.pts[0]===320);const n=clone(it);n.pts=[20,600,120,600];MKX.dvPut(n)});
ck('a measurement moved out of the viewport goes back to the page scale',await p.evaluate(()=>{const it=Object.values(DV.items).find(i=>i.t==='len'&&i.pts[0]===20);return !it.vs&&Math.abs(measValueOf(it)-1)<1e-9}));
await p.evaluate(()=>{const it=Object.values(DV.items).find(i=>i.t==='len'&&i.pts[0]===20);const n=clone(it);n.pts=[320,400,420,400];MKX.dvPut(n)});
// printed scale on the viewport changes its measurements at once
await p.evaluate(()=>{const v=Object.values(DV.items).find(i=>i.t==='vport');H.dvVpOpen({dataset:{id:v.id}});H.dvVpRatio({dataset:{r:'5'}})});
ck('changing the viewport to 1:5 re-measures what is inside',await p.evaluate(()=>{const it=Object.values(DV.items).find(i=>i.t==='len'&&i.pts[0]===320);return Math.abs(measValueOf(it)-100*0.0254/72*5)<1e-9&&/1:5/.test(it.vs.label)}));
ck('viewport list shows it with its measurements',await p.evaluate(()=>{try{closeSheet()}catch(e){}H.dvVpList();const t=document.querySelector('#sheet').textContent;return /Detail A/.test(t)&&/1:5/.test(t)&&/2 measurements/.test(t)}),await p.evaluate(()=>document.querySelector('#sheet').textContent));
// spaces
await p.evaluate(()=>{try{closeSheet()}catch(e){}H.dvSpace();[[0,0],[200,0],[200,200],[0,200]].forEach(([x,y])=>DV_TAPX.space(x,y))});
ck('space tool shows Finish after 3 corners',await p.evaluate(()=>!!document.querySelector('[data-act=dvSpaceDone]')));
await p.evaluate(()=>H.dvSpaceDone());await p.waitForTimeout(300);
ck('the space is saved with its name',await p.evaluate(()=>Object.values(DV.items).some(i=>i.t==='space'&&i.txt==='Kitchen')));
ck('a markup inside belongs to the space, one outside does not',await p.evaluate(()=>{const L=Object.values(DV.items);return spaceOf(L.find(i=>i.t==='len'&&i.pts[0]===50))==='Kitchen'&&spaceOf(L.find(i=>i.t==='area'))===''}));
const sp=await p.evaluate(()=>{H.dvSpaces();return document.querySelector('#sheet').textContent});ck('spaces summary: floor 4.00 m², 1 markup, lengths 1.00 m',/Kitchen/.test(sp)&&/Floor 4\.00 m²/.test(sp)&&/1 markup\b/.test(sp)&&/lengths 1\.00 m/.test(sp),sp);
// Excel export carries the Space and Scale columns
const x=await p.evaluate(async()=>{try{closeSheet()}catch(e){}const X=await getXLSX();let got=null;const k=download;download=(n,b)=>{got=b};try{H.dvpML&&H.dvpML();const btn=document.querySelector('[data-act=dvpXLSX]');btn&&btn.click();await new Promise(r=>setTimeout(r,1500))}finally{download=k}if(!got)return null;const wb=X.read(await got.arrayBuffer(),{type:'array'});const ws=wb.Sheets[wb.SheetNames[0]];return X.utils.sheet_to_json(ws,{header:1})});
ck('markups Excel has Space and Scale columns with the right values',x&&x[0].includes('Space')&&x[0].includes('Scale')&&x.some(r=>r.includes('Kitchen'))&&x.some(r=>String(r[x[0].indexOf('Scale')]||'').includes('Detail A')),x&&x.slice(0,4));
// exported PDF still builds with viewports and spaces on the page
const s=await p.evaluate(async()=>{let out=0;const keep=download;let pr=null;download=(n,d)=>{out=d.size};try{await dvExportPDF()}finally{download=keep}return out});ck('the PDF exports with viewports and spaces',s>1000,s);
await p.reload();await p.waitForTimeout(6000);await p.evaluate(()=>{try{closeSheet()}catch(e){}const d=Object.values(Store.drawings)[0];openDrawing(d.id)});await p.waitForTimeout(3000);
ck('viewport scale and space are kept after reopening',await p.evaluate(()=>{const L=Object.values(DV.items);const it=L.find(i=>i.t==='len'&&i.pts[0]===320);return L.some(i=>i.t==='vport'&&i.sc)&&L.some(i=>i.t==='space')&&it&&Math.abs(measValueOf(it)-100*0.0254/72*5)<1e-9}));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
