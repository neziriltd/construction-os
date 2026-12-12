const {chromium}=require('playwright');(async()=>{const R={};const b=await chromium.launch();const U='http://localhost:8796';
const ok=(c,m)=>c?'ok':'FAIL '+m;
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext();await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
const call=(ctx)=>(m,p,d,h)=>ctx.request[m](U+'/api/core/v1'+p,Object.assign({},d?{data:d}:{},h?{headers:h}:{})).then(J);const O=call(own);
await own.request.post(U+'/api/doc',{data:{path:'config/main',data:{company:'T Vaughan Ltd',projects:[{id:'p1',name:'Block A'},{id:'p2',name:'Block B'}]},merge:true}});
const T=Date.now()%1e6;const mk=async(lv,n)=>{const [st,j]=await J(await own.request.post(U+'/api/people',{data:{login:n+T+'@t.co.uk',name:n,level:lv}}));return {id:j.user.id,login:n+T+'@t.co.uk',pw:j.password}};
const sign=async(u)=>{const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:u.login,password:u.pw}});await c.request.post(U+'/api/password',{data:{password:'Newpass#'+T}});await c.request.post(U+'/api/login',{data:{login:u.login,password:'Newpass#'+T}});return c;};
try{
let [s,j]=await O('get','/health');R.health=ok(s===200&&j.ok&&j.org==='org_main',s+JSON.stringify(j));
[s,j]=await O('get','/me');R.me=ok(s===200&&j.role==='owner'&&j.orgs.length===1&&j.orgs[0].name==='T Vaughan Ltd',JSON.stringify(j));
[s,j]=await O('get','/projects');R.projects=ok(j.items&&j.items.length===2,JSON.stringify(j));
[s,j]=await O('get','/workflows');R.workflows=ok(j.workflows&&j.workflows.length===8&&j.workflows.find(w=>w.id==='wf_snag').version===2&&j.superseded.some(w=>w.id==='wf_snag'&&w.version===1),s);
[s,j]=await O('get','/me',null,{'x-org-id':'org_other'});R.otherOrg=ok(s===403,s);
[s,j]=await O('post','/records',{type:'snag',title:'Cracked kerb at gate 2',project_id:'p1'},{'idempotency-key':'k1'});const snag=j;R.create=ok(s===201&&j.ref==='SN-0001'&&j.state==='open',s+JSON.stringify(j));
[s,j]=await O('post','/records',{type:'snag',title:'Cracked kerb at gate 2',project_id:'p1'},{'idempotency-key':'k1'});R.idempotent=ok(s===200&&j.id===snag.id,s+JSON.stringify(j).slice(0,100));
[s,j]=await O('post','/records',{type:'snag',title:'x',project_id:'nope'});R.badProject=ok(s===400,s);
[s,j]=await O('post','/records',{type:'banana',title:'x'});R.badType=ok(s===400,s);
[s,j]=await O('patch','/records/'+snag.id,{data:{location:'Gate 2'}});R.needVersion=ok(s===428,s);
[s,j]=await O('patch','/records/'+snag.id,{data:{location:'Gate 2'}},{'if-match':'1'});R.edit=ok(s===200&&j.version===2&&j.data.location==='Gate 2',s);
[s,j]=await O('patch','/records/'+snag.id,{data:{location:'Gate 3'}},{'if-match':'1'});R.conflict=ok(s===409&&j.current&&j.current.version===2,s);
[s,j]=await O('post','/records/'+snag.id+'/transition',{action:'close'});R.badStep=ok(s===409,s);
[s,j]=await O('post','/records/'+snag.id+'/transition',{action:'assign'});R.assignNeedsPerson=ok(s===403&&j.error.message.includes('someone assigned'),s+JSON.stringify(j));
[s,j]=await O('get','/records/'+snag.id);[s,j]=await O('patch','/records/'+snag.id,{assignee_id:'groundworks-sub',data:{sev:'Major'}},{'if-match':String(j.version)});
for(const a of ['assign','accept','start'])await O('post','/records/'+snag.id+'/transition',{action:a});
[s,j]=await O('post','/records/'+snag.id+'/transition',{action:'submit'});R.submit=ok(s===200&&j.state==='reviewed'&&j.state_label==='Ready for review',s+JSON.stringify(j).slice(0,200));
[s,j]=await O('get','/records/'+snag.id+'/actions');const close=(j.actions||[]).find(a=>a.action==='close');R.closeBlocked=ok(close&&!close.allowed&&close.blocked_by.join().includes('After or Approved photo'),JSON.stringify(j));
[s,j]=await O('post','/records/'+snag.id+'/transition',{action:'reject_fix'});R.noteNeeded=ok(s===400&&j.error.code==='note_required',s);
// separation of duties with a supervisor
const sup=await mk('member','sup');const cs=await sign(sup);const S=call(cs);
[s,j]=await S('get','/me');R.supRole=ok(j.role==='supervisor',JSON.stringify(j));
[s,j]=await S('post','/records',{type:'ncr',title:'Cover to rebar short',project_id:'p1'});const ncr=j;R.supCreate=ok(s===201&&j.ref==='NCR-0001',s);
for(const a of ['investigate','plan_action'])await S('post','/records/'+ncr.id+'/transition',{action:a});
[s,j]=await S('post','/records/'+ncr.id+'/transition',{action:'verify'});R.supCannotVerifyOwn=ok(s===403,s+JSON.stringify(j));
[s,j]=await S('post','/records',{type:'po',title:'Concrete C32/40'});const po=j;[s,j]=await S('post','/records/'+po.id+'/transition',{action:'submit'});[s,j]=await O('post','/records/'+po.id+'/transition',{action:'review'});[s,j]=await S('post','/records/'+po.id+'/transition',{action:'approve'});R.supCannotApprovePO=ok(s===403,s);
// operative
const op=await mk('crew','op');const co=await sign(op);const OP=call(co);
[s,j]=await OP('post','/records',{type:'snag',title:'Loose handrail'});R.opSnag=ok(s===201,s);
[s,j]=await OP('post','/records',{type:'permit',title:'Hot works'});R.opNoPermit=ok(s===403,s);
[s,j]=await OP('patch','/records/'+snag.id,{data:{after_photo:'x'}},{'if-match':'3'});R.opEditOwnersSnagAllowed=ok(s===200||s===409,s);
// after photo then close by supervisor (not the submitter)
[s,j]=await O('get','/records/'+snag.id);await O('patch','/records/'+snag.id,{data:{after:['blob_1']}},{'if-match':String(j.version)});
[s,j]=await S('post','/records/'+snag.id+'/transition',{action:'close'});R.supClose=ok(s===200&&j.state==='closed',s+JSON.stringify(j).slice(0,200));
[s,j]=await O('post','/records/'+snag.id+'/transition',{action:'archive'});R.archive=ok(s===200&&j.state==='archived',s);
[s,j]=await O('patch','/records/'+snag.id,{data:{x:1}},{'if-match':String(j.version)});R.finalLocked=ok(s===409&&j.error.code==='locked',s);
// override
[s,j]=await O('post','/records',{type:'permit',title:'Excavation permit'});const pt=j;
[s,j]=await S('post','/records/'+pt.id+'/transition',{to:'live',override:true,note:'urgent repair'});R.supNoOverride=ok(s===403,s);
[s,j]=await O('post','/records/'+pt.id+'/transition',{to:'live',override:true,note:'short'});R.overrideReason=ok(s===400,s);
[s,j]=await O('post','/records/'+pt.id+'/transition',{to:'live',override:true,note:'Burst main – emergency excavation'});R.override=ok(s===200&&j.state==='live',s);
// links, list, paging, history, audit, events
[s,j]=await O('post','/links',{from:ncr.id,to:snag.id,relation:'caused_by'});R.link=ok(s===201,s);
[s,j]=await O('get','/records/'+snag.id);R.linkIn=ok(j.links&&j.links.length===1&&j.links[0].dir==='in',JSON.stringify(j.links));
[s,j]=await O('get','/records?limit=2');R.page1=ok(j.items.length===2&&j.next_cursor,JSON.stringify(j).slice(0,200));
const c1=j.next_cursor;[s,j]=await O('get','/records?limit=2&cursor='+encodeURIComponent(c1));R.page2=ok(j.items.length===2,JSON.stringify(j).slice(0,200));
[s,j]=await O('get','/records?type=snag&state=archived');R.filter=ok(j.items.length===1,j.items.length);
[s,j]=await O('get','/records/'+snag.id+'/history');R.history=ok(j.steps.length===7&&j.versions.length>=3,JSON.stringify(j).slice(0,300));
[s,j]=await O('get','/audit/verify');R.auditChain=ok(j.intact&&j.entries>=10,JSON.stringify(j));
[s,j]=await S('get','/audit/verify');R.auditAdminOnly=ok(s===403,s);
[s,j]=await O('get','/events?after=0');R.events=ok(j.items.length>=10,j.items&&j.items.length);
// old app untouched
const [s2]=await J(await own.request.get(U+'/api/me'));R.oldApi=ok(s2===200,s2);
}catch(e){R.EXC=String(e.stack||e).slice(0,400)}
console.log(JSON.stringify(R,null,1));await b.close();})();
