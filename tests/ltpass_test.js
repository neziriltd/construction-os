// LifeTrace phase 4: one passport engine for work, assets and locations – sections, location roll-up, numbers, audit.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);const W=ms=>p.waitForTimeout(ms);
try{
const ids=await p.evaluate(async()=>{const P=(Store.c().projects||[]).filter(x=>!x.archived);const pid=P[0].id;LS.set('proj',pid);const c=clone(Store.c());
 c.locs=[{id:'lcB',pid,parent:'',kind:'building',name:'Block A'},{id:'lcF',pid,parent:'lcB',kind:'floor',name:'Level 1'},{id:'lcR',pid,parent:'lcF',kind:'room',name:'Plant room'}];await Store.putCfg(c);
 const mk=async(type,ref,v,st)=>{const x={id:uid(),type,ref,status:st||(REG[type].st||['Open'])[0],projectId:pid,createdAt:Date.now(),by:me(),v};await Store.put('reg',x);await new Promise(r=>setTimeout(r,120));return x.id};
 const wa=await mk('wact','WA-001',{title:'Install AHU-03',atype:'Installation',trade:'Mechanical',org:'Northside M&E',loc:'Plant room'});
 const as=await mk('assets','AS-001',{title:'Air handling unit AHU-03'});
 const it=await mk('itp','ITP-001',{title:'AHU installation ITP'});
 const mt=await mk('mat','MA-001',{title:'AHU-03 submittal'});
 const cm=await mk('comm','CM-001',{title:'AHU-03 commissioning'});
 await lkAdd('reg:'+wa,'reg:'+as);await lkAdd('reg:'+wa,'reg:'+it);await lkAdd('reg:'+wa,'reg:'+mt);await lkAdd('reg:'+as,'reg:'+cm);
 return {pid,wa,as,it,mt,cm}});
const pass=ref=>p.evaluate(async ref=>{ltPassport(ref);await new Promise(r=>setTimeout(r,200));const s=document.querySelector('.ltp');const h=[...s.querySelectorAll('h3')].map(x=>x.textContent.trim());return {h2:s.querySelector('h2').textContent,h,t:s.textContent}},ref);
let r=await pass('reg:'+ids.wa);
ck('a work activity opens as a "Work activity passport"',/Work activity passport/.test(r.h2),r.h2);
ck('an inspection activity is an inspection passport, a repair a repair passport',await p.evaluate(()=>{const x={id:'t1',type:'wact',v:{atype:'Inspection'}};Store.reg.t1=x;const a=ltPassType('reg:t1');x.v.atype='Repair';const b=ltPassType('reg:t1');delete Store.reg.t1;return a==='Inspection passport'&&b==='Repair passport'}));
ck('its links land in the right sections: quality (ITP), procurement (material), lifecycle asset…',r.h.some(h=>/Quality/.test(h))&&r.h.some(h=>/Procurement/.test(h))&&r.h.some(h=>/Locations/.test(h)),r.h);
ck('identification shows the reference, trade and organisation',/WA-001/.test(r.t)&&/Mechanical/.test(r.t)&&/Northside M&E/.test(r.t),r.t.slice(0,400));
ck('empty sections are not shown',!r.h.some(h=>/HSEQ|Evidence/.test(h)),r.h);
r=await pass('reg:'+ids.as);ck('an asset opens as an "Asset passport" with commissioning under handover',/Asset passport/.test(r.h2)&&r.h.some(h=>/Handover/.test(h)),r);
r=await pass('loc:lcB');
ck('a building passport gathers the work linked to the plant room inside it',/Building passport/.test(r.h2)&&/Install AHU-03/.test(r.t)&&/at .*Plant room/.test(r.t),r.t.slice(0,500));
ck('and lists the floor and room inside it under locations',r.h.some(h=>/Locations/.test(h))&&/Level 1/.test(r.t),r.h);
// passport numbers: issued once, never reused, kept
const no=await p.evaluate(async ids=>{const a=await ltIssue('reg:'+ids.wa);const a2=await ltIssue('reg:'+ids.wa);const b=await ltIssue('loc:lcB');return [a,a2,b]},ids);
ck('passport numbers: PP-000001 then PP-000002, and issuing twice gives the same number',no[0]==='PP-000001'&&no[1]==='PP-000001'&&no[2]==='PP-000002',no);
// status history is append-only
const h=await p.evaluate(async id=>{for(const st of ['Assigned','In progress','Submitted']){const x=clone(Store.reg[id]);x.status=st;await Store.put('reg',x);await new Promise(r=>setTimeout(r,100))}return Store.reg[id].hist.map(x=>x.what)},ids.wa);
ck('every status change is kept in order',JSON.stringify(h)===JSON.stringify(['Status: Planned','Status: Planned → Assigned','Status: Assigned → In progress','Status: In progress → Submitted']),h);
r=await pass('reg:'+ids.wa);ck('the audit shows the passport number, links and status changes',/PP-000001 issued/.test(r.t)&&/In progress → Submitted/.test(r.t)&&/Linked/.test(r.t),r.t.slice(-600));
// the LifeTrace page and the links panel
await p.evaluate(()=>{closeSheet();S.ltq='';go('lifetrace')});await W(400);
let t=await p.evaluate(()=>document.querySelector('#main').textContent);ck('the LifeTrace page lists the 2 passports issued',/Passports issued\s*2/.test(t)&&/PP-000002/.test(t),t.slice(0,400));
await p.evaluate(()=>{const i=document.getElementById('lt_q');i.value='ahu-03';i.dispatchEvent(new Event('input',{bubbles:true}))});await W(700);
t=await p.evaluate(()=>document.querySelector('#main').textContent);ck('search finds the activity and the asset by name',/Install AHU-03/.test(t)&&/Air handling unit AHU-03/.test(t),t.slice(0,600));
const btn=await p.evaluate(async id=>{lkSet('reg:'+id,'view');lkPanel();await new Promise(r=>setTimeout(r,150));return !!document.querySelector('#lkp [data-act="ltpFrom"]')},ids.as);
ck('the links panel has a Passport button',btn);
ck('the page is in the menu',await p.evaluate(()=>SEC_ADD.some(x=>x[0]==='lifetrace')&&!!APPS.lifetrace));
await p.reload();await W(7000);ck('after reloading, passport numbers and history are kept',await p.evaluate(id=>ltPassNo('reg:'+id)==='PP-000001'&&Store.reg[id].hist.length===4,ids.wa));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
