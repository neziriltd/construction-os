// Cost-loaded programme (earned value): budget and actual cost per programme activity, % complete from the programme;
// budget (BAC), earned value, actual cost, CPI, forecast final cost, S-curve and cash flow on the screen; entries kept.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
try{
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(async()=>{const pid=Store.c().projects[0].id;LS.set('proj',pid);
  await Store.put('prog',{id:'ev1',num:701,name:'Substructure',level:0,start:'2026-11-02',end:'2026-12-18',progress:100,order:701,projectId:pid,createdAt:Date.now()});
  await Store.put('prog',{id:'ev2',num:702,name:'Frame',level:0,start:'2026-12-01',end:'2027-03-31',progress:25,order:702,projectId:pid,createdAt:Date.now()});
  try{closeSheet()}catch(e){}go('evm')});
 await pg.waitForTimeout(1500);const ap=await pg.evaluate(()=>activeP());
 let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('the screen lists the programme activities',/Cost-loaded programme/.test(tx)&&/Substructure/.test(tx)&&/Frame/.test(tx),{ap,tx:tx.slice(0,500)});
 const set=async(sel,v)=>{await pg.fill(sel,String(v));await pg.dispatchEvent(sel,'change');await pg.waitForTimeout(700)};
 await set('[data-evb="ev1"]',100000);await set('[data-eva="ev1"]',110000);await set('[data-evb="ev2"]',400000);await set('[data-eva="ev2"]',90000);
 const K=await pg.evaluate(()=>{const r=evCalc();return {BAC:r.BAC,EV:r.EV,AC:r.AC,CPI:r.CPI,EAC:r.EAC}});
 ck('budget 500,000, earned 200,000, actual 200,000',K.BAC===500000&&K.EV===200000&&K.AC===200000,K);
 ck('CPI 1.00 and forecast final cost equals budget',Math.abs(K.CPI-1)<1e-9&&Math.round(K.EAC)===500000,K);
 ck('budgets and costs are saved on the activities',await pg.evaluate(()=>Store.prog.ev1.budget==='100000'&&Store.prog.ev2.actual==='90000'));
 tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('the screen shows budget, earned and performance',/Budget \(BAC\)/.test(tx)&&/Earned \(work done\)/.test(tx)&&/Cost performance \(CPI\)/.test(tx)&&/Forecast final cost/.test(tx),tx.slice(0,700));
 await pg.waitForTimeout(800);ck("the S-curve is drawn",await pg.evaluate(()=>/aria-label="S-curve"/.test(document.querySelector("#main").innerHTML)),await pg.evaluate(()=>({n:document.querySelectorAll("svg").length,evc:document.querySelectorAll(".evC").length,view:S.view})));
 await set('[data-eva="ev2"]',190000);const K2=await pg.evaluate(()=>{const r=evCalc();return {CPI:r.CPI,VAC:r.VAC}});ck('overspend shows a CPI below 1 and a forecast overspend',K2.CPI<1&&K2.VAC<0,K2);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
