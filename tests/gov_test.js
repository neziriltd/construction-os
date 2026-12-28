// Governance on the server: two-person approval (asked, approved by someone else, carried out once, never by the requester's own
// approval), retention rules and legal holds that stop deletion, weakening controls needing approval, the owner report and alerts,
// and the Governance page in the Ownership Centre.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const ck=(k,ok,info)=>{R[k]=ok?'ok':'FAIL '+JSON.stringify(info===undefined?'':info).slice(0,500)};
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
try{
const own=await b.newContext();await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
const call=(c,m,p,d,h)=>c.request[m](U+p,Object.assign(d!==undefined?{data:d}:{},h?{headers:h}:{})).then(J);const O=(m,p,d,h)=>call(own,m,p,d,h);
const T=Date.now()%1e6;const mk=async(lv,n)=>{const [st,j]=await O('post','/api/people',{login:n+T+'@g.co.uk',name:n,level:lv});return {id:j.user.id,login:n+T+'@g.co.uk',pw:j.password}};
const sign=async u=>{const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:u.login,password:u.pw}});await c.request.post(U+'/api/password',{data:{password:'Govern2026x!'}});u.pw='Govern2026x!';const c2=await b.newContext();await c2.request.post(U+'/api/login',{data:{login:u.login,password:u.pw}});return c2};
const ad=await mk('admin','gina'),victim=await mk('crew','vic'),v2=await mk('crew','val');const ca=await sign(ad);const A=(m,p,d,h)=>call(ca,m,p,d,h);
let [s,g]=await O('get','/api/gov');ck('the owner sees governance with a report',s===200&&g.report&&g.dual&&g.dual.on===false&&g.actions.user_remove,g);
ck('crew cannot see governance',(await call(await sign(victim),'get','/api/gov'))[0]===403,'');
// 1 two-person approval
ck('turning two-person approval on needs no approval',(await O('post','/api/gov/settings',{dual:{on:true,actions:Object.keys(g.actions)}}))[0]===200,'');
let [s1,j1]=await O('delete','/api/people/'+victim.id);ck('removing a person is held for a second approval',s1===428&&j1.code==='approval_required'&&j1.request&&j1.request.id,[s1,j1]);
ck('the person is still there',((await O('get','/api/people'))[1].users||[]).some(u=>u.id===victim.id),'');
const rid=j1.request.id;
ck('you cannot approve your own request',(await O('post','/api/gov/approve/'+rid))[0]===403,'');
ck('using an approval that is not approved yet is refused',(await O('delete','/api/people/'+victim.id,undefined,{'x-approval':rid}))[0]===403,'');
ck('the second administrator approves',(await A('post','/api/gov/approve/'+rid))[0]===200,'');
ck('someone else cannot use your approval',(await A('delete','/api/people/'+victim.id,undefined,{'x-approval':rid}))[0]!==200,'');
const [rs,rp]=await O('get','/api/gov/replay/'+rid);ck('the approved request can be replayed by the requester',rs===200&&rp.method==='DELETE'&&/\/api\/people\//.test(rp.path),rp);
ck('carried out with the approval',(await O('delete','/api/people/'+victim.id,undefined,{'x-approval':rid}))[0]===200,'');
ck('the person is gone',!((await O('get','/api/people'))[1].users||[]).some(u=>u.id===victim.id),'');
ck('an approval works only once',(await O('delete','/api/people/'+v2.id,undefined,{'x-approval':rid}))[0]===403,'');
let [s2,j2]=await O('post','/api/people/bulkact',{ids:[v2.id],action:'level',level:'admin'});ck('making someone an administrator in bulk is held too',s2===428,[s2,j2]);
ck('a request can be rejected',(await A('post','/api/gov/reject/'+j2.request.id))[0]===200&&((await O('get','/api/gov'))[1].reqs||[]).find(x=>x.id===j2.request.id).status==='rejected','');
await O('post','/api/doc',{path:'projects/pz',data:{id:'pz',name:'Old job'}});let [s3]=await O('delete','/api/doc?path=projects/pz');ck('deleting a project is held',s3===428,s3);
// 2 retention and legal hold
await O('post','/api/doc',{path:'permits/k1',data:{id:'k1',title:'Hot works',createdAt:Date.now()}});await O('post','/api/doc',{path:'notices/n9',data:{id:'n9',title:'old',createdAt:Date.now()}});
ck('a keep rule is saved',(await O('post','/api/gov/settings',{rules:[{col:'permits',days:2190,note:'6 years'}]}))[0]===200,'');
let [s4,j4]=await O('delete','/api/doc?path=permits/k1');ck('a record under a keep rule cannot be deleted',s4===403&&/kept for 2190 days/.test(j4.error),[s4,j4]);
ck('nor deleted by marking it deleted',(await O('post','/api/doc',{path:'permits/k1',data:{id:'k1',deleted:true}}))[0]===403,'');
ck('other kinds can still be deleted',(await O('delete','/api/doc?path=notices/n9'))[0]===200,'');
await O('post','/api/doc',{path:'incidents/i1',data:{id:'i1',projectId:'pq',title:'Fall'}});
const [,g2]=await O('get','/api/gov');ck('a legal hold is placed',(await O('post','/api/gov/settings',{rules:g2.rules,holds:[{scope:'project',value:'pq',reason:'claim 14'}]}))[0]===200,'');
let [s5,j5]=await O('delete','/api/doc?path=incidents/i1');ck('a record in a held project cannot be deleted',s5===403&&/legal hold/.test(j5.error)&&/claim 14/.test(j5.error),[s5,j5]);
let [s6]=await O('post','/api/gov/settings',{rules:g2.rules,holds:[]});ck('releasing the hold needs a second approval',s6===428,s6);
let [s7]=await O('post','/api/gov/settings',{rules:[],holds:(await O('get','/api/gov'))[1].holds});ck('dropping a keep rule needs a second approval',s7===428,s7);
let [s8]=await O('post','/api/gov/settings',{dual:{on:false}});ck('turning two-person approval off needs a second approval',s8===428,s8);
// 3 report and alerts
await O('post','/api/gov/settings',{alerts:{failDay:2,delHour:1,storagePct:80,weekly:true}});const x=await b.newContext();for(let i=0;i<3;i++)await x.request.post(U+'/api/login',{data:{login:ad.login,password:'wrong'+i}});
const [,g3]=await O('get','/api/gov');const keys=(g3.report.alerts||[]).map(a=>a.key);
ck('failed sign-ins raise a red alert',keys.includes('fail'),g3.report.alerts);ck('deletions raise a red alert',keys.includes('del'),g3.report.alerts);ck('waiting approvals are listed',keys.includes('pending')&&g3.report.pending>=1,g3.report);
ck('admins without 2-step are flagged',keys.includes('mfa'),g3.report.alerts);
ck('report counts people and plan',g3.report.people.active>=2&&g3.report.plan&&typeof g3.report.plan.people==='number',g3.report);
ck('emailing the report says email is off here',(await O('post','/api/gov/report/send'))[0]===503,'');
// 4 the page
const p=await own.newPage();p.on('pageerror',e=>errs.push(String(e)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
await p.evaluate(()=>go('govern'));await p.waitForTimeout(2500);const t=await p.evaluate(()=>document.querySelector('#main').innerText);
ck('the page shows alerts, licences, approvals and holds',/Governance/.test(t)&&/failed sign-ins in the last 24 hours/.test(t)&&/Logins:/.test(t)&&/Two-person approval/.test(t)&&/Project pq/.test(t)&&/Remove a person/.test(t),t.slice(0,800));
ck('the page sits in the Ownership Centre',await p.evaluate(()=>SEC_V.govern==='Ownership Centre'&&VIEW_MOD.govern==='__admin'&&!!APPS.govern),'');
await p.evaluate(()=>fetch('/api/doc?path=projects/pz',{method:'DELETE',credentials:'same-origin'}));await p.waitForTimeout(500);
ck('the app explains a held action',await p.evaluate(()=>!!window._govLast),'');
}catch(e){R.EXC=String(e)}
R.errs=errs.filter(e=>!/ResizeObserver|favicon/.test(e)).slice(0,5);console.log(JSON.stringify(R,null,1));await b.close()})();
