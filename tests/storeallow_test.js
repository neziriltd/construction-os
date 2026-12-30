// Row 19: storage allowances inside a site – per person (owners/admins never limited) and per project, checked at upload.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const T=Date.now()%1e6;const mk=async l=>{const [,x]=await O('post','/api/people',{login:l+T+'@t.co.uk',name:l,level:'member'});const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:l+T+'@t.co.uk',password:x.password}});await c.request.post(U+'/api/password',{data:{password:'Sa'+T+'Strong!x'}});return [x.user,c]};
 const [mu,mc]=await mk('mia');const [nu,nc]=await mk('ned');
 const up=async(c,n,proj)=>{const h={'content-type':'application/octet-stream'};if(proj)h['x-cos-project']=proj;const r=await c.request.post(U+'/api/blob',{headers:h,data:Buffer.alloc(n,1)});let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
 ck('before any allowance a member uploads',(await up(mc,3000))[0]===200);
 ck('a member cannot set allowances',(await J(await mc.request.get(U+'/api/storeallow')))[0]===403);
 ck('allowances must be sizes',(await O('post','/api/storeallow',{person:{def:-5}}))[0]===400);
 let [s,r]=await O('post','/api/storeallow',{person:{def:5000,users:{[nu.id]:20000}},project:{def:null,projects:{P1:4000}}});ck('the owner saves allowances',s===200&&r.settings.person.def===5000&&r.people.find(p=>p.id===mu.id).limit===5000&&r.people.find(p=>p.id===nu.id).limit===20000,r.settings);
 [s,r]=await up(mc,3000);ck('a person over their allowance is stopped, with the reason',s===413&&r.code==='person_allowance'&&/allowance/.test(r.error),{s,r});
 ck('a personal allowance overrides the standard one',(await up(nc,15000))[0]===200);
 ck('owners are never limited by person allowances',(await up(own,9000))[0]===200);
 ck('a project upload within its allowance works',(await up(own,3000,'P1'))[0]===200);
 [s,r]=await up(own,3000,'P1');ck('a project over its allowance is stopped – even for the owner',s===413&&r.code==='project_allowance',{s,r});
 ck('another project without an allowance is not limited',(await up(own,9000,'P2'))[0]===200);
 [s,r]=await O('get','/api/storeallow');const p1=r.projects.find(p=>p.id==='P1'),pm=r.people.find(p=>p.id===mu.id);ck('usage per person and per project is shown',p1&&p1.used===3000&&p1.limit===4000&&pm.used===3000&&pm.files===1,{p1,pm});
 await O('post','/api/storeallow',{person:{def:null},project:{def:null}});ck('removing the allowance lets the member upload again',(await up(mc,3000))[0]===200);
 const [,au]=await O('get','/api/people');ck('changes are in the activity log',/changed storage allowances/.test(JSON.stringify(au.audit||[])));
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('storeallow')});await pg.waitForTimeout(2500);let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen lists people and projects',/Storage allowances/.test(tx)&&/mia/.test(tx)&&/Never limited/.test(tx)&&/P1/.test(tx),tx.slice(0,700));
 await pg.fill('#sa_pd','2');await pg.fill(`[data-saj="P1"]`,'1.5');await pg.click('[data-act="saSave"]');await pg.waitForTimeout(1500);[s,r]=await O('get','/api/storeallow');
 ck('allowances saved from the screen in GB',r.settings.person.def===2*1073741824&&r.settings.project.projects.P1===Math.round(1.5*1073741824),r.settings);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
