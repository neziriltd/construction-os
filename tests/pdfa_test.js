// PDF Tools › PDF/A archive. Builds sample PDFs of different kinds, makes PDF/A-2b copies and checks the structure
// (XMP with pdfaid part 2 / B, sRGB output intent, file ID, mode chosen). When VERAPDF_LIB points at a folder of veraPDF
// jars (greenfield-apps), every copy is also run through the veraPDF validator and must pass.
const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
(async()=>{const b=await chromium.launch();const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
try{
 const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 const fx=n=>fs.readFileSync(__dirname+'/fx/'+n).toString('base64');
 const T=await p.evaluate(async([revA,annots])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));go('pdftools');await W(400);const P=await loadLib('pdf-lib.min.js',()=>window.PDFLib);const getPL=async()=>P;
  const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));const tob64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
  const vec=await (async()=>{const d=await P.PDFDocument.create();const pg=d.addPage([600,400]);pg.drawRectangle({x:50,y:50,width:300,height:200,borderColor:P.rgb(0,0,0),borderWidth:2});pg.drawLine({start:{x:50,y:50},end:{x:350,y:250},thickness:1});return await d.save()})();
  const cmyk=await (async()=>{const d=await P.PDFDocument.create();const pg=d.addPage([600,400]);pg.drawRectangle({x:50,y:50,width:300,height:200,color:P.cmyk(0,0.5,1,0)});return await d.save()})();
  const emb=await (async()=>{const J=await getJsPDF();const doc=new J({unit:'pt',format:[400,300]});const r=await fetch('libs/DejaVuSans.sub.ttf');const u=new Uint8Array(await r.arrayBuffer());doc.addFileToVFS('DV.ttf',tob64(u));doc.addFont('DV.ttf','DV','normal');doc.setFont('DV');doc.setFontSize(18);doc.text('Pour record – Level 2',40,80);doc.line(40,100,360,100);return new Uint8Array(doc.output('arraybuffer'))})();
  const cases=[['revA',b64(revA),'auto'],['vector',vec,'auto'],['embedded',emb,'auto'],['annots',b64(annots),'auto'],['cmyk',cmyk,'auto'],['revA-pictures',b64(revA),'img']];
  const out=[];
  for(const [n,buf,mode] of cases){try{const r=await PDFAX.make(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),getPL,{mode,title:n});const d=await P.PDFDocument.load(r.bytes,{updateMetadata:false});
    const cat=d.catalog;const md=d.context.lookup(cat.get(P.PDFName.of('Metadata')));const xmp=md?new TextDecoder().decode(md.contents):'';const oi=d.context.lookup(cat.get(P.PDFName.of('OutputIntents')));
    out.push({n,mode:r.mode,why:r.why,xmp:/<pdfaid:part>2<\/pdfaid:part>/.test(xmp)&&/<pdfaid:conformance>B</.test(xmp),mdFilter:!!(md&&md.dict.get(P.PDFName.of('Filter'))),oi:!!oi&&oi.size()===1,id:!!d.context.trailerInfo.ID,pages:d.getPageCount(),b64:tob64(r.bytes)})}catch(e){out.push({n,err:String(e.message||e)})}}
  let keepErr='';try{await PDFAX.make(b64(revA).buffer,getPL,{mode:'keep'})}catch(e){keepErr=e.message}
  // the tool in the PDF Tools screen
  document.querySelector('[data-act=ptTool][data-t=pdfa]').click();await W(300);const dt=new DataTransfer();dt.items.add(new File([vec],'site-plan.pdf',{type:'application/pdf'}));const inp=document.querySelector('#pt_in');inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));await W(1200);
  const radios=[...document.querySelectorAll('[data-pto=pmode]')].map(r=>r.value);await H.ptRun();await W(600);const tool=(PT.out||[]).map(o=>o.name);
  const batchHas=(()=>{document.querySelector('[data-act=ptBack]').click();return true})();await W(200);document.querySelector('[data-act=ptTool][data-t=batch]').click();await W(300);const jobs=[...document.querySelector('#pt_bj').options].map(o=>o.value);
  return {out,keepErr,radios,tool,jobs}},[fx('revA.pdf'),fx('annots.pdf')]);
 const by=n=>T.out.find(x=>x.n===n)||{};
 ck('every copy has PDF/A-2b XMP (unfiltered), one sRGB output intent and a file ID',T.out.every(x=>!x.err&&x.xmp&&!x.mdFilter&&x.oi&&x.id),T.out.map(x=>Object.assign({},x,{b64:undefined})));
 ck('vector drawing and embedded-font PDF keep their text (original pages)',by('vector').mode==='keep'&&by('embedded').mode==='keep',[by('vector').mode,by('embedded').mode,by('embedded').why]);
 ck('a PDF whose fonts are not embedded becomes page pictures, with the reason named',by('revA').mode==='img'&&/fonts not embedded \(Helvetica/.test(by('revA').why),[by('revA').mode,by('revA').why]);
 ck('CMYK print colour becomes page pictures, with the reason named',by('cmyk').mode==='img'&&/CMYK/.test(by('cmyk').why),[by('cmyk').mode,by('cmyk').why]);
 ck('“Keep text only” stops with a clear message when it can’t',/Can’t keep the text: fonts not embedded/.test(T.keepErr),T.keepErr);
 ck('PDF/A archive tool in PDF Tools gives a -PDFA.pdf, with Automatic / Keep text / Page pictures',T.tool[0]==='site-plan-PDFA.pdf'&&['auto','keep','img'].every(m=>T.radios.includes(m)),T);
 ck('Batch can make PDF/A copies of many files',T.jobs.includes('pdfa'),T.jobs);
 const lib=process.env.VERAPDF_LIB;
 if(lib&&fs.existsSync(lib)){const dir=__dirname+'/out-pdfa';fs.mkdirSync(dir,{recursive:true});const res={};
  for(const x of T.out.filter(x=>x.b64)){const f=dir+'/'+x.n+'.pdf';fs.writeFileSync(f,Buffer.from(x.b64,'base64'));let o='';try{o=execFileSync('java',['-cp',lib+'/*','org.verapdf.apps.GreenfieldCliWrapper','--flavour','2b','--format','text',f],{encoding:'utf8',stdio:['ignore','pipe','ignore'],timeout:120000})}catch(e){o=String(e.stdout||'')}res[x.n]=(o.match(/^(PASS|FAIL)/m)||['?'])[0]}
  ck('veraPDF validator: every copy passes PDF/A-2b',Object.values(res).every(v=>v==='PASS')&&Object.keys(res).length===6,res);fs.rmSync(dir,{recursive:true,force:true})}
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
