// Quick access toolbar: strip on every page, undo/redo of a deletion, back/forward kept apart from undo, CAD undo and version history,
// command search, personal layout and restore original, company default and lock.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const clk=async sel=>{await p.evaluate(()=>{try{closeSheet()}catch(e){}});await p.waitForTimeout(150);await p.click(sel)};
const btns=()=>p.evaluate(()=>[...document.querySelectorAll('.qadk .qab,#main > #qat:not(.qadocked) .qab')].map(x=>x.dataset.k));
const toCad=async()=>{await p.evaluate(async()=>{if(!window.__qaCad){window.__qaCad=await ofCreate('cad',{title:'QA file',data:{cad:{ents:[],layers:[{n:'0',c:'#e2e8f0',on:true}],grid:1000}},noOpen:true})}CADX.C.id=window.__qaCad;CADX.C.loaded=null;go('cad')});await p.waitForTimeout(1500)};
try{
ck('no quick toolbar on the home screen',(await btns()).length===0,await btns());
await toCad();
ck('strip is the first thing in an open file with its 10 buttons and the settings cog (Back/Forward are in each header, addable with ⚙)',JSON.stringify(await btns())===JSON.stringify(QAT_DEF=['undo','redo','save','saveas','vers','bin','home','recent','cmd','ai','set']),await btns());
// pages: strip follows every view
for(const v of ['actions','drawings','bin','plans']){await p.evaluate(v=>go(v),v);await p.waitForTimeout(400);ck('no strip on list screen '+v,(await btns()).length===0)}
// back / forward move pages and do not undo
await p.evaluate(()=>go('home'));await p.waitForTimeout(300);await p.evaluate(()=>go('drawings'));await p.waitForTimeout(300);
await p.keyboard.press('Alt+ArrowLeft');await p.waitForTimeout(400);const v1=await p.evaluate(()=>S.view);
ck('Back goes to the previous page',v1==='home',v1);
await p.keyboard.press('Alt+ArrowRight');await p.waitForTimeout(400);const v2=await p.evaluate(()=>S.view);
ck('Forward returns',v2==='drawings',v2);
// undo a deletion anywhere
const D=await p.evaluate(async()=>{const id='qa_act_'+Date.now();await Store.put('actions',{id,title:'QA undo check',status:'Open'});await new Promise(r=>setTimeout(r,300));await Store.del('actions',id);await new Promise(r=>setTimeout(r,500));
 const gone=!(Store.actions||{})[id];go('home');await new Promise(r=>setTimeout(r,200));QAT.qaUndo();await new Promise(r=>setTimeout(r,900));const back=!!(Store.actions||{})[id];
 QAT.qaRedo();await new Promise(r=>setTimeout(r,700));const again=!(Store.actions||{})[id];return {gone,back,again}});
ck('a deleted item goes away',D.gone,D);ck('Undo brings the deletion back',D.back,D);ck('Redo deletes it again',D.again,D);
// CAD: undo removes the last line, redo restores, versions kept
const K=await p.evaluate(async()=>{const id=await ofCreate('cad',{title:'QA cad',data:{cad:{ents:[{t:'l',a:[0,0,1000,0],ly:'0'},{t:'l',a:[0,0,0,1000],ly:'0'}],layers:[{n:'0',c:'#e2e8f0',on:true}],grid:1000}},noOpen:true});CADX.C.id=id;CADX.C.loaded=null;go('cad');await new Promise(r=>setTimeout(r,1500));
 const n0=CADX.W.ents.length;CADX.C.sel=new Set([0]);H.cadDel();const n1=CADX.W.ents.length;
 QAT.qaUndo();await new Promise(r=>setTimeout(r,300));const a=CADX.W.ents.length;QAT.qaRedo();await new Promise(r=>setTimeout(r,300));return {id,n0,n1,a,b:CADX.W.ents.length}});
ck('CAD: toolbar Undo brings back a deleted line and Redo deletes it again',K.n0===2&&K.n1===1&&K.a===2&&K.b===1,K);
const V=await p.evaluate(async id=>{const d=Store.office[id];const before=clone(d.cad);await ofSave(id,{cad:{ents:[{t:'l',a:[0,0,5,5],ly:'0'}],layers:before.layers,grid:1000}},true);await new Promise(r=>setTimeout(r,300));
 const n=(Store.office[id].chist||[]).length;CADX.C.id=id;S.view='cad';QAT&&0;H.qaRestoreV({dataset:{i:String(n-1)}});await new Promise(r=>setTimeout(r,900));const d2=Store.office[id];return {n,back:(d2.cad.ents||[]).length===before.ents.length,kept:(d2.chist||[]).length===n+1}},K.id);
ck('CAD saves keep a version, and restoring it brings the drawing back and keeps the replaced one',V.n>=1&&V.back&&V.kept,V);
// command search
const Q=await p.evaluate(()=>({off:QAT.qaCmdList('offset').map(x=>x.t+' | '+x.g).slice(0,5),und:QAT.qaCmdList('undo').length,act:QAT.qaCmdList('actions').length}));
ck('command search finds CAD Offset, Undo and app pages',Q.off.some(s=>/offset/i.test(s))&&Q.und>0&&Q.act>0,Q);
await p.evaluate(()=>go('home'));await p.waitForTimeout(300);await p.keyboard.press('Control+Shift+P');await p.waitForTimeout(400);
ck('Ctrl+Shift+P opens command search',await p.evaluate(()=>!!document.querySelector('#qa_q')));await p.evaluate(()=>closeSheet());await toCad();
// personal layout and restore
await clk('.qadk [data-k=set],#qat:not(.qadocked) [data-k=set]');await p.waitForTimeout(400);
await p.evaluate(()=>{['ai','recent','saveas'].forEach(k=>{document.querySelector('#qa_rows .qa_on[value="'+k+'"]').checked=false})});
await p.click('#qa_rows .item[data-k=bin] [data-d="-1"]');await p.click('[data-act=qaSaveMine]');await p.waitForTimeout(400);
const L1=await btns();ck('personal layout saved: 3 removed, Recycle Bin moved up',L1.length===8&&!L1.includes('ai')&&L1.indexOf('bin')===L1.indexOf('vers')-1,L1);
await p.evaluate(()=>go('home'));await p.waitForTimeout(300);await toCad();ck('personal layout kept when a file is opened again',(await btns()).length===8);
await clk('.qadk [data-k=set],#qat:not(.qadocked) [data-k=set]');await p.waitForTimeout(300);await p.click('[data-act=qatReset]');await p.waitForTimeout(400);
ck('Restore original brings back the default',(await btns()).length===11,await btns());
// company default and lock (owner is admin)
const admin=await p.evaluate(()=>typeof myRole==='function'&&myRole());
if(admin==='Admin'){await clk('.qadk [data-k=set],#qat:not(.qadocked) [data-k=set]');await p.waitForTimeout(300);await p.evaluate(()=>{document.querySelector('#qa_rows .qa_on[value="ai"]').checked=false});await p.click('[data-act=qaSaveCo]');await p.waitForTimeout(800);
 ck('company default applies',!(await btns()).includes('ai'),await btns());
 await clk('.qadk [data-k=set],#qat:not(.qadocked) [data-k=set]');await p.waitForTimeout(300);await p.click('[data-act=qaLock]');await p.waitForTimeout(800);const lk=await p.evaluate(()=>!!Store.c().qatLock);ck('lock saved',lk);
 await clk('.qadk [data-k=set],#qat:not(.qadocked) [data-k=set]');await p.waitForTimeout(300);await p.click('[data-act=qaLock]');await p.waitForTimeout(800);
 await p.evaluate(async()=>{const c=clone(Store.c());delete c.qat;delete c.qatLock;await Store.putCfg(c)});await p.waitForTimeout(500);await p.evaluate(()=>render());await p.waitForTimeout(300);
 ck('company default cleared again',(await btns()).length===11,await btns());}
else ck('owner is an admin',false,admin);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
