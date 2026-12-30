// Ownership Phase 14: storage report – customer sites send their storage use with the licence check; the owner sees used against
// allowance (plan, override, storage add-ons), how full, and cost at the price entered; only revenue can change the price.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1400,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const [,a]=await O('post','/api/licenses',{company:'Big Files Ltd',plan:'small',currency:'GBP',tb:2});const [,c2]=await O('post','/api/licenses',{company:'Quiet Ltd',plan:'small',currency:'GBP'});
 let [s,r]=await O('get','/api/licenses/storage');ck('customers that have not checked in show as not reported',s===200&&r.notReporting>=2&&r.customers.find(x=>x.company==='Big Files Ltd').usedBytes===null,r);
 const GB=1073741824,used=1.9e12;const chk=await b.newContext();const cr=await chk.request.get(U+'/api/license/check',{headers:{'x-cos-license':a.key,'x-cos-usage':JSON.stringify({files:4200,bytes:used})}});
 ck('a customer site sends its storage with the licence check',cr.status()===200,cr.status());
 await chk.request.get(U+'/api/license/check',{headers:{'x-cos-license':c2.key,'x-cos-usage':'not json'}});
 [s,r]=await O('get','/api/licenses/storage');const bf=r.customers.find(x=>x.company==='Big Files Ltd'),q=r.customers.find(x=>x.company==='Quiet Ltd');
 ck('used, allowance and how full are worked out',bf.usedBytes===used&&bf.files===4200&&bf.allowanceTB===2&&bf.pct===95&&bf.reportedAt>0,bf);
 ck('a broken usage report is ignored',q.usedBytes===null,q);
 ck('no cost until a price is entered',bf.cost===null&&r.totalCost===null);
 ck('a wrong price is refused',(await O('post','/api/licenses/storage',{perGB:'cheap'}))[0]===400);
 [s,r]=await O('post','/api/licenses/storage',{perGB:0.015,cur:'USD'});const bf2=r.customers.find(x=>x.company==='Big Files Ltd');
 ck('cost per customer and in total at the price entered',bf2.cost===Math.round(100*used/GB*0.015)/100&&r.totalCost>=bf2.cost,[bf2.cost,r.totalCost]);
 const cat=(await O('get','/api/catalog'))[1].catalog;const stk=Object.entries(cat.addons).find(([k,v])=>v.type==='storage'&&!v.unlimited&&+v.amount>0);
 if(stk){await O('put','/api/licenses/'+a.license.id,{addons:[stk[0]]});[s,r]=await O('get','/api/licenses/storage');ck('storage add-ons raise the allowance',r.customers.find(x=>x.company==='Big Files Ltd').allowanceTB===2+(+stk[1].amount),r.customers.find(x=>x.company==='Big Files Ltd'));}
 const T=Date.now()%1e6;const [,mk]=await O('post','/api/people',{login:'sr'+T+'@t.co.uk',name:'Sid Admin',level:'admin'});const ad=await b.newContext();await ad.request.post(U+'/api/login',{data:{login:'sr'+T+'@t.co.uk',password:mk.password}});await ad.request.post(U+'/api/password',{data:{password:'Stor'+T+'Strong!x'}});
 ck('an administrator without revenue or customers cannot read or change it',(await J(await ad.request.get(U+'/api/licenses/storage')))[0]===403&&(await J(await ad.request.post(U+'/api/licenses/storage',{data:{perGB:1}})))[0]===403);
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('storagerep')});await pg.waitForTimeout(2500);const tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen shows used, allowance, how full and cost',/Storage & usage report/.test(tx)&&/Big Files Ltd/.test(tx)&&/1\.7 TB/.test(tx)&&/Storage price/.test(tx)&&/Not yet/.test(tx),tx.slice(0,600));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
