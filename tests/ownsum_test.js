// Ownership dashboard (Phase 3): tiles from real server records; the owner chooses tiles; the health tile is real, not a fixed ✓;
// only the owner, or someone given the revenue area, can see it.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const own=await b.newContext({viewport:{width:1300,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
const [s0,a0]=await O('get','/api/ownsum');const before=a0.customers.total;
await O('post','/api/licenses',{company:'Dash One Ltd',plan:'small',currency:'GBP',addons:['storage10','support']});
await O('post','/api/licenses',{company:'Dash Two Ltd',plan:'medium',currency:'GBP',addons:['storage_unl']});
const [s1,a1]=await O('get','/api/ownsum');
ck('owner sees the dashboard',s1===200&&a1.provider===true);
ck('customers counted from the licence register',a1.customers.total===before+2&&a1.customers.byPlan.small>=1&&a1.customers.byPlan.medium>=1,a1.customers);
ck('add-ons and storage packs counted from what customers have',a1.addons.count>=(a0.addons.count+3)&&a1.addons.storage>=(a0.addons.storage+2)&&a1.addons.byCode.storage_unl>=1,a1.addons);
ck('add-on revenue uses catalogue prices (150 + 99 + 999 more a month)',Math.round(a1.addons.monthly-a0.addons.monthly)===1248,[a0.addons.monthly,a1.addons.monthly]);
ck('health shows what is really switched on (test server has no keys)',a1.health.of===6&&a1.health.on<6,a1.health);
// permissions
const T=Date.now()%1e6;const [,mk]=await O('post','/api/people',{login:'dash'+T+'@t.co.uk',name:'Dash Admin',level:'admin'});const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:'dash'+T+'@t.co.uk',password:mk.password}});await c.request.post(U+'/api/password',{data:{password:'Dash'+T+'Strong!x'}});
const A=(m,p,d)=>c.request[m](U+p,d?{data:d}:undefined).then(J);
ck('an administrator without the revenue area is refused',(await A('get','/api/ownsum'))[0]===403);
await O('post','/api/platroles',{id:mk.user.id,areas:['revenue']});ck('with the revenue area they can see it',(await A('get','/api/ownsum'))[0]===200);
// screen
const p=await own.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});
await p.goto(U+'/');await p.waitForTimeout(6000);await p.evaluate(()=>{try{closeSheet()}catch(e){}go('ownc')});await p.waitForTimeout(2500);
let t=await p.evaluate(()=>document.querySelector('#main').innerText);
ck('Ownership Centre opens with Business today tiles',/Business today/.test(t)&&/Monthly recurring/.test(t)&&/Paying customers/.test(t)&&/Add-ons in use/.test(t),t.slice(0,500));
ck('the health tile is real, not a fixed tick',/\d\/6\s*🛡 Switched on/.test(t)&&!/✓\s*🛡 System health/.test(t),t.slice(0,600));
ck('old “Server edition” labels are gone on the live server',!/Server edition|Firebase/.test(t));
await p.evaluate(()=>{LS.set('ownTiles',['mrr','health']);render(true)});await p.waitForTimeout(500);
const n=await p.evaluate(()=>document.querySelectorAll('.osK > div').length);ck('the owner chooses which tiles to show',n===2,n);
await p.evaluate(()=>{LS.set('ownTiles',null)});
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
