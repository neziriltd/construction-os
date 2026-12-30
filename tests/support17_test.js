// Ownership Phase 17: support tickets live in the shared records table – more than 2,000 are all kept, the inbox pages,
// searches and filters on the server, replies change the status and are in the activity log.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const N=2050;for(let i=0;i<N;i+=50){await Promise.all(Array.from({length:Math.min(50,N-i)},(_,k)=>O('post','/api/support',{subject:'Ticket '+(i+k)+(i+k===1234?' zebra-crossing':''),msg:'Help number '+(i+k),cat:(i+k)%10===0?'Urgent – work has stopped':'How do I…'})))}
 let [s,r]=await O('get','/api/support/inbox');
 ck('all '+N+' tickets are kept (no 2,000 limit)',s===200&&r.total===N&&r.counts.total===N&&r.counts.open===N,{s,t:r.total,c:r.counts});
 ck('the first page holds 200, newest first',r.tickets.length===200&&r.tickets[0].updated>=r.tickets[199].updated);
 const [,p2]=await O('get','/api/support/inbox?offset=200');ck('the next page is different tickets',p2.tickets.length===200&&!p2.tickets.some(t=>r.tickets.some(x=>x.id===t.id)));
 const [,last]=await O('get','/api/support/inbox?offset=2000&limit=500');ck('the last page reaches the oldest',last.tickets.length===50&&last.tickets.some(t=>t.subject==='Ticket 0'),last.tickets.length);
 const [,q]=await O('get','/api/support/inbox?q=zebra');ck('search finds one ticket by its words',q.total===1&&q.tickets[0].subject==='Ticket 1234 zebra-crossing',q.total);
 const [,pc]=await O('get','/api/support/inbox?q=100%25');ck('a % in a search is taken literally',pc.total===0,pc.total);
 const t=q.tickets[0];[s,r]=await O('post','/api/support/inbox',{id:t.id,msg:'Here is how'});
 ck('a reply answers the ticket',s===200&&r.ticket.status==='Answered'&&r.ticket.thread.length===2);
 const [,a]=await O('get','/api/support/inbox?status=Answered');ck('filter by status',a.total===1&&a.counts.answered===1&&a.counts.open===N-1,{t:a.total,c:a.counts});
 [s,r]=await O('post','/api/support',{id:t.id,msg:'Thanks, one more thing'});ck('the customer writing back re-opens it on the same ticket',r.ticket&&r.ticket.id===t.id&&r.ticket.status==='Open'&&r.ticket.thread.length===3);
 ck('an unknown ticket is not found',(await O('post','/api/support/inbox',{id:'nope',msg:'x'}))[0]===404);
 const [,mine]=await O('get','/api/support');ck('the customer screen still lists their conversations',Array.isArray(mine.tickets)&&mine.tickets.length===200&&mine.via==='self');
 const pp=(await O('get','/api/people'))[1];ck('answering is in the activity log',/answered a support ticket/.test(JSON.stringify(pp.audit||[])));
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('supinbox')});await pg.waitForTimeout(3000);let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the inbox shows every ticket counted and a way to see more',/2,050 in all/.test(tx)&&/Showing 200 of 2,050/.test(tx)&&/Show the next 200/.test(tx),tx.slice(0,600));
 await pg.click('[data-act="siMore"]');await pg.waitForTimeout(2000);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('show more adds the next 200',/Showing 400 of 2,050/.test(tx),tx.slice(0,400));
 await pg.fill('#si_q','zebra');await pg.click('[data-act="siSearch"]');await pg.waitForTimeout(2000);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('search on the screen',/Showing 1 of 1 matching/.test(tx)&&/zebra-crossing/.test(tx),tx.slice(0,400));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
