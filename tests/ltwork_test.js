// LifeTrace phase 3: universal work activities – any type, linked to location, parent and the next recurring activity.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);const W=ms=>p.waitForTimeout(ms);
try{
const pid=await p.evaluate(async()=>{const P=(Store.c().projects||[]).filter(x=>!x.archived);const pid=P[0].id;LS.set('proj',pid);const c=clone(Store.c());
 c.locs=[{id:'lcR',pid,parent:'',kind:'road',name:'A12',ch0:0,ch1:5000},{id:'lcS',pid,parent:'lcR',kind:'section',name:'Section 2',ch0:1000,ch1:2000},{id:'lcP',pid,parent:'lcS',kind:'chainage',name:'Culvert C4',ch0:1250},{id:'lcB',pid,parent:'',kind:'building',name:'Block A'}];
 c.lcTpl={[pid]:'highway'};await Store.putCfg(c);return pid});
ck('the work activities register exists in the LifeTrace group',await p.evaluate(()=>REG.wact&&REG.wact.g==='LifeTrace'&&REG.wact.pre==='WA'&&REG.wact.f.some(f=>f.k==='recur')));
await p.evaluate(()=>{S.reg='wact';go('register')});await W(500);
ck('the register opens',/Work activities/.test(await p.evaluate(()=>document.querySelector('#main').textContent)));
const mk=(ref,v,status)=>p.evaluate(async({pid,ref,v,status})=>{const x={id:uid(),type:'wact',ref,status:status||'Planned',projectId:pid,createdAt:Date.now(),by:me(),v};await Store.put('reg',x);await new Promise(r=>setTimeout(r,150));return x.id},{pid,ref,v,status});
const a1=await mk('WA-001',{title:'Replace culvert headwall',atype:'Replacement',trade:'Civils',loc:'Ch 1+250',start:'2027-01-31',end:'2027-01-31',recur:'Monthly',mode:'Planned'});
let L=await p.evaluate(id=>lkOf('reg:'+id),a1);ck('an activity at Ch 1+250 is linked to the deepest location there – Culvert C4',L.includes('loc:lcP'),L);
const a2=await mk('WA-002',{title:'Install fire doors',atype:'Installation',trade:'Carpentry',loc:'Block A'});
L=await p.evaluate(id=>lkOf('reg:'+id),a2);ck('an activity naming Block A is linked to that building',L.includes('loc:lcB'),L);
const a3=await mk('WA-003',{title:'Backfill behind headwall',atype:'New work',parent:'wa-001',loc:'Section 2'});
L=await p.evaluate(id=>lkOf('reg:'+id),a3);ck('a sub-activity is linked to its parent WA-001 and to Section 2',L.includes('reg:'+a1)&&L.includes('loc:lcS'),L);
// close the monthly activity: the next one is planned a month later, linked both ways
await p.evaluate(async id=>{const x=clone(Store.reg[id]);x.status='Closed';await Store.put('reg',x);await new Promise(r=>setTimeout(r,300))},a1);
let nx=await p.evaluate(id=>{const x=Store.reg[id];const n=x.nextId&&Store.reg[x.nextId];return n?{ref:n.ref,st:n.status,start:n.v.start,prev:n.prevId,links:lkOf('reg:'+n.id)}:null},a1);
ck('closing a monthly activity plans the next one on 28 Feb (end of month kept), as WA-004',nx&&nx.ref==='WA-004'&&nx.st==='Planned'&&nx.start==='2027-02-28'&&nx.prev===a1,nx);
ck('the next activity is linked to the one before it and to Culvert C4',nx&&nx.links.includes('reg:'+a1)&&nx.links.includes('loc:lcP'),nx);
await p.evaluate(async id=>{const x=clone(Store.reg[id]);x.v.notes='closed again';await Store.put('reg',x);await new Promise(r=>setTimeout(r,300))},a1);
ck('saving the closed activity again does not plan a second repeat',await p.evaluate(()=>Object.values(Store.reg).filter(x=>x.type==='wact').length)===4);
ck('a one-off activity that closes plans nothing',await p.evaluate(async id=>{const x=clone(Store.reg[id]);x.status='Closed';await Store.put('reg',x);await new Promise(r=>setTimeout(r,300));return !Store.reg[id].nextId&&Object.values(Store.reg).filter(x=>x.type==='wact').length===4},a2));
ck('date shifts: 31 Jan + 1 month = 28 Feb; 10 Jan + 1 week = 17 Jan; 29 Feb 2028 + 1 year = 28 Feb 2029',await p.evaluate(()=>ltShiftDate('2027-01-31',[1,0])==='2027-02-28'&&ltShiftDate('2027-01-10',[0,7])==='2027-01-17'&&ltShiftDate('2028-02-29',[12,0])==='2029-02-28'));
await p.reload();await W(7000);
const kept=await p.evaluate(id=>{const x=Store.reg[id];return x&&{next:!!x.nextId,links:lkOf('reg:'+id).length}},a1);
ck('after reloading, the activity, its repeat and its links are kept',kept&&kept.next&&kept.links>=3,kept);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
