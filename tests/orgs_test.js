// Independent organisations: no company is "main" or the parent of the others; "My default" is a personal choice of which
// opens first and changes nothing for anyone else; Groups & partnerships shows only links someone set.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const own=await b.newContext({viewport:{width:1300,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
await own.request.post(U+'/api/doc',{data:{path:'config/main',merge:true,data:{company:'Alpha Build Ltd',coActive:'',projects:[{id:'p1',name:'Riverside'},{id:'p2',name:'Hilltop',coId:'co_b'}],
 coProfiles:[{id:'co_b',company:'Beta Civils Ltd',brand:{}},{id:'co_g',company:'Gamma Steel Ltd',brand:{}},{id:'co_d',company:'Delta Plant Ltd',brand:{},parent:'co_b',rel:'Subsidiary'}]}}});
try{
const p=await own.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});
await p.goto(U+'/');await p.waitForTimeout(6000);await p.evaluate(()=>{try{closeSheet()}catch(e){}go('cos')});await p.waitForTimeout(1200);
let t=await p.evaluate(()=>document.querySelector('#main').innerText);
ck('no organisation is called main',!/\(main\)|main company/i.test(t),t.slice(0,300));
ck('each organisation shows as independent, my default marked',/Every organisation is independent/.test(t)&&/My default/.test(t)&&/Independent organisation/.test(t),t.slice(0,400));
const tree=await p.evaluate(()=>{const u=document.querySelector('.cgT');return u?{roots:[...u.children].map(li=>li.querySelector('b').textContent),nested:[...u.querySelectorAll(':scope li ul b')].map(x=>x.textContent)}:null});
ck('Groups & partnerships: three independent organisations side by side, only Delta under Beta (a link someone set)',tree&&tree.roots.join('|')==='Alpha Build Ltd|Beta Civils Ltd|Gamma Steel Ltd'&&tree.nested.join('|')==='Delta Plant Ltd',tree);
ck('the section is called Groups & partnerships',/Groups & partnerships/.test(t)&&/never makes an organisation part of a group/.test(t));
// personal default
await p.evaluate(()=>{const b=[...document.querySelectorAll('#main [data-act=coDef]')].find(x=>x.dataset.id==='co_g');b.click()});await p.waitForTimeout(800);
const st=await p.evaluate(()=>({ls:LS.get('coMyDef',null),shared:(Store.cfg||{}).coActive||'',txt:document.querySelector('#main').innerText}));
ck('“Make my default” is saved for this person only; the shared setting is unchanged',st.ls==='co_g'&&st.shared==='',st);
const p2=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();await p2.context().request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});await p2.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});
await p2.goto(U+'/');await p2.waitForTimeout(6000);await p2.evaluate(()=>{try{closeSheet()}catch(e){}go('cos')});await p2.waitForTimeout(1000);
const t2=await p2.evaluate(()=>[...document.querySelectorAll('.coL .item')].filter(e=>/My default/.test(e.innerText)).map(e=>e.querySelector('.t').innerText));
ck('someone else’s default is untouched',t2.length===1&&/Alpha Build Ltd/.test(t2[0]),t2);
// organisation type
await p.evaluate(()=>{const b=[...document.querySelectorAll('#main [data-act=coEdit]')].find(x=>x.dataset.id==='co_g');b.click()});await p.waitForTimeout(600);
await p.evaluate(()=>{$('#co_lf').value='Government department';$('#co_rl').value='Other';$('#co_rl_x').value='Funding body';$('#co_sz').value='Enterprise (1,000+)';H.coSave()});await p.waitForTimeout(1200);
const ot=await p.evaluate(()=>((Store.cfg.coProfiles||[]).find(x=>x.id==='co_g')||{}).brand);ck('legal form, role (typed under Other) and size are saved',ot&&ot.olegal==='Government department'&&ot.orole==='Funding body'&&ot.osize==='Enterprise (1,000+)',ot);
const t3=await p.evaluate(()=>{try{closeSheet()}catch(e){}go('cos');return new Promise(r=>setTimeout(()=>r(document.querySelector('#main').innerText),700))});ck('…on its card',/Government department/.test(t3));
ck('existing projects keep their organisation',await p.evaluate(()=>((Store.cfg.projects||[]).find(x=>x.id==='p2')||{}).coId==='co_b'));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
