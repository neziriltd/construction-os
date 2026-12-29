// Ownership spec §2: platform roles. On the provider, admin rights alone never include prices, customers or revenue; the owner
// hands named areas to a platform executive or platform administrator; every refusal is checked as well as every permission.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const own=await b.newContext();await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
const T=Date.now()%1e6;const mk=async(lv,n)=>{const [st,j]=await O('post','/api/people',{login:n+T+'@t.co.uk',name:n,level:lv});return {id:j.user.id,login:n+T+'@t.co.uk',pw:j.password}};
const sign=async u=>{const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:u.login,password:u.pw}});const np='Plat'+T+'Strong!x';await c.request.post(U+'/api/password',{data:{password:np}});u.pw=np;return (m,p,d)=>c.request[m](U+p,d?{data:d}:undefined).then(J)};
try{
const A=await mk('admin','adele'),M=await mk('member','max'),C=await mk('crew','cy');
const a=await sign(A),m=await sign(M);
// 1 an administrator without a grant: no customers, no prices
ck('admin without a platform role cannot see customers',(await a('get','/api/licenses'))[0]===403);
ck('admin without a platform role cannot change prices',(await a('put','/api/catalog',{catalog:{}}))[0]===403);
const cg=(await a('get','/api/catalog'))[1];ck('admin sees prices as read-only',cg.editable===false,cg.editable);
ck('admin cannot hand out platform roles',(await a('post','/api/platroles',{id:M.id,areas:['catalog']}))[0]===403);
ck('admin cannot give themselves rights through their profile',((await a('post','/api/people/'+A.id,{tags:{plat:['catalog']}}))[0],(await O('get','/api/platroles'))[1].people.find(x=>x.id===A.id).plat.length===0));
// 2 owner makes the manager a platform executive (revenue + customers)
const [s1,j1]=await O('post','/api/platroles',{id:M.id,areas:['revenue','customers','bogus']});
ck('owner hands out the Executive areas; unknown areas are dropped',s1===200&&JSON.stringify(j1.plat)==='["revenue","customers"]',j1);
ck('the executive now sees customers',(await m('get','/api/licenses'))[0]===200);
ck('the executive still cannot change prices',(await m('put','/api/catalog',{catalog:{}}))[0]===403);
const mine=(await m('get','/api/platroles'))[1];ck('the executive sees their own areas only',!mine.people&&JSON.stringify(mine.mine)==='["revenue","customers"]',mine);
// 3 revenue only = read, not change
await O('post','/api/platroles',{id:M.id,areas:['revenue']});
ck('revenue only: can look at customers',(await m('get','/api/licenses'))[0]===200);
ck('revenue only: cannot add a customer',(await m('post','/api/licenses',{company:'Nope Ltd',plan:'small'}))[0]===403);
// 4 prices handed to the administrator
await O('post','/api/platroles',{id:A.id,areas:['catalog']});
const cat=(await a('get','/api/catalog'))[1];ck('with the prices area the admin can edit prices',cat.editable===true);
ck('and save them',(await a('put','/api/catalog',{catalog:cat.catalog}))[0]===200);
// 5 limits
ck('a crew login cannot be given platform rights',(await O('post','/api/platroles',{id:C.id,areas:['revenue']}))[0]===400);
const ownId=(await O('get','/api/me'))[1].me.id;ck('the owner cannot be given or lose rights here',(await O('post','/api/platroles',{id:ownId,areas:[]}))[0]===400);
// 6 removing rights takes effect at once, and it is all in the activity log
await O('post','/api/platroles',{id:A.id,areas:[]});ck('removed rights stop working straight away',(await a('put','/api/catalog',{catalog:cat.catalog}))[0]===403);
const ev=(await O('get','/api/people'))[1];const t=JSON.stringify(ev.audit||[]);ck('grants and removals are in the activity log',/gave platform rights/.test(t)&&/removed platform rights/.test(t),t.slice(0,300));
// 7 the screen
const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();await p.context().request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(6000);await p.evaluate(()=>{try{closeSheet()}catch(e){}go('platroles')});await p.waitForTimeout(1500);
const sc=await p.evaluate(()=>({t:document.querySelector('#main').innerText,n:document.querySelectorAll('.prchk').length}));
ck('Ownership Centre → Platform roles lists people with an area tick-box each',/Platform roles/.test(sc.t)&&/Executive/.test(sc.t)&&sc.n>=12,sc.n);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
