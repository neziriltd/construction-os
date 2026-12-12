const {chromium,devices}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const ok=(c,m)=>c?'ok':'FAIL '+m;
const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});
await p.goto(U+'/');await p.waitForTimeout(6500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
try{
const info=await p.evaluate(()=>{const L=DL_DEBUG.items();const by={};L.forEach(x=>by[x.c]=(by[x.c]||0)+1);return {total:L.length,by,newDocs:L.filter(x=>x.isNew).length,ftl:Object.keys(FTL).length}});R.info=info;
R.total=ok(info.total>500&&info.newDocs>=66,JSON.stringify(info));
for(const k of ['rams','coshh','permits','hs','policies','environment','toolbox','quality','plant','hr','commercial','pm','sector','sets'])R['cat_'+k]=ok((info.by[k]||0)>0,k);
await p.evaluate(()=>go('doclib'));await p.waitForTimeout(1200);
R.view=ok(await p.locator('.dlc').count()>=40,await p.locator('.dlc').count());await p.screenshot({path:'/tmp/cos-shots/dl_all.png'});
await p.evaluate(c=>H.dlCat({dataset:{c}}),'toolbox');await p.waitForTimeout(600);R.toolbox=ok(await p.locator('.dlc').count()===21,await p.locator('.dlc').count());
await p.evaluate(c=>H.dlCat({dataset:{c}}),'policies');await p.waitForTimeout(600);await p.screenshot({path:'/tmp/cos-shots/dl_pol.png'});
await p.evaluate(()=>document.querySelector('.dlc [data-act=dlInfo]').click());await p.waitForTimeout(800);R.infoPreview=ok(await p.locator('.sheet .dlprev').count()===1,'no preview');await p.screenshot({path:'/tmp/cos-shots/dl_info.png'});
await p.evaluate(()=>closeSheet());
await p.evaluate(c=>H.dlCat({dataset:{c}}),'all');await p.fill('#dl_q','silica');await p.waitForTimeout(600);const sil=await p.locator('.dlc .dln').allInnerTexts();R.search=ok(sil.length>=2,JSON.stringify(sil));
await p.evaluate(c=>H.dlCat({dataset:{c}}),'coshh');await p.waitForTimeout(400);await p.fill('#dl_q','');await p.waitForTimeout(500);await p.evaluate(()=>document.querySelectorAll('.dlc [data-act=dlInfo]')[1].click());await p.waitForTimeout(600);R.coshhInfo=ok((await p.locator('.sheet .dlprev').innerText()).includes('First aid'),'');await p.evaluate(()=>closeSheet());
// use a document
await p.fill('#dl_q','fatigue');await p.evaluate(c=>H.dlCat({dataset:{c}}),'all');await p.waitForTimeout(600);await p.fill('#dl_q','fatigue');await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('.dlc [data-act=dlUse]').click());await p.waitForTimeout(3000);R.useOpens=ok(await p.evaluate(()=>S.view==='odoc'&&!!S.ofId),await p.evaluate(()=>S.view));
R.docTitle=await p.evaluate(()=>(Store.office[S.ofId]||{}).ftk);await p.screenshot({path:'/tmp/cos-shots/dl_doc.png'});
// full set
await p.evaluate(()=>{S.dl.q='';go('doclib')});await p.waitForTimeout(800);await p.evaluate(c=>H.dlCat({dataset:{c}}),'sets');await p.waitForTimeout(500);
const before=await p.evaluate(()=>Object.keys(Store.office).length);
await p.evaluate(()=>[...document.querySelectorAll('.dlc')].find(c=>c.innerText.includes('Toolbox talk pack')).querySelector('[data-act=dlUse]').click());await p.waitForTimeout(9000);const after=await p.evaluate(()=>Object.keys(Store.office).length);R.set=ok(after-before===18,before+'→'+after);
// rams
await p.evaluate(()=>go('doclib'));await p.waitForTimeout(800);await p.evaluate(c=>H.dlCat({dataset:{c}}),'rams');await p.waitForTimeout(500);await p.fill('#dl_q','excavation');await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('.dlc [data-act=dlUse][data-id^="rm:"]').click());await p.waitForTimeout(2500);R.rams=ok(await p.evaluate(()=>S.view==='rams'&&!!(RM.cur&&RM.cur.steps&&RM.cur.steps.length)),await p.evaluate(()=>S.view));
// mobile
const m=await b.newContext({...devices['iPhone 13']});await m.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const q=await m.newPage();q.on('pageerror',e=>errs.push('m:'+e.message.slice(0,200)));await q.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await q.goto(U+'/');await q.waitForTimeout(6500);await q.evaluate(()=>{try{closeSheet()}catch(e){};go('doclib')});await q.waitForTimeout(1200);R.mobileChips=ok(await q.locator('[data-act=dlTog]').isVisible(),'no category button');await q.screenshot({path:'/tmp/cos-shots/dl_mobile.png'});
}catch(e){R.EXC=String(e.stack||e).slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close();})();
