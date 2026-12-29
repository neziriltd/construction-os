// Ownership Phase 11: partners & resellers – verification, agreement, commission worked out from the paid invoices of the customers
// they brought (less refunds), payouts recorded and what is owed; only the owner or someone given customers can change it.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1400,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const [,l1]=await O('post','/api/licenses',{company:'Brought Ltd',plan:'small',currency:'GBP'});
 let [s,p]=await O('post','/api/licenses/partners',{name:'North <i>Resellers</i>',type:'reseller',country:'gb',commission:20,contact:'sales@north.example',agreement:'AGR-001',agreementAt:'2026-12-01',verified:true,lids:[l1.license.id,'lnope']});
 const x=p.partners[0];ck('a partner is saved with verification, agreement and only real customers',s===200&&x.name==='North iResellers/i'&&x.country==='GB'&&x.commission===20&&x.verified&&x.verifiedAt>0&&x.verifiedBy==='Test Owner'&&x.agreementAt>0&&JSON.stringify(x.lids)===JSON.stringify([l1.license.id]),x);
 ck('a wrong commission is refused',(await O('post','/api/licenses/partners',{id:x.id,commission:150}))[0]===400);
 ck('nothing earned before any paid invoice',JSON.stringify(x.earned)==='{}',x.earned);
 ck('a payout needs an amount and currency',(await O('post','/api/licenses/partners',{id:x.id,payout:{amount:0,cur:'GBP'}}))[0]===400);
 [s,p]=await O('post','/api/licenses/partners',{id:x.id,payout:{amount:12.5,cur:'gbp',ref:'BACS-1'}});const y=p.partners[0];
 ck('a payout is recorded and shows as owed below zero until earned',y.payouts.length===1&&y.paid.GBP===12.5&&y.owed.GBP===-12.5&&y.payouts[0].by==='Test Owner',y);
 ck('a partner with payouts cannot be deleted',(await O('post','/api/licenses/partners',{id:x.id,remove:true}))[0]===400);
 [s,p]=await O('post','/api/licenses/partners',{id:x.id,verified:false});ck('unticking verification clears who checked',!p.partners[0].verified&&!p.partners[0].verifiedBy,p.partners[0]);
 const [,np]=await O('post','/api/licenses/partners',{name:'Temp',type:'referral',commission:5});const tid=np.partners.find(q=>q.name==='Temp').id;
 ck('a partner without payouts can be deleted',!(await O('post','/api/licenses/partners',{id:tid,remove:true}))[1].partners.some(q=>q.id===tid));
 const T=Date.now()%1e6;const [,mk]=await O('post','/api/people',{login:'pa'+T+'@t.co.uk',name:'Pat Admin',level:'admin'});const ad=await b.newContext();await ad.request.post(U+'/api/login',{data:{login:'pa'+T+'@t.co.uk',password:mk.password}});await ad.request.post(U+'/api/password',{data:{password:'Part'+T+'Strong!x'}});
 ck('an administrator without customers cannot read or change partners',(await J(await ad.request.get(U+'/api/licenses/partners')))[0]===403&&(await J(await ad.request.post(U+'/api/licenses/partners',{data:{name:'x'}})))[0]===403);
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('partners')});await pg.waitForTimeout(2500);const tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen shows partners with commission, customers and owed',/Partners & resellers/.test(tx)&&/North/.test(tx)&&/20%/.test(tx)&&/Brought Ltd/.test(tx)&&/Owed/.test(tx),tx.slice(0,500));
 await pg.evaluate(()=>document.querySelector('[data-act="paEdit"]').click());await pg.waitForTimeout(400);await pg.fill('#pa_n','South Partners');await pg.fill('#pa_p','15');await pg.evaluate(()=>document.querySelector('[data-act="paSave"]').click());await pg.waitForTimeout(1200);
 ck('a partner can be added from the screen',(await O('get','/api/licenses/partners'))[1].partners.some(q=>q.name==='South Partners'&&q.commission===15));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
