// CAD revisions, compare & XREF: issue P01/P02/C01 with notes and title-block revision, issued revisions unchanged, restore as a new
// revision, compare (added/removed/unchanged) against a revision and another drawing, XREF attach on locked layers with offset and
// scale, auto-update when the source changes, bind and detach, RECOVER opens version history.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);const W8=ms=>p.waitForTimeout(ms);
try{
const A=await p.evaluate(async()=>{const id=await ofCreate('cad',{title:'Plan',data:{cad:{ents:[{t:'l',a:[0,0,1000,0],ly:'0'},{t:'c',c:[500,500],r:100,ly:'0'}],layers:[{n:'0',c:'#fff',on:true}],grid:1000}},noOpen:true});CADX.C.id=id;CADX.C.loaded=null;go('cad');await new Promise(r=>setTimeout(r,1500));
 CADX.W.layouts=[CADLAY.layNew('GA')];const r1=await CADREV.revIssue('First issue',false);CADX.W.ents.push({t:'l',a:[0,1000,1000,1000],ly:'0'});CADX.W.ents.splice(1,1);const r2=await CADREV.revIssue('Circle removed, line added',false);const r3=await CADREV.revIssue('For construction',true);
 const L=CADREV.crevs();return {id,r:[r1,r2,r3],n:L.length,n1:L[0].cad.ents.length,tb:CADX.W.layouts[0].tb.rev,note:L[1].note}});
ck('revisions P01, P02 then C01 for construction',JSON.stringify(A.r)==='["P01","P02","C01"]',A);
ck('each revision keeps its own drawing and note; title block shows the current revision',A.n1===2&&A.note==='Circle removed, line added'&&A.tb==='C01',A);
const B=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,200));H.revRestore({dataset:{i:'0'}});await new Promise(r=>setTimeout(r,800));const L=CADREV.crevs();return {n:L.length,last:L[L.length-1].rev,from:L[L.length-1].from,ents:CADX.W.ents.length,p01:L[0].cad.ents.length,c01:L[2].cad.ents.length}});
ck('restoring P01 issues P03 "restored from P01" and leaves issued revisions unchanged',B.n===4&&B.last==='P03'&&B.from==='P01'&&B.ents===2&&B.p01===2&&B.c01===2,B);
const D=await p.evaluate(()=>{const d=CADREV.cadDiff([{t:'l',a:[0,0,1,0],ly:'A'},{t:'c',c:[0,0],r:5,ly:'A'}],[{t:'l',a:[0,0,1.04,0],ly:'B'},{t:'p',p:[0,0,1,1],ly:'A'}]);return {a:d.added.length,r:d.removed.length,k:d.kept.length}});
ck('compare: same geometry on another layer counts as unchanged, to 0.1 mm',D.a===1&&D.r===1&&D.k===1,D);
const E=await p.evaluate(async()=>{const before=CADREV.crevs()[1].cad;const now=clone(CADX.W);const o=await CADREV.cadCompare(before,now,'Compare P02 → now');await new Promise(r=>setTimeout(r,300));const d=Store.office[o.id];return {o,lay:d.cad.layers.map(l=>l.n+':'+l.c).join(','),byLay:['Added','Removed','Unchanged'].map(n=>d.cad.ents.filter(e=>e.ly===n).length)}});
ck('compare drawing: green added, red removed, grey unchanged',E.o.added===1&&E.o.removed===1&&E.o.kept===1&&JSON.stringify(E.byLay)==='[1,1,1]'&&/Added:#22c55e/.test(E.lay),E);
// XREF
const X=await p.evaluate(async()=>{const me0=CADX.C.id;const src=await ofCreate('cad',{title:'Site boundary',data:{cad:{ents:[{t:'l',a:[0,0,100,0],ly:'Boundary'},{t:'c',c:[0,0],r:10,ly:'Boundary'},{t:'t',p:[0,0],h:5,s:'N',ly:'Hidden'}],layers:[{n:'Boundary',c:'#f00',on:true},{n:'Hidden',c:'#0f0',on:false}],grid:1000}},noOpen:true});await new Promise(r=>setTimeout(r,300));
 const n0=CADX.W.ents.length;CADX.runCmd('xref');await new Promise(r=>setTimeout(r,200));document.querySelector('#xr_d').value=src;document.querySelector('#xr_x').value='1000';document.querySelector('#xr_y').value='500';document.querySelector('#xr_s').value='2';H.xrAtt();await new Promise(r=>setTimeout(r,300));
 await new Promise(r=>setTimeout(r,1500));const W=CADX.W;const xs=W.ents.filter(e=>e.xr===src);const L=W.layers.find(l=>l.n==='Site boundary|Boundary');return {src,n0,n:xs.length,line:xs.find(e=>e.t==='l')&&xs.find(e=>e.t==='l').a,circ:xs.find(e=>e.t==='c'),lock:L&&L.lock,col:L&&L.c,hidden:xs.some(e=>e.t==='t')}});
ck('XREF attaches the other drawing at the point and scale, on locked name|layer layers',X.n===2&&JSON.stringify(X.line)==='[1000,500,1200,500]'&&X.circ.r===20&&X.lock===true&&X.col==='#f00',X);
ck('XREF leaves out layers that are off in the source',!X.hidden,X);
const Y=await p.evaluate(async src=>{const s=clone(Store.office[src]);s.cad.ents.push({t:'l',a:[0,0,0,100],ly:'Boundary'});s.updatedAt=Date.now()+1000;await Store.put('office',s);await new Promise(r=>setTimeout(r,300));
 const id=CADX.C.id;go('home');await new Promise(r=>setTimeout(r,300));CADX.C.id=id;CADX.C.loaded=null;go('cad');await new Promise(r=>setTimeout(r,1200));return CADX.W.ents.filter(e=>e.xr===src).length},X.src);
ck('reopening the drawing updates the reference from the changed source',Y===3,Y);
const Z=await p.evaluate(async src=>{H.xrBind({dataset:{i:'0'}});closeSheet();const W=CADX.W;const bound=W.ents.filter(e=>e.ly&&e.ly.startsWith('Site boundary|')).length;const anyXr=W.ents.some(e=>e.xr);const L=W.layers.find(l=>l.n==='Site boundary|Boundary');
 const s2=await ofCreate('cad',{title:'Trees',data:{cad:{ents:[{t:'c',c:[0,0],r:1,ly:'T'}],layers:[{n:'T',c:'#0a0',on:true}],grid:1000}},noOpen:true});await new Promise(r=>setTimeout(r,200));CADREV.xrAdd({doc:s2,name:'Trees',ins:[0,0],s:1});W.xrefs=(W.xrefs||[]).concat([{doc:s2,name:'Trees',ins:[0,0],s:1}]);const with1=W.ents.filter(e=>e.xr===s2).length;
 H.xrDet({dataset:{i:String(W.xrefs.length-1)}});closeSheet();return {bound,anyXr,unlocked:L&&!L.lock,with1,after:CADX.W.ents.filter(e=>e.xr===s2).length,lay:CADX.W.layers.some(l=>l.n==='Trees|T')}},X.src);
ck('Bind copies the reference in for good (unlocked, no longer linked)',Z.bound===3&&!Z.anyXr&&Z.unlocked,Z);ck('Detach removes the reference and its layers',Z.with1===1&&Z.after===0&&!Z.lay,Z);
const V=await p.evaluate(async()=>{CADX.runCmd('recover');await new Promise(r=>setTimeout(r,300));const t=document.body.innerText;closeSheet();CADX.runCmd('revision');await new Promise(r=>setTimeout(r,200));const t2=document.body.innerText;closeSheet();return {rec:/Version history/.test(t),rev:/Revisions/.test(t2)&&/restored from P01/.test(t2)}});
ck('RECOVER opens version history; REVISION lists revisions',V.rec&&V.rev,V);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
