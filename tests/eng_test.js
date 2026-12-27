// C-OS Engineering: one menu section with exactly the 8 apps, no duplicates, every link opens a real page, register and CSV.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
p.on('dialog',d=>d.dismiss());
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const run=f=>p.evaluate(f);
try{
const m=await run(()=>{const L=sideItems();const eng=L.find(([g])=>g==='C-OS Engineering');const all=[];L.forEach(([g,its])=>Array.isArray(its)&&its.forEach(it=>Array.isArray(it)&&all.push([g,it[0]])));
 const keys=all.map(x=>x[1]);const dup=keys.filter((k,i)=>keys.indexOf(k)!==i);const moved=all.filter(([g,k])=>g!=='C-OS Engineering'&&ENGX.ENG_MOVED.includes(k));
 return {eng:eng?eng[1].map(it=>it[2]):null,dup,moved,bimSec:L.some(([g])=>g==='BIM & Digital Twin'),side:!!document.querySelector('#side')&&document.querySelector('#side').textContent.includes('C-OS Engineering')}});
ck('menu has a C-OS Engineering section',!!m.eng&&m.side,m);
ck('exactly the 8 apps, in order',m.eng&&m.eng.join('|')==='C-OS CAD AI™|C-OS PDF & Bluebeam AI™|C-OS Architecture AI™|C-OS Structural AI™|C-OS Civil & Infrastructure AI™|C-OS MEP AI™|C-OS 3D & BIM AI™|C-OS Engineering AI™',m.eng);
ck('no menu item appears twice',m.dup.length===0,m.dup);
ck('engineering tools left the other sections',m.moved.length===0&&!m.bimSec,m);
// every app opens; every Open button and every live/partial link goes to a real page
const r=await run(async()=>{const out={apps:[],bad:[]};const targets=new Set();for(const a of ENGX.ENGAPPS){sideGo(a.id);await new Promise(r=>setTimeout(r,150));const h=document.querySelector('#main h1');out.apps.push(h?h.textContent:'');a.open.forEach(([v])=>targets.add(v))}
 ENGX.engAll().filter(i=>i.s!=='n'&&i.w).forEach(i=>targets.add(i.w));
 for(const v of targets){try{sideGo(v);await new Promise(r=>setTimeout(r,120));closeSheet&&closeSheet();const main=document.querySelector('#main');const ok=main&&main.textContent.trim().length>40&&!/Not found|isn’t available/i.test(main.textContent.slice(0,200));if(!ok)out.bad.push(v+' → '+(S.view)+' '+(main?main.textContent.slice(0,60):''))}catch(e){out.bad.push(v+' threw '+e.message)}}
 out.n=targets.size;return out});
ck('all 8 apps open with their title',r.apps.length===8&&r.apps.every((t,i)=>t.includes(['CAD','PDF','Architecture','Structural','Civil','MEP','3D','Engineering AI'][i])),r.apps);
ck('every link inside the apps opens a real page',r.bad.length===0&&r.n>=25,r);
// register, filters and CSV
const g=await run(async()=>{const files={};window.download=(n,bl)=>{files[n]=bl};sideGo('engreg');await new Promise(r=>setTimeout(r,200));const rows=document.querySelectorAll('#main table tr').length-1;
 const q=document.querySelector('#eng_q');q.focus();q.value='IFC';q.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,500));const rowsQ=document.querySelectorAll('#main table tr').length-1;
 const q2=document.querySelector('#eng_q');q2.focus();q2.value='';q2.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,500));const st=document.querySelector('#eng_st');st.focus();st.value='n';st.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,200));const plannedShown=document.querySelectorAll('#main table tr').length-1;const st2=document.querySelector('#eng_st');st2.value='';st2.dispatchEvent(new Event('change',{bubbles:true}));
 H.engCsv();const csv=await files['C-OS engineering feature register.csv'].text();const c=ENGX.engCount(ENGX.engAll());
 return {rows,rowsQ,plannedShown,csvLines:csv.trim().split('\r\n').length,c}});
ck('register lists every capability',g.rows===g.c.t&&g.c.t>=500,g);
ck('register search narrows the list',g.rowsQ>=1&&g.rowsQ<20,g.rowsQ);
ck('status filter shows only planned items',g.plannedShown===g.c.n,g);
ck('CSV has one row per capability',g.csvLines===g.c.t+1,g);
ck('counts add up',g.c.y+g.c.p+g.c.n===g.c.t&&g.c.y>100&&g.c.t>=500,g.c);
// the engineering home page and the safety note
const h=await run(async()=>{sideGo('enghome');await new Promise(r=>setTimeout(r,150));const cards=document.querySelectorAll('#main [data-act=sideGo]').length;sideGo('engstr');await new Promise(r=>setTimeout(r,150));return {cards,note:/competent engineer/.test(document.querySelector('#main').textContent)}});
ck('engineering home shows the 8 apps and the register',h.cards>=9,h.cards);ck('safety note on engineering pages',h.note);
// moved tools still open directly and by search
const s=await run(async()=>{go('cadlist');await new Promise(r=>setTimeout(r,150));const cad=S.view==='cadlist';go('bim');await new Promise(r=>setTimeout(r,150));return {cad,bim:S.view==='bim'}});
ck('moved tools still open directly',s.cad&&s.bim,s);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
