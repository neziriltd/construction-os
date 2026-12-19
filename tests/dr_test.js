const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
try{
 // stub AI
 await p.evaluate(()=>{window.__ai=[];aiJSON=async(pr)=>{window.__ai.push(pr.length);if(/repeat across packs/.test(pr))return {common:[{title:'Record timing',text:'Forms completed late in BS02 Pack and BS60 Pack',sub:'Mark retrospective',cli:'Confirm sign-offs',packs:['BS02 Pack','BS60 Pack']}],designer:[{text:'Is CEM I acceptable here?',packs:['BS02 Pack']}]};
  if(/Extract the facts/.test(pr))return {facts:'- long file digest p.1'};const pk=(pr.match(/Review the pack "([^"]+)"/)||[])[1];return {kind:'Concrete pour QA pack',summary:'Summary for '+pk,status:pk==='BS02 Pack'?'revise':'ncr',strip:{tw:{s:'gap',note:'no TW record'},mix:{s:'q',note:'CEM I not approved'}},observations:[{text:'Obs one for '+pk,evidence:'pre-pour form p.1',requirement:'E10/132',sub:'Add approval',cli:'Confirm',sev:'high'}],facts:{ref:'REF-1'}}}});
 await p.evaluate(()=>go('docsreview'));await p.waitForTimeout(800);R.view=await p.evaluate(()=>S.view+' | '+(document.querySelector('#dr_drop')?'drop ok':'NO DROP'));
 await p.selectOption('#dr_type','pour');await p.waitForTimeout(300);
 await p.setInputFiles('#dr_in','/tmp/drfx/packs.zip');await p.waitForFunction(()=>DRV.packs.length>=2&&!DRV.busy,null,{timeout:60000});await p.waitForTimeout(500);
 R.packs=await p.evaluate(()=>DRV.packs.map(p=>p.name+': '+p.files.length+' files ['+p.files.map(f=>f.name+(f.pages?'('+f.pages+'p)':'')).join(', ')+']'));
 R.quick=await p.evaluate(()=>DRV.packs.map(p=>p.name+' strip '+Object.entries(p.strip).map(([k,v])=>k+'='+v.s).join(',')+' | auto: '+p.auto.map(a=>a.text.slice(0,50)).join(' / ')));
 await p.fill('#dr_sub','Contractor Ltd');await p.fill('#dr_cli','Main Contractor');
 await p.evaluate(()=>{closeSheet();H.drGo()});await p.waitForFunction(()=>!DRV.running&&DRV.packs.every(p=>p.ai==='done'||p.ai==='err'),null,{timeout:60000});await p.waitForTimeout(400);
 R.ai=await p.evaluate(()=>({calls:__ai.length,maxPrompt:Math.max(...__ai),st:DRV.packs.map(p=>p.name+'='+p.status+'/'+p.ai),common:DRV.common.length,designer:DRV.designer.length,sub:DRV.sub}));
 R.ui=await p.evaluate(()=>{const m=document.getElementById('main')||document.body;const t=m.innerText;return ['Summary','Observations across the packs','Points for the designer','Revise and resubmit','NCR suggested','Obs one for BS02 Pack','Suggested action – Contractor Ltd','Duplicate file','Date passed'].map(k=>k+':'+(t.includes(k)?'Y':'N')).join(' ')});
 // edit cell + status + observation
 await p.evaluate(()=>{const d=document.querySelector('[data-act=drCell]');d.click()});await p.waitForTimeout(200);
 await p.evaluate(()=>{H.drObs({dataset:{id:DRV.packs[0].id,j:'-1'}})});await p.fill('[data-dro=text]','Manual observation');await p.evaluate(()=>H.drObsOK(document.querySelector('[data-act=drObsOK]')));await p.waitForTimeout(200);R.manual=await p.evaluate(()=>DRV.packs[0].obs.map(o=>o.text));
 // exports
 await p.evaluate(()=>{download=async(n,d,m)=>{window.__dl={n,size:d.size||d.length};if(/pdf$/.test(n)){const fr=new FileReader();fr.onload=()=>window.__pdf=fr.result;fr.readAsDataURL(d)}}});const dl=async f=>{await p.evaluate(()=>window.__dl=null);await p.evaluate(f=>H.drExp({dataset:{f}}),f);await p.waitForFunction(()=>window.__dl,null,{timeout:30000});return await p.evaluate(()=>__dl.n+' '+__dl.size)};
 R.xlsx=await dl('xlsx');R.docx=await dl('docx');R.pdf=await dl('pdf');await p.waitForTimeout(500);require('fs').writeFileSync('/tmp/cos-shots/dr.pdf',Buffer.from((await p.evaluate(()=>__pdf)).split(',')[1],'base64'));
 // register
 await p.evaluate(()=>H.drSave());await p.waitForTimeout(1500);R.reg=await p.evaluate(()=>Object.values(Store.reg).filter(x=>x.type==='docrev').map(x=>x.ref+' '+x.v.title+' '+x.status+' '+x.v.outcome));
 R.regSheet=await p.evaluate(()=>{const x=Object.values(Store.reg).find(x=>x.type==='docrev');regSheet('docrev',x.id);return document.querySelector('#sheet').innerText.slice(0,300).replace(/\s+/g,' ')});await p.evaluate(()=>closeSheet());
 // response
 await p.evaluate(()=>H.drResp());await p.waitForTimeout(300);R.resp=await p.evaluate(()=>document.querySelector('#dr_rt').value.slice(0,260));await p.evaluate(()=>H.drRespApprove());await p.waitForTimeout(600);R.respAp=await p.evaluate(()=>!!(DRV.resp&&DRV.resp.approvedAt));await p.evaluate(()=>closeSheet());
 // reload keeps review
 await p.reload();await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){};go('docsreview')});await p.waitForTimeout(800);R.reload=await p.evaluate(()=>DRV.packs.map(p=>p.name+'/'+p.status).join(', ')+' | common '+DRV.common.length);
 R.search=await p.evaluate(()=>typeof SEC_ADD!=='undefined'&&SEC_ADD.some(s=>s[0]==='docsreview'));
 await p.screenshot({path:'/tmp/cos-shots/dr.png',fullPage:false});
R.check=(R.packs.length===2&&/Duplicate file:Y/.test(R.ui)&&/Date passed:Y/.test(R.ui)&&/NCR suggested:Y/.test(R.ui)&&R.ai.common===1&&R.reg.length===2&&/Awaiting Human Review/.test(R.reg[0])&&R.respAp&&/BS02 Pack\/revise/.test(R.reload)&&!/NO|0$/.test(R.xlsx))?'ok':'FAIL '+JSON.stringify({ui:R.ui,reg:R.reg,reload:R.reload,ai:R.ai}).slice(0,300);
}catch(e){R.EXC=e.message.slice(0,400)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
