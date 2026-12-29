// Ownership Phase 10: sales pipeline for selling Construction-OS – deals by stage linked to licences, monthly targets,
// renewals and upsell from real licences; only the owner or someone given customers can change it.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1400,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const now=Date.now();
 const [,l1]=await O('post','/api/licenses',{company:'Renew Soon Ltd',plan:'small',currency:'GBP',paidUntil:now+20*864e5});
 const [,l2]=await O('post','/api/licenses',{company:'Trial Co',plan:'trial',currency:'GBP',trialEnd:now+10*864e5});
 let [s,p]=await O('get','/api/licenses/pipeline');ck('the pipeline opens with stages',s===200&&p.stages.join()==='lead,qualified,demo,proposal,won,lost'&&p.deals.length===0,p);
 ck('renewals due in 60 days come from licences',p.renewals.some(r=>r.company==='Renew Soon Ltd'),p.renewals);
 ck('trial customers are upsell candidates',p.upsell.some(r=>r.company==='Trial Co'&&/trial/i.test(r.why)),p.upsell);
 [s,p]=await O('post','/api/licenses/pipeline',{deal:{company:'Acme <b>Build</b>',stage:'proposal',value:499,cur:'GBP',plan:'medium',owner:'Saimir',next:'Send proposal',due:'2027-01-10'}});
 const d=p.deals[0];ck('a deal is saved with its details and no markup',s===200&&d.company==='Acme bBuild/b'&&d.stage==='proposal'&&d.value===499&&d.due>0,d);
 ck('open value counts it',p.openValue.GBP===499,p.openValue);
 [s,p]=await O('post','/api/licenses/pipeline',{deal:{id:d.id,stage:'won',lid:l1.license.id}});const d2=p.deals.find(x=>x.id===d.id);
 ck('won deals link to the licence and count this month',d2.stage==='won'&&d2.lid===l1.license.id&&d2.closedAt>0&&p.wonThisMonth.GBP===499&&!p.openValue.GBP,{st:d2.stage,lid:d2.lid,want:l1.license.id,c:d2.closedAt,w:p.wonThisMonth,o:p.openValue});
 ck('an unknown licence is not linked',(await O('post','/api/licenses/pipeline',{deal:{company:'X',lid:'lnope'}}))[1].deals.find(x=>x.company==='X').lid==='');
 [s,p]=await O('post','/api/licenses/pipeline',{targets:{GBP:1000,eur:5}});ck('monthly targets per currency',p.targets.GBP===1000&&p.targets.eur===undefined,p.targets);
 [s,p]=await O('post','/api/licenses/pipeline',{deal:{id:p.deals.find(x=>x.company==='X').id,remove:true}});ck('a deal can be deleted',!p.deals.some(x=>x.company==='X'));
 const T=Date.now()%1e6;const [,mk]=await O('post','/api/people',{login:'sp'+T+'@t.co.uk',name:'Sam Admin',level:'admin'});const ad=await b.newContext();await ad.request.post(U+'/api/login',{data:{login:'sp'+T+'@t.co.uk',password:mk.password}});await ad.request.post(U+'/api/password',{data:{password:'Pipe'+T+'Strong!x'}});
 ck('an administrator without customers cannot read or change it',(await J(await ad.request.get(U+'/api/licenses/pipeline')))[0]===403&&(await J(await ad.request.post(U+'/api/licenses/pipeline',{data:{targets:{GBP:1}}})))[0]===403);
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));pg.on('dialog',x=>x.accept());await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('salespipe')});await pg.waitForTimeout(2500);const tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen shows stages, won against target, renewals and upsell',/Sales pipeline/.test(tx)&&/Proposal/.test(tx)&&/Won this month/.test(tx)&&/Target/.test(tx)&&/Renew Soon Ltd/.test(tx)&&/Trial Co/.test(tx),tx.slice(0,500));
 await pg.evaluate(()=>document.querySelector('[data-act="spFrom"]').click());await pg.waitForTimeout(400);await pg.fill('#sp_v','250');await pg.evaluate(()=>document.querySelector('[data-act="spSave"]').click());await pg.waitForTimeout(1200);
 const n=(await O('get','/api/licenses/pipeline'))[1].deals.find(x=>x.company==='Trial Co');ck('a deal is made from an upsell candidate, linked to its licence',n&&n.stage==='qualified'&&n.lid===l2.license.id&&n.value===250,n);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
