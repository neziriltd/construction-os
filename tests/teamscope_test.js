// Ownership spec §2 levels 6–7: project administrators and department managers. A manager with a scope can add crew and
// view-only people inside it, set an end date (which stops sign-in), suspend and reactivate them – and is refused everything else.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const own=await b.newContext();await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
await O('post','/api/doc',{path:'config/main',data:{projects:[{id:'pa',name:'Tower A'},{id:'pb',name:'Tower B'}]},merge:true});
const T=Date.now()%1e6;const mk=async(lv,n,extra)=>{const [st,j]=await O('post','/api/people',Object.assign({login:n+T+'@t.co.uk',name:n,level:lv},extra||{}));return {id:j.user.id,login:n+T+'@t.co.uk',pw:j.password}};
const sign=async u=>{const c=await b.newContext();const [st]=await J(await c.request.post(U+'/api/login',{data:{login:u.login,password:u.pw}}));const np='Team'+T+'Strong!x';await c.request.post(U+'/api/password',{data:{password:np}});u.pw=np;return {st,f:(m,p,d)=>c.request[m](U+p,d?{data:d}:undefined).then(J)}};
try{
const PM=await mk('member','pam'),DM=await mk('member','dmitri'),plain=await mk('member','noscope'),crewA=await mk('crew','carl'),admin2=await mk('admin','adam');
// crew on Tower A only (made by the admin), one in Groundworks dept
await O('post','/api/people/'+crewA.id+'/access',{projects:['pa']});
const gw=await mk('crew','gary',{dept:'Groundworks'});const office=await mk('crew','olga',{dept:'Office'});
// 1 scopes are given by administrators only, and only to managers
ck('a crew login cannot get a scope',(await O('post','/api/people/'+crewA.id+'/scope',{kind:'project',projects:['pa']}))[0]===400);
ck('owner makes Pam project administrator for Tower A',(await O('post','/api/people/'+PM.id+'/scope',{kind:'project',projects:['pa']}))[0]===200);
ck('owner makes Dmitri department manager for Groundworks',(await O('post','/api/people/'+DM.id+'/scope',{kind:'dept',depts:['Groundworks']}))[0]===200);
const pm=(await sign(PM)).f,dm=(await sign(DM)).f,np=(await sign(plain)).f;
ck('a manager cannot give themselves or anyone a scope',(await pm('post','/api/people/'+plain.id+'/scope',{kind:'project',projects:['pb']}))[0]===403);
ck('a manager without a scope has no team',(await np('get','/api/myteam'))[0]===403);
// 2 Pam sees only her Tower A crew; Dmitri only Groundworks
const tp=(await pm('get','/api/myteam'))[1];ck('Pam sees Tower A crew only',tp.people&&tp.people.map(x=>x.id).join()===crewA.id,tp);
const td=(await dm('get','/api/myteam'))[1];ck('Dmitri sees Groundworks only',td.people&&td.people.map(x=>x.id).join()===gw.id,td);
// 3 adding people: only crew or view-only, only inside the scope
const [a1,j1]=await pm('post','/api/myteam',{name:'New Starter',login:'starter'+T+'@t.co.uk',level:'admin',projects:['pa','pb']});
ck('Pam adds a person: forced to crew and to Tower A only',a1===200&&j1.user.level==='crew'&&JSON.stringify(j1.user.acc.projects)==='["pa"]'&&!!j1.password,[a1,j1.user]);
const [a2,j2]=await dm('post','/api/myteam',{name:'Digger Dan',login:'dan'+T+'@t.co.uk',level:'viewer',dept:'Office'});
ck('Dmitri adds a view-only person: kept in Groundworks',a2===200&&j2.user.level==='viewer'&&j2.user.dept==='Groundworks',[a2,j2.user]);
// 4 managing inside and refusing outside
ck('Pam suspends her crew member',(await pm('post','/api/myteam/'+crewA.id+'/suspend'))[0]===200);
ck('Pam reactivates them',(await pm('post','/api/myteam/'+crewA.id+'/activate'))[0]===200);
ck('Pam cannot touch Groundworks people',(await pm('post','/api/myteam/'+gw.id+'/suspend'))[0]===403);
ck('Dmitri cannot touch Office people',(await dm('post','/api/myteam/'+office.id+'/suspend'))[0]===403);
ck('Dmitri cannot touch an administrator',(await dm('post','/api/myteam/'+admin2.id+'/suspend'))[0]===403);
ck('managers still cannot use the administrators’ people tools',(await pm('post','/api/people',{login:'x'+T+'@t.co.uk',name:'X',level:'crew'}))[0]===403);
// 5 guest / temporary access: an end date in the past stops sign-in
ck('Pam sets an end date in the past',(await pm('post','/api/myteam/'+crewA.id+'/until',{until:'2020-01-01'}))[0]===200);
const c2=await b.newContext();const [ls]=await J(await c2.request.post(U+'/api/login',{data:{login:crewA.login,password:crewA.pw}}));
ck('the expired person can no longer sign in',ls!==200,ls);
// 6 log and screens
const t=JSON.stringify((await O('get','/api/people'))[1].audit||[]);ck('scope changes and team actions are in the activity log',/project administrator/.test(t)&&/created \(team manager\)/.test(t)&&/suspended \(team manager\)/.test(t),t.slice(0,300));
const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();await p.context().request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(6000);await p.evaluate(()=>{try{closeSheet()}catch(e){}go('teamscope')});await p.waitForTimeout(1500);
const sc=await p.evaluate(()=>document.querySelector('#main').innerText);ck('Administrator Centre → Manager scopes lists managers and their scope',/Manager scopes/.test(sc)&&/Project administrator: Tower A/.test(sc)&&/Department manager: Groundworks/.test(sc),sc.slice(0,400));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
