const {chromium,devices}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';const ok=(c,m)=>c?'ok':'FAIL '+m;
const login=async ctx=>{await ctx.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(6500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});return p};
try{
const p=await login(await b.newContext({viewport:{width:1366,height:900}}));
R.info=await p.evaluate(()=>{const L=DL_DEBUG.items();const by={};L.forEach(x=>by[x.c]=(by[x.c]||0)+1);const ty={};L.forEach(x=>ty[x.ty]=(ty[x.ty]||0)+1);return {total:L.length,by,ty,rams:RM_ACT.length,coshh:RM_COSHH_LIB.length,noType:L.filter(x=>!x.ty).length}});
R.section=await p.evaluate(()=>secOf('doclib'));
await p.evaluate(()=>go('doclib'));await p.waitForTimeout(1200);
R.sections=await p.locator('.dlgrp').allInnerTexts();
await p.evaluate(c=>H.dlCat({dataset:{c}}),'sector');await p.waitForTimeout(600);R.sectorChips=await p.locator('.dlsecs button').count();
await p.evaluate(()=>document.querySelectorAll('.dlsecs button')[2].click());await p.waitForTimeout(500);R.oneSector=await p.evaluate(()=>{const s=S.dl.sec;const n=document.querySelectorAll('.dlc').length;return s+' → '+n});
await p.screenshot({path:'/tmp/cos-shots/nav_sector.png'});
await p.evaluate(c=>H.dlCat({dataset:{c}}),'all');await p.waitForTimeout(500);await p.selectOption('#dl_type','coshh');await p.waitForTimeout(500);R.typeCoshh=await p.evaluate(()=>document.querySelector('.dlbar').innerText);
await p.selectOption('#dl_type','all');await p.evaluate(c=>H.dlCat({dataset:{c}}),'posters');await p.waitForTimeout(500);R.posters=await p.locator('.dlc').count();
await p.evaluate(()=>document.querySelector('[data-act=dlFold]').click());await p.waitForTimeout(500);R.foldHidden=ok(!(await p.locator('.dlside').isVisible()),'still visible');await p.screenshot({path:'/tmp/cos-shots/nav_fold.png'});
await p.evaluate(()=>document.querySelector('.dlunfold').click());await p.waitForTimeout(400);R.unfold=ok(await p.locator('.dlside').isVisible(),'hidden');
// search
await p.evaluate(()=>go('home'));await p.waitForTimeout(800);
const q=await login(await b.newContext({...devices['iPhone 13']}));await q.evaluate(()=>go('doclib'));await q.waitForTimeout(1200);
R.phoneSideHidden=ok(!(await q.locator('.dlside').isVisible()),'side visible');await q.screenshot({path:'/tmp/cos-shots/nav_phone1.png'});
await q.locator('[data-act=dlTog]').click();await q.waitForTimeout(500);R.phoneOpen=ok(await q.locator('.dlside').isVisible(),'not opening');await q.screenshot({path:'/tmp/cos-shots/nav_phone2.png'});
await q.evaluate(c=>H.dlCat({dataset:{c}}),'toolbox');await q.waitForTimeout(600);R.phoneClosesAfterPick=ok(!(await q.locator('.dlside').isVisible())&&(await q.locator('.dlc').count())>10,'');await q.screenshot({path:'/tmp/cos-shots/nav_phone3.png'});
const t=await login(await b.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true}));await t.evaluate(()=>go('doclib'));await t.waitForTimeout(1200);await t.screenshot({path:'/tmp/cos-shots/nav_ipad.png'});
}catch(e){R.EXC=String(e.stack||e).slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close();})();
