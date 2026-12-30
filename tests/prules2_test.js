// Ownership Phase 16 (gaps): permission rules also cover the core workflow records API (/api/core/v1/records) and file downloads (/_blob/<id>).
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext();await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const T=Date.now()%1e6;const mk=async(l,lv,dept)=>{const [,x]=await O('post','/api/people',{login:l+T+'@t.co.uk',name:l,level:lv,dept});const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:l+T+'@t.co.uk',password:x.password}});await c.request.post(U+'/api/password',{data:{password:'Rule'+T+'Strong!x'}});return [x.user,c]};
 const [,cm]=await mk('cara','member','Civils');const [,co]=await mk('omar','member','Office');const C=(c,m,p,d)=>c.request[m](U+p,d?{data:d}:undefined).then(J);
 // core records
 let [s,r]=await C(cm,'post','/api/core/v1/records',{type:'snag',title:'Cracked kerb'});ck('before a rule Civils can raise a snag',s===201,{s,r});const sid=r.id;
 await O('post','/api/prules',{rules:[{who:'dept',value:'Civils',col:'records',type:'snag',access:'view'}]});
 [s,r]=await C(cm,'post','/api/core/v1/records',{type:'snag',title:'Another'});ck('view only: Civils cannot raise a snag',s===403,{s,r});
 ck('view only: Civils can still open the snag',(await C(cm,'get','/api/core/v1/records/'+sid))[0]===200);
 [s,r]=await C(cm,'patch','/api/core/v1/records/'+sid,{title:'Changed'});ck('view only: Civils cannot change the snag',s===403,{s,r});
 ck('other types stay open to Civils',(await C(cm,'post','/api/core/v1/records',{type:'ncr',title:'NCR one'}))[0]===201);
 ck('another department can still raise snags',(await C(co,'post','/api/core/v1/records',{type:'snag',title:'Office snag'}))[0]===201);
 await O('post','/api/prules',{rules:[{who:'dept',value:'Civils',col:'records',type:'snag',access:'none'}]});
 ck('hide: Civils cannot open the snag',(await C(cm,'get','/api/core/v1/records/'+sid))[0]===404);
 [s,r]=await C(cm,'get','/api/core/v1/records?limit=200');ck('hide: snags are left out of the Civils list',s===200&&!r.items.some(x=>x.type==='snag')&&r.items.some(x=>x.type==='ncr'),r.items&&r.items.map(x=>x.type));
 [s,r]=await C(co,'get','/api/core/v1/records?type=snag');ck('Office still lists snags',r.items&&r.items.length>=2);
 [s,r]=await O('get','/api/core/v1/records?type=snag');ck('the owner is never limited',r.items&&r.items.length>=2);
 // files
 const up=await own.request.post(U+'/api/blob',{headers:{'content-type':'text/plain'},data:Buffer.from('secret drawing '+T)});const bid=(await up.json()).id;
 await O('post','/api/doc',{path:'files/f'+T,data:{id:'f'+T,name:'secret.txt',versions:[{assetId:bid,url:'/_blob/'+bid}]}});
 const get=async c=>(await c.request.get(U+'/_blob/'+bid)).status();
 ck('before a rule Civils can download the file',await get(cm)===200);
 await O('post','/api/prules',{rules:[{who:'dept',value:'Civils',col:'files',access:'none'}]});
 ck('hide: Civils cannot download a file held only in hidden records',await get(cm)===403);
 ck('Office still downloads it',await get(co)===200);ck('the owner still downloads it',await get(own)===200);
 const up2=await cm.request.post(U+'/api/blob',{headers:{'content-type':'text/plain'},data:Buffer.from('mine '+T)});const mine=(await up2.json()).id;await C(cm,'post','/api/doc',{path:'reg/m'+T,data:{id:'m'+T,t:'diary',v:{photo:'/_blob/'+mine}}});
 ck('files in records Civils can see still download',(await cm.request.get(U+'/_blob/'+mine)).status()===200);
 await O('post','/api/prules',{rules:[]});ck('with the rule removed Civils download again',await get(cm)===200);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}console.log(JSON.stringify(R,null,1));await b.close()})();
