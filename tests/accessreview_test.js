// Ownership Phase 15: privileged-access review – owner-only list of people with extra access, flags (never reviewed, no two-step),
// keep (recorded) or reduce (to member, platform areas and scope removed, signed out), all in the activity log.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const T=Date.now()%1e6;const mk=async(l,lv)=>{const [,x]=await O('post','/api/people',{login:l+T+'@t.co.uk',name:l+' '+lv,level:lv});const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:l+T+'@t.co.uk',password:x.password}});await c.request.post(U+'/api/password',{data:{password:'Revw'+T+'Strong!x'}});return [x.user,c]};
 const [ad,adc]=await mk('ada','admin');const [cr]=await mk('cris','crew');
 let [s,r]=await O('get','/api/accessreview');const a=r.people.find(p=>p.id===ad.id);
 ck('the list holds administrators but not everyday crew',s===200&&a&&!r.people.some(p=>p.id===cr.id),r.people.map(p=>p.name));
 ck('a new administrator is flagged never reviewed and without two-step sign-in',a.flags.includes('Never reviewed')&&a.flags.includes('No two-step sign-in')&&r.due>=1,a);
 ck('an administrator cannot open the review',(await J(await adc.request.get(U+'/api/accessreview')))[0]===403);
 ck('the owner cannot review themselves',(await O('post','/api/accessreview',{id:r.people.find(p=>p.self).id,decision:'keep'}))[0]===400);
 [s,r]=await O('post','/api/accessreview',{id:ad.id,decision:'keep'});const k=r.people.find(p=>p.id===ad.id);
 ck('keep records the review and clears that flag',k.reviewedAt>0&&k.reviewedBy==='Test Owner'&&!k.flags.some(f=>/review/i.test(f)),k);
 [s,r]=await O('post','/api/accessreview',{id:ad.id,decision:'reduce'});
 ck('reduce makes them a member and takes them off the list',s===200&&!r.people.some(p=>p.id===ad.id),r);
 ck('a reduced person is signed out',(await J(await adc.request.get(U+'/api/people')))[0]===401);
 const pp=(await O('get','/api/people'))[1];const u=(pp.users||pp.people||[]).find(x=>x.id===ad.id)||{};ck('their level is now member',u.level==='member',u);
 const lg=JSON.stringify(pp.audit||[]);ck('decisions are in the activity log',/reviewed access – kept/.test(lg)&&/reviewed access – reduced/.test(lg));
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('accessreview')});await pg.waitForTimeout(2500);const tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen shows people with extra access and what is due',/Access review/.test(tx)&&/Reviews due/.test(tx)&&/Without two-step sign-in/.test(tx)&&/\(you\)/.test(tx),tx.slice(0,500));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
