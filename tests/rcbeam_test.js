// Structures 10: RCBEAM – beam elevation and section, link count, bar gap, and the BS 8666 bar schedule handed to the BBS.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async v=>{await p.waitForTimeout(200);await p.evaluate(v=>{const I=[...document.querySelectorAll('.d_in')];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act=dOk]').click()},v);await p.waitForTimeout(500)};
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
/* 6000 × 300 × 600, cover 35; links H10 at 200 starting 50 mm in: floor((6000 − 2 × 85) ÷ 200) + 1 = 30; bottom 3H20: clear gap (300 − 70 − 20 − 60) ÷ 2 = 75 mm */
await run(()=>CADX.typed('RCBEAM'));await fill(['B1',6000,300,600,35,3,20,2,12,10,200,'0,0']);
const L=await run(()=>({rc:CADX.C.lastRC,links:CADX.W.ents.filter(e=>e.rc==='B1'&&e.bar==='03'&&e.t==='l').length,bot:CADX.W.ents.filter(e=>e.rc==='B1'&&e.bar==='01'&&e.t==='c').length,top:CADX.W.ents.filter(e=>e.rc==='B1'&&e.bar==='02'&&e.t==='c').length,txt:CADX.W.ents.filter(e=>e.rc==='B1'&&e.t==='t').map(e=>e.s),ly:[...new Set(CADX.W.ents.filter(e=>e.bar).map(e=>e.ly))]}));
ck('30 links drawn in elevation, 3 bottom and 2 top bars in the section, all on S-REIN',L.links===30&&L.bot===3&&L.top===2&&L.ly.join()==='S-REIN',L);
ck('labels in the usual form: 01 3H20-01 bottom, 02 2H12-02 top, 03 30H10-03-200 links',L.txt.includes('01 3H20-01 bottom')&&L.txt.includes('02 2H12-02 top')&&L.txt.includes('03 30H10-03-200 links'),L.txt);
ck('clear gap between bottom bars 75 mm',Math.round(L.rc.gap)===75,L.rc);
ck('bar schedule lines: bars 5930 long (6000 − 2 × 35), links shape 51 230 × 530 with 100 hooks',L.rc.bbs==='B1, 01, H, 20, 00, 1, 3, 5930\nB1, 02, H, 12, 00, 1, 2, 5930\nB1, 03, H, 10, 51, 1, 30, 230, 530, 100',L.rc.bbs);
await run(()=>document.querySelector('[data-act=rcToBbs]').click());await p.waitForTimeout(1500);
const B=await run(()=>({list:(document.getElementById('cl_list')||{}).value,t:(document.querySelector('#cl_out')||{}).textContent||''}));
/* link cut length 2(230 + 530 + 100) − 2.5 × 20 − 5 × 10 = 1620 → 1625 rounded up to 25 mm */
ck('the bar bending schedule opens with the beam bars and works out the link length 1625 mm',B.list===L.rc.bbs&&/1625/.test(B.t),B.t.slice(0,400));
await run(()=>{go('cadlist')});await p.waitForTimeout(400);
ck('bars too close together are flagged',await run(()=>STR10.rcBeam({L:3000,b:200,h:400,c:30,nb:4,db:25,nt:0,dt:0,dl:8,s:150,at:'0,0'}).gap<30));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
