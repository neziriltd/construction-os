// LifeTrace phase 2: one location tree for any structure – building, highway, custom – with chainage ranges and lookup.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const W=ms=>p.waitForTimeout(ms);
try{
const pid=await p.evaluate(()=>{const P=(Store.c().projects||[]).filter(x=>!x.archived);LS.set('proj',P[0].id);go('locs');return P[0].id});await W(500);
// 1. a building still works as before
await p.evaluate(async()=>{H.lcBulk();await new Promise(r=>setTimeout(r,100));$('#lb_f').value='2';$('#lb_r').value='2';await H.lcBulkGo()});await W(500);
let t=await p.evaluate(()=>document.querySelector('[data-ltcnt]').textContent);
ck('building quick build still works: 1 building, 2 floors, 4 rooms',/1 building/i.test(t)&&/2 floor/i.test(t)&&/4 room/i.test(t),t);
// 2. switch the project to a highway
await p.evaluate(()=>{const s=document.querySelector('[data-lttpl]');s.value='highway';s.dispatchEvent(new Event('change',{bubbles:true}))});await W(600);
const hw=await p.evaluate(pid=>({t:(Store.c().lcTpl||{})[pid],btn:[...document.querySelectorAll('[data-act="lcAdd"]')].map(b=>b.textContent).join('|')}),pid);
ck('the structure is saved as highway and the add button offers a road',hw.t==='highway'&&/Add road/.test(hw.btn),hw);
const add=(parent,name,c0,c1)=>p.evaluate(async({parent,name,c0,c1})=>{H.lcAdd({dataset:{id:parent}});await new Promise(r=>setTimeout(r,100));const k=$('#lc_k').value;$('#lc_n').value=name;$('#lc_c0').value=c0;$('#lc_c1').value=c1;
  await H.lcSave(document.querySelector('[data-act="lcSave"]'));await new Promise(r=>setTimeout(r,200));const n=lcAll().find(x=>x.name===name);return {k,id:n&&n.id,ch0:n&&n.ch0,ch1:n&&n.ch1}},{parent,name,c0,c1});
const road=await add('','A12 northbound','0','5+000');
ck('a road is added first, with chainage 0 to 5000 m',road.k==='road'&&road.ch0===0&&road.ch1===5000,road);
const sec=await add(road.id,'Section 2','1+000','2000');
ck('inside the road the next type is a section, 1000 to 2000 m',sec.k==='section'&&sec.ch0===1000&&sec.ch1===2000,sec);
const pt=await add(sec.id,'Drainage crossing','1+250.5','');
ck('inside the section the next type is a chainage point at 1250.5 m',pt.k==='chainage'&&pt.ch0===1250.5&&pt.ch1===undefined,pt);
let f=await p.evaluate(pid=>lcAtChainage(pid,'1+250').map(n=>n.name),pid);
ck('chainage 1+250 finds the point, then the section, then the road',JSON.stringify(f)===JSON.stringify(['Drainage crossing','Section 2','A12 northbound']),f);
f=await p.evaluate(pid=>lcAtChainage(pid,3100).map(n=>n.name),pid);ck('chainage 3+100 is only in the road',JSON.stringify(f)===JSON.stringify(['A12 northbound']),f);
const bad=await p.evaluate(async()=>{H.lcAdd({dataset:{id:''}});await new Promise(r=>setTimeout(r,100));$('#lc_n').value='Bad';$('#lc_c0').value='one km';await H.lcSave(document.querySelector('[data-act="lcSave"]'));await new Promise(r=>setTimeout(r,150));const ok=!lcAll().some(n=>n.name==='Bad');closeSheet();return ok});
ck('a chainage that is not a number is refused',bad);
t=await p.evaluate(()=>document.querySelector('#main').textContent);ck('the tree shows chainage ranges',/Ch 1\+000 – 2\+000/.test(t)&&/Ch 0\+000 – 5\+000/.test(t),t.slice(0,300));
const hay=await p.evaluate(id=>{LK.idx=null;return lkGet('loc:'+id)},sec.id);ck('search finds the section by its chainage',hay&&/ch 1\+000/.test(hay.hay)&&/Ch 1\+000/.test(hay.sub),hay);
// 3. the company's own location types and structure
await p.evaluate(async()=>{H.ltKindSheet();await new Promise(r=>setTimeout(r,100));$('#lt_k').value='🏟 Stand\n🚪 Gate';$('#lt_o').value='Site\nStand\nRoom';await H.ltKindSave();
 const s=document.querySelector('[data-lttpl]');s.value='custom';s.dispatchEvent(new Event('change',{bubbles:true}))});await W(600);
const cu=await p.evaluate(pid=>({T:ltTplOf(pid),next:ltNext(pid,'site'),k:(Store.c().lcKinds||[]).map(x=>x.n)}),pid);
ck('our own types are saved and our structure runs site → stand → room',JSON.stringify(cu.T)===JSON.stringify(['site','c_stand','room'])&&cu.next==='c_stand'&&cu.k.join()==='Stand,Gate',cu);
const badOrder=await p.evaluate(async()=>{H.ltKindSheet();await new Promise(r=>setTimeout(r,100));$('#lt_o').value='Site\nGrandstand';await H.ltKindSave();const open=!!document.getElementById('lt_o');closeSheet();return open});
ck('an unknown type name in our structure is refused',badOrder);
// 4. everything survives a reload from the server
await p.reload();await W(7000);
const kept=await p.evaluate(pid=>{const n=lcAll().find(x=>x.name==='Section 2');return {ch0:n&&n.ch0,ch1:n&&n.ch1,t:(Store.c().lcTpl||{})[pid],kinds:(Store.c().lcKinds||[]).length}},pid);
ck('after reloading, chainages, structure and our types are kept',kept.ch0===1000&&kept.ch1===2000&&kept.t==='custom'&&kept.kinds===2,kept);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
