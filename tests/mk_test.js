// Drawing markups (select, move, recolour, edit, delete, undo/redo, list and bulk delete, hide),
// take-off on the toolbar, 3D model list (hide, rename), PDF tools (new PDF, PDF to Word, PDF to pictures,
// share, measure), and the narrated tutorials (play, How to button, other language).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});
 await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);const R={};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,200);
 const pdf=fs.readFileSync(path.join(__dirname,'fx','test_drawing.pdf')).toString('base64');const form=fs.readFileSync(path.join(__dirname,'fx','form_b.pdf')).toString('base64');
 try{
 await p.evaluate(async b64=>{try{closeSheet()}catch(e){}go('drawings');await new Promise(r=>setTimeout(r,600));const u=Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0));dwBatchSheet([new File([u],'GA-101.pdf',{type:'application/pdf'})]);await new Promise(r=>setTimeout(r,400));await H.dwBatchGo(document.querySelector('[data-act=dwBatchGo]'))},pdf);
 await p.waitForTimeout(1500);
 ck('drawings page shows take-off',await p.evaluate(()=>!!document.querySelector('#dw_qto [data-v=takeoff]')));
 ck('drawings page shows How to',await p.evaluate(()=>!!document.querySelector('#main h1 .tut-how')));
 await p.evaluate(()=>{const d=Object.values(Store.drawings)[0];openDrawing(d.id)});await p.waitForTimeout(3500);
 const d1=await p.evaluate(()=>{const u=Math.max(DV.W,DV.H);dvAdd({t:'len',pts:[u*.2,u*.3,u*.5,u*.3],c:'#ef4444'});dvAdd({t:'rect',pts:[u*.6,u*.2,u*.7,u*.3],c:'#3b82f6'});dvAdd({t:'text',pts:[u*.2,u*.6],txt:'Check gully',s:14,c:'#111827',w:120,h:20});
  return {n:Object.keys(DV.items).length,tools:[...document.querySelectorAll('.dv-tools [data-t]')].map(b=>b.dataset.t),mk:!!document.querySelector('.dv-top [data-act=dvMk]')}});
 ck('toolbar has Select and Take-off',d1.tools.includes('sel')&&d1.tools.includes('qtot'),d1.tools);ck('top bar has Markups',d1.mk);
 // select → recolour → move → edit text
 const s1=await p.evaluate(async()=>{H.dvTool({dataset:{t:'sel'}});const u=Math.max(DV.W,DV.H);DV_TAPX.sel(u*.35,u*.3);await new Promise(r=>setTimeout(r,200));const open=/Length/.test(document.querySelector('#sheet h3').textContent);
  H.mkCol({dataset:{c:'#22c55e'}});const it=Object.values(DV.items).find(i=>i.t==='len');const col=it.c;H.mkMove();DV_TAPX.sel(u*.25,u*.5);const moved=Object.values(DV.items).find(i=>i.t==='len');
  DV_TAPX.sel(u*.21,u*.595);await new Promise(r=>setTimeout(r,150));const tx=document.querySelector('#mk_tx');if(tx)tx.value='Gully moved';H.mkTxt();const t2=Object.values(DV.items).find(i=>i.t==='text');
  return {open,col,moved:moved.pts,txt:t2&&t2.txt,u}});
 ck('select opens the markup',s1.open);ck('recolour',s1.col==='#22c55e');ck('move',Math.abs(s1.moved[0]-s1.u*.25)<2&&Math.abs(s1.moved[1]-s1.u*.5)<2,s1.moved);ck('edit text',s1.txt==='Gully moved',s1.txt);
 // delete + undo toast, undo/redo
 const s2=await p.evaluate(async()=>{const u=Math.max(DV.W,DV.H);DV_TAPX.sel(u*.65,u*.2);await new Promise(r=>setTimeout(r,150));H.mkDel();const after=Object.values(DV.items).filter(i=>i.t==='rect').length;
  const n0=Object.keys(DV.items).length;DV.stack=[];H.dvUndo();const n1=Object.keys(DV.items).length;H.dvRedo();const n2=Object.keys(DV.items).length;return {after,n0,n1,n2,redoBtn:true}});
 ck('delete a markup',s2.after===0);ck('undo works even for older markups',s2.n1===s2.n0-1,s2);ck('redo brings it back',s2.n2===s2.n0,s2);
 // list: hide and bulk delete
 const s3=await p.evaluate(async()=>{H.dvMk();await new Promise(r=>setTimeout(r,100));const rows=document.querySelectorAll('#mk_l .item').length;const first=document.querySelector('#mk_l [data-act=mkRowHide]');H.mkRowHide(first);const hidden=Object.keys(DV.hide).length;
  const svgBefore=document.querySelectorAll('#dv_svg > *').length;window.confirm=()=>true;H.mkBulk({dataset:{k:'all'}});return {rows,hidden,left:Object.keys(DV.items).length,svgBefore}});
 ck('markup list shows every markup',s3.rows===2,s3);ck('hide a markup',s3.hidden===1);ck('delete all',s3.left===0,s3);
 ck('take-off tool opens take-off',await p.evaluate(async()=>{closeSheet();H.dvTool({dataset:{t:'qtot'}});await new Promise(r=>setTimeout(r,200));return /Take-off/.test((document.querySelector('#sheet h3')||{}).textContent||'')}));
 // 3D model list
 await p.evaluate(async()=>{closeSheet();H.dvBack&&H.dvBack();go('bim');const id='fd_bim_t';await Store.put('folders',{id,name:'BIM models',parent:null,scope:'company',at:Date.now(),updatedAt:Date.now(),sys:true});await fUpload([new File(['solid x\nendsolid x'],'Tower.stl',{type:'model/stl'})],id)});
 await p.waitForTimeout(2500);await p.evaluate(()=>{go('bim');render(true)});await p.waitForTimeout(800);
 const b1=await p.evaluate(async()=>{const btn=document.querySelector('[data-act=bimMenu]');if(!btn)return {menu:false};const id=btn.dataset.id;H.bimMenu(btn);await new Promise(r=>setTimeout(r,100));const opts=[...document.querySelectorAll('#sheet button')].map(x=>x.textContent);
  H.bimHide({dataset:{id}});await new Promise(r=>setTimeout(r,200));const gone=!document.querySelector('[data-act=bimMenu][data-id="'+id+'"]');H.bimShow();await new Promise(r=>setTimeout(r,200));const back=!!document.querySelector('[data-act=bimMenu][data-id="'+id+'"]');H.bimShow();
  H.bimHide({dataset:{id}});window.prompt=()=>'Tower block.stl';await H.bimRen({dataset:{id}});return {menu:true,opts,gone,back,name:Store.files[id].name}});
 ck('3D model has ⋯ menu',b1.menu&&b1.opts.some(t=>/Delete/.test(t))&&b1.opts.some(t=>/Rename/.test(t)),b1);ck('3D model removed from the list',b1.gone);ck('removed models can be shown again',b1.back);ck('3D model renamed',b1.name==='Tower block.stl',b1.name);
 // PDF tools
 const pt=await p.evaluate(async([a,f])=>{const T=k=>H.ptTool({dataset:{t:k}});const wait=ms=>new Promise(r=>setTimeout(r,ms));const toFile=(b64,n)=>new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],n,{type:'application/pdf'});go('pdftools');await wait(200);
  const tiles=[...document.querySelectorAll('[data-act=ptTool]')].map(x=>x.dataset.t);const out={tiles};
  T('new');await wait(200);document.querySelector('[data-pto=title]').value='Site instruction 014';document.querySelector('[data-pto=t]').value='Move the gully 300 mm east.\n'+'Line of text. '.repeat(400);document.querySelector('[data-pto=pages]').value='2';await H.ptRun();await wait(300);
  const P=await loadLib('pdf-lib.min.js',()=>window.PDFLib);const nd=await P.PDFDocument.load(await PT.out[0].blob.arrayBuffer());out.newPages=nd.getPageCount();out.newName=PT.out[0].name;
  T('word');await PTX.addFiles([toFile(f,'form_b.pdf')]);await wait(400);await H.ptRun();await wait(300);out.word=PT.out&&PT.out[0].name;out.wordSize=PT.out&&PT.out[0].blob.size;
  T('img');await wait(200);await H.ptRun();await wait(300);out.img=PT.out&&PT.out.map(o=>o.name);
  H.ptShare({dataset:{i:'0'}});await wait(200);out.share=!!document.querySelector('#sheet')&&/Share|Link|WhatsApp|Download|Save/i.test(document.querySelector('#sheet').textContent);closeSheet();
  out.again=!!document.querySelector('[data-act=ptAgain]')||PT.out.every(o=>!/\.pdf$/i.test(o.name));
  H.ptBack&&H.ptBack();T('measure');PT.files=[];await PTX.addFiles([toFile(a,'Plan-B.pdf')]);await wait(400);const before=Object.keys(Store.drawings).length;await H.ptRun();await wait(900);const btn=document.querySelector('[data-act=dwBatchGo]');if(btn)await H.dwBatchGo(btn);await wait(2500);
  out.measure=Object.keys(Store.drawings).length===before+1&&S.view==='drawing'||!!document.querySelector('#dv_vp');return out},[pdf,form]);
 ck('PDF tools show the new tiles',['word','img','new','measure','share'].every(k=>pt.tiles.includes(k)),pt.tiles);ck('create a new PDF (text flows onto pages)',pt.newPages>=2&&/Site instruction 014\.pdf/.test(pt.newName),pt);
 ck('PDF to Word',/\.docx$/.test(pt.word||'')&&pt.wordSize>2000,pt);ck('PDF to pictures',(pt.img||[]).length>=1&&/\.jpg$/.test(pt.img[0]),pt.img);ck('share any result',pt.share);ck('measure opens the PDF as a drawing',pt.measure,pt);
 // tutorials
 const tu=await p.evaluate(async()=>{try{if(typeof vdStop==='function')vdStop(true)}catch(e){}go('tutorials');await new Promise(r=>setTimeout(r,300));const cards=document.querySelectorAll('[data-act=tutPlay]').length;H.tutPlay({dataset:{id:'drawings'}});await new Promise(r=>setTimeout(r,800));const ov=!!document.querySelector('#vdov');const sc=VD&&Store.courses[VD.id].video.scenes.length;
  vdStop(true);window.aiJSON=async pr=>({scenes:TUTX.TUTS.find(t=>t.id==='pdf').sc.map(s=>({h:'ES '+s.h,b:s.b,say:'Hola. '+s.say}))});const sel=document.querySelector('#tut_l');sel.value='es';sel.dispatchEvent(new Event('change',{bubbles:true}));
  H.tutPlay({dataset:{id:'pdf'}});await new Promise(r=>setTimeout(r,900));const c=VD&&Store.courses[VD.id];const lang=c&&c.video.lang,h=c&&c.video.scenes[0].h,img=c&&c.video.scenes[0].img;vdStop(true);localStorage.removeItem('tutLang');
  go('pdftools');await new Promise(r=>setTimeout(r,300));const how=!!document.querySelector('#main .tut-how');return {cards,ov,sc,lang,h,img,how,gone:!Object.keys(Store.courses).some(k=>k.startsWith('tut_'))}});
 ck('tutorials list',tu.cards>=20,tu.cards);ck('tutorial video plays',tu.ov&&tu.sc===5,tu);ck('tutorial in another language',tu.lang==='Spanish'&&/^ES /.test(tu.h||''),tu);ck('tutorial uses real screenshots',/^media\/help\/.+\.jpg$/.test(tu.img||''),tu.img);
 ck('How to on PDF tools',tu.how);ck('tutorials leave no stray courses',tu.gone);
 const sh=await p.evaluate(async()=>{const r=await fetch('media/help/drawing.jpg');return r.ok});ck('screenshots are served',sh);
 }catch(e){R.EXC=e.message.slice(0,400)}
 R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
