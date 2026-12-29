// Ownership Phase 7: catalogue and add-on store. Add-ons can be retired (never sold again, existing customers keep them),
// limited to countries, and grouped into bundles; the add-on report counts customers and monthly revenue from real licences.
const {chromium}=require('playwright');(async()=>{const P='http://localhost:8796';const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post(P+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
const api=async(path,o)=>{o=o||{};const r=await c.request.fetch(P+'/api/'+path,{method:o.method||'GET',data:o.body});let j={};try{j=await r.json()}catch(e){}return {s:r.status(),j}};
try{
 let cat=(await api('catalog')).j.catalog;
 cat.addons.irl_pack={n:'Ireland compliance pack',type:'service',price:40,on:true,countries:'ie, GB, nonsense'};
 cat.addons.old_pack={n:'Old reporting pack',type:'service',price:15,on:true};
 cat.addons.eng_bundle={n:'Engineering bundle',type:'service',price:120,on:true,bundle:'irl_pack, eng_bundle, old_pack'};
 let s=await api('catalog',{method:'PUT',body:{catalog:cat}});cat=(await api('catalog')).j.catalog;
 ck('countries are cleaned to two-letter codes',JSON.stringify(cat.addons.irl_pack.countries)==='["IE","GB"]',cat.addons.irl_pack.countries);
 ck('a bundle never includes itself',JSON.stringify(cat.addons.eng_bundle.bundle)==='["irl_pack","old_pack"]',cat.addons.eng_bundle.bundle);
 // an existing customer gets the old pack before it is retired
 const a1=await api('licenses',{method:'POST',body:{company:'Keeps Old Ltd',plan:'small',currency:'GBP',country:'GB',addons:['old_pack','eng_bundle']}});ck('a customer is given the old pack and the bundle',a1.s===200,a1.j);
 cat.addons.old_pack.status='retired';await api('catalog',{method:'PUT',body:{catalog:cat}});cat=(await api('catalog')).j.catalog;
 ck('the old pack is retired with a date',cat.addons.old_pack.status==='retired'&&cat.addons.old_pack.retiredAt>0,cat.addons.old_pack);
 const a2=await api('licenses',{method:'POST',body:{company:'New Co',plan:'small',currency:'GBP',country:'GB',addons:['old_pack']}});ck('a retired add-on cannot be sold to a new customer',a2.s===400&&/retired/.test(a2.j.error),a2);
 const id1=a1.j.license.id;const keep=await api('licenses/'+id1,{method:'PUT',body:{notes:'still here',addons:['old_pack','eng_bundle']}});ck('a customer who already has it keeps it',keep.s===200&&keep.j.license.addons.includes('old_pack'),keep);
 const a3=await api('licenses',{method:'POST',body:{company:'French Co',plan:'small',currency:'EUR',country:'FR',addons:['irl_pack']}});ck('a country-limited add-on is refused outside its countries',a3.s===400&&/only sold in IE, GB/.test(a3.j.error),a3);
 const a4=await api('licenses',{method:'POST',body:{company:'Dublin Co',plan:'small',currency:'EUR',country:'IE',addons:['irl_pack']}});ck('and allowed inside them',a4.s===200,a4.j);
 const a5=await api('licenses',{method:'POST',body:{company:'No Country Co',plan:'small',currency:'GBP',addons:['irl_pack']}});ck('a customer with no country is asked to set it first',a5.s===400&&/set this customer/.test(a5.j.error),a5);
 const rp=await api('catalog/report');ck('the add-on report is read from licences',rp.s===200&&rp.j.addons.length>3,rp);
 const row=k=>rp.j.addons.find(x=>x.code===k)||{};
 ck('report counts customers per add-on',row('old_pack').customers===1&&row('eng_bundle').customers===1&&row('irl_pack').customers===1,[row('old_pack'),row('eng_bundle'),row('irl_pack')]);
 ck('report counts add-ons given inside a bundle',row('irl_pack').viaBundle===1&&row('old_pack').viaBundle===1,[row('irl_pack').viaBundle,row('old_pack').viaBundle]);
 ck('report gives monthly revenue per currency',row('eng_bundle').monthly.GBP===120&&row('irl_pack').monthly.EUR>0,[row('eng_bundle').monthly,row('irl_pack').monthly]);
 const T=Date.now()%1e6;const pc=await api('people',{method:'POST',body:{login:'ar'+T+'@t.co.uk',name:'Ari Crew',level:'crew'}});const c2=await b.newContext();await c2.request.post(P+'/api/login',{data:{login:'ar'+T+'@t.co.uk',password:pc.j.password}});
 ck('crew cannot read the add-on report',(await c2.request.get(P+'/api/catalog/report')).status()===403);
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(P+'/');await p.waitForTimeout(6500);
 await p.evaluate(()=>{try{closeSheet()}catch(e){}go('addonrep')});await p.waitForTimeout(2500);const tx=await p.evaluate(()=>document.querySelector('#main').innerText);
 ck('the add-on report screen shows states, countries and bundles',/Add-on report/.test(tx)&&/Retired/.test(tx)&&/IE, GB/.test(tx)&&/irl_pack, old_pack/.test(tx),tx.slice(0,500));
 await p.fill('#ar_q','ireland');await p.waitForTimeout(400);const nr=await p.evaluate(()=>({n:[...document.querySelectorAll('#main table tr')].filter(r=>r.style.display!=='none').length,q:S.arq,v:(document.querySelector('#ar_q')||{}).value,t:document.querySelector('#main table').innerText.slice(0,300)}));ck('search narrows the report',nr.n===2,nr);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
