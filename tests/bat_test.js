// PDF Tools › Batch: one job on many files of mixed types. Non-PDFs are converted first; outputs can be zipped; unsupported files are refused.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
try{
 const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 const T=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));go('pdftools');await W(400);const P=await loadLib('pdf-lib.min.js',()=>window.PDFLib);
  const mk=async n=>{const d=await P.PDFDocument.create();for(let i=0;i<n;i++)d.addPage([300,400]);return await d.save()};
  const cv=document.createElement('canvas');cv.width=200;cv.height=120;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,200,120);g.fillStyle='#000';g.fillRect(20,20,80,40);const png=await new Promise(r=>cv.toBlob(r,'image/png'));
  const files=[new File([await mk(2)],'plan-a.pdf',{type:'application/pdf'}),new File([await mk(3)],'plan-b.pdf',{type:'application/pdf'}),new File(['Site notes\nPour on Monday\nCheck rebar'],'notes.txt',{type:'text/plain'}),new File(['Item,Qty\nC32 concrete,12\nRebar,3'],'quantities.csv',{type:'text/csv'}),new File([png],'photo.png',{type:'image/png'}),new File([new Uint8Array([80,75,3,4,0,0])],'archive.zip',{type:'application/zip'})];
  const tile=document.querySelector('[data-act=ptTool][data-t=batch]');if(!tile)return {tile:false};tile.click();await W(300);
  const inp=document.querySelector('#pt_in');const acc=inp.getAttribute('accept'),mul=inp.multiple,label=inp.closest('label').innerText;
  const dt=new DataTransfer();files.forEach(f=>dt.items.add(f));inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));await W(2500);
  const added=PT.files.map(f=>f.name);const job=document.querySelector('#pt_bj');const jobs=[...job.options].map(o=>o.value);
  const run=async j=>{const s=document.querySelector('#pt_bj');s.value=j;s.dispatchEvent(new Event('change',{bubbles:true}));await W(300);await H.ptRun();await W(800);return (PT.out||[]).map(o=>o)};
  const pages=async o=>{try{return (await P.PDFDocument.load(await o.blob.arrayBuffer())).getPageCount()}catch(e){return -1}};
  const o1=await run('pdf');const r1=[];for(const o of o1)r1.push([o.name,await pages(o)]);
  const zipBtn=!!document.querySelector('[data-act=ptZip]');
  const o2=await run('combine');const r2=[];for(const o of o2)r2.push([o.name,await pages(o)]);
  const o3=await run('number');const r3=[];for(const o of o3){const raw=new TextDecoder('latin1').decode(new Uint8Array(await o.blob.arrayBuffer()));r3.push([o.name,await pages(o)])}
  const left=PT.files.length;
  document.querySelector('[data-act=ptBack]').click();await W(200);document.querySelector('[data-act=ptTool][data-t=rotate]').click();await W(300);const afterSwitch=PT.files.map(f=>f.name);
  return {tile:true,acc,mul,label,added,jobs,r1,zipBtn,r2,r3,left,afterSwitch,fail:PT.batchFail}});
 ck('📚 Batch tile in PDF Tools takes many files of any office type',T.tile&&T.mul&&/\.docx/.test(T.acc)&&/\.xlsx/.test(T.acc)&&/image/.test(T.acc)&&/Choose files/.test(T.label),T);
 ck('PDFs, a document, a spreadsheet and a picture are accepted; a zip is refused',JSON.stringify(T.added)===JSON.stringify(['plan-a.pdf','plan-b.pdf','notes.txt','quantities.csv','photo.png']),T.added);
 ck('job list has convert, combine, smaller, page numbers, watermark, rotate and PDF-to-office jobs',['pdf','combine','small','number','water','rotate','img','word','excel','md','repair'].every(j=>T.jobs.includes(j)),T.jobs);
 ck('Convert each to PDF gives 5 PDFs with the right page counts',T.r1.length===5&&T.r1.every(([n,pg])=>/\.pdf$/.test(n)&&pg>=1)&&T.r1[0][1]===2&&T.r1[1][1]===3&&T.r1.map(x=>x[0]).includes('notes.pdf')&&T.r1.map(x=>x[0]).includes('photo.pdf'),T.r1);
 ck('results can be downloaded as one zip',T.zipBtn);
 ck('Combine gives one PDF holding every page (2+3+converted files)',T.r2.length===1&&/^combined-.*\.pdf$/.test(T.r2[0][0])&&T.r2[0][1]>=8,T.r2);
 ck('Page numbers runs on every file and the file list is kept after the batch',T.r3.length===5&&T.r3.every(([n,pg])=>pg>=1)&&T.left===5&&(T.fail||[]).length===0,{r3:T.r3,left:T.left,fail:T.fail});
 ck('switching from Batch to a one-file tool keeps only a PDF',T.afterSwitch.length===1&&/\.pdf$/.test(T.afterSwitch[0]),T.afterSwitch);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
