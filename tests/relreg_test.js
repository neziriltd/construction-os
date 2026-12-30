// Ownership Phase 18: Evergreen release register – per-year register, drafts private to the owner, published notes for everyone,
// admin-only notes, update notice shown once, published notes can't be deleted, all audited.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const T=Date.now()%1e6;const [,x]=await O('post','/api/people',{login:'mo'+T+'@t.co.uk',name:'Mo',level:'member'});const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post(U+'/api/login',{data:{login:'mo'+T+'@t.co.uk',password:x.password}});await c.request.post(U+'/api/password',{data:{password:'Rel'+T+'Strong!x'}});const M=(m,p,d)=>c.request[m](U+p,d?{data:d}:undefined).then(J);
 let [s,r]=await O('post','/api/releases',{version:'2027.1',date:'2027-01-15',title:'January 2027 update',notes:'Hello',changes:[{kind:'new',text:'Permission rules'},{kind:'fixed',text:'Every ticket kept'}],status:'draft'});const d1=r.item;
 ck('the owner saves a draft in the 2027 register',s===200&&d1.year===2027&&d1.status==='draft'&&d1.changes.length===2,r);
 ck('a member cannot write release notes',(await M('post','/api/releases',{title:'x'}))[0]===403);
 [s,r]=await M('get','/api/releases');ck('a member does not see drafts',s===200&&r.items.length===0&&r.canEdit===false,r);
 ck('a version can only be used once',(await O('post','/api/releases',{version:'2027.1',title:'Dup',date:'2027-02-01'}))[0]===409);
 [s,r]=await O('post','/api/releases',Object.assign({},d1,{status:'published',notice:true}));ck('the owner publishes it as an update notice',s===200&&r.item.status==='published'&&r.item.publishedAt>0);
 await O('post','/api/releases',{version:'2026.9',date:'2026-12-20',title:'December 2026',status:'published'});await O('post','/api/releases',{version:'2027.2',date:'2027-02-01',title:'Admin only',status:'published',audience:'admins'});
 [s,r]=await M('get','/api/releases');ck('a member sees published notes by year, not admin-only ones',r.items.length===2&&r.years.join()==='2027,2026'&&!r.items.some(i=>i.title==='Admin only'),r.years);
 ck('published notes cannot be deleted',(await O('delete','/api/releases/'+d1.id))[0]===409);
 const [,dr]=await O('post','/api/releases',{version:'2027.3',title:'Scrap',status:'draft'});ck('a draft can be deleted',(await O('delete','/api/releases/'+dr.item.id))[0]===200);
 [s,r]=await M('get','/api/releases/notice');ck('the member has an update notice waiting',r.notice&&r.notice.version==='2027.1',r);
 const pg=await c.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(12000);
 let tx=await pg.evaluate(()=>document.querySelector('#sheet')?document.querySelector('#sheet').innerText:'');ck('the notice shows once after sign-in',/2027\.1 – January 2027 update/.test(tx)&&/Permission rules/.test(tx),tx.slice(0,300));
 await pg.click('[data-act="ntOk"]').catch(()=>{});await pg.waitForTimeout(1000);[s,r]=await M('get','/api/releases/notice');ck('after "Got it" it is not shown again',r.notice===null,r);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('whatsnew')});await pg.waitForTimeout(2000);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('What’s new lists the published notes',/What’s new/.test(tx)&&/January 2027 update/.test(tx)&&/Every ticket kept/.test(tx),tx.slice(0,400));
 await O('post','/api/releases/seen',{id:d1.id});const po=await own.newPage();po.on('pageerror',e=>errs.push(e.message.slice(0,200)));await po.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await po.goto(U+'/');await po.waitForTimeout(6500);
 await po.evaluate(()=>{try{closeSheet()}catch(e){}go('evergreen')});await po.waitForTimeout(2500);tx=await po.evaluate(()=>document.querySelector('#main').innerText);ck('the owner sees the register on Annual updates',/Release register/.test(tx)&&/2027\.1 – January 2027 update/.test(tx)&&/Admin only/.test(tx),tx.slice(-700));
 await po.click('[data-act="rrNew"]');await po.waitForTimeout(500);await po.fill('#rr_v','2027.4');await po.fill('#rr_d','2027-04-01');await po.fill('#rr_t','April update');await po.fill('#rr_c','security: Two-step sign-in for admins\nNicer menus');await po.click('[data-act="rrSave"][data-s="published"]');await po.waitForTimeout(1500);
 [s,r]=await M('get','/api/releases');const ap=r.items.find(i=>i.version==='2027.4');ck('release notes written on the screen are published',ap&&ap.changes[0].kind==='security'&&ap.changes[1].kind==='improved',ap);
 const pp=(await O('get','/api/people'))[1];ck('register changes are in the activity log',/published release notes/.test(JSON.stringify(pp.audit||[]))&&/removed a draft release/.test(JSON.stringify(pp.audit||[])));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
