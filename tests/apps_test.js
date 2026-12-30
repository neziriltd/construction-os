// Row 12: every application is its own product – catalogue entries, and a customer with one application bought on its own can
// open it while the rest of that product stays locked.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
try{
 const cat=(await (await own.request.get(U+'/api/catalog')).json()).catalog;const A=Object.entries(cat.addons).filter(([k,a])=>a.type==='app');
 ck('every application is in the catalogue',A.length>=45&&A.every(([k,a])=>k==='app_'+a.app&&a.product&&a.group==='Applications'),A.length);
 const bad=JSON.parse(JSON.stringify(cat));bad.addons.app_cde.app='not-an-app';await own.request.put(U+'/api/catalog',{data:{catalog:bad}});const g=(await (await own.request.get(U+'/api/catalog')).json()).catalog;ck('an unknown application is not accepted – it stays tied to its own application',g.addons.app_cde.app==='cde',g.addons.app_cde);
 await own.request.put(U+'/api/catalog',{data:{catalog:cat}});
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 const v=await pg.evaluate(()=>{try{closeSheet()}catch(e){}Object.assign(PLAN,{key:'personal',mods:['hseq','ai'],apps:['cde'],provider:false});const o={};go('cde');o.cde=S.view;go('bim');o.bim=S.view;o.lock=S.planLock;go('rams');o.rams=S.view;return o});
 ck('an application bought on its own opens; the rest of its product stays locked',v.cde==='cde'&&v.bim==='plans'&&v.lock==='bim'&&v.rams==='rams',v);
 await pg.evaluate(()=>{PLAN.mods='*';PLAN.apps=[];PLAN.provider=true;go('home')});

}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
