const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();
const mk=async()=>{const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});return {c,p}};
try{
 const A=await mk();await A.p.evaluate(async()=>{await Store.put('reg',{id:'cf1',type:'rfi',ref:'RFI-900',status:'Open',projectId:Store.c().projects[0].id,v:{title:'Original title',desc:'x'}})});await A.p.waitForTimeout(2500);
 const B=await mk();await B.p.waitForTimeout(1000);R.bSees=await B.p.evaluate(()=>Store.reg.cf1&&Store.reg.cf1.v.title);
 // A goes offline and edits
 await A.c.setOffline(true);await A.p.evaluate(async()=>{const x=clone(Store.reg.cf1);x.v=Object.assign({},x.v,{title:'Title from A (offline)'});await Store.put('reg',x)});await A.p.waitForTimeout(800);
 R.outboxBase=await A.p.evaluate(()=>{const e=OUT.get('reg/cf1');return e?typeof e.base+':'+(e.base>0):'none'});
 // B edits online
 await B.p.evaluate(async()=>{const x=clone(Store.reg.cf1);x.v=Object.assign({},x.v,{title:'Title from B',desc:'changed by B'});await Store.put('reg',x)});await B.p.waitForTimeout(2500);
 // A back online
 await A.c.setOffline(false);await A.p.evaluate(()=>{lastFail=0;flushOut()});await A.p.waitForTimeout(5000);
 R.server=(await (await A.c.request.get('http://localhost:8796/api/all')).json()).docs['reg/cf1'].v.title;
 R.conflicts=await A.p.evaluate(()=>CFX.CF().length);R.badge=await A.p.evaluate(()=>{const b=document.getElementById('cfBadge');return b?b.textContent:'none'});R.aShows=await A.p.evaluate(()=>Store.reg.cf1.v.title);
 await A.p.evaluate(()=>H.cfOpen());R.sheet=await A.p.evaluate(()=>{const t=document.querySelector('#sheet').innerText;return ['My version','Their version','Title from A (offline)','Title from B','Keep both'].map(k=>k+':'+(t.includes(k)?'Y':'N')).join(' ')});
 await A.p.evaluate(()=>document.querySelector('[data-act=cfBoth]').click());await A.p.waitForTimeout(2500);
 const docs=(await (await A.c.request.get('http://localhost:8796/api/all')).json()).docs;R.after=Object.values(docs).filter(d=>d&&d.type==='rfi'&&/Title from/.test((d.v||{}).title||'')).map(d=>d.ref+' '+d.v.title).sort();R.left=await A.p.evaluate(()=>CFX.CF().length);
 // normal edits by one person never conflict
 await A.p.evaluate(async()=>{for(let i=0;i<4;i++){const x=clone(Store.reg.cf1);x.v=Object.assign({},x.v,{desc:'quick '+i});await Store.put('reg',x)}});await A.p.waitForTimeout(4000);R.quick=await A.p.evaluate(()=>CFX.CF().length+' / '+Store.reg.cf1.v.desc);
 R.check=(R.bSees==='Original title'&&/number:true/.test(R.outboxBase)&&R.server==='Title from B'&&R.conflicts===1&&/1 sync conflict/.test(R.badge)&&!/:N/.test(R.sheet)&&R.after.length===2&&R.after.some(t=>/my version/.test(t))&&R.left===0&&/^0 \/ quick 3/.test(R.quick))?'ok':'FAIL';
}catch(e){R.EXC=e.message.slice(0,300)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
