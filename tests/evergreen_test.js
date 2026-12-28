// Ownership Centre → Annual updates & compatibility (C-OS Evergreen): release, build record, formats, engineering, sources, proposals.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();
p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept());const ck=(k,ok,info)=>{R[k]=ok?'ok':'FAIL '+JSON.stringify(info===undefined?'':info).slice(0,500)};
await p.route('https://api.github.com/**/commits**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify([{commit:{message:'C-OS CAD saves AutoCAD DWG with our own writer\n\nbody',committer:{date:'2026-12-27T20:00:00Z'}}},{commit:{message:'Test list: x',committer:{date:'2026-12-27T20:00:00Z'}}}])}));
await p.route('https://api.github.com/**/runs**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({workflow_runs:[
 {name:'Checks before going live',head_branch:'staging',status:'completed',conclusion:'success',head_sha:'abc1234def',updated_at:'2026-12-27T19:00:00Z',head_commit:{message:'Fire: detector count'}},
 {name:'Semgrep',head_branch:'main',status:'completed',conclusion:'success',head_sha:'0c01b3cxx',updated_at:'2026-12-27T07:38:00Z',head_commit:{message:'Add Semgrep CI'}}]})}));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
try{
await p.evaluate(()=>go('evergreen'));await p.waitForTimeout(1500);const t=await p.evaluate(()=>document.querySelector('#main').innerText);
ck('the page opens in the Ownership Centre with the 2027 release and its plan',/Annual updates & compatibility/.test(t)&&/Construction-OS 2027/.test(t)&&/Complete all eight engineering applications/.test(t)&&await p.evaluate(()=>SEC_V.evergreen==='Ownership Centre'&&VIEW_MOD.evergreen==='__admin'&&!!APPS.evergreen&&PARENT.evergreen==='home'),t.slice(0,300));
ck('the build record shows the last checks passed and the security scan',/last checks passed/.test(t)&&/abc1234/.test(t)&&/Fire: detector count/.test(t)&&/Security scan \(Semgrep\)/.test(t),t.slice(0,900));
ck('latest updates from the live sites are listed',/Latest updates on the live sites/.test(t)&&/saves AutoCAD DWG with our own writer/.test(t)&&!/Test list: x/.test(t),t.slice(0,1500));
ck('file compatibility lists DWG and DGN with our own readers',/DWG/.test(t)&&/our own reader/.test(t)&&/Originals are never overwritten/.test(t),'');
const eng=await p.evaluate(()=>{const L=ENGX.engAll();return {y:L.filter(i=>i.s==='y').length,p:L.filter(i=>i.s==='p').length,n:L.filter(i=>i.s==='n').length}});
ck('engineering counts match the register',t.includes(eng.y+' live · '+eng.p+' partial · '+eng.n+' to build'),eng);
await p.evaluate(()=>document.querySelector('[data-act=evgRev][data-k=cad]').click());await p.waitForTimeout(300);
ck('a source can be marked as reviewed today',await p.evaluate(()=>!!LS.get('evgReviewed',{}).cad&&/1 \/ 8 reviewed/.test(document.querySelector('#main').innerText)),'');
await p.fill('#evg_t','Support the next DWG format version');await p.evaluate(()=>document.querySelector('[data-act=evgAdd]').click());await p.waitForTimeout(400);
let a=await p.evaluate(()=>Object.values(Store.actions).filter(x=>x.kind==='evergreen'));ck('a proposal is saved and waits for verification',a.length===1&&!a[0].verified&&/1 waiting for verification/.test(await p.evaluate(()=>document.querySelector('#main').innerText)),a);
await p.evaluate(()=>document.querySelector('[data-act=evgVer]').click());await p.waitForTimeout(300);a=await p.evaluate(()=>Object.values(Store.actions).filter(x=>x.kind==='evergreen'));ck('the owner verifies it',!!a[0].verified,a);
await p.evaluate(()=>document.querySelector('[data-act=evgDone]').click());await p.waitForTimeout(300);a=await p.evaluate(()=>Object.values(Store.actions).filter(x=>x.kind==='evergreen'));ck('and marks it done',a[0].status==='closed',a);
// offline / unreachable: the last copy is shown
await p.unroute('https://api.github.com/**');await p.route('https://api.github.com/**',r=>r.abort());await p.evaluate(()=>document.querySelector('[data-act=evgReload]').click());await p.waitForTimeout(1500);
const t2=await p.evaluate(()=>document.querySelector('#main').innerText);ck('when the build record can’t be reached the last copy is shown',/can’t be reached/.test(t2)&&/abc1234/.test(t2),t2.slice(0,600));
}catch(e){R.EXC=String(e)}
R.errs=errs.filter(e=>!/ResizeObserver|favicon/.test(e)).slice(0,5);console.log(JSON.stringify(R,null,1));await b.close()})();
