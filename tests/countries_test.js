// Ownership Phase 12: country registry – starting list, edit tax / payments / data location, closed countries refuse new customers,
// countries customers are in but not listed are flagged; only the owner or someone with the catalogue can change it (audited).
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1400,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 let [s,c]=await O('get','/api/countries');const gb=(c.countries||[]).find(x=>x.code==='GB');
 ck('a starting list with UK VAT, Direct Debit and UK data',s===200&&gb&&gb.taxRate===20&&gb.pay.includes('bacs')&&gb.residency==='uk'&&c.countries.length>=10,gb);
 ck('US sales tax is left to Stripe Tax',c.countries.find(x=>x.code==='US').taxRate===null);
 await O('post','/api/licenses',{company:'Oslo AS',plan:'small',currency:'EUR',country:'NO'});
 [s,c]=await O('get','/api/countries');ck('countries customers are in but not listed are flagged',c.unlisted.includes('NO'),c.unlisted);
 ck('a wrong tax rate is refused',(await O('post','/api/countries',{countries:{FR:{taxRate:150}}}))[0]===400);
 [s,c]=await O('post','/api/countries',{countries:{no:{name:'Norway <b>',currency:'nok',taxName:'MVA',taxRate:25,pay:['card','sepa','bogus'],residency:'eu',on:false}}});const no=c.countries.find(x=>x.code==='NO');
 ck('a country is added with tax, payments and data location, no markup',s===200&&no.name==='Norway b'&&no.currency==='NOK'&&no.taxRate===25&&JSON.stringify(no.pay)==='["card","sepa"]'&&no.residency==='eu'&&no.on===false&&no.customers===1&&!c.unlisted.includes('NO'),no);
 const n1=await O('post','/api/licenses',{company:'Bergen AS',plan:'small',currency:'EUR',country:'NO'});ck('a closed country refuses new customers',n1[0]===400&&/isn’t open for sale in Norway/.test(n1[1].error),n1);
 const [,ok]=await O('post','/api/licenses',{company:'Paris SA',plan:'small',currency:'EUR',country:'FR'});ck('an open country accepts customers',!!(ok.license&&ok.license.id));
 const ex=(await O('get','/api/licenses'))[1].licenses.find(l=>l.company==='Oslo AS');ck('an existing customer in a closed country can still be edited',(await O('put','/api/licenses/'+ex.id,{notes:'kept'}))[0]===200);
 const T=Date.now()%1e6;const [,mk]=await O('post','/api/people',{login:'cr'+T+'@t.co.uk',name:'Cara Admin',level:'admin'});const ad=await b.newContext();await ad.request.post(U+'/api/login',{data:{login:'cr'+T+'@t.co.uk',password:mk.password}});await ad.request.post(U+'/api/password',{data:{password:'Ctry'+T+'Strong!x'}});
 ck('an administrator without those areas cannot read or change it',(await J(await ad.request.get(U+'/api/countries')))[0]===403&&(await J(await ad.request.post(U+'/api/countries',{data:{countries:{FR:{on:false}}}})))[0]===403);
 ck('changes are in the activity log',/changed the country registry/.test(JSON.stringify((await O('get','/api/people'))[1].audit||[])));
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('countries')});await pg.waitForTimeout(2500);const tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen lists countries with tax, payments and data location',/Country registry/.test(tx)&&/United Kingdom/.test(tx)&&/VAT 20%/.test(tx)&&/Direct Debit/.test(tx)&&/Norway/.test(tx)&&/Not yet/.test(tx),tx.slice(0,500));
 await pg.evaluate(()=>document.querySelector('[data-act="crEdit"]').click());await pg.waitForTimeout(400);await pg.fill('#cr_c','pt');await pg.fill('#cr_n','Portugal');await pg.fill('#cr_cu','EUR');await pg.fill('#cr_tr','23');await pg.evaluate(()=>document.querySelector('[data-act="crSave"]').click());await pg.waitForTimeout(1200);
 ck('a country can be added from the screen',(await O('get','/api/countries'))[1].countries.some(x=>x.code==='PT'&&x.taxRate===23));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
