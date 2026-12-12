const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(6500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const clk=(sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.click()},sel);
try{
await p.evaluate(()=>go('doclib'));await p.waitForTimeout(1000);R.title=await p.locator('h1').first().innerText();R.groups=(await p.locator('.dlside .dlgrp').allInnerTexts()).map(x=>x.split('\n')[0]);
await clk('.dlside [data-g="fam"]');await p.waitForTimeout(400);R.families=await p.locator('.dlside [data-act=dlFam]').count();
R.famCounts=await p.evaluate(()=>[...document.querySelectorAll('.dlside [data-act=dlFam]')].map(b=>b.innerText.replace(/\n/g,' ')).filter(t=>/ 0$/.test(t)));
await clk('.dlside [data-act=dlFam][data-f="Lifting operations"]');await p.waitForTimeout(600);R.lifting=await p.evaluate(()=>document.querySelector('.dlbar').innerText+' | AI: '+document.querySelector('.dlai b').innerText);
await clk('.dlai');await p.waitForTimeout(600);R.genFields=await p.evaluate(()=>['g_type','g_scope','g_country','g_region','g_ind','g_trade','g_asset','g_risk','g_law','g_contract','g_client','g_clientreq','g_proc','g_out','g_lang'].filter(id=>!document.getElementById(id)));R.genType=await p.evaluate(()=>document.getElementById('g_type').value);await p.screenshot({path:'/tmp/cos-shots/hseq_gen.png'});
await p.fill('#g_scope','Lift 6 precast stair units with a 60 t mobile crane next to a live school');await clk('[data-act=dlGenGo]');await p.waitForTimeout(2500);R.genNoAI=await p.evaluate(()=>(document.querySelector('.toast')||{}).innerText||document.querySelector('#sheet')?.innerText?.slice(0,80)||'');
await p.evaluate(()=>{try{closeSheet()}catch(e){}});
// company templates
await p.evaluate(()=>H.ftUse({dataset:{k:'pk_pol_fat'}}));await p.waitForTimeout(2500);await p.evaluate(()=>go('doclib'));await p.waitForTimeout(800);
await clk('.dlside [data-g="build"]');await p.waitForTimeout(300);await clk('.dlside [data-act=dlBuild][data-k="mark"]');await p.waitForTimeout(600);R.markList=await p.locator('#sheet [data-act=dlMark]').count();
await clk('#sheet [data-act=dlMark]');await p.waitForTimeout(1500);R.companyView=await p.evaluate(()=>S.dl.c+' '+document.querySelectorAll('.dlc').length);
const before=await p.evaluate(()=>Object.keys(Store.office).length);await clk('.dlc [data-act=dlUse]');await p.waitForTimeout(2500);R.copy=await p.evaluate(b=>Object.keys(Store.office).length-b,before);
await p.evaluate(()=>go('doclib'));await p.waitForTimeout(600);await clk('.dlside [data-g="build"]');await p.waitForTimeout(300);await clk('.dlside [data-act=dlBuild][data-k="form"]');await p.waitForTimeout(1200);R.builder=await p.evaluate(()=>S.view);
}catch(e){R.EXC=String(e.stack||e).slice(0,300)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
