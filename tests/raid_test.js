// Project management: RAID log – risk register, assumptions & dependencies, issues log, decision log and change requests.
// Each is a normal register: listed under Registers, items saved with a reference, kept after a reload, and read by the AI Project Manager.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
try{
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 const K=['prisk','passume','pissue','pdec','pcr'];
 const reg=await pg.evaluate(K=>K.map(k=>REG[k]&&REG[k].n),K);ck('the five registers exist',reg.every(Boolean),reg);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('registers')});await pg.waitForTimeout(1500);let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('they are listed under Project management',/Project management/.test(tx)&&/Risk register/.test(tx)&&/Issues log/.test(tx)&&/Decision log/.test(tx)&&/Change requests/.test(tx)&&/Assumptions & dependencies/.test(tx),tx.slice(0,900));
 const add=async(k,vals,st)=>{await pg.evaluate(k=>{try{closeSheet()}catch(e){}go('reg:'+k)},k);await pg.waitForTimeout(800);await pg.evaluate(k=>{S.reg=k;H.regNew()},k);await pg.waitForTimeout(500);
  await pg.evaluate(([vals,st])=>{for(const [f,v] of Object.entries(vals)){const e=document.querySelector(`[data-rg="${f}"]`);if(e)e.value=v}if(st){const s=document.querySelector('#rg_status');if(s)s.value=st}},[vals,st]);
  await pg.click('[data-act="regSave"]');await pg.waitForTimeout(900)};
 await add('prisk',{title:'Late steel delivery',cat:'Supply chain',like:'4 – High',imp:'4 – High',resp:'Reduce',owner:'Test Owner',cost:'25000',days:'10',review:'2027-02-01'});
 await add('pissue',{title:'Crane out of service',pri:'Critical',owner:'Test Owner',due:'2027-01-10'});
 await add('pdec',{title:'Change to precast stairs',dec:'Use precast',who:'Test Owner',date:'2027-01-02'},'Agreed');
 await add('pcr',{title:'Add basement waterproofing',area:'Cost',cost:'18000',days:'5'});
 await add('passume',{title:'Power on site by week 6',kind:'Dependency – we need from others'});
 const it=await pg.evaluate(K=>K.map(k=>Object.values(Store.reg).filter(x=>x.type===k).map(x=>({ref:x.ref,t:x.v.title,st:x.status,p:x.projectId}))),K);
 ck('an item is saved in each with its reference',it.every(a=>a.length===1&&a[0].ref&&a[0].p),it);
 ck('the references use their own prefixes',/^RSK/.test(it[0][0].ref)&&/^ASM/.test(it[1][0].ref)&&/^ISS/.test(it[2][0].ref)&&/^DEC/.test(it[3][0].ref)&&/^CR/.test(it[4][0].ref),it.map(a=>a[0].ref));
 ck('the chosen status is kept',it[3][0].st==='Agreed'&&it[0][0].st==='Open',it);
 const rk=await pg.evaluate(()=>Object.values(Store.reg).find(x=>x.type==='prisk').v);ck('risk details are kept',rk.like==='4 – High'&&rk.imp==='4 – High'&&rk.cost==='25000'&&rk.cat==='Supply chain',rk);
 ck('the AI Project Manager reads them',await pg.evaluate(()=>{const a=AIW.find(x=>x[0]==='pm');return !!a&&['prisk','pissue','pdec','pcr','passume'].every(k=>a[4].includes(k))}));
 await pg.reload();await pg.waitForTimeout(6500);
 const after=await pg.evaluate(()=>['prisk','pissue','pdec','pcr','passume'].map(k=>!!REG[k]&&Object.values(Store.reg).some(x=>x.type===k)));ck('registers and items are still there after a reload',after.every(Boolean),after);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}S.reg='prisk';go('register')});await pg.waitForTimeout(1200);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('the risk register screen lists the risk',/Late steel delivery/.test(tx),tx.slice(0,600));
 ck('the risk is scored 4 × 4 = 16, Very high',await pg.evaluate(()=>{const v=Object.values(Store.reg).find(x=>x.type==='prisk').v;return riskScore(v)===16&&riskBand(16)[0]==='Very high'}));
 ck('the heat map shows open risks and exposure',/Risk heat map/.test(tx)&&/1 open/.test(tx)&&/£25,000 exposure/.test(tx)&&/10 days exposure/.test(tx)&&/Top risks/.test(tx),tx.slice(0,900));
 await pg.click('[data-act="rhmCell"][data-k="4-4"]');await pg.waitForTimeout(600);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('tapping a square lists its risks',/Likelihood 4 × impact 4/.test(tx)&&/Late steel delivery/.test(tx),tx.slice(0,900));
 await pg.evaluate(()=>{const x=Object.values(Store.reg).find(x=>x.type==='prisk');const n=clone(x);n.status='Closed';Store.put('reg',n);S.rhm='';render(true)});await pg.waitForTimeout(800);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('closed risks leave the map',/0 open/.test(tx)&&!/£25,000 exposure/.test(tx),tx.slice(0,700));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
