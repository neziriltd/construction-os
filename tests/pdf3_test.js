// PDF tools 3: markups saved in a PDF by other software become editable and erasable, the PDF shows without them (no double drawing),
// "Show as received" brings the original back, Whiteout covers the drawing and is exported, erase works inside boxes, nothing is imported twice.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
try{await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/annots.pdf');await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4500);
if(await p.evaluate(()=>S.view)!=='drawing'){await p.evaluate(()=>{const d=Object.values(Store.drawings)[0];openDrawing(d.id)});await p.waitForTimeout(3500)}
const I=await p.evaluate(()=>Object.values(DV.items).filter(i=>i.imp).map(i=>({t:i.t,txt:i.txt,c:i.c,bx:i.bx,cm:i.cm,from:i.from,pts:i.pts})));
const has=(t,f)=>I.some(i=>i.t===t&&(!f||f(i)));
ck('six markups imported (link left alone)',I.length===6,I.map(i=>i.t));
ck('text box “Pour” in red with its border and author',has('text',i=>i.txt==='Pour'&&i.c==='#ff0000'&&i.bx==='#ff0000'&&i.from==='Site Engineer'),I.filter(i=>i.t==='text'));
ck('box, cloud polygon, freehand, highlight and sticky note',has('rect',i=>i.cm==='Check kicker')&&has('polygon',i=>i.pts.length===8)&&has('pen',i=>i.pts.length===8)&&has('hl')&&has('note',i=>/RFI 042/.test(i.txt)),I.map(i=>i.t));
ck('positions turned to page coordinates (box top-left 120,175)',has('rect',i=>Math.abs(i.pts[0]-120)<0.5&&Math.abs(i.pts[1]-175)<0.5),I.find(i=>i.t==='rect'));
ck('drawing remembers the page was converted',await p.evaluate(()=>DV.doc.annImp&&DV.doc.annImp[1]===6));
// the PDF no longer draws its own copies; Show as received does
const px=()=>p.evaluate(()=>{const cv=document.querySelector('#dv_cv');const k=cv.width/DV.W;const g=cv.getContext('2d');let n=0;for(let x=130;x<210;x+=4)for(let y=175;y<=178;y+=1){const d=g.getImageData(Math.round(x*k),Math.round(y*k),1,1).data;if(d[1]>100&&d[0]<80&&d[2]<80)n++}return n});
const editPx=await px();await p.evaluate(()=>H.dvOrig());await p.waitForTimeout(1500);const origPx=await px();
const hidden=await p.evaluate(()=>{const s=document.querySelector('#dv_svg').innerHTML;return !/Pour/.test(document.querySelector('#dv_svg').textContent)});
ck('no double drawing: the PDF’s own green box is gone while editing',editPx===0,editPx);ck('Show as received draws the original box again and hides the converted copies',origPx>3&&hidden,[origPx,hidden]);
await p.evaluate(()=>H.dvOrig());await p.waitForTimeout(1500);
// edit and erase the converted markups
const tx=await p.evaluate(()=>Object.values(DV.items).find(i=>i.imp&&i.t==='text'));
await p.evaluate(id=>{const it=clone(DV.items[id]);it.txt='Poured 4/11';MKX.dvPut(it)},tx.id);ck('converted text can be edited',await p.evaluate(()=>/Poured 4\/11/.test(document.querySelector('#dv_svg').textContent)));
const rc=await p.evaluate(()=>Object.values(DV.items).find(i=>i.imp&&i.t==='rect'));
await p.evaluate(()=>{DV.z=DV.z||1;dvEraseAt(170,210)});ck('tapping inside the converted box erases it',await p.evaluate(id=>!DV.items[id],rc.id));
await p.evaluate(()=>{const b=[...document.querySelectorAll('#toast button')].find(x=>/Undo/.test(x.innerText));b&&b.click()});await p.waitForTimeout(200);ck('undo brings it back with the same id',await p.evaluate(id=>!!DV.items[id],rc.id));
const pen=await p.evaluate(()=>Object.values(DV.items).find(i=>i.imp&&i.t==='pen'));await p.evaluate(pt=>dvEraseAt(pt[2],pt[3]),pen.pts);ck('freehand from the PDF can be erased',await p.evaluate(id=>!DV.items[id],pen.id));
// whiteout
ck('Whiteout is on the toolbar',await p.evaluate(()=>!!document.querySelector('[data-t=wo]')||TOOLS.some(x=>x[0]==='wo')));
await p.evaluate(()=>{dvAdd({t:'wo',pts:[90,280,420,330],c:'#ef4444'})});
const wo=await p.evaluate(()=>Object.values(DV.items).find(i=>i.wo));ck('whiteout saved as a white box on its own layer',wo&&wo.t==='rect'&&wo.c==='#ffffff'&&wo.ly==='Whiteout',wo);
ck('whiteout covers the drawing on screen',await p.evaluate(()=>/<rect[^>]*fill="#ffffff"/.test(document.querySelector('#dv_svg').innerHTML)));
await p.evaluate(()=>dvAdd({t:'wo',pts:[10,10,11,11]}));ck('a tiny accidental whiteout is ignored',await p.evaluate(()=>Object.values(DV.items).filter(i=>i.wo).length===1));
// export: the whiteout removes the original line work in the PDF
const ex=await p.evaluate(async()=>{let blob=null,pr=null;const keep=download;download=(n,d)=>{blob=d};try{await dvExportPDF()}finally{download=keep}if(!blob)return 'no file';const buf=await blob.arrayBuffer();const doc=await pdfjsLib.getDocument({data:buf}).promise;const pg=await doc.getPage(1);const v=pg.getViewport({scale:1});const cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;
 const g=cv.getContext('2d');let dark=0;for(let x=110;x<390;x+=5){const d=g.getImageData(x,595-300,1,3).data;for(let i=0;i<d.length;i+=4)if(d[i]<100&&d[i+1]<100&&d[i+2]<100)dark++}return dark});
ck('exported PDF: the original line under the whiteout is gone',ex===0,ex);
// reopen: nothing imported twice
await p.reload();await p.waitForTimeout(6000);await p.evaluate(()=>{try{closeSheet()}catch(e){}const d=Object.values(Store.drawings)[0];openDrawing(d.id)});await p.waitForTimeout(3500);
ck('reopening does not import the markups again',await p.evaluate(()=>Object.values(DV.items).filter(i=>i.imp).length===5&&DV.doc.annImp[1]===6));
ck('undo history is not filled with the imported markups',await p.evaluate(()=>!(DV.stack||[]).length||DV.stack.length<3));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
