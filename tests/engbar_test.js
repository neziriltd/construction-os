// Engineering controls layout: labelled, grouped quick toolbar without the look-alike Back/Forward; CAD without the duplicate
// Undo/Redo; the drawing screen's tools in one labelled row in working order – and every control still works.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
try{
await run(async()=>{const id=await ofCreate('cad',{title:'EB file',data:{cad:{ents:[],layers:[{n:'0',c:'#e2e8f0',on:true}],grid:1000}},noOpen:true});CADX.C.id=id;CADX.C.loaded=null;go('cad')});await p.waitForTimeout(1500);
const Q=await run(()=>({k:[...document.querySelectorAll('.qadk .qab,#qat:not(.qadocked) .qab')].map(b=>b.dataset.k),s:[...document.querySelectorAll('.qadk .qab,#qat:not(.qadocked) .qab')].map(b=>b.dataset.s||''),sep:document.querySelectorAll('.qadk .qsep:not(.qadsep),#qat:not(.qadocked) .qsep').length,lab:getComputedStyle(document.querySelector('.qadk .qab,#qat:not(.qadocked) .qab'),'::after').content}));
ck('quick toolbar: no look-alike Back/Forward arrows by default',!Q.k.includes('back')&&!Q.k.includes('fwd'),Q.k);
ck('every toolbar button shows a short label under its icon',Q.s.slice(0,10).join()==='Undo,Redo,Save,Copy,History,Bin,Home,Recent,Search,AI'&&/Undo/.test(Q.lab),Q);
ck('toolbar buttons sit in 3 groups (Undo/Redo · Save/Copy/History · the rest)',Q.sep===2,Q.sep);
const saved=await run(async()=>{const S0=JSON.stringify(QAT.qaList());try{H.qaRun({dataset:{k:'set'}})}catch(e){}await new Promise(r=>setTimeout(r,200));const btn=document.querySelector('[data-act=qaSaveMine]');if(btn)btn.click();await new Promise(r=>setTimeout(r,200));
 const key=Object.keys(localStorage).find(k=>{try{const v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)&&v.join()===JSON.parse(S0).join()}catch(e){return false}});
 if(!key)return {err:'no key'};const old=['undo','redo','back','fwd','save','saveas','vers','bin','home','recent','cmd','ai'];localStorage.setItem(key,JSON.stringify(old));const a=QAT.qaList().join();
 const mine=['undo','redo','back','save'];localStorage.setItem(key,JSON.stringify(mine));const b=QAT.qaList().join();localStorage.removeItem(key);try{closeSheet()}catch(e){}return {a,b}});
ck('a toolbar saved as the old default moves to the new one',saved.a==='undo,redo,save,saveas,vers,bin,home,recent,cmd,ai',saved);
ck('a toolbar someone customised (with Back) is kept',saved.b==='undo,redo,back,save',saved);
await run(()=>{go('home')});await p.waitForTimeout(300);await run(()=>go('drawings'));await p.waitForTimeout(300);await run(()=>H.qaRun({dataset:{k:'back'}}));await p.waitForTimeout(300);
ck('Back still works from the keyboard / when added',await run(()=>S.view)==='home');
// drawing screen
await run(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/check.pdf');await p.waitForTimeout(800);await run(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4000);await run(()=>{try{closeSheet()}catch(e){}});
const id=await run(()=>Object.values(Store.drawings)[0].id);await p.evaluate(i=>openDrawing(i),id);await p.waitForTimeout(3000);
const D=await run(()=>{const t=document.querySelector('.dv-top'),s=t.querySelector('.dvstrip');const live=t.querySelector(':scope>[data-act=dvLive],:scope>#dv_live');const tr=t.querySelector('.grow').getBoundingClientRect(),lr=live&&live.getBoundingClientRect();
 return {order:[...s.querySelectorAll('button')].filter(b=>!b.closest('.qadk')&&b.dataset.act!=='dvPage'&&b.dataset.act!=='dvMenuAll').map(b=>b.querySelector('.lb')?b.querySelector('.lb').textContent:b.textContent.trim()),pages:!!s.querySelector('.dvpg [data-act=dvPage]'),strip:s.getBoundingClientRect().height,liveRow:lr&&Math.abs(lr.top-tr.top)<30,top:t.getBoundingClientRect().height}});
ck('drawing tools in one labelled row, in working order, PDF last',D.order.slice(0,4).join()==='Markups,Edit,Take-off,Totals'&&D.order.slice(-2).join()==='More,PDF'&&['Read','Check','Compare','Search'].every(x=>D.order.includes(x)),D.order);
ck('pages ‹ 1/1 › sit at the start of the row; the row is a single line (≤ 64 px)',D.pages&&D.strip<=64,D);
ck('👥 Live stays on the title line; whole header ≤ 170 px tall on a phone',D.liveRow&&D.top<=170,D);
await run(()=>document.querySelector('.dvstrip [data-act=dckOpen]').click());await p.waitForTimeout(500);
ck('a labelled tool still does its job (Check opens the drawing check)',/Drawing check|check/i.test(await run(()=>(document.querySelector('#sheet')||{}).textContent||'')));
await run(()=>{try{closeSheet()}catch(e){}});
// CAD
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(2000);
const K=await run(()=>{const u=document.querySelector('.cad-top [data-act=cadUndo]');const s=document.querySelector('.cad-top .cadstrip');return {hid:!u||getComputedStyle(u).display==='none',labs:s?[...s.querySelectorAll('.lb')].map(x=>x.textContent):[],h:s&&s.getBoundingClientRect().height}});
ck('CAD: the duplicate Undo/Redo pair in its header is hidden (the toolbar has them)',K.hid,K);
ck('CAD: header commands in one labelled row',['Fit','Layers','Commands','AI sketch','Import','Export'].every(x=>K.labs.includes(x))&&K.h<=60,K);
const U=await run(async()=>{const X=CADX;const n0=X.W.ents.length;X.W.ents.push({t:'l',a:[0,0,1000,0],ly:X.C.layer});X.commit&&X.commit();H.cadDel&&0;const n1=X.W.ents.length;
 /* delete through the normal path, then undo with the toolbar */X.C.sel=new Set([n1-1]);H.cadDel({dataset:{}});const n2=CADX.W.ents.length;document.querySelector('.qadk [data-k=undo],#qat:not(.qadocked) [data-k=undo]').click();await new Promise(r=>setTimeout(r,300));return {n1,n2,n3:CADX.W.ents.length}});
ck('CAD: the toolbar’s Undo brings back a deleted line',U.n2===U.n1-1&&U.n3===U.n1,U);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
