// Drawing check (fixture: fx/make-check.js). Finds the missing title-block fields, the wrong dimension chain (not the right one),
// the missing note and detail (not the section that exists), the drainage scope gaps; marks up issues; fills the drawing record.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,700);
try{
 const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/check.pdf');await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(()=>openDrawing(Object.values(Store.drawings).find(x=>/check/.test(x.name)).id));await p.waitForTimeout(3000);
 const btn=await p.evaluate(()=>{const e=document.querySelector('.dv-top [data-act=dckOpen]');if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
 ck('🧐 Check button in the drawing header',!!btn);await p.mouse.click(btn.x,btn.y);await p.waitForTimeout(3000);
 const S=await p.evaluate(()=>({txt:(document.querySelector('.sheet')||{}).innerText||'',I:(DCK.I||[]).map(x=>x.cat+'|'+x.msg),tb:DCK.r.tb.map(x=>x.k+':'+(x.ok?1:0)+':'+x.val)}));
 const has=re=>S.I.some(x=>re.test(x));
 ck('title block: number, revision, scale, date, title, drawn and status found with values',['number:1:CO-DR-1001','rev:1:P2','scale:1:1:100','date:1:12/11/2026','title:1:DRAINAGE LAYOUT','drawn:1:','status:1:'].every(k=>S.tb.some(t=>t.startsWith(k))),S.tb);
 ck('title block: missing “checked by” and “approved by” reported',has(/Title block\|No checked by/)&&has(/Title block\|No approved by/),S.I);
 ck('dimension chain 1200 + 2400 + 1200 = 4800 against 4900 is flagged; the correct 3000 chain is not',has(/Parts 2400 \+ 1200 \+ 1200 = 4800, but the overall says 4900 \(-100\)/)&&!has(/3000/),S.I);
 ck('reference to note 4 (notes 1–3 only) and to detail 2 are flagged; section A-A (on the sheet) is not',has(/note 4/)&&has(/detail 2/)&&!has(/section A-A/i),S.I);
 ck('drainage scope gaps: cover levels and falls; invert levels, pipe sizes and material are present',has(/no cover levels/)&&has(/no falls \/ gradients/)&&!has(/no invert/)&&!has(/no pipe sizes/)&&!has(/no pipe material/),S.I);
 ck('the sheet says it is rule-based and shows the count of points',/Rule-based/.test(S.txt)&&/points? to check/.test(S.txt),S.txt.slice(0,200));
 const n0=await p.evaluate(()=>Object.values(DV.items).length);await p.evaluate(()=>document.querySelector('[data-act=dckMarkAll]').click());await p.waitForTimeout(500);
 const M=await p.evaluate(()=>Object.values(DV.items).filter(i=>i.ly==='Drawing check'));
 ck('Mark up all adds one cloud per point on layer “Drawing check”, each with its comment',M.length===S.I.length&&M.every(m=>m.t==='cloud'&&m.rp&&m.rp[0].txt.length>5),{n:M.length,want:S.I.length});
 const dim=M.find(m=>/4900/.test(m.txt));ck('the dimension cloud is placed on the 4900 text',dim&&dim.pts[0]<525&&dim.pts[2]>540&&dim.pts[1]<392&&dim.pts[3]>396,dim&&dim.pts);
 await p.evaluate(async()=>{await H.dckOpen();await new Promise(r=>setTimeout(r,2500));document.querySelector('[data-act=dckFill]').click()});await p.waitForTimeout(500);
 const D=await p.evaluate(()=>{const d=Store.drawings[DV.id];return {num:d.num,rev:d.rev,sc:d.scaleText,st:d.status}});
 ck('📝 Fill drawing details saves number, revision, scale and status to the drawing record',D.num==='CO-DR-1001'&&D.rev==='P2'&&D.sc==='1:100'&&/for construction/i.test(D.st||''),D);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
