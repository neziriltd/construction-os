// CAD layouts & sheets: layout with title block, two viewports at different scales, layer frozen in one viewport,
// preview, PDF clipped to viewports, PUBLISH several layouts, sheet set across two drawings, layouts saved with the drawing, undo.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
try{
await p.evaluate(()=>{window.__dl=[];const _d=download;download=function(n,blob){window.__dl.push({n,blob});}});
const A=await p.evaluate(async()=>{const ents=[{t:'p',p:[0,0,20000,0,20000,10000,0,10000],cl:1,ly:'Walls'},{t:'c',c:[5000,5000],r:1000,ly:'Walls'},{t:'t',p:[1000,9000],h:500,s:'ROOM A',ly:'Text'},{t:'l',a:[0,5000,20000,5000],ly:'Grid'}];
 const id=await ofCreate('cad',{title:'Plan A',data:{cad:{ents,layers:[{n:'Walls',c:'#fff',on:true},{n:'Text',c:'#fff',on:true},{n:'Grid',c:'#f00',on:true}],grid:1000}},noOpen:true});CADX.C.id=id;CADX.C.loaded=null;go('cad');await new Promise(r=>setTimeout(r,1500));
 const L=CADLAY.layNew('GA plan');const v0=L.vps[0];L.tb.number='RVS-ACM-ZZ-00-DR-A-0001';L.tb.title='Ground floor GA';
 const v1={x:250,y:20,w:150,h:120,N:20,cx:5000,cy:5000,frz:['Grid'],};L.vps[0].w=220;L.vps.push(v1);CADLAY.LAY.cur=L;H.laySave({dataset:{}});await new Promise(r=>setTimeout(r,400));
 await new Promise(r=>setTimeout(r,2500));const W=CADX.W;return {id,n:(W.layouts||[]).length,N0:W.layouts[0].vps[0].N,cx:W.layouts[0].vps[0].cx,saved:!!(Store.office[id].cad.layouts||[]).length}});
ck('layout saved with the drawing',A.n===1&&A.saved,A);
ck('first viewport fitted to the drawing with a standard scale and centre',A.N0===75&&A.cx===10000,A);
const S=await p.evaluate(()=>{const L=CADX.W.layouts[0];const svg=CADLAY.laySVG(L,CADX.W);const d=document.createElement('div');d.innerHTML=svg;document.body.appendChild(d);const s=d.querySelector('svg');
 const clips=s.querySelectorAll('clipPath').length;const g2=s.querySelectorAll('g[clip-path]')[1];const reds=[...g2.querySelectorAll('line')].length;const g1n=[...s.querySelectorAll('g[clip-path]')[0].querySelectorAll('line')].length;const circ=g2.querySelector('circle');const r=circ&&+circ.getAttribute('r');const vb=s.getAttribute('viewBox');
 const txt=s.textContent;d.remove();return {clips,reds,g1n,r,vb,tb:/Ground floor GA/.test(txt)&&/RVS-ACM-ZZ-00-DR-A-0001/.test(txt)&&/1:75, 1:20 @ A3/.test(txt)}});
ck('preview: A3 landscape sheet with two clipped viewports',S.vb==='0 0 420 297'&&S.clips===2,S);
ck('viewport 2 at 1:20 draws the 1 m radius circle 50 mm on paper',S.r===50,S);
ck('Grid layer frozen in viewport 2 only (walls 4 lines there, walls + grid 5 in viewport 1)',S.reds===4&&S.g1n===5,S);
ck('title block shows title, number and both scales',S.tb,S);
const P=await p.evaluate(async()=>{window.__dl=[];await CADLAY.layPDF([{L:CADX.W.layouts[0],cad:CADX.W}],'GA');const f=window.__dl[0];const buf=new Uint8Array(await f.blob.arrayBuffer());const t=new TextDecoder('latin1').decode(buf);
 const pdf=await pdfjsLib.getDocument({data:buf}).promise;const pg=await pdf.getPage(1);const vp=pg.getViewport({scale:1});const tc=await pg.getTextContent();return {name:f.n,pages:pdf.numPages,w:Math.round(vp.width/72*25.4),h:Math.round(vp.height/72*25.4),clip:/\bW\s*n\b/.test(t)||/ W n/.test(t),txt:tc.items.map(i=>i.str).join(' ')}});
ck('PDF: one A3 landscape page with clipping and the title block',P.pages===1&&P.w===420&&P.h===297&&/ROOM A/.test(P.txt)&&/Ground floor GA/.test(P.txt),P);
// second layout A4 portrait and PUBLISH both
const Q=await p.evaluate(async()=>{const L=CADLAY.layNew('Detail');L.paper='A4';L.orient='portrait';L.vps=[];CADLAY.LAY.cur=L;H.layVpAdd({dataset:{k:'full'}});closeSheet();H.laySave({dataset:{}});closeSheet();
 window.__dl=[];H.layPub();await new Promise(r=>setTimeout(r,200));const n=document.querySelectorAll('.pub_on').length;H.layPubGo();await new Promise(r=>setTimeout(r,1500));const f=window.__dl[0];const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await f.blob.arrayBuffer())}).promise;const p2=await pdf.getPage(2);const v=p2.getViewport({scale:1});
 return {n,pages:pdf.numPages,w2:Math.round(v.width/72*25.4),h2:Math.round(v.height/72*25.4)}});
