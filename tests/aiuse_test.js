// Ownership Phase 8: AI usage and credits. Every AI answer is counted per month and per person (1 credit = 1,000 tokens);
// the owner can cap the site or each person; at the cap AI answers stop with a clear message; administrators read the report.
const {execSync}=require('child_process');const path=require('path');const {chromium}=require('playwright');
(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
execSync('bash '+path.join(__dirname,'fresh.sh'),{env:Object.assign({},process.env,{EXTRA:'MOCKAI=1'}),stdio:'ignore'});
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const ask=(ctx,t,extra)=>ctx.request.post(U+'/api/ai',{data:Object.assign({messages:[{role:'user',content:t}]},extra||{})}).then(J);
 const a1=await ask(own,'How deep should a trench be shored? '+'x'.repeat(4000));ck('the AI answers',a1[0]===200&&/WAI answer/.test(a1[1].text||''),a1);
 let [s,u]=await O('get','/api/aiuse');ck('the answer is counted for this month and this person',s===200&&u.answers===1&&u.used>=1&&u.people.length===1&&u.people[0].credits===u.used,u);
 ck('the allowance is unlimited by default',u.allowance.total===null&&u.allowance.perUser===null,u.allowance);
 const fake=await ask(own,'short',{__use:{tin:0,tout:0}});[s,u]=await O('get','/api/aiuse');ck('a request cannot report its own token count',u.answers===2&&u.used>1,u);
 const T=Date.now()%1e6;const [,mk]=await O('post','/api/people',{login:'ai'+T+'@t.co.uk',name:'Ali Admin',level:'admin'});const ad=await b.newContext();await ad.request.post(U+'/api/login',{data:{login:'ai'+T+'@t.co.uk',password:mk.password}});await ad.request.post(U+'/api/password',{data:{password:'Aiuse'+T+'Strong!x'}});
 ck('an administrator reads the report',(await J(await ad.request.get(U+'/api/aiuse')))[0]===200);
 ck('an administrator cannot change the allowance',(await J(await ad.request.post(U+'/api/aiuse',{data:{credits:5}})))[0]===403);
 ck('a wrong allowance is refused',(await O('post','/api/aiuse',{credits:'lots'}))[0]===400);
 [s,u]=await O('post','/api/aiuse',{perUser:1});ck('the owner caps each person at 1 credit',s===200&&u.allowance.perUser===1,u.allowance);
 const a2=await ask(own,'again');ck('at the cap the owner gets a clear message',a2[0]===429&&/allowance/.test(a2[1].error||''),a2);
 const a3=await ask(ad,'Is a permit needed for hot works?');ck('another person still has their own allowance',a3[0]===200,a3);
 [s,u]=await O('post','/api/aiuse',{perUser:'',credits:u.used+1});const a4=await ask(own,'one more');ck('a site cap stops AI answers once used up',a4[0]===200);const a5=await ask(own,'and another '+'y'.repeat(8000));const a6=await ask(own,'last');ck('at the site cap answers stop',a6[0]===429,[a5[0],a6]);
 [s,u]=await O('post','/api/aiuse',{credits:'unlimited'});ck('unlimited again',u.allowance.total===null&&(await ask(own,'ok'))[0]===200,u.allowance);
 const lg=JSON.stringify((await O('get','/api/people'))[1].audit||[]);ck('changes to the allowance are in the activity log',/changed the AI allowance/.test(lg));
 const p=await own.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(6500);
 await p.evaluate(()=>{try{closeSheet()}catch(e){}go('aiuse')});await p.waitForTimeout(2500);const tx=await p.evaluate(()=>document.querySelector('#main').innerText);
 ck('the AI usage screen shows this month, people and the allowance',/AI usage/.test(tx)&&/This month/.test(tx)&&/Test Owner/.test(tx)&&/Unlimited/.test(tx),tx.slice(0,500));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
