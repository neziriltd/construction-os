// Architecture 14: ACCESSCHECK – door clear widths and room turning circles, issues listed and clouded.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async(sel,ok,v)=>{await p.waitForTimeout(200);await p.evaluate(([sel,ok,v])=>{const I=[...document.querySelectorAll(sel)];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act='+ok+']').click()},[sel,ok,v]);await p.waitForTimeout(400)};
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
await run(()=>{window.__t=[];const o=toast;toast=function(m){window.__t.push(String(m));return o.apply(this,arguments)};const X=CADX,W=X.W.ents,ly=X.C.layer;
 W.push({t:'p',p:[0,0,10000,0,10000,8000,0,8000],cl:1,ly},{t:'l',a:[6000,0,6000,8000],ly});X.C.sel=new Set([0,1]);X.typed('WALL')});
await fill('.m3_in','m3Ok',[300,2700,'centre']);
await run(()=>{const X=CADX,ly=X.C.layer;X.W.ents.push({t:'p',p:[150,150,5850,150,5850,7850,150,7850],cl:1,ly},{t:'t',p:[2500,4000],s:'Kitchen',h:200,ly},{t:'p',p:[20000,0,21200,0,21200,3000,20000,3000],cl:1,ly},{t:'t',p:[20300,1500],s:'WC',h:100,ly});X.C.sel=new Set();X.typed('door')});
await fill('.d_in','dOk',[926,100,'3000,0',0,null,null]);
await run(()=>CADX.typed('door'));await fill('.d_in','dOk',[762,100,'6000,4000',90,null,null]);
await run(()=>CADX.typed('ACCESSCHECK'));await fill('.d_in','dOk',[800,75,1500]);
const A=await run(()=>({a:CADX.C.lastAcc&&{d:CADX.C.lastAcc.doors,r:CADX.C.lastAcc.rooms,I:CADX.C.lastAcc.I.map(x=>x.msg)},sh:(document.querySelector('#sheet')||{}).textContent||''}));
ck('2 doors and 2 rooms checked',A.a&&A.a.d===2&&A.a.r===2,A.a);
ck('the 762 mm door (about 687 clear) is flagged; the 926 mm door (851 clear) is not',A.a.I.some(m=>/Door 762 mm leaf gives about 687 mm clear – less than 800/.test(m))&&!A.a.I.some(m=>/Door 926/.test(m)),A.a.I);
ck('a 1500 turning circle does not fit the 1.2 m wide WC (largest 1200); it fits the kitchen',A.a.I.some(m=>/^WC: a 1500 mm turning circle does not fit \(largest 1200 mm\)/.test(m))&&!A.a.I.some(m=>/Kitchen/.test(m)),A.a.I);
ck('the sheet says it is a design aid',/A design aid – check the regulations where you build/.test(A.sh),A.sh.slice(0,200));
await run(()=>document.querySelector('[data-act=cadAccMark]').click());await p.waitForTimeout(300);
const M=await run(()=>({c:CADX.W.ents.filter(e=>e.ly==='Access check'&&e.t==='p').length,t:window.__t.slice(-1)[0]}));
ck('Cloud the issues marks each one on layer Access check',M.c===2&&/2 issues clouded/.test(M.t),M);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
