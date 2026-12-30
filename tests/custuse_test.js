// Row 16: licensed customer sites report AI use this month and active people with the licence check (counts only);
// the provider sees them per customer on the usage report; bad or out-of-range values are cleaned.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1400,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const [,a]=await O('post','/api/licenses',{company:'Busy Builders Ltd',plan:'small',currency:'GBP',seats:25});const [,q]=await O('post','/api/licenses',{company:'Odd Data Ltd',plan:'small',currency:'GBP'});
 const chk=await b.newContext();const send=(k,u)=>chk.request.get(U+'/api/license/check',{headers:{'x-cos-license':k,'x-cos-usage':JSON.stringify(u)}});
 ck('a customer site sends AI use and active people',(await send(a.key,{files:10,bytes:5e9,ai:{month:'2026-12',calls:340,tokens:812345},people:{active:18,seen30:12}})).status()===200);
 await send(q.key,{files:1,bytes:1,ai:{month:'December',calls:-5,tokens:'lots'},people:{active:-3,seen30:99}});
 let [s,r]=await O('get','/api/licenses/storage');const bb=r.customers.find(x=>x.company==='Busy Builders Ltd'),od=r.customers.find(x=>x.company==='Odd Data Ltd');
 ck('the provider sees them per customer',s===200&&bb.ai.calls===340&&bb.ai.tokens===812345&&bb.ai.month==='2026-12'&&bb.people.active===18&&bb.people.seen30===12&&bb.seats===25,bb);
 ck('a wrong month is ignored and bad counts are cleaned',od.ai===null&&od.people.active===0&&od.people.seen30===0,od);
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('storagerep')});await pg.waitForTimeout(2500);const tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the report shows people and AI use for each customer',/18 \/ 25 active/.test(tx)&&/12 signed in within 30 days/.test(tx)&&/340 requests/.test(tx)&&/812,345 tokens/.test(tx),tx.slice(0,900));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
