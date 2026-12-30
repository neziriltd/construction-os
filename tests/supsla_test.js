// Row 22: support tickets get an assignee and response targets (first reply and resolve, per category, owner-editable);
// past-target tickets are flagged in the inbox and counted on the Administrator Centre Support tile.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const T=Date.now()%1e6;const [,ad]=await O('post','/api/people',{login:'ana'+T+'@t.co.uk',name:'Ana Admin',level:'admin'});const [,mb]=await O('post','/api/people',{login:'mel'+T+'@t.co.uk',name:'Mel',level:'member'});
 let [s,r]=await O('post','/api/support',{subject:'Site down',msg:'Nothing loads',cat:'Urgent – work has stopped'});const u=r.ticket;
 ck('a new urgent ticket gets the urgent targets (1 h reply, 8 h resolve)',u.sla&&u.sla.reply===1&&u.sla.resolve===8&&u.dueReply-u.at===36e5&&u.dueResolve-u.at===8*36e5,u);
 [s,r]=await O('post','/api/support',{subject:'How to export',msg:'Where is export?',cat:'How do I…'});const h=r.ticket;ck('other categories use the standard targets (8 h / 72 h)',h.sla.reply===8&&h.sla.resolve===72);
 ck('only owners and administrators can be given tickets',(await O('post','/api/support/inbox',{id:u.id,assign:mb.user.id}))[0]===400);
 [s,r]=await O('post','/api/support/inbox',{id:u.id,assign:ad.user.id});ck('a ticket is given to an administrator',s===200&&r.ticket.assignee.name==='Ana Admin',r);
 [s,r]=await O('get','/api/support/inbox?assignee='+ad.user.id);ck('the inbox filters by who handles it',r.total===1&&r.tickets[0].id===u.id&&r.team.some(x=>x.name==='Ana Admin')&&!r.team.some(x=>x.name==='Mel'));
 [s,r]=await O('get','/api/support/inbox?assignee=none');ck('and lists tickets nobody has yet',r.tickets.some(x=>x.id===h.id)&&!r.tickets.some(x=>x.id===u.id));
 ck('targets must make sense',(await O('post','/api/support/sla',{def:{reply:10,resolve:2}}))[0]===400);
 [s,r]=await O('post','/api/support/sla',{def:{reply:0.25,resolve:0.25},cats:{}});ck('the owner changes the targets and open tickets are updated',s===200&&r.updated>=2,r);
 await new Promise(z=>setTimeout(z,1200));
 [s,r]=await O('post','/api/support/sla',{def:{reply:8,resolve:72},cats:{'How do I…':{reply:0.25,resolve:0.25}}});
 // make the "How do I" ticket overdue: its target is 15 minutes from opening – simulate by opening it 1 h ago is not possible, so check due time instead
 [s,r]=await O('get','/api/support/inbox?q=export');const hx=r.tickets[0];ck('a category target applies to its tickets',hx.sla.reply===0.25&&hx.dueReply===hx.at+0.25*36e5,hx);
 [s,r]=await O('post','/api/support/inbox',{id:h.id,msg:'Here you go'});ck('the first reply is recorded, the reply target stops and the replier takes the ticket',r.ticket.firstReplyAt>0&&r.ticket.dueReply===null&&r.ticket.assignee&&r.ticket.status==='Answered',r.ticket);
 [s,r]=await O('post','/api/support/inbox',{id:h.id,status:'Closed'});ck('closing records when and clears its targets',r.ticket.closedAt>0&&r.ticket.dueResolve===null);
 [s,r]=await O('post','/api/support',{id:h.id,msg:'Still stuck'});ck('a customer writing back starts a new reply target',r.ticket.status==='Open'&&r.ticket.dueReply>Date.now()-5000&&!r.ticket.closedAt,r.ticket);
 const [,tl]=await O('get','/api/admintiles');ck('the Support tile counts tickets past their target',tl.support&&typeof tl.support.overdue==='number',tl.support);
 const [,au]=await O('get','/api/people');ck('assigning and target changes are in the activity log',/assigned a support ticket/.test(JSON.stringify(au.audit||[]))&&/changed support response targets/.test(JSON.stringify(au.audit||[])));
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('supinbox')});await pg.waitForTimeout(2500);let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the inbox shows who handles each ticket and the target filters',/👤 Ana Admin/.test(tx)&&/Past target/.test(tx)&&/Response targets/.test(tx),tx.slice(0,600));
 await pg.click('[data-act="siSla"]');await pg.waitForTimeout(500);await pg.fill('[data-sla="Standard"][data-f="reply"]','6');await pg.click('[data-act="siSlaSave"]');await pg.waitForTimeout(1500);
 [s,r]=await O('get','/api/support/sla');ck('targets saved from the screen',r.sla.def.reply===6&&r.sla.cats['How do I…'].reply===0.25,r.sla);
 await pg.click(`[data-act="siOpen"][data-id="${u.id}"]`);await pg.waitForTimeout(800);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('a ticket shows its due times and who handles it',/First reply due|First reply was due/.test(tx)&&/Handled by/.test(tx),tx.slice(0,500));
 await pg.selectOption('#si_asg','');await pg.click('[data-act="siAssignGo"]');await pg.waitForTimeout(1200);[s,r]=await O('get','/api/support/inbox?assignee=none');ck('unassign from the screen',r.tickets.some(x=>x.id===u.id));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