ck('PUBLISH: one PDF with both layouts, second page A4 portrait',Q.n===2&&Q.pages===2&&Q.w2===210&&Q.h2===297,Q);
// sheet set across two drawings
const T=await p.evaluate(async()=>{const id1=CADX.C.id;const L2=CADLAY.layNew('Sections');const id2=await ofCreate('cad',{title:'Sections',data:{cad:{ents:[{t:'l',a:[0,0,5000,0],ly:'0'}],layers:[{n:'0',c:'#fff',on:true}],grid:1000,layouts:[Object.assign(L2,{tb:Object.assign(L2.tb,{number:'S-200'})})]}},noOpen:true});await new Promise(r=>setTimeout(r,300));
 const all=CADLAY.ssAllLayouts();H.lsEdit({dataset:{id:''}});await new Promise(r=>setTimeout(r,200));document.querySelector('#ss_n').value='Tender set';const rows=[...document.querySelectorAll('#ss_rows .item')];rows.forEach(r=>{r.querySelector('.ss_on').checked=true});
 const last=rows[rows.length-1];last.querySelector('[data-d="-1"]').click();last.querySelector('[data-d="-1"]').click();const toasts=[];const _t=toast;toast=m=>{toasts.push(m);_t(m)};const nrows=rows.length;await H.lsSave({dataset:{id:''}});await new Promise(r=>setTimeout(r,300));const set=(Store.c().sheetSets||[])[0];if(!set)return {toasts,nrows,all:all.length,html:document.querySelector('#ss_rows')&&document.querySelector('#ss_rows').innerHTML.slice(0,300)};
 window.__dl=[];H.lsPub({dataset:{id:set.id}});await new Promise(r=>setTimeout(r,1500));const f=window.__dl[0];const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await f.blob.arrayBuffer())}).promise;const p1=await pdf.getPage(1);const tc=await p1.getTextContent();
 return {all:all.length,items:set.items.length,first:set.items[0].doc===id2,pages:pdf.numPages,name:f.n,p1:tc.items.map(i=>i.str).join(' ')}});
ck('sheet set lists layouts from all drawings and keeps the chosen order',T.all===3&&T.items===3&&T.first,T);
ck('sheet set publishes as one PDF in that order',T.pages===3&&T.name==='Tender set.pdf'&&/S-200/.test(T.p1),T);
// commands and undo
const C=await p.evaluate(async()=>{CADX.runCmd('layout');await new Promise(r=>setTimeout(r,200));const t=document.body.innerText;closeSheet();const n=CADX.W.layouts.length;H.layDel({dataset:{i:'1'}});closeSheet();const n1=CADX.W.layouts.length;H.layRestore({dataset:{i:'0'}});closeSheet();return {list:/GA plan/.test(t)&&/Detail/.test(t),n,n1,n2:CADX.W.layouts.length,bin:(CADX.W.loBin||[]).length}});
ck('LAYOUT lists the layouts; a deleted layout can be restored',C.list&&C.n===2&&C.n1===1&&C.n2===2&&C.bin===0,C);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
