// Row 19: regional storage – owners and administrators choose where new files are kept, for the site and per project.
// Regions are R2 buckets bound as DRIVE_<REGION>; each file remembers its region, opens from there and is deleted from there.
const {execSync}=require('child_process');const path=require('path');const {chromium}=require('playwright');
(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
execSync('bash '+path.join(__dirname,'fresh.sh'),{env:Object.assign({},process.env,{EXTRA:'R2=1 R2REGIONS=EU,UK'}),stdio:'ignore'});
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
const keys=async()=>(await (await own.request.get(U+'/__r2keys')).json());
const up=async(c,n,proj)=>{const h={'content-type':'application/octet-stream'};if(proj)h['x-cos-project']=proj;const r=await c.request.post(U+'/api/blob',{headers:h,data:Buffer.alloc(n,7)});let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
try{
 const T=Date.now()%1e6;const [,x]=await O('post','/api/people',{login:'rea'+T+'@t.co.uk',name:'rea',level:'member'});const mc=await b.newContext();await mc.request.post(U+'/api/login',{data:{login:'rea'+T+'@t.co.uk',password:x.password}});await mc.request.post(U+'/api/password',{data:{password:'Sa'+T+'Strong!x'}});
 ck('a member cannot choose where files are kept',(await J(await mc.request.get(U+'/api/storeregion')))[0]===403);
 let [s,r]=await O('get','/api/storeregion');ck('the connected regions are listed',s===200&&r.def===''&&['','EU','UK'].every(c=>r.regions.some(x=>x.code===c))&&r.regions.find(x=>x.code==='EU').n==='European Union',r);
 let [,a]=await up(own,1000);let k=await keys();ck('without a choice files go to standard storage',k.DRIVE.includes(a.id)&&!k.DRIVE_EU.includes(a.id),k);
 ck('a region that is not connected cannot be chosen',(await O('post','/api/storeregion',{def:'US'}))[0]===400);
 [s,r]=await O('post','/api/storeregion',{def:'EU',project:'P9',region:'UK'});ck('the owner chooses the EU for the site and the UK for one project',s===200&&r.def==='EU'&&r.projects.P9==='UK',r);
 const [,e1]=await up(mc,1200);const [,u1]=await up(own,1300,'P9');const [,e2]=await up(own,1400,'P2');k=await keys();
 ck('new files go to the site region',k.DRIVE_EU.includes(e1.id)&&k.DRIVE_EU.includes(e2.id)&&!k.DRIVE.includes(e1.id),k);
 ck('a project kept elsewhere goes to its own region',k.DRIVE_UK.includes(u1.id)&&!k.DRIVE_EU.includes(u1.id),k);
 const g=async id=>{const rr=await own.request.get(U+'/_blob/'+id);return [rr.status(),(await rr.body()).length]};
 let [gs,gl]=await g(e1.id);ck('a regional file opens',gs===200&&gl===1200,{gs,gl});[gs,gl]=await g(u1.id);ck('a file in another region opens',gs===200&&gl===1300,{gs,gl});
 [s,r]=await O('post','/api/storeregion',{def:''});[gs,gl]=await g(e1.id);ck('files stay where they are and still open after the choice changes',gs===200&&gl===1200);
 const [,s1]=await up(own,900);k=await keys();ck('after switching back new files go to standard storage',k.DRIVE.includes(s1.id),k);
 [s,r]=await O('get','/api/storeregion');const usage=Object.fromEntries(r.usage.map(u=>[u.region,u]));ck('usage per region is shown',usage.EU&&usage.EU.files===2&&usage.UK&&usage.UK.files===1&&usage[''].files===2,r.usage);
 [s,r]=await O('post','/api/storeregion',{project:'P9',region:null});ck('a project can go back to the site choice',s===200&&r.projects.P9===undefined,r);
 const [dsx]=await J(await own.request.delete(U+'/api/blob/'+e2.id));k=await keys();ck('deleting a file removes it from its region',dsx===200&&!k.DRIVE_EU.includes(e2.id),{dsx,k});
 [s,r]=await O('post','/api/storeregion',{def:'UK'});[s,r]=await O('get','/api/storeregion');const n0=r.misplaced&&r.misplaced.files;ck('files stored before the change are counted as out of place',n0===3&&r.misplaced.bytes>0,r.misplaced);
 ck('a member cannot move files',(await J(await mc.request.post(U+'/api/storeregion',{data:{move:true}})))[0]===403);
 [s,r]=await O('post','/api/storeregion',{move:true});k=await keys();ck('moving puts every file in the chosen region',s===200&&r.moved===3&&r.left===0&&[a.id,e1.id,s1.id,u1.id].every(id=>k.DRIVE_UK.includes(id))&&!k.DRIVE.includes(a.id)&&!k.DRIVE_EU.includes(e1.id),{r,k});
 [gs,gl]=await g(e1.id);ck('moved files still open',gs===200&&gl===1200,{gs,gl});[s,r]=await O('get','/api/storeregion');ck('nothing is left out of place',r.misplaced.files===0,r.misplaced);
 [s,r]=await O('post','/api/storeregion',{move:true});ck('moving again does nothing',r.moved===0&&r.left===0,r);
 const [,au]=await O('get','/api/people');ck('changes are in the activity log',/changed where files are kept/.test(JSON.stringify(au.audit||[])));
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('storeregion')});await pg.waitForTimeout(2500);const tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen shows the regions and what is stored where',/Where files are kept/.test(tx)&&/European Union/.test(tx)&&/United Kingdom/.test(tx)&&/What is stored where/.test(tx),tx.slice(0,700));
 await pg.selectOption('#sr_def','EU');await pg.click('[data-act="srDef"]');await pg.waitForTimeout(1200);[s,r]=await O('get','/api/storeregion');ck('the site region is saved from the screen',r.def==='EU',r.def);
 await pg.evaluate(()=>{go('adminc');go('storeregion')});await pg.waitForTimeout(2000);const tx2=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('the screen offers to move out-of-place files',/not where the current choice says/.test(tx2)&&!!(await pg.$('[data-act="srMove"]')),tx2.slice(0,600));
 await pg.click('[data-act="srMove"]');await pg.waitForTimeout(2500);k=await keys();ck('the button moves them',k.DRIVE_EU.length===4&&k.DRIVE_UK.length===0,k);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
