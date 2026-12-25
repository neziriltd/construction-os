// PDF tools 5: search with highlights and highlight-all, hyperlinks clickable in the exported PDF, @mentions send a notice, markup
// history and deletion log, wall area, tool chest place, overlay of another drawing, edit text in place, PDF Tools insert pages.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
for(const f of ['test_drawing.pdf','annots.pdf']){await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/'+f);await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4500);await p.evaluate(()=>{try{closeSheet()}catch(e){}})}
await p.evaluate(async()=>{const d=Object.values(Store.drawings).find(x=>/annots/.test(x.name));openDrawing(d.id);await new Promise(r=>setTimeout(r,3000));window.__dl=[];const _d=download;download=function(n,blob,m){window.__dl.push({n,blob});}});
// search
const S=await p.evaluate(async()=>{const h=await P5X.p5Search('grid');const n=h.length;const svg=document.querySelector('#dv_svg').innerHTML;const shown=(svg.match(/fill="#facc15"/g)||[]).length+(svg.match(/fill="#f97316"/g)||[]).length;
 H.p5Open();await new Promise(r=>setTimeout(r,100));const t=document.body.innerText;H.p5Mark();const hl=Object.values(DV.items).filter(i=>i.t==='hl'&&/^Search: grid/.test(i.ly));return {n,shown,sheet:/found/.test(t),hl:hl.length,ctx:h[0]&&h[0].ctx}});
ck('SEARCH finds “grid” on the drawing and highlights it',S.n>=1&&S.shown>=1&&S.sheet&&/grid/i.test(S.ctx),S);ck('Highlight all turns hits into markups on their own layer',S.hl===S.n,S);
// history
const Hh=await p.evaluate(async()=>{const it={t:'text',pts:[100,100],s:12,txt:'A',c:'#000'};dvAdd(it);const id=it.id;P5X.dvUpd(Object.assign({},DV.items[id],{pts:[120,100]}));P5X.dvUpd(Object.assign({},DV.items[id],{st:'Done'}));const h=DV.items[id].hx.map(x=>x.a);
 dvRemove(id);await new Promise(r=>setTimeout(r,200));const log=(Store.drawings[DV.doc.id].mkLog||[]);H.p5Hist();await new Promise(r=>setTimeout(r,100));const t=document.body.innerText;closeSheet();return {h,log:log.length&&log[0].id===id,sheet:/deleted/.test(t)&&/status → Done/.test(t)}});
ck('markup history: created, moved, status; deletion logged; history sheet lists them',JSON.stringify(Hh.h)==='["created","moved or reshaped","status → Done"]'&&Hh.log&&Hh.sheet,Hh);
// mentions
const M=await p.evaluate(async()=>{const it={t:'pen',pts:[10,10,50,50],c:'#f00'};dvAdd(it);const n0=Object.keys(Store.notices||{}).length;const ppl=P5X.p5People();const who=ppl[0]||me();P5X.mkSheet(it.id);await new Promise(r=>setTimeout(r,100));const chip=!!document.querySelector('[data-act=p5At]');
 document.querySelector('#mk_c').value='Please check this @'+who+' thanks';H.dvpCom({dataset:{id:it.id}});await new Promise(r=>setTimeout(r,400));const N=Object.values(Store.notices||{}).filter(x=>x.to===who&&x.item===it.id);closeSheet();return {who,chip,n:N.length,title:N[0]&&N[0].title,comment:(DV.items[it.id].rp||[]).length,found:P5X.p5Mentions('hi @'+who.split(' ')[0])}});
ck('@mention: name chips shown, comment saved, a notice goes to that person',M.chip&&M.n===1&&/mentioned/.test(M.title)&&M.comment===1&&M.found.includes(M.who),M);
// wall area
const Wa=await p.evaluate(async()=>{DV.doc.scale=DV.doc.scale||null;const it={t:'len',pts:[0,0,100,0],c:'#f00'};dvAdd(it);const L=unitsLen(it.pts);P5X.mkSheet(it.id);await new Promise(r=>setTimeout(r,100));document.querySelector('#p5_wh').value='2.4';document.querySelector('#p5_wo').value='1.5';H.p5Wall({dataset:{id:it.id}});closeSheet();const x=DV.items[it.id];return {L,m2:P5X.p5WallM2(x),txt:P5X.measText(x)}});
ck('wall area = length × height − openings, shown with the length',near(Wa.m2,Wa.L*2.4-1.5,1e-9)&&/wall/.test(Wa.txt),Wa);
// tool chest
const T=await p.evaluate(async()=>{const it={t:'text',pts:[300,300],s:14,txt:'HOLD',c:'#dc2626'};dvAdd(it);DV.sel=it.id;H.p5ChestOpen();await new Promise(r=>setTimeout(r,100));document.querySelector('#p5_cn').value='Hold stamp';await H.p5ChestAdd({dataset:{}});const L=LS.get('cos_chest_'+me());H.p5ChestUse({dataset:{i:'0'}});const tool=DV.tool;DV_TAPX.chest(500,600);const placed=Object.values(DV.items).filter(i=>i.txt==='HOLD');return {saved:L.length,tool,placed:placed.length,at:placed.map(i=>i.pts.join(','))}});
ck('tool chest: save a markup, pick it, tap to place a copy at that point',T.saved===1&&T.tool==='chest'&&T.placed===2&&T.at.includes('500,600'),T);
// overlay
const O=await p.evaluate(async()=>{const other=Object.values(Store.drawings).find(x=>/test_drawing/.test(x.name));await P5X.p5Overlay(other.id,1,'red');const el=document.querySelector('#p5_ov');H.p5OvOpen();await new Promise(r=>setTimeout(r,100));H.p5OvNudge({dataset:{x:'1',y:'0'}});const tr=el&&el.style.transform;H.p5OvOff();return {el:!!el,src:el&&/^data:image\/png/.test(el.src),tr,gone:!document.querySelector('#p5_ov')}});
ck('overlay another drawing in red, nudge it, remove it',O.el&&O.src&&/translate\(5px, 0px\)/.test(O.tr)&&O.gone,O);
// edit text
const E=await p.evaluate(async()=>{const T=await P5X.p5TextItems(DV.page);const g=T.find(t=>/Original line work/.test(t.s)&&Math.abs(t.rot)<.01);if(!g)return {none:T.map(t=>t.s)};await DV_TAPX.edt(g.x+g.w/2,g.y-g.h/2);await new Promise(r=>setTimeout(r,100));const v=document.querySelector('#p5_et').value;document.querySelector('#p5_et').value='Revised line work';H.p5EdtGo();
 const L=Object.values(DV.items).filter(i=>i.ly==='Edited text');return {v,types:L.map(i=>i.t+(i.wo?':wo':'')).sort().join(),txt:(L.find(i=>i.t==='text')||{}).txt,fw:(L.find(i=>i.t==='text')||{}).fw}});
ck('edit text: tap a word, change it, old text covered and new text written',E.v==='Original line work'&&E.types==='rect:wo,text'&&E.txt==='Revised line work'&&E.fw==='400',E);
// hyperlinks in export
const X=await p.evaluate(async()=>{const a={t:'hlink',pts:[50,50,150,80],k:'url',url:'https://example.com/spec',lbl:'Spec',c:'#2563eb'};dvAdd(a);const b2={t:'hlink',pts:[50,120,150,150],k:'page',url:'1',lbl:'Page 1',c:'#2563eb'};dvAdd(b2);window.__dl=[];await dvExportPDF();const f=window.__dl.find(x=>/\.pdf$/.test(x.n));
 const L=await loadPdfJs();const pdf=await L.getDocument({data:new Uint8Array(await f.blob.arrayBuffer())}).promise;const pg=await pdf.getPage(1);const an=await pg.getAnnotations();return {n:window.__dl.length,links:an.filter(x=>x.subtype==='Link').map(x=>x.url||('dest:'+JSON.stringify(x.dest)))}});
ck('exported PDF has clickable web and page links',X.n===1&&X.links.includes('https://example.com/spec')&&X.links.some(l=>/^dest:/.test(l)),X);
// PDF Tools insert pages
const I=await p.evaluate(async()=>{go('pdftools');await new Promise(r=>setTimeout(r,300));const P=await loadLib('pdf-lib.min.js',()=>window.PDFLib);const mk=async n=>{const d=await P.PDFDocument.create();for(let i=0;i<n;i++)d.addPage([300,400]);return new Uint8Array(await d.save())};
 document.querySelector('[data-act=ptPick][data-t=insert],[data-t=insert]').click();await new Promise(r=>setTimeout(r,200));const inp=document.querySelector('#pt_in');const acc=inp.getAttribute('accept'),mul=inp.multiple;
 const dt=new DataTransfer();dt.items.add(new File([await mk(3)],'base.pdf',{type:'application/pdf'}));dt.items.add(new File([await mk(2)],'extra.pdf',{type:'application/pdf'}));const cv=document.createElement('canvas');cv.width=40;cv.height=20;const png=await new Promise(r=>cv.toBlob(r,'image/png'));dt.items.add(new File([png],'pic.png',{type:'image/png'}));
 inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,1500));const n=PT.files.length;document.querySelector('[data-pto=at]').value='1';document.querySelector('[data-pto=blank]').value='1';await H.ptRun();await new Promise(r=>setTimeout(r,800));
 const o=PT.out&&PT.out[0];const d=o&&await P.PDFDocument.load(await o.blob.arrayBuffer());return {acc,mul,n,name:o&&o.name,pages:d&&d.getPageCount()}});
ck('PDF Tools Insert pages: after page 1 add 1 blank, 2 pages from another PDF and a picture → 7 pages',/image\/png/.test(I.acc)&&I.mul&&I.n===3&&I.name==='base-inserted.pdf'&&I.pages===7,I);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
