// Ownership Phase 16 (part 1): Administrator Centre live tiles – counted on the server for owners and administrators only.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 let [s,r]=await O('get','/api/admintiles');const base=r;ck('the owner gets live figures',s===200&&r.users&&r.users.active>=1&&r.approvals&&r.documents&&r.storage&&r.security,r);
 const T=Date.now()%1e6;const [,x]=await O('post','/api/people',{login:'inv'+T+'@t.co.uk',name:'Invited Ivy',level:'crew'});
 [s,r]=await O('get','/api/admintiles');ck('a new login shows as invited, not signed in yet',r.users.invited===base.users.invited+1&&r.users.active===base.users.active+1,r.users);
 const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:'inv'+T+'@t.co.uk',password:x.password}});
 ck('a crew member cannot see the tiles',(await J(await c.request.get(U+'/api/admintiles')))[0]===403);
 const d=new Date(Date.now()+10*864e5).toISOString().slice(0,10),old='2020-01-01';
 await O('post','/api/doc',{path:'reg/tr'+T,data:{id:'tr'+T,t:'train',v:{name:'Ivy',card:'CSCS',exp:d}}});await O('post','/api/doc',{path:'reg/to'+T,data:{id:'to'+T,t:'train',v:{name:'Ivy',card:'SMSTS',exp:old}}});
 [s,r]=await O('get','/api/admintiles');ck('expiring and expired training cards are counted',r.documents.expiring30===base.documents.expiring30+1&&r.documents.expired===base.documents.expired+1,{b:base.documents,r:r.documents});
 await O('post','/api/support',{subject:'Tile check',msg:'Hello'});[s,r]=await O('get','/api/admintiles');ck('support waiting is counted on the provider',r.support&&r.support.open>=1,r.support);
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('adminc')});await pg.waitForTimeout(3000);const tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the Administrator Centre shows the live tiles above the feature list',/Live now/.test(tx)&&/People/.test(tx)&&/Waiting for approval/.test(tx)&&/Expiring documents/.test(tx)&&/Storage/.test(tx)&&/Support/.test(tx)&&/invited, not signed in yet/.test(tx)&&/Available now/.test(tx),tx.slice(0,700));
 await pg.click('[data-act="atGo"][data-v="users"]');await pg.waitForTimeout(1200);ck('a tile opens its screen',await pg.evaluate(()=>S.view)==='users');
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
