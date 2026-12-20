// CAD scripts & macros: parametric script (variables, arithmetic, loops), AutoCAD spellings, one-step undo, errors roll back,
// .scr approval sheet, macro record and replay, library command names, approved-only policy, did-you-mean, SUGGEST.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
try{
await p.evaluate(async()=>{const id=await ofCreate('cad',{title:'Scripts',data:{cad:{ents:[],layers:[{n:'0',c:'#e2e8f0',on:true}],grid:1000}},noOpen:true});CADX.C.id=id;CADX.C.loaded=null;go('cad');await new Promise(r=>setTimeout(r,1500))});
const A=await p.evaluate(async()=>{const txt='; bay grid\nset w 6000\nset h 4000\n_RECTANG\n0,0\n$w,$h\n\nrepeat 3\ncircle\n{1000+$i*2000},{h/2}\n400\nend\npline\n0,0\n{w},0\n{w},{h}\n\n';
 const ok=await CADSCR.scrRun(txt,'Bay grid');const E=CADX.W.ents;return {ok,n:E.length,rect:JSON.stringify(E[0].p),cx:E.filter(e=>e.t==='c').map(e=>e.c[0]),pl:JSON.stringify(E[4].p)}});
ck('parametric script draws the rectangle from variables',A.ok&&A.rect==='[0,0,6000,0,6000,4000,0,4000]',A);
ck('repeat loop places 3 circles at 1000, 3000, 5000',JSON.stringify(A.cx)==='[1000,3000,5000]',A);
ck('expressions in braces work in points',A.pl==='[0,0,6000,0,6000,4000]',A);
const U=await p.evaluate(()=>{H.cadUndo();return CADX.W.ents.length});ck('one Undo takes the whole script back',U===0,U);
const B=await p.evaluate(async()=>{const ok=await CADSCR.scrRun('line\n0,0\n1000,0\n\nfoobar\n','Bad');return {ok,n:CADX.W.ents.length}});
ck('unknown command stops the script and undoes what it drew',B.ok===false&&B.n===0,B);
ck('errors are found before running',await p.evaluate(()=>/repeat has no end/.test(CADSCR.scrExpand('repeat 2\nline\n').err)&&/not set/.test(CADSCR.scrExpand('circle\n$r,0\n').err)));
ck('calculator: sqrt, cos in degrees, powers, no code',await p.evaluate(()=>{try{CADSCR.scrCalc('alert(1)',{});return false}catch(e){}return CADSCR.scrCalc('sqrt(9)+cos(60)*2',{})===4&&CADSCR.scrCalc('2^3*w',{w:2})===16}));
// approval sheet
const S=await p.evaluate(async()=>{CADX.runCmd('script');await new Promise(r=>setTimeout(r,200));const has=!!document.querySelector('#scr_t');document.querySelector('#scr_t').value='erase\n';H.scrRunT();await new Promise(r=>setTimeout(r,200));const t=document.body.innerText;closeSheet();return {has,warn:/removes or replaces objects/.test(t)&&/Approve and run/.test(t)}});
ck('SCRIPT opens the editor; run shows an approval sheet that warns about deleting',S.has&&S.warn,S);
// macro record and replay
const M=await p.evaluate(async()=>{CADX.runCmd('macro');CADX.typed('circle');CADX.click([2000,2000]);CADX.typed('500');H.scrRec();await new Promise(r=>setTimeout(r,200));const rec=document.querySelector('#scr_t').value;closeSheet();
 const n0=CADX.W.ents.length;await CADSCR.scrRun(rec,'replay');const L=CADX.W.ents.filter(e=>e.t==='c');return {rec,n0,n1:CADX.W.ents.length,last:L.length&&L[L.length-1]}});
ck('macro records typed commands and clicks',/circle\n2000,2000\n500/.test(M.rec),M);ck('macro replays the same drawing',M.n1===M.n0+1&&M.last.r===500&&M.last.c[0]===2000,M);
// library command and approval policy
const L=await p.evaluate(async()=>{await new Promise(r=>{const c=clone(Store.c());c.cadScr={lib:[{id:'s1',n:'Column grid',cmd:'colgrid',txt:'repeat 2\ncircle\n{$i*1000},0\n100\nend\n',by:'x',at:1,ok:null}],only:false};Store.putCfg(c).then(r)});
 CADX.typed('colgrid');await new Promise(r=>setTimeout(r,200));const t=document.body.innerText;const sheetOk=/Approve and run – Column grid/.test(t);const n0=CADX.W.ents.length;await H.scrGo();await new Promise(r=>setTimeout(r,200));return {sheetOk,added:CADX.W.ents.length-n0}});
ck('a library script with a command name runs when typed, after approval',L.sheetOk&&L.added===2,L);
const P=await p.evaluate(async()=>{const c=clone(Store.c());c.cadScr.only=true;await Store.putCfg(c);const keep=window.myRole;window.myRole=()=>'Site Manager';CADX.typed('colgrid');await new Promise(r=>setTimeout(r,200));const t=document.body.innerText;closeSheet();window.myRole=keep;return /only scripts an administrator approved/.test(t)});
ck('approved-only policy blocks unapproved scripts for non-admins',P);
// did you mean & suggest
const D=await p.evaluate(async()=>{CADX.setTool('select');const m=CADSCR.scrMean('ofset');CADX.C.sel=new Set([0]);CADX.runCmd('suggest');await new Promise(r=>setTimeout(r,200));const t=document.body.innerText;closeSheet();return {m,sug:/Suggested commands/.test(t)&&/OFFSET/.test(t)&&/1 selected/.test(t)}});
ck('did-you-mean finds OFFSET for OFSET',D.m[0]==='offset',D);ck('SUGGEST lists commands for the selection',D.sug,D);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
