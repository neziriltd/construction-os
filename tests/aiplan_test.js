// Row 10: the plan's AI allowance on a real licensed customer site. The provider sets AI credits on a plan; the customer
// site reads its plan through the hourly licence check; AI answers stop with a clear message at the allowance; an AI-credit
// add-on on the licence raises it and answers start again; the AI usage screen shows the plan allowance.
const {execSync}=require('child_process');const path=require('path');
const D=__dirname,P='http://localhost:8796',C='http://localhost:8797';const R={};
const ck=(name,cond,info)=>{R[name]=cond?'ok':'FAIL '+(info===undefined?'':JSON.stringify(info).slice(0,300))};
const jar={};async function api(base,who,p,o){o=o||{};const h={'content-type':'application/json'};if(jar[who])h.cookie=jar[who];const r=await fetch(base+p,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined});
 const sc=r.headers.get('set-cookie');if(sc)jar[who]=sc.split(';')[0];let j={};try{j=await r.json()}catch(e){}return {s:r.status,j}}
async function login(base,who,l){await api(base,who,'/api/login',{method:'POST',body:{login:l,password:'Secret123'}})}
(async()=>{try{
 try{execSync('pkill -f harness.mjs',{stdio:'ignore'})}catch(e){}
 execSync('bash '+path.join(D,'fresh.sh'),{stdio:'ignore'});await login(P,'p','s@n.co.uk');
 const cat=(await api(P,'p','/api/catalog')).j.catalog;cat.plans.small.aiCredits=0.3;cat.addons.ai_pack={n:'AI credits pack',d:'More AI answers each month',type:'ai',amount:5,price:5,on:true};
 const sv=(await api(P,'p','/api/catalog',{method:'PUT',body:{catalog:cat}})).j.catalog;ck('the owner sets AI credits on a plan and an AI add-on',sv.plans.small.aiCredits===0.3&&sv.addons.ai_pack&&sv.addons.ai_pack.type==='ai',{p:sv.plans.small,a:sv.addons.ai_pack});
 const mk=(await api(P,'p','/api/licenses',{method:'POST',body:{company:'Customer Co Ltd',plan:'small',currency:'GBP',contact:'buyer@example.com'}})).j;const LID=mk.license.id;
 execSync('bash '+path.join(D,'fresh2.sh'),{env:Object.assign({},process.env,{EXTRA2:`COS_PROVIDER_URL=${P} COS_LICENSE_KEY=${mk.key} MOCKAI=1`}),stdio:'ignore'});
 await login(C,'c','a@c.co.uk');await api(C,'c','/api/billing/refresh',{method:'POST',body:{}});
 let u=(await api(C,'c','/api/aiuse')).j;ck('the customer site reads the plan allowance from its licence',u&&(u.plan===0.3||(u.limit||{}).plan===0.3||(u.allowance||{}).plan===0.3),u);
 const ask=()=>api(C,'c','/api/ai',{method:'POST',body:{messages:[{role:'user',content:'Write a short toolbox talk about working near excavations. '.repeat(20)}]}});
 const first=await ask();ck('AI answers while there is allowance left',first.s===200&&!!(first.j.text||first.j.reply||first.j.content),first);
 let stop=null;for(let i=0;i<25&&!stop;i++){const r=await ask();if(r.s===429)stop=r}
 ck('answers stop at the plan allowance with a clear message',stop&&stop.j.code==='ai_allowance'&&/0\.3 credits/.test(stop.j.error||''),stop);
 const pu=await api(P,'p','/api/licenses/'+LID,{method:'PUT',body:{addons:['ai_pack']}});ck('the owner adds the AI add-on to the licence',pu.s===200,pu);
 await api(C,'c','/api/billing/refresh',{method:'POST',body:{}});u=(await api(C,'c','/api/aiuse')).j;
 ck('the add-on raises the allowance on the customer site',JSON.stringify(u).includes('5.3'),u);
 const again=await ask();ck('AI answers start again',again.s===200,again);
 const plan=(await api(C,'c','/api/billing/refresh',{method:'POST',body:{}})).j.plan||{};ck('the plan the customer sees carries the allowance',plan.aiCredits===5.3,plan);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=[];console.log(JSON.stringify(R,null,1));try{execSync('pkill -f "harness.mjs .* 8797"',{stdio:'ignore'})}catch(e){}})();
