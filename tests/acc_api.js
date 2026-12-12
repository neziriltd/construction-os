const {chromium}=require('playwright');(async()=>{const R={};const b=await chromium.launch();const U='http://localhost:8796';
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext();await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
await O('post','/api/doc',{path:'config/main',data:{company:'T Vaughan Ltd',projects:[{id:'p1',name:'Block A'},{id:'p2',name:'Block B'}]},merge:true});
for(const [p,d] of [['issues/x1',{id:'x1',projectId:'p1',title:'A snag'}],['issues/x2',{id:'x2',projectId:'p2',title:'B snag'}],['cost/c1',{id:'c1',projectId:'p1',amount:5}],['notices/n1',{id:'n1',title:'Company notice'}]])await O('post','/api/doc',{path:p,data:d});
const T=Date.now()%1e6;const mk=async(lv,n)=>{const [st,j]=await O('post','/api/people',{login:n+T+'@t.co.uk',name:n,level:lv});return {id:j.user.id,login:n+T+'@t.co.uk',pw:j.password}};
const sign=async(u,newPw)=>{const c=await b.newContext();const [st,j]=await J(await c.request.post(U+'/api/login',{data:{login:u.login,password:u.pw}}));if(st===200&&newPw){await c.request.post(U+'/api/password',{data:{password:newPw}});u.pw=newPw}return [c,st,j.error||''];};
const A=await mk('crew','vlad'),B=await mk('member','mo'),C=await mk('admin','ana');
// 1 projects + modules
R.setAccess=(await O('post','/api/people/'+A.id+'/access',{projects:['p1'],deny:['cost']}))[0];
let [ca,st]=await sign(A,'SiteWork2026x');const all=(await J(await ca.request.get(U+'/api/all')))[1].docs||{};
R.limitedSees={x1:!!all['issues/x1'],x2:!!all['issues/x2'],cost:!!all['cost/c1'],notice:!!all['notices/n1'],projects:(all['config/main']||{}).projects};
const W=async(c,p,d)=>(await J(await c.request.post(U+'/api/doc',{data:{path:p,data:d}})));
R.limitedWrites={ownProject:(await W(ca,'issues/x3',{id:'x3',projectId:'p1'}))[0],otherProject:(await W(ca,'issues/x4',{id:'x4',projectId:'p2'}))[0],editOtherProjectsDoc:(await W(ca,'issues/x2',{id:'x2',title:'hack'}))[0],blockedModule:(await W(ca,'cost/c2',{id:'c2',projectId:'p1'}))[0]};
// 2 read-only
await O('post','/api/people/'+B.id+'/access',{readOnly:true,noShare:true});let [cb]=await sign(B,'SiteWork2026y');R.readOnlyWrite=(await W(cb,'issues/y',{id:'y',projectId:'p1'}))[0];R.readOnlySees=Object.keys((await J(await cb.request.get(U+'/api/all')))[1].docs||{}).length;
// 3 working hours (today excluded)
const today=new Date().getUTCDay();const other=[0,1,2,3,4,5,6].filter(d=>d!==today);
R.policySet=(await O('post','/api/policy',{hours:{on:true,days:other,from:'06:00',to:'20:00'}}))[0];
R.crewOutsideHoursSession=(await J(await ca.request.get(U+'/api/all')))[0];R.crewOutsideHoursLogin=(await sign(A))[1]+' '+(await sign(A))[2];
R.adminStillOK=(await sign(C,'SiteWork2026z'))[1];
await O('post','/api/people/'+A.id+'/access',{projects:['p1'],deny:['cost'],anyHours:true});R.crewWithAnyHours=(await sign(A))[1];
await O('post','/api/policy',{hours:{on:false,days:[1,2,3,4,5],from:'06:00',to:'20:00'}});
// 4 start date in the future
await O('post','/api/people/'+A.id+'/access',{from:'2099-01-01'});R.futureStart=(await sign(A))[2];await O('post','/api/people/'+A.id+'/access',{});
// 5 lockout + unlock
await O('post','/api/policy',{lockN:3,lockMins:30});const x=await b.newContext();for(let i=0;i<3;i++)await x.request.post(U+'/api/login',{data:{login:A.login,password:'wrong'+i}});
R.lockedMsg=(await sign(A))[2];R.lockedFlag=((await O('get','/api/people'))[1].users.find(u=>u.id===A.id)||{}).locked;R.unlock=(await O('post','/api/people/'+A.id+'/unlock'))[0];R.afterUnlock=(await sign(A))[1];
// 6 password reuse
await O('post','/api/policy',{pwHistory:3});let [ca2]=await sign(A);R.reuse=(await J(await ca2.request.post(U+'/api/password',{data:{current:A.pw,password:A.pw}})))[1].error;R.newPw=(await J(await ca2.request.post(U+'/api/password',{data:{current:A.pw,password:'Another2026q'}})))[0];
// 7 lockdown
[ca]=await sign({...A,pw:'Another2026q'});R.lockdownByAdmin=(await J(await (await sign(C))[0].request.post(U+'/api/lockdown',{data:{on:true}})))[0];
R.lockdownOn=(await O('post','/api/lockdown',{on:true}))[0];R.crewKicked=(await J(await ca.request.get(U+'/api/all')))[0];R.adminLoginDuringLockdown=(await sign(C))[2];R.ownerStillWorks=(await O('get','/api/people'))[0];
R.lockdownOff=(await O('post','/api/lockdown',{on:false}))[0];R.adminAfter=(await sign(C))[1];
// 8 bulk
R.bulkSuspend=(await O('post','/api/people/bulkact',{ids:[A.id,B.id],action:'suspend'}))[1].results.map(r=>r.ok||r.error);R.suspendedLogin=(await sign({...A,pw:'Another2026q'}))[2];
R.bulkActivate=(await O('post','/api/people/bulkact',{ids:[A.id,B.id],action:'activate'}))[1].results.map(r=>r.ok||r.error);
R.bulkLevel=(await O('post','/api/people/bulkact',{ids:[A.id],action:'level',level:'viewer'}))[1].results.map(r=>r.ok||r.error);
const [cc]=await sign(C);R.adminCantBulkMakeAdmin=(await J(await cc.request.post(U+'/api/people/bulkact',{data:{ids:[A.id],action:'level',level:'admin'}})))[1].results.map(r=>r.error);
// 9 ownership hand-over and back
R.transferWrongPw=(await O('post','/api/people/'+C.id+'/owner',{password:'nope'}))[0];R.transfer=(await O('post','/api/people/'+C.id+'/owner',{password:'Secret123'}))[0];
const meNow=(await O('get','/api/me'))[1].me.level;const [cc2]=await sign(C);const me0=(await J(await cc2.request.get(U+'/api/me')))[1].me;
R.afterTransfer={oldOwner:meNow,newOwner:me0.level};R.back=(await J(await cc2.request.post(U+'/api/people/'+me0.id.replace(me0.id,(await J(await cc2.request.get(U+'/api/people')))[1].users.find(u=>u.login==='s@n.co.uk').id)+'/owner',{data:{password:'SiteWork2026z'}})))[0];
R.restored=(await O('get','/api/me'))[1].me.level;
// 10 policy keeps old fields when the old screen saves
await O('post','/api/policy',{sessionDays:7,idleMins:60,pwDays:90});await O('post','/api/policy',{minLen:10,mfaAdmins:false,devApprove:false,ipAllow:''});R.policyKept=(await O('get','/api/policy'))[1].policy;
await O('post','/api/policy',{minLen:8,sessionDays:30,idleMins:0,pwDays:0,pwHistory:0,lockN:8,lockMins:15});
console.log(JSON.stringify(R,null,1));await b.close()})().catch(e=>console.log('EXC',e.stack.slice(0,600)));
