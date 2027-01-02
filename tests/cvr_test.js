// Project management: cost value reconciliation (CVR) – value of work done against cost, with the usual adjustments,
// margin in £ and %, saved month by month, linked from the final account screen.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
try{
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 const pid=await pg.evaluate(async()=>{const pid=Store.c().projects[0].id;
  await Store.put('reg',{id:'cv_a1',type:'apps',status:'Certified',projectId:pid,createdAt:Date.now(),by:'t',v:{cert:'400000'}});
  await Store.put('cost',{id:'cv_c1',projectId:pid,name:'Labour',budget:300000,actual:250000});
  await Store.put('cost',{id:'cv_c2',projectId:pid,name:'Materials',budget:150000,actual:90000});
  try{closeSheet()}catch(e){}go('cvr');return pid});
 await pg.waitForTimeout(1500);let K=await pg.evaluate(p=>cvrCalc(p),pid);
 ck('value comes from the last certificate and cost from Cost & budget',K.gross===400000&&K.costTD===340000&&K.margin===60000&&Math.abs(K.mpc-15)<0.01,K);
 const set=async(k,v)=>{await pg.fill(`[data-cvr="${k}"]`,String(v));await pg.dispatchEvent(`[data-cvr="${k}"]`,'change');await pg.waitForTimeout(700)};
 await set('uom',20000);await set('vo',15000);await set('vprov',5000);await set('acc',30000);await set('pre',10000);await set('cprov',8000);
 K=await pg.evaluate(p=>cvrCalc(p),pid);
 ck('adjustments: value 430,000, cost 368,000, margin 62,000 (14.4%)',K.value===430000&&K.cost===368000&&K.margin===62000&&Math.abs(K.mpc-14.42)<0.01,K);
 let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('the screen shows value, cost and margin',/Cost value reconciliation/.test(tx)&&/Value £430,000/.test(tx)&&/Cost £368,000/.test(tx)&&/Margin £62,000 \(14\.4%\)/.test(tx),tx.slice(0,900));
 await set('val',450000);K=await pg.evaluate(p=>cvrCalc(p),pid);ck('an internal valuation replaces the certificate',K.gross===450000&&K.value===480000,K);
 await pg.click('[data-act="cvrSnap"]');await pg.waitForTimeout(900);
 const h=await pg.evaluate(p=>(Store.c().cvr||{})[p].hist,pid);const mo=new Date().toISOString().slice(0,7);ck('the month is saved',h.length===1&&h[0].period===mo&&h[0].value===480000&&h[0].margin===112000,h);
 await pg.click('[data-act="cvrSnap"]');await pg.waitForTimeout(900);ck('saving again replaces the same month',await pg.evaluate(p=>(Store.c().cvr||{})[p].hist.length===1,pid));
 await pg.reload();await pg.waitForTimeout(6500);ck('inputs are kept after a reload',await pg.evaluate(p=>cvrCalc(p).value===480000,pid));
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('finacc')});await pg.waitForTimeout(1500);ck('the final account screen links to the CVR',await pg.evaluate(()=>!!document.querySelector('[data-act="nav"][data-v="cvr"]')));
 await pg.evaluate(()=>go('cvr'));await pg.waitForTimeout(1200);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('month by month table',/Month by month/.test(tx)&&new RegExp(new Date().toISOString().slice(0,7)).test(tx),tx.slice(-500));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
