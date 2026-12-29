// Ownership Phase 5: go-live & deployments. Feature switches hide an application for everyone without touching its records;
// only the owner or someone given deployments can use them; the release screen shows the build, approvals and rollback steps.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
ck('a repository must look like owner/repository',(await O('post','/api/flags',{repo:'not a repo'}))[0]===400);
ck('the owner saves the release repository',(await O('post','/api/flags',{repo:'example-co/construction-os'}))[1].repo==='example-co/construction-os');
ck('the screens needed to switch things back on cannot be switched off',(await O('post','/api/flags',{app:'golive',on:false}))[0]===400);
await O('post','/api/doc',{path:'actions/a1',data:{id:'a1',title:'Keep me'}});
const [s1,j1]=await O('post','/api/flags',{app:'actions',on:false,note:'Trial finished'});ck('the owner switches Actions off',s1===200&&j1.off.includes('actions')&&j1.info.actions.note==='Trial finished',j1);
const T=Date.now()%1e6;const [,mk]=await O('post','/api/people',{login:'fl'+T+'@t.co.uk',name:'Flo Crew',level:'crew'});const [,ad]=await O('post','/api/people',{login:'fa'+T+'@t.co.uk',name:'Fay Admin',level:'admin'});
const sign=async(l,pw)=>{const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post(U+'/api/login',{data:{login:l,password:pw}});await c.request.post(U+'/api/password',{data:{password:'Flag'+T+'Strong!x'}});return c};
const cc=await sign('fl'+T+'@t.co.uk',mk.password),ca=await sign('fa'+T+'@t.co.uk',ad.password);
ck('an administrator without the deployments area cannot switch applications',(await J(await ca.request.post(U+'/api/flags',{data:{app:'chat',on:false}})))[0]===403);
const g=(await J(await cc.request.get(U+'/api/flags')))[1];ck('everyone can read which applications are off (not who or why)',g.off.includes('actions')&&g.info===undefined&&g.canEdit===false,g);
const p=await cc.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(7000);
const st=await p.evaluate(()=>{try{closeSheet()}catch(e){}const inGrid=!!APPS.actions;go('actions');return new Promise(r=>setTimeout(()=>r({inGrid,t:document.querySelector('#main').innerText}),800))});
ck('for everyone else it leaves the app grid and its screen says switched off',!st.inGrid&&/Switched off/.test(st.t),st);
const kept=((await O('get','/api/all'))[1].docs||{})['actions/a1'];ck('its records are kept',JSON.stringify(kept).includes('Keep me'),kept);
ck('the owner switches it back on',(await O('post','/api/flags',{app:'actions',on:true}))[1].off.length===0);
const t=JSON.stringify((await O('get','/api/people'))[1].audit||[]);ck('switching and the repository are in the activity log',/switched an application off/.test(t)&&/switched an application back on/.test(t)&&/set the release repository/.test(t));
const po=await own.newPage();po.on('pageerror',e=>errs.push(e.message.slice(0,200)));await po.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await po.goto(U+'/');await po.waitForTimeout(6500);
await po.evaluate(()=>{try{closeSheet()}catch(e){}go('golive')});await po.waitForTimeout(3500);const tx=await po.evaluate(()=>document.querySelector('#main').innerText);
ck('Go-live shows releases, approvals, rollback and feature switches',/Releases & deployments/.test(tx)&&/Approvals/.test(tx)&&/Rolling back/.test(tx)&&/Feature switches/.test(tx)&&/What’s switched on/.test(tx),tx.slice(0,500));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs.filter(e=>!/github/i.test(e));console.log(JSON.stringify(R,null,1));await b.close()})();
