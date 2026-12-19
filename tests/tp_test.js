const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
try{
 const own=await b.newContext({viewport:{width:1280,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
 const user=async(lv,nm)=>{const [,j]=await J(await own.request.post(U+'/api/people',{data:{login:nm+'@test.co.uk',name:nm,level:lv}}));const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:nm+'@test.co.uk',password:j.password||(j.user&&j.user.password)||j.pw}});await c.request.post(U+'/api/password',{data:{password:'Str0ng-Pass-2026!'}});return c};
 const cr=await user('crew','cy');
 const p=await own.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept('Too expensive'));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 const docs=async()=>(await J(await own.request.get(U+'/api/all')))[1].docs;
 await p.evaluate(()=>{QT_R={rows:[],by:[{q:{id:'q1',n:'C32/40 concrete',unit:'m³',rate:110,cat:'Concrete'},v:12.5,n:2,dr:{'GA-01':10,'GA-02':2.5}}],unassigned:0,noScale:0,at:Date.now()};S.view='takeoff';render(true)});await p.waitForTimeout(400);
 R.btn=await p.evaluate(()=>!!document.getElementById('tp_btn'));
 await p.evaluate(()=>H.tpOpen());await p.fill('#tp_w','10');await p.evaluate(()=>document.getElementById('tp_w').oninput({target:document.getElementById('tp_w')}));await p.fill('#tp_d','2027-01-20');await p.fill('#tp_s','Acme Concrete');
 await p.evaluate(()=>H.tpGo());await p.waitForTimeout(2000);
 let D=await docs();const mr=Object.entries(D).find(([k,v])=>v&&v.type==='matreq');R.mr=mr?mr[1].ref+' '+mr[1].status+' '+mr[1].v.qty+' trace '+JSON.stringify(mr[1].trace.drawings):'none';const mrPath=mr&&mr[0];
 // crew cannot approve, nobody can order before approval
 R.crewApprove=(await cr.request.post(U+'/api/doc',{data:{path:mrPath,data:Object.assign({},mr[1],{status:'Approved',updatedAt:Date.now()})}})).status();
 R.orderEarly=(await own.request.post(U+'/api/doc',{data:{path:mrPath,data:Object.assign({},mr[1],{status:'Ordered',updatedAt:Date.now()})}})).status();
 const mid=mrPath.split('/')[1];await p.evaluate(id=>{regSheet('matreq',id)},mid);await p.waitForTimeout(300);R.approveBtn=await p.evaluate(()=>!!document.querySelector('[data-act=tpApprove]'));
 await p.evaluate(id=>H.tpApprove({dataset:{id}}),mid);await p.waitForTimeout(2000);D=await docs();R.approvedBy=D[mrPath].status+' by '+D[mrPath].approvedBy;
 await p.evaluate(id=>{closeSheet();regSheet('matreq',id)},mid);await p.waitForTimeout(300);R.poBtn=await p.evaluate(()=>!!document.querySelector('[data-act=tpPO]'));
 await p.evaluate(()=>document.querySelector('[data-act=tpPO]').click());await p.waitForTimeout(2500);D=await docs();
 const po=Object.entries(D).find(([k,v])=>v&&v.type==='po');R.po=po?po[1].ref+' '+po[1].status+' £'+po[1].v.value+' '+po[1].v.supplier:'none';R.mrAfter=D[mrPath].status;
 R.sendEarly=(await own.request.post(U+'/api/doc',{data:{path:po[0],data:Object.assign({},po[1],{status:'Sent to supplier',updatedAt:Date.now()})}})).status();
 const pid=po[0].split('/')[1];await p.evaluate(id=>{closeSheet();H.tpApprove({dataset:{id}})},pid);await p.waitForTimeout(3000);D=await docs();
 const cost=Object.values(D).filter(v=>v&&v.code==='MAT');R.committed=cost.map(c=>c.committed+'/'+c.actual).join(',');R.poApproved=D[po[0]].status+' by '+D[po[0]].approvedBy;
 // goods received in two parts
 await p.evaluate(id=>{closeSheet();H.tpGRN({dataset:{id}})},pid);await p.fill('[data-grq="0"]','10');await p.fill('#gr_dn','DN-1');await p.evaluate(id=>H.tpGRNok({dataset:{id}}),pid);await p.waitForTimeout(2500);
 D=await docs();R.part=D[po[0]].status+' stock '+Object.values(D).filter(v=>v&&v.type==='stock').map(s=>s.v.qty).join(',');
 await p.evaluate(id=>{H.tpGRN({dataset:{id}})},pid);await p.evaluate(id=>H.tpGRNok({dataset:{id}}),pid);await p.waitForTimeout(3000);
 D=await docs();R.done=D[po[0]].status+' stock '+Object.values(D).filter(v=>v&&v.type==='stock').map(s=>s.v.qty).join(',')+' deliveries '+Object.values(D).filter(v=>v&&v.type==='deliv').length+' mr '+D[mrPath].status+' cost '+Object.values(D).filter(v=>v&&v.code==='MAT').map(c=>c.committed+'/'+c.actual).join(',');
 R.check=(R.btn&&/Requested 13.75 m³/.test(R.mr)&&/GA-01/.test(R.mr)&&R.crewApprove===403&&R.orderEarly===403&&R.approveBtn&&/^Approved by /.test(R.approvedBy)&&R.poBtn&&/Awaiting approval £1512.5 Acme Concrete/.test(R.po)&&R.mrAfter==='Ordered'&&R.sendEarly===403&&R.committed==='1512.5/0'&&/^Approved by/.test(R.poApproved)&&/^Part delivered stock 10$/.test(R.part)&&/^Delivered stock 13.75 deliveries 2 mr Delivered cost 1512.5\/1512.5$/.test(R.done))?'ok':'FAIL';
}catch(e){R.EXC=e.message.slice(0,300)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
