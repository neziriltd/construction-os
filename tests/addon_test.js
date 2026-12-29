// Licence add-ons: engineering add-ons in the catalogue (planned, off, never charged), owner changes prices and add-ons,
// agreed add-on and product prices per customer used in the bill, and the customer editor screen.
const {chromium}=require('playwright');(async()=>{const P='http://localhost:8796';const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post(P+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
const api=async(path,o)=>{o=o||{};const r=await c.request.fetch(P+'/api/'+path,{method:o.method||'GET',data:o.body});let j={};try{j=await r.json()}catch(e){}return {s:r.status(),j}};
try{
 let cat=(await api('catalog')).j.catalog;const E=Object.entries(cat.addons).filter(([,a])=>a.group==='Engineering');
 ck('nine engineering add-ons, all planned and off',E.length===9&&E.every(([,a])=>a.status==='planned'&&a.on===false),E.map(([k,a])=>[k,a.status,a.on]));
 ck('recommended prices: DWG 49, FEA 99, rendering 29',cat.addons.eng_dwg.price===49&&cat.addons.eng_fea.price===99&&cat.addons.eng_render.price===29);
 // owner changes prices, puts DWG on sale, adds and removes an add-on
 cat.addons.eng_dwg.price=59;cat.addons.eng_dwg.status='ready';cat.addons.eng_dwg.on=true;cat.addons.storage10.price=120;cat.addons.drone={n:'Drone survey day',type:'service',price:650,oneoff:true,on:true,group:'Site services'};delete cat.addons.whitelabel;
 cat=(await api('catalog',{method:'PUT',body:{catalog:cat}})).j.catalog;
 ck('owner price changes are saved',cat.addons.eng_dwg.price===59&&cat.addons.eng_dwg.status==='ready'&&cat.addons.eng_dwg.on===true&&cat.addons.storage10.price===120,cat.addons.eng_dwg);
 ck('owner adds a new add-on',cat.addons.drone&&cat.addons.drone.price===650&&cat.addons.drone.group==='Site services');
 // storage: plans start at 10 TB, an unlimited storage add-on is for sale, and the owner can type unlimited or a number
 ck('unlimited storage add-on on sale',cat.addons.storage_unl&&cat.addons.storage_unl.unlimited===true&&cat.addons.storage_unl.type==='storage'&&cat.addons.storage_unl.on!==false,cat.addons.storage_unl);
 cat.plans.personal.tb=5;cat.plans.small.tb='';cat.addons.big={n:'Big pack',type:'storage',amount:'unlimited',price:500,on:true};cat.addons.storage_unl.amount='20';
 cat=(await api('catalog',{method:'PUT',body:{catalog:cat}})).j.catalog;
 ck('the owner can set any storage (5 TB kept as 5); empty means unlimited',cat.plans.personal.tb===5&&cat.plans.small.tb===null,[cat.plans.personal.tb,cat.plans.small.tb]);
 ck('typing unlimited makes a storage pack unlimited; typing a number makes it a fixed pack',cat.addons.big.unlimited===true&&cat.addons.storage_unl.unlimited===false&&cat.addons.storage_unl.amount===20,[cat.addons.big,cat.addons.storage_unl]);
 cat.addons.storage_unl.amount='unlimited';cat.plans.small.tb=15;cat=(await api('catalog',{method:'PUT',body:{catalog:cat}})).j.catalog;
 // customer with agreed prices
 const mk=(await api('licenses',{method:'POST',body:{company:'Agreed Price Ltd',plan:'small',currency:'GBP',addons:['support','eng_dwg','eng_fea','bim'],adPrice:{support:60,bim:50,'BAD KEY':5,eng_dwg:''}}})).j;const id=mk.license.id;
 ck('agreed prices stored, bad entries dropped',JSON.stringify(mk.license.adPrice)===JSON.stringify({support:60,bim:50}),mk.license.adPrice);
 let q=(await api('licenses/'+id+'/quote')).j;const ln=n=>(q.lines.find(x=>x.n.includes(n))||{}).v;
 ck('bill: plan 79 + support agreed 60 + DWG list 59 + BIM product agreed 50 = 248',q.monthly===248&&ln('Small')===79&&ln('Priority support')===60&&ln('DWG')===59&&ln('BIM')===50,q);
 ck('a planned add-on is never charged',!q.lines.some(x=>/Structural analysis/.test(x.n)),q.lines);
 ck('yearly price uses the months free',q.yearly===248*10,q.yearly);
 await api('licenses/'+id,{method:'PUT',body:{adPrice:{}}});q=(await api('licenses/'+id+'/quote')).j;
 ck('clearing the agreed price goes back to the list price (99)',q.monthly===79+99+59+99,q);
 // the customer site receives its agreed prices
 ck('licence list shows the agreed prices',((await api('licenses')).j.licenses.find(l=>l.id===id)||{}).adPrice!==undefined);
 // the screens
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto(P+'/');await p.waitForTimeout(6000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(()=>{S.pc='addons';go('plans')});await p.waitForTimeout(1500);
 ck('catalogue shows status and group for add-ons',await p.evaluate(()=>!!document.querySelector('[data-pc="addons.eng_fea.status"]')&&document.querySelector('[data-pc="addons.eng_fea.status"]').value==='planned'&&/Planned – not built yet/.test(document.querySelector('#main').textContent)));
 await p.evaluate(()=>{S.pc='customers';go('plans')});await p.waitForTimeout(2000);
 await p.evaluate(id=>H.pcLic({dataset:{id}}),id);await p.waitForTimeout(2000);
 const sh=await p.evaluate(()=>({ap:document.querySelectorAll('#sheet .lc_ap').length,q:(document.querySelector('#lc_q')||{}).textContent||'',planned:/planned, not charged/.test(document.querySelector('#sheet').textContent)}));
 ck('customer editor has an agreed-price box for each add-on and product',sh.ap>=20,sh);ck('customer editor shows what they pay',/This customer pays £336(\.00)? a month/.test(sh.q),sh.q);ck('planned add-ons are marked not charged',sh.planned);
 await p.evaluate(()=>{document.querySelector('.lc_ap[data-k="support"]').value='45';H.pcLicSave({dataset:{id:document.querySelector('[data-act=pcLicSave]').dataset.id}})});await p.waitForTimeout(1500);
 q=(await api('licenses/'+id+'/quote')).j;ck('agreed price typed on screen is saved and billed',q.monthly===79+45+59+99,q.monthly);
 await p.evaluate(()=>{S.pc=null;go('plans')});await p.waitForTimeout(1200);
 ck('customers never see planned add-ons on their plan page',await p.evaluate(()=>!/Structural analysis \(FEA/.test(document.querySelector('#main').textContent)));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
