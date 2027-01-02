// Actions & snags: create an action from the form, it lands in Open with its priority, assignee, due date and project;
// filters (overdue, high priority, assigned to me); status change to In progress and Closed records who closed it;
// kept after a reload; Excel export; deleting removes it.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const own=await b.newContext({viewport:{width:1366,height:900},acceptDownloads:true});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
try{
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('actions')});await pg.waitForTimeout(1200);
 const mk=async(t,p,due,who)=>{await pg.click('[data-act="newAction"]');await pg.waitForTimeout(500);await pg.fill('#as_t',t);await pg.selectOption('#as_p',p);if(due)await pg.fill('#as_due',due);if(who)await pg.fill('#as_a',who);await pg.click('[data-act="saveAction"]');await pg.waitForTimeout(900)};
 const meName=await pg.evaluate(()=>me());
 await mk('Fix loose handrail level 2','High','2020-01-10',meName);
 await mk('Clean drainage channel','Low','2099-12-31','Groundworks Ltd');
 const A=await pg.evaluate(()=>Object.values(Store.actions).map(a=>({t:a.title,p:a.priority,s:a.status,d:a.due,a:a.assignee,pr:a.projectId,id:a.id})));
 const h=A.find(a=>/handrail/.test(a.t)),c=A.find(a=>/drainage/.test(a.t));
 ck('new actions are saved in Open with their details',h&&c&&h.s==='open'&&h.p==='High'&&h.d==='2020-01-10'&&h.a===meName&&!!h.pr&&c.p==='Low',A);
 let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('the board shows them',/Fix loose handrail level 2/.test(tx)&&/Clean drainage channel/.test(tx)&&/overdue/.test(tx),tx.slice(0,800));
 const f=async k=>{await pg.click(`[data-act="afilt"][data-f="${k}"]`);await pg.waitForTimeout(500);return pg.evaluate(()=>document.querySelector('#main').innerText)};
 tx=await f('overdue');ck('Overdue shows only the late action',/handrail/.test(tx)&&!/drainage/.test(tx),tx.slice(0,600));
 tx=await f('high');ck('High priority shows only the high one',/handrail/.test(tx)&&!/drainage/.test(tx));
 tx=await f('mine');ck('Assigned to me shows only mine',/handrail/.test(tx)&&!/drainage/.test(tx));
 tx=await f('all');ck('All shows both',/handrail/.test(tx)&&/drainage/.test(tx));
 await pg.evaluate(id=>setActStatus(Store.actions[id],'progress'),h.id);await pg.waitForTimeout(700);ck('an action moves to In progress',await pg.evaluate(id=>Store.actions[id].status==='progress',h.id));
 await pg.click(`[data-act="editAction"][data-id="${h.id}"]`);await pg.waitForTimeout(600);await pg.click('#as_st [data-v="closed"]');await pg.click('[data-act="saveAction"]');await pg.waitForTimeout(900);
 const cl=await pg.evaluate(id=>Store.actions[id],h.id);ck('closing from the form records when and who',cl.status==='closed'&&cl.closedAt>0&&cl.closedBy===meName,cl);
 await pg.reload();await pg.waitForTimeout(6500);ck('actions are kept after a reload',await pg.evaluate(([a,b])=>Store.actions[a]&&Store.actions[a].status==='closed'&&!!Store.actions[b],[h.id,c.id]));
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('actions')});await pg.waitForTimeout(1000);
 await pg.evaluate(()=>{window.__dl=null;const _d=window.download;window.download=function(n,d,m){window.__dl={n,size:d&&d.size,m};}});await pg.click('[data-act="exportActsX"]');await pg.waitForTimeout(4000);const dl=await pg.evaluate(()=>window.__dl);ck('actions export to Excel',dl&&/\.xlsx$/.test(dl.n)&&dl.size>1000,dl);
 await pg.click(`[data-act="editAction"][data-id="${c.id}"]`);await pg.waitForTimeout(600);pg.once('dialog',d=>d.accept());await pg.click(`[data-act="delAction"][data-id="${c.id}"]`);await pg.waitForTimeout(900);
 const gone=await pg.evaluate(id=>!Store.actions[id],c.id);if(!gone){const sh=await pg.$('.sheet [data-act*="del"], .sheet .danger');if(sh)await sh.click();await pg.waitForTimeout(800)}
 ck('deleting removes it',await pg.evaluate(id=>!Store.actions[id],c.id));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
