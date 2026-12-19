const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
try{
 await p.evaluate(async()=>{const pid=Store.c().projects[0].id;
  await Store.put('reg',{id:'dr1',type:'docrev',ref:'DR-001',status:'Approved',projectId:pid,createdAt:Date.now(),v:{title:'CCTV drainage survey',dtype:'Any document'},rv:{els:[],strip:{},obs:[]}});
  await Store.put('reg',{id:'dr2',type:'docrev',ref:'DR-002',status:'Returned for Correction',projectId:pid,createdAt:Date.now(),v:{title:'Concrete cube results',dtype:'Concrete pour QA pack',rev:'1'},rv:{els:[{k:'cube',n:'Cube / test results'},{k:'asb',n:'As-built survey'}],strip:{cube:{s:'in'},asb:{s:'gap'}},obs:[{text:'28 day result missing for pour 3',sub:'Add the 28 day certificate'}]}});
  go('docsreview');DRV.tab='ho';render()});await p.waitForTimeout(500);
 R.view=await p.evaluate(()=>!!document.body.innerText.match(/Handover AI – required vs received/));
 await p.evaluate(()=>H.hoLoad());await p.selectOption('#hol_t','ground');await p.fill('#hol_p','GW');await p.fill('#hol_r','Groundworks Ltd');await p.fill('#hol_d','2026-01-10');await p.evaluate(()=>H.hoLoadOK());await p.waitForTimeout(800);
 R.rows=await p.evaluate(()=>HOX.hoRows('GW').map(o=>o.r.v.title+' => '+o.st[0]+(o.x?' ['+o.x.ref+']':'')));
 R.table=await p.evaluate(()=>{const t=document.body.innerText;return ['Required document','Received document','Missing information','Corrective action','overdue','Add the 28 day certificate','Missing: As-built survey'].map(k=>k+':'+(t.includes(k)?'Y':'N')).join(' ')});
 await p.evaluate(()=>{download=async(n,d)=>{window.__dl=(window.__dl||[]).concat([n+' '+(d.size||d.length)])}});
 for(const f of ['xlsx','docx','pdf'])await p.evaluate(f=>H.hoExp({dataset:{f}}),f);await p.waitForTimeout(1500);R.exports=await p.evaluate(()=>window.__dl);
 await p.evaluate(()=>H.hoActs());await p.waitForTimeout(800);await p.evaluate(()=>H.hoActs());await p.waitForTimeout(500);R.actions=await p.evaluate(()=>Object.values(Store.actions).filter(a=>(a.src||'').startsWith('ho_')).length);
 // contractor resubmission through an outside link
 const tok=await p.evaluate(async()=>{const P=await window.claude.use('portal');const r=await P.create({path:'reg/dr2',kind:'docrev',title:'DR-002 – Concrete cube results',ask:'upload',days:21});return r.token});
 const up=await c.request.post('http://localhost:8796/api/portal/'+tok+'/file',{headers:{'x-type':'text/plain'},data:Buffer.from('Cube test report pour 3 28 day 41.2 N/mm2 BS EN 12390-3\nAs-built survey attached, levels within tolerance\n')});const fid=(await up.json()).id;
 const rep=await c.request.post('http://localhost:8796/api/portal/'+tok+'/reply',{data:{name:'Site Eng',company:'Groundworks Ltd',text:'Revised pack',files:[{id:fid,name:'cube results rev2.txt'}]}});R.reply=rep.status();
 await p.reload();await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 R.status=await p.evaluate(()=>Store.reg.dr2.status+' | '+(Store.reg.dr2.hist||[]).map(h=>h.what).join(','));
 await p.evaluate(()=>{aiJSON=async pr=>{if(/Review the pack/.test(pr))return {summary:'Revised pack',status:'acc_c',strip:{cube:{s:'in'},asb:{s:'in'}},observations:[{text:'Minor: sign the cover sheet',sub:'Sign',cli:'—',sev:'low'}],verify:[{n:1,ok:true,note:'28 day 41.2 N/mm2 now provided'}],_saw:pr.includes('THIS IS A RESUBMISSION')};return {}}});
 await p.evaluate(()=>regSheet('docrev','dr2'));await p.waitForTimeout(300);R.resubBtn=await p.evaluate(()=>!!document.querySelector('[data-act=hoResub]'));
 await p.evaluate(()=>document.querySelector('[data-act=hoResub]').click());await p.waitForFunction(()=>DRV.packs.some(x=>x.recId==='dr2'&&x.ai==='done'),null,{timeout:30000});await p.waitForTimeout(400);
 R.verify=await p.evaluate(()=>{const x=DRV.packs.find(q=>q.recId==='dr2');return JSON.stringify(x.verify)+' | ui:'+document.body.innerText.includes('✓ Corrected')});
 await p.evaluate(()=>H.drSave());await p.waitForTimeout(1200);R.saved=await p.evaluate(()=>{const x=Store.reg.dr2;return x.status+' rev '+x.v.rev+' revs '+(x.revs||[]).length+' outcome '+x.v.outcome+' | '+x.hist[x.hist.length-1].what});
 R.check=(R.view&&R.rows.length===10&&R.rows.some(r=>/CCTV drainage survey => Accepted/.test(r))&&R.rows.some(r=>/Concrete cube results => Returned/.test(r))&&R.rows.filter(r=>/Missing$/.test(r)).length>=7&&!/:N/.test(R.table)&&R.exports&&R.exports.length===3&&R.actions>=8&&R.reply===200&&/^Resubmitted/.test(R.status)&&R.resubBtn&&/"ok":true/.test(R.verify)&&/ui:true/.test(R.verify)&&/^Awaiting Human Review rev 2 revs 1/.test(R.saved))?'ok':'FAIL';
}catch(e){R.EXC=e.message.slice(0,400)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
