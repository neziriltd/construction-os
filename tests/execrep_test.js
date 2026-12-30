// Row 4: executive report – customers, new and ended, retention and groups by country, plan and add-on; date range and grouping;
// owner only. Revenue per currency is checked in bill_test with real (stand-in) Stripe invoices.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 let [s,base]=await O('get','/api/licenses/exec');ck('the owner gets the report',s===200&&base.now&&Array.isArray(base.byCountry),base);
 const mk=async(company,country,plan,addons)=>(await O('post','/api/licenses',{company,country,plan,currency:'GBP',addons}))[1].license;
 const a=await mk('Alpha Civils','GB','small',['ai']);const c=await mk('Beta Bau','DE','medium',[]);const d=await mk('Gamma Build','GB','small',['ai']);
 await O('put','/api/licenses/'+c.id,{company:'Beta Bau',status:'suspended'});
 [s,r]=await O('get','/api/licenses/exec');const gb=r.byCountry.find(x=>x.key==='GB'),de=r.byCountry.find(x=>x.key==='DE'),ai=r.byAddon.find(x=>x.key==='ai'),sm=r.byPlan.find(x=>x.key==='small');
 ck('new customers in range are counted',r.totals.newCustomers===base.totals.newCustomers+3,r.totals);
 ck('a suspended licence counts as ended, with its end date recorded',r.totals.ended===base.totals.ended+1&&de.ended===1&&de.active===0&&r.retention.estimatedEndDates===base.retention.estimatedEndDates,{de,rt:r.retention});
 ck('grouped by country, plan and add-on',gb.customers>=2&&gb.active>=2&&ai.customers>=2&&sm.newCustomers>=2,{gb,ai,sm});
 [s,r]=await O('get','/api/licenses/exec?from=2020-01-01&to=2020-12-31&by=quarter');ck('a past date range shows nothing new',s===200&&r.totals.newCustomers===0&&r.by==='quarter'&&r.periods.length===0,r.totals);
 ck('a backwards date range is refused',(await O('get','/api/licenses/exec?from=2027-02-01&to=2027-01-01'))[0]===400);
 [s,r]=await O('get','/api/licenses/exec?by=year');ck('grouped by year',r.periods.every(p=>/^\d{4}$/.test(p.period))&&r.periods.reduce((t,p)=>t+p.newCustomers,0)>=3,r.periods);
 const T=Date.now()%1e6;const [,x]=await O('post','/api/people',{login:'m'+T+'@t.co.uk',name:'Mo',level:'member'});const cm=await b.newContext();await cm.request.post(U+'/api/login',{data:{login:'m'+T+'@t.co.uk',password:x.password}});
 ck('a member cannot see it',(await J(await cm.request.get(U+'/api/licenses/exec')))[0]===403);
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('execrep')});await pg.waitForTimeout(2500);let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen shows the totals and the groups',/Executive report/.test(tx)&&/Retention/.test(tx)&&/By country/.test(tx)&&/Beta Bau|DE/.test(tx)&&/By add-on/.test(tx),tx.slice(0,700));
 await pg.selectOption('#er_b','year');await pg.click('[data-act="erGo"]');await pg.waitForTimeout(2000);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('changing the grouping on the screen',/By year/.test(tx)&&/\b20\d\d\b/.test(tx),tx.slice(0,500));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
