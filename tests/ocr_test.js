const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};const fx=__dirname+'/fx/';
try{
 await p.evaluate(async()=>{await Store.put('folders',{id:'fd_ocr',name:'OCR test',parent:null,scope:'company',at:Date.now()});go('files');S.ffolder='fd_ocr';render()});await p.waitForTimeout(600);
 await p.setInputFiles('#f_up',[fx+'scanned.pdf',fx+'photo.png']);await p.waitForFunction(()=>Object.values(Store.files).filter(f=>f.folderId==='fd_ocr').length===2,null,{timeout:30000});
 await p.waitForFunction(()=>Object.values(Store.files).filter(f=>f.folderId==='fd_ocr'&&f.txtAt).length===2,null,{timeout:30000});
 R.auto=await p.evaluate(()=>Object.values(Store.files).filter(f=>f.folderId==='fd_ocr').map(f=>f.name+' needOcr='+f.needOcr));
 const t0=Date.now();await p.evaluate(()=>{const f=Object.values(Store.files).find(f=>f.name==='scanned.pdf');H.fOcr({dataset:{id:f.id}})});await p.waitForFunction(()=>{const f=Object.values(Store.files).find(f=>f.name==='scanned.pdf');return f&&f.txtOcr>0},null,{timeout:120000});R.ocrSecs=Math.round((Date.now()-t0)/1000);
 R.pdfText=await p.evaluate(()=>Object.values(Store.files).find(f=>f.name==='scanned.pdf').txt.slice(0,120));
 await p.evaluate(()=>{closeSheet();S.fq='strength';render()});await p.waitForTimeout(400);R.search=await p.evaluate(()=>document.body.innerText.includes('scanned.pdf'));
 await p.evaluate(()=>{const f=Object.values(Store.files).find(f=>f.name==='photo.png');H.fOcr({dataset:{id:f.id}})});await p.waitForFunction(()=>{const f=Object.values(Store.files).find(f=>f.name==='photo.png');return f&&f.txtOcr>0},null,{timeout:60000});
 R.photoText=await p.evaluate(()=>Object.values(Store.files).find(f=>f.name==='photo.png').txt.slice(0,80));
 // Docs Review reads the scanned pack
 await p.evaluate(()=>{closeSheet();S.fq='';go('docsreview')});await p.waitForTimeout(500);await p.setInputFiles('#dr_in',fx+'scanned.pdf');await p.waitForFunction(()=>DRV.packs.length&&!DRV.busy,null,{timeout:60000});
 R.dr=await p.evaluate(()=>{const f=DRV.packs[0].files[0];return 'ocr='+f.ocr+' scanned='+f.scanned+' text='+f.text.slice(0,200).replace(/\s+/g,' ')+' | '+DRV.packs[0].auto.map(a=>a.text.slice(0,40)).join(' / ')});
 R.check=(R.auto.some(a=>/scanned.pdf needOcr=true/.test(a))&&/41\.2/.test(R.pdfText)&&/CUBE TEST REPORT/i.test(R.pdfText)&&R.search&&/CUBE TEST REPORT/i.test(R.photoText)&&/ocr=1 scanned=0/.test(R.dr)&&/41\.2/.test(R.dr))?'ok':'FAIL';
}catch(e){R.EXC=e.message.slice(0,400)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
