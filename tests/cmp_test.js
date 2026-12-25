// Drawing compare with revision clouds: two revisions (fixtures made by fx/make-revs.js; Rev B is shifted 3 pt to test the
// automatic line-up) are compared in the drawing screen and in PDF Tools › Compare. Every change gets a cloud and nothing else does.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
try{
 const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 for(const f of ['revA.pdf','revB.pdf']){await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/'+f);await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4000);await p.evaluate(()=>{try{closeSheet()}catch(e){}})}
 await p.evaluate(()=>openDrawing(Object.values(Store.drawings).find(x=>/revB/.test(x.name)).id));await p.waitForTimeout(3000);
 const btn=await p.evaluate(()=>{const e=document.querySelector('.dv-top [data-act=dvCmpOpen]');if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
 ck('🆚 Compare button in the drawing header',!!btn);
 await p.mouse.click(btn.x,btn.y);await p.waitForTimeout(400);
 await p.evaluate(()=>{const s=document.querySelector('#cmp_d');s.value=Object.values(Store.drawings).find(x=>/revA/.test(x.name)).id});
 await p.evaluate(()=>document.querySelector('[data-act=dvCmpGo]').click());await p.waitForTimeout(6000);
 const C=await p.evaluate(()=>{const cl=Object.values(DV.items).filter(i=>i.t==='cloud'&&/^Changes vs revA/.test(i.ly||''));const H=DV.H;return {ly:cl[0]&&cl[0].ly,n:cl.length,c:cl.map(i=>({k:i.cmp,c:i.c,b:i.pts.map(v=>Math.round(v))})),list:(document.querySelector('.sheet')||{}).innerText||''}});
 const inb=(b,x1,y1,x2,y2)=>Math.min(b[0],b[2])<=x2&&Math.max(b[0],b[2])>=x1&&Math.min(b[1],b[3])<=y2&&Math.max(b[1],b[3])>=y1;
 const has=(k,x1,y1,x2,y2)=>C.c.some(z=>(k==='any'||z.k===k)&&inb(z.b,x1,y1,x2,y2));
 ck('clouds land on their own layer, one per change area (3 to 5 clouds)',C.ly==='Changes vs revA'&&C.n>=3&&C.n<=5,C);
 ck('the removed wall and STORE label are clouded as removed (blue)',has('removed',300,200,420,345)&&C.c.some(z=>z.k==='removed'&&z.c==='#2563eb'),C.c);
 ck('the new column is clouded as added (red)',has('added',630,270,670,330)&&C.c.some(z=>z.k==='added'&&z.c==='#dc2626'),C.c);
 ck('the new 2400 dimension text is clouded',has('any',180,500,205,515),C.c);
 ck('no cloud on unchanged work (frame, room outline, title) – the 3 pt shift is lined up automatically',!C.c.some(z=>inb(z.b,28,28,34,567)||inb(z.b,96,190,104,500)||inb(z.b,600,520,760,540)),C.c);
 ck('the sheet lists every change with a button to zoom to it',(C.list.match(/☁/g)||[]).length===C.n&&/change/.test(C.list),C.list.slice(0,300));
 // compare again replaces, does not double
 await p.evaluate(()=>document.querySelector('[data-act=dvCmpGo]').click());await p.waitForTimeout(6000);
 const n2=await p.evaluate(()=>Object.values(DV.items).filter(i=>i.t==='cloud'&&/^Changes vs revA/.test(i.ly||'')).length);
 ck('comparing again replaces the clouds instead of doubling them',n2===C.n,[C.n,n2]);
 await p.evaluate(()=>document.querySelector('[data-act=dvCmpClear]').click());await p.waitForTimeout(400);
 const n3=await p.evaluate(()=>Object.values(DV.items).filter(i=>i.t==='cloud').length);ck('Remove clouds takes them all away',n3===0,n3);
 // PDF Tools › Compare gives the newer PDF back with clouds
 const T=await p.evaluate(async()=>{go('pdftools');await new Promise(r=>setTimeout(r,400));const P=await loadLib('pdf-lib.min.js',()=>window.PDFLib);
  document.querySelector('[data-t=compare]').click();await new Promise(r=>setTimeout(r,200));
  const get=async n=>new File([await (await fetch('/_blob/'+Object.values(Store.drawings).find(x=>x.name===n.replace(/\.pdf$/,'')).assetId)).arrayBuffer()],n,{type:'application/pdf'});
  const dt=new DataTransfer();dt.items.add(await get('revA.pdf'));dt.items.add(await get('revB.pdf'));const inp=document.querySelector('#pt_in');inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,1500));
  await H.ptRun();await new Promise(r=>setTimeout(r,1500));const out=(PT.out||[]).map(o=>o.name);const pdf=(PT.out||[]).find(o=>/clouded\.pdf$/.test(o.name));let ops=0,pages=0;
  if(pdf){const d=await P.PDFDocument.load(await pdf.blob.arrayBuffer());pages=d.getPageCount();const raw=new TextDecoder('latin1').decode(new Uint8Array(await pdf.blob.arrayBuffer()));ops=(raw.match(/ c\b|\bc\n/g)||[]).length}
  const X=await getXLSX();const xl=(PT.out||[]).find(o=>/xlsx$/.test(o.name));let sheets=[],clouds=0;if(xl){const wb=X.read(new Uint8Array(await xl.blob.arrayBuffer()),{type:'array'});sheets=wb.SheetNames;clouds=wb.Sheets.Clouds?X.utils.sheet_to_json(wb.Sheets.Clouds).length:0}
  return {out,pages,sheets,clouds}});
 ck('PDF Tools › Compare gives the newer PDF with the changes clouded, plus the spreadsheet',T.out.some(n=>n==='revB-changes-clouded.pdf')&&T.out.some(n=>/\.xlsx$/.test(n))&&T.pages===1,T);
 ck('the spreadsheet lists each cloud on a Clouds sheet',T.sheets.includes('Clouds')&&T.clouds>=3&&T.clouds<=5,T);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
