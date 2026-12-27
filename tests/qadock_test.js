// Quick access in the menu row: on desktop, tablet and phone, Undo/Redo/Save/... sit at the end of each editor's own menu row
// (drawings, documents, sheets, slides, whiteboards, CAD), the separate row is gone, the buttons still work, and pages
// without a menu row keep the separate row.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
try{
for(const vp of [{width:1440,height:900,n:'desktop'},{width:820,height:1180,n:'tablet'},{width:390,height:844,n:'phone'}]){
 const c=await b.newContext({viewport:{width:vp.width,height:vp.height},hasTouch:vp.width<900});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(vp.n+': '+e.message.slice(0,200)));p.on('dialog',d=>d.accept('T'));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 const st=()=>p.evaluate(()=>{const q=document.querySelector('#main > #qat');const d=document.querySelector('.qadk');return {view:S.view,docked:!!d,row:d&&d.parentElement.className,hidden:q?getComputedStyle(q).display==='none':null,labels:d?[...d.querySelectorAll('.qab')].map(x=>x.dataset.s).filter(Boolean):[],one:document.querySelectorAll('.qadk').length}});
 const ok=s=>s.docked&&s.hidden===true&&s.one===1&&s.labels.includes('Undo')&&s.labels.includes('Save');
 await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/annots.pdf');await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(()=>openDrawing(Object.values(Store.drawings).find(x=>/annots/.test(x.name)).id));await p.waitForTimeout(3000);
 let s=await st();ck(vp.n+': drawing – quick access is in the Menu row, no separate row',ok(s)&&/dvstrip/.test(s.row),s);
 const vt=await p.evaluate(()=>{const v=document.querySelector('#dv_vp'),t=document.querySelector('.dv-top');return v.getBoundingClientRect().top-t.getBoundingClientRect().bottom});
 ck(vp.n+': drawing area starts straight under the header',vt<4,vt);
 await p.evaluate(()=>document.querySelector('.qadk [data-k=home]')&&document.querySelector('.qadk [data-k=home]').click());await p.waitForTimeout(800);
 ck(vp.n+': a docked button works (Home)',await p.evaluate(()=>S.view==='home'),'');
 for(const k of ['doc','sheet','slides']){await p.evaluate(k=>{const t=document.createElement('button');t.dataset.k=k;H.ofNew(t)},k);await p.waitForTimeout(2500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});s=await st();ck(vp.n+': '+k+' – quick access is in the toolbar row',ok(s),s)}
 await p.evaluate(()=>go('oboard'));await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=wbNewBlank]');b&&b.click()});await p.waitForTimeout(2500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});s=await st();ck(vp.n+': whiteboard – quick access is in the top bar',ok(s),s);
 await p.evaluate(()=>go('cad'));await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=cadNew]');b&&b.click()});await p.waitForTimeout(2500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});s=await st();ck(vp.n+': CAD – quick access is in the ribbon tab row',ok(s)&&/rbtabs/.test(s.row),s);
 await p.evaluate(()=>go('takeoff'));await p.waitForTimeout(1500);s=await st();ck(vp.n+': a page without a menu row keeps the separate row',!s.docked&&s.hidden===false,s);
 await c.close()}
}catch(e){R.EXC=String(e)}
R.errs=errs.filter(e=>!/ResizeObserver|favicon/.test(e)).slice(0,5);console.log(JSON.stringify(R,null,1));await b.close()})();
