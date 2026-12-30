// Row 30: "Only their own" permission rule – a limited person sees and changes only records they created, in app records,
// the core workflow records API and file downloads; the creator is recorded by the server and can't be faked.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const T=Date.now()%1e6;const mk=async(l,dept)=>{const [,x]=await O('post','/api/people',{login:l+T+'@t.co.uk',name:l,level:'member',dept});const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:l+T+'@t.co.uk',password:x.password}});await c.request.post(U+'/api/password',{data:{password:'Own'+T+'Strong!x'}});return [x.user,c]};
 const [cu,cc]=await mk('cara','Subbies');const [du,dc]=await mk('dev','Subbies');const C=(c,m,p,d)=>c.request[m](U+p,d?{data:d}:undefined).then(J);
 await C(cc,'post','/api/doc',{path:'reg/c'+T,data:{id:'c'+T,t:'diary',v:{n:'Cara diary'}}});await C(dc,'post','/api/doc',{path:'reg/d'+T,data:{id:'d'+T,t:'diary',v:{n:'Dev diary'}}});
 await O('post','/api/doc',{path:'reg/o'+T,data:{id:'o'+T,t:'diary',v:{n:'Office diary'}}});
 const [,fake]=await C(dc,'post','/api/doc',{path:'reg/f'+T,data:{id:'f'+T,t:'diary',__owner:cu.id,v:{n:'Forged'}}});
 const [,sn1]=await C(cc,'post','/api/core/v1/records',{type:'snag',title:'Cara snag'});const [,sn2]=await C(dc,'post','/api/core/v1/records',{type:'snag',title:'Dev snag'});
 const up=await dc.request.post(U+'/api/blob',{headers:{'content-type':'text/plain'},data:Buffer.from('dev file '+T)});const bid=(await up.json()).id;await C(dc,'post','/api/doc',{path:'files/df'+T,data:{id:'df'+T,name:'dev.txt',versions:[{url:'/_blob/'+bid}]}});
 let [s,r]=await O('post','/api/prules',{rules:[{who:'dept',value:'Subbies',col:'*',access:'own'}]});ck('the owner saves an "only their own" rule',s===200&&r.rules[0].access==='own',r);
 const keys=async c=>Object.keys((await C(c,'get','/api/all'))[1].docs||{});let kc=await keys(cc);
 ck('Cara sees her own records only',kc.includes('reg/c'+T)&&!kc.includes('reg/d'+T)&&!kc.includes('reg/o'+T),kc.filter(k=>k.endsWith(String(T))));
 ck('a creator written by the person themselves is ignored – the server records who saved it',!kc.includes('reg/f'+T)&&(await keys(dc)).includes('reg/f'+T));
 ck('Cara can change her own record',(await C(cc,'post','/api/doc',{path:'reg/c'+T,data:{id:'c'+T,t:'diary',v:{n:'Cara 2'}}}))[0]===200);
 ck('Cara cannot change Dev’s record',(await C(cc,'post','/api/doc',{path:'reg/d'+T,data:{id:'d'+T,t:'diary',v:{n:'x'}}}))[0]===403);
 ck('Cara cannot delete Dev’s record',(await C(cc,'delete','/api/doc?path='+encodeURIComponent('reg/d'+T)))[0]===403);
 ck('Cara can still create new records',(await C(cc,'post','/api/doc',{path:'reg/n'+T,data:{id:'n'+T,t:'diary',v:{n:'New'}}}))[0]===200&&(await keys(cc)).includes('reg/n'+T));
 [s,r]=await C(cc,'get','/api/core/v1/records?type=snag');ck('workflow records: Cara lists only her snag',r.items&&r.items.some(x=>x.id===sn1.id)&&!r.items.some(x=>x.id===sn2.id),r.items&&r.items.map(x=>x.title));
 ck('workflow records: Dev’s snag cannot be opened by Cara',(await C(cc,'get','/api/core/v1/records/'+sn2.id))[0]===404);
 {const pr=await C(cc,'patch','/api/core/v1/records/'+sn1.id,{title:'Cara snag 2',version:sn1.version||1});ck('workflow records: Cara can change her own snag',pr[0]===200,pr);}
 ck('files: Cara cannot download a file only in Dev’s records',(await cc.request.get(U+'/_blob/'+bid)).status()===403&&(await dc.request.get(U+'/_blob/'+bid)).status()===200);
 ck('the owner still sees everything',(await keys(own)).includes('reg/d'+T)&&(await keys(own)).includes('reg/c'+T));
 const pg=await own.newPage();await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('prules')});await pg.waitForTimeout(2500);const tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the rules screen explains the rule',/see and change only records they created/.test(tx)&&/Only their own/.test(tx),tx.slice(0,600));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}console.log(JSON.stringify(R,null,1));await b.close()})();
