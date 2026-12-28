// Structures 14: calculation package – consistency check across saved calculations and the PDF package.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900},acceptDownloads:true});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const save=(id,vals,title)=>p.evaluate(async({id,vals,title})=>{clSheet(id);await new Promise(r=>setTimeout(r,150));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}))}const t=document.getElementById('cl_title');if(t)t.value=title;await H.clSave();await new Promise(r=>setTimeout(r,300))},{id,vals,title});
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(500);
ck('the calculations page offers the package',await p.evaluate(()=>!!document.querySelector('[data-act=cpkOpen]')));
const base={span:7,w:45,fyk:500,cov:35,link:10,bs:'300',hmin:600,hmax:600,hstep:50,ld:20,cc:180,sc:1400};
await save('rcalt',{...base,fck:32},'Beam B1 options');await save('rcalt',{...base,fck:30},'Beam B2 options');
await save('connsched',{list:'C4, B4, C1, 160, fin, 2, M16, 8.8, 8, S275'},'Connection C4');
const n=await p.evaluate(()=>CALCPKG.cpkRecs().length);ck('three calculation records saved',n===3,n);
await p.evaluate(()=>{const recs=CALCPKG.cpkRecs();const x=recs.find(r=>(r.v||{}).title==='Beam B2 options');x.v.result+='\nedited';});
await p.evaluate(()=>{go('calcs')});await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('[data-act=cpkOpen]').click());await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('[data-act=cpkCheck]').click());await p.waitForTimeout(300);
const I=await p.evaluate(()=>CALCPKG.CPK.last.map(s=>s.t));
ck('the two beams use different concrete strengths – flagged with both values',I.some(t=>/Concrete strength fck” differs: CALC-\d+ 32 N\/mm² · CALC-\d+ 30 N\/mm²/.test(t)),I);
ck('the failing connection is flagged',I.some(t=>/does not pass/.test(t)),I);
ck('the record whose result no longer matches is flagged',I.some(t=>/result has changed since it was saved/.test(t)),I);
ck('the points are listed on the sheet',await p.evaluate(()=>/points? to check/.test(document.querySelector('#cpk_out').textContent)));
await p.evaluate(()=>document.querySelector('[data-act=cpkPdfGo]').click());await p.waitForTimeout(3000);const head=await p.evaluate(async()=>{const R=CALCPKG.cpkRecs().filter(x=>CALCPKG.CPK.sel.has(x.id));const r=await CALCPKG.cpkPdf(R,'T');return r.doc.output().slice(0,5)});
const L=await p.evaluate(()=>CALCPKG.CPK.lastPdf);
ck('a PDF package: cover, contents and one page per calculation (5 pages or more)',head==='%PDF-'&&L&&L.items===3&&L.pages>=5,L);
await p.evaluate(()=>{try{closeSheet()}catch(e){}H.cpkOpen()});await p.waitForTimeout(300);await p.evaluate(()=>{document.querySelectorAll('.cpk_cb').forEach((cb,i)=>{if(i>0){cb.checked=false;cb.dispatchEvent(new Event('change',{bubbles:true}))}})});
await p.evaluate(()=>document.querySelector('[data-act=cpkCheck]').click());await p.waitForTimeout(200);
ck('with one calculation ticked there is nothing to compare',await p.evaluate(()=>!CALCPKG.CPK.last.some(s=>s.k==='differs')));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
