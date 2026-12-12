const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const own=await b.newContext({viewport:{width:1300,height:900}});const lr=await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});R.ownerLogin=lr.status();
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
// owner creates one login of each role (the way the People screen does)
const made={};for(const [lv,nm] of [['admin','Ana Admin'],['member','Mo Manager'],['crew','Vlad Operative'],['viewer','Vic Viewer']]){const [st,j]=await J(await own.request.post(U+'/api/people',{data:{login:nm.split(' ')[0].toLowerCase()+'@test.co.uk',name:nm,level:lv}}));made[lv]={st,login:nm.split(' ')[0].toLowerCase()+'@test.co.uk',pw:j.password||(j.user&&j.user.password)||j.pw,keys:Object.keys(j),err:j.error}}
R.created=Object.fromEntries(Object.entries(made).map(([k,v])=>[k,[v.st,!!v.pw,v.err||'']]));
const res={};
for(const [lv,m] of Object.entries(made)){const c=await b.newContext({viewport:{width:430,height:900}});const r={};
 r.login=(await J(await c.request.post(U+'/api/login',{data:{login:m.login,password:m.pw}})))[0];
 const me=(await J(await c.request.get(U+'/api/me')))[1];r.mustChange=me.me?me.me.mustChange:me.mustChange;r.level=me.me?me.me.levelName||me.me.level:'';
 r.blockedBefore=(await J(await c.request.get(U+'/api/all')))[0];
 // the app's first screen for them
 const p=await c.newPage();p.on('pageerror',e=>errs.push(lv+': '+e.message.slice(0,150)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(5000);
 r.firstScreen=await p.evaluate(()=>(document.body.innerText||'').replace(/\s+/g,' ').slice(0,160));if(lv==='crew')await p.screenshot({path:'/tmp/cos-shots/first_crew.png'});
 r.change=(await J(await c.request.post(U+'/api/password',{data:{password:'SiteWork2026x'}})))[0];
 r.after=(await J(await c.request.get(U+'/api/all')))[0];
 r.write=(await J(await c.request.post(U+'/api/doc',{data:{path:'issues/t_'+lv,data:{id:'t_'+lv,title:'test by '+lv,createdAt:Date.now()}}})))[0];
 r.companySettings=(await J(await c.request.post(U+'/api/doc',{data:{path:'config/main',data:{company:'Hacked'},merge:true}})))[0];
 r.addPeople=(await J(await c.request.post(U+'/api/people',{data:{login:'x'+lv+'@t.co.uk',name:'X',level:'crew'}})))[0];
 r.makeAdmin=(await J(await c.request.post(U+'/api/people',{data:{login:'y'+lv+'@t.co.uk',name:'Y',level:'admin'}})))[0];
 // after password change: reload app, see main screen and whether admin areas appear
 await p.goto(U+'/');await p.waitForTimeout(6000);r.appOK=await p.evaluate(()=>!!document.querySelector('#main'));
 r.adminMenus=await p.evaluate(()=>{const t=document.body.innerText;return ['People','Security','Administrator','Owner'].filter(w=>t.includes(w))});
 r.peopleView=await p.evaluate(async()=>{try{go('people')}catch(e){}await new Promise(r=>setTimeout(r,1500));return (document.querySelector('#main')||document.body).innerText.replace(/\s+/g,' ').slice(0,120)});
 if(lv==='crew')await p.screenshot({path:'/tmp/cos-shots/crew_home.png'});
 r.wrongDoor=(await J(await c.request.post(U+'/api/login',{data:{login:m.login,password:'SiteWork2026x',door:lv==='crew'?'admin':'operative'}})))[0];
 res[lv]=r;await c.close()}
R.roles=res;
// owner: reset + remove
const crewId=((await J(await own.request.get(U+'/api/people')))[1].users||[]).find(u=>u.name==='Vlad Operative');R.ownerSeesUsers=((await J(await own.request.get(U+'/api/people')))[1].users||[]).length;
const t=await b.newContext();await t.request.post(U+'/api/login',{data:{login:made.crew.login,password:'SiteWork2026x'}});R.crewActive=(await J(await t.request.get(U+'/api/all')))[0];
const rs=await J(await own.request.post(U+'/api/people/'+crewId.id+'/reset'));R.reset=[rs[0],!!rs[1].password];R.crewKickedAfterReset=(await J(await t.request.get(U+'/api/all')))[0];
R.oldPwAfterReset=(await J(await t.request.post(U+'/api/login',{data:{login:made.crew.login,password:'SiteWork2026x'}})))[0];
R.newTempWorks=(await J(await t.request.post(U+'/api/login',{data:{login:made.crew.login,password:rs[1].password}})))[0];
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})().catch(e=>{console.log('EXC',e.message.slice(0,500))});
