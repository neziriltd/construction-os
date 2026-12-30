// Ownership Phase 16 (part 2): permission rules – hide or view-only by department, level or everyone, per part of the app and
// record type; enforced on the server for saves, deletes and sync; owners and administrators never limited; changes audited.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const T=Date.now()%1e6;const mk=async(l,lv,dept)=>{const [,x]=await O('post','/api/people',{login:l+T+'@t.co.uk',name:l,level:lv,dept});const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:l+T+'@t.co.uk',password:x.password}});await c.request.post(U+'/api/password',{data:{password:'Rule'+T+'Strong!x'}});const C=(m,p,d)=>c.request[m](U+p,d?{data:d}:undefined).then(J);return [x.user,C]};
 const [mu,M]=await mk('cara','member','Civils');const [ou,Q]=await mk('omar','member','Office');const [ad,AD]=await mk('adam','admin','Civils');
 const doc=(C,p,data)=>C('post','/api/doc',{path:p,data});const del=(C,p)=>C('delete','/api/doc?path='+encodeURIComponent(p));
 await O('post','/api/doc',{path:'reg/tr'+T,data:{id:'tr'+T,t:'train',v:{name:'Card'}}});await O('post','/api/doc',{path:'reg/po'+T,data:{id:'po'+T,t:'diary',v:{name:'Diary'}}});await O('post','/api/doc',{path:'actions/a'+T,data:{id:'a'+T,title:'Secret action'}});
 ck('before any rule a member can change a training record',(await doc(M,'reg/tr'+T,{id:'tr'+T,t:'train',v:{name:'Card 2'}}))[0]===200);
 ck('a member cannot read the rules',(await M('get','/api/prules'))[0]===403);
 ck('owners and administrators cannot be limited',(await O('post','/api/prules',{rules:[{who:'level',value:'admin',col:'reg',access:'none'}]}))[0]===400);
 ck('a rule needs a department',(await O('post','/api/prules',{rules:[{who:'dept',value:'',col:'reg',access:'view'}]}))[0]===400);
 let [s,r]=await O('post','/api/prules',{rules:[{who:'dept',value:'civils',col:'reg',type:'train',access:'view'},{who:'dept',value:'Civils',col:'actions',access:'none'}]});
 ck('the owner saves two rules',s===200&&r.rules.length===2&&r.depts.includes('Civils')&&r.people.find(p=>p.id===mu.id).limited===2&&r.people.find(p=>p.id===ad.id).limited===0,r);
 [s,r]=await doc(M,'reg/tr'+T,{id:'tr'+T,t:'train',v:{name:'Card 3'}});ck('view only: Civils cannot change a training record',s===403&&/view these records but not change/.test(r.error),{s,r});
 ck('view only covers changing the type to get round it',(await doc(M,'reg/tr'+T,{id:'tr'+T,t:'other',v:{name:'x'}}))[0]===403);
 ck('view only: Civils cannot delete a training record',(await del(M,'reg/tr'+T))[0]===403);
 ck('other record types stay open to Civils',(await doc(M,'reg/po'+T,{id:'po'+T,t:'diary',v:{name:'Diary 2'}}))[0]===200);
 const all=async C=>Object.keys((await C('get','/api/all'))[1].docs||{});let ka=await all(M);
 ck('hide: Civils do not receive actions, but still see training records',!ka.some(k=>k.startsWith('actions/'))&&ka.includes('reg/tr'+T),ka.filter(k=>/actions|reg\/tr/.test(k)));
 const [,ch]=await M('get','/api/changes?since=0');ck('hidden records are not in the changes feed either',!JSON.stringify(ch).includes('Secret action'));
 ck('hide: Civils cannot create an action',(await doc(M,'actions/n'+T,{id:'n'+T,title:'x'}))[0]===403);
 ck('another department is not limited',(await doc(Q,'reg/tr'+T,{id:'tr'+T,t:'train',v:{name:'Card 4'}}))[0]===200&&(await all(Q)).some(k=>k.startsWith('actions/')));
 ck('an administrator in Civils is not limited',(await doc(AD,'reg/tr'+T,{id:'tr'+T,t:'train',v:{name:'Card 5'}}))[0]===200);
 [s,r]=await O('post','/api/prules',{rules:[{who:'level',value:'member',col:'*',access:'view',on:false}]});ck('a switched-off rule limits nobody',(await doc(M,'reg/tr'+T,{id:'tr'+T,t:'train',v:{name:'Card 6'}}))[0]===200&&(await all(M)).some(k=>k.startsWith('actions/')));
 const pp=(await O('get','/api/people'))[1];ck('rule changes are in the activity log',/changed the permission rules/.test(JSON.stringify(pp.audit||[])));
 await O('post','/api/prules',{rules:[{who:'dept',value:'Civils',col:'reg',type:'train',access:'view'}]});
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('prules')});await pg.waitForTimeout(2500);let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen lists the rule and who it limits',/Permission rules/.test(tx)&&/Department: Civils/.test(tx)&&/can see but not change/.test(tx)&&/cara \(1 rule\)/.test(tx),tx.slice(0,700));
 await pg.click('[data-act="prAdd"]');await pg.waitForTimeout(400);await pg.selectOption('select[data-pr="who"][data-i="1"]','level');await pg.waitForTimeout(300);await pg.selectOption('select[data-pr="value"][data-i="1"]','viewer');await pg.selectOption('select[data-pr="access"][data-i="1"]','none');await pg.selectOption('select[data-pr="col"][data-i="1"]','actions');
 await pg.click('[data-act="prSave"]');await pg.waitForTimeout(1500);const sv=(await O('get','/api/prules'))[1];ck('a rule added on the screen is saved',sv.rules.length===2&&sv.rules[1].who==='level'&&sv.rules[1].value==='viewer'&&sv.rules[1].access==='none'&&sv.rules[1].col==='actions',sv.rules);
 await pg.evaluate(()=>go('users'));await pg.waitForTimeout(1200);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('Users & roles links to the rules',/Open permission rules/.test(tx));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
