const {chromium,devices}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';const ok=(c,m)=>c?'ok':'FAIL '+m;
const login=async ctx=>{await ctx.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(6500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});return p};
const clk=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.click()},sel);
try{
const p=await login(await b.newContext({viewport:{width:1366,height:900}}));
R.section=await p.evaluate(()=>secOf('doclib'));R.app=await p.evaluate(()=>APPS.doclib[1]);
await p.evaluate(()=>go('doclib'));await p.waitForTimeout(1200);
R.title=await p.locator('h1').first().innerText();
R.groups=await p.locator('.dlside .dlgrp').allInnerTexts();
await p.screenshot({path:'/tmp/cos-shots/sheq_home.png'});
await clk(p,'.dlside [data-g="regs"]');await p.waitForTimeout(400);await clk(p,'.dlside [data-act=dlRegs][data-j="UK"]');await p.waitForTimeout(600);
R.ukRegs=await p.locator('.dlreg').count();R.regLink=await p.evaluate(()=>document.querySelector('.dlreg a').href);await p.screenshot({path:'/tmp/cos-shots/sheq_regs.png'});
await clk(p,'.dlside [data-act=dlRegs][data-j="USA"]');await p.waitForTimeout(500);R.usa=await p.locator('.dlreg b').allInnerTexts();
await clk(p,'.dlside [data-act=dlRegs][data-j="UK"]');await p.waitForTimeout(500);R.ukLinks=await p.locator('.dlreg [data-act=dlRegDocs]').count();await clk(p,'.dlreg [data-act=dlRegDocs]');await p.waitForTimeout(600);R.relatedDocs=await p.evaluate(()=>S.dl.view+' q='+S.dl.q+' n='+document.querySelectorAll('.dlc').length);
await clk(p,'.dlside [data-g="acc"]');await p.waitForTimeout(400);await clk(p,'.dlside [data-act=dlAcc][data-a="iso45001"]');await p.waitForTimeout(600);
R.accBtn=await p.locator('[data-act=dlAccPack]').innerText();await p.screenshot({path:'/tmp/cos-shots/sheq_acc.png'});
const before=await p.evaluate(()=>Object.keys(Store.office).length);await clk(p,'[data-act=dlAccPack]');await p.waitForTimeout(15000);R.accCreated=await p.evaluate(b=>Object.keys(Store.office).length-b,before);
await p.evaluate(()=>go('doclib'));await p.waitForTimeout(800);await clk(p,'.dlside [data-g="ind"]');await p.waitForTimeout(300);await clk(p,'.dlside [data-act=dlInd][data-i="Electrical"]');await p.waitForTimeout(600);R.electrical=await p.evaluate(()=>document.querySelector('.dlbar').innerText);
R.sds=await p.evaluate(()=>!!FTL.pk_chk_sds);
const q=await login(await b.newContext({...devices['iPhone 13']}));await q.evaluate(()=>go('doclib'));await q.waitForTimeout(1200);await q.screenshot({path:'/tmp/cos-shots/sheq_phone1.png'});
await clk(q,'[data-act=dlTog]');await q.waitForTimeout(400);await q.screenshot({path:'/tmp/cos-shots/sheq_phone2.png'});
await clk(q,'.dlside [data-g="regs"]');await q.waitForTimeout(400);await clk(q,'.dlside [data-act=dlRegs][data-j="UK"]');await q.waitForTimeout(600);R.phoneRegsClosed=ok(!(await q.locator('.dlside').isVisible())&&(await q.locator('.dlreg').count())>20,'');await q.screenshot({path:'/tmp/cos-shots/sheq_phone3.png'});
}catch(e){R.EXC=String(e.stack||e).slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close();})();
