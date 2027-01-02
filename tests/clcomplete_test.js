// Calculations: a blank figure is named and blocks the result, copy and save; every calculator opens complete with its defaults.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const incomplete=await p.evaluate(async()=>{const bad=[];for(const c of CL){clSheet(c.id);await new Promise(r=>setTimeout(r,5));const m=clMissing(c);if(m.length)bad.push(c.id+': '+m.join(', '))}closeSheet();return bad});
ck('every calculator opens with all its figures given',incomplete.length===0,incomplete);
const r=await p.evaluate(async()=>{clSheet('scscn');await new Promise(r=>setTimeout(r,100));const e=document.getElementById('cl_P');e.value='';e.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,80));
 const out=document.getElementById('cl_out').textContent,outl=e.style.outline;const before=Object.values(Store.reg).filter(x=>x.type==='calc').length;await H.clSave();await new Promise(r=>setTimeout(r,200));
 const after=Object.values(Store.reg).filter(x=>x.type==='calc').length;const sheetOpen=!!document.getElementById('cl_out');
 e.value='60';e.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,80));return {out,outl,before,after,sheetOpen,out2:document.getElementById('cl_out').textContent,outl2:e.style.outline}});
ck('a blank rainfall is named and nothing is worked out',/Figures still needed \(1\)/.test(r.out)&&/Storm rainfall depth/.test(r.out)&&!/Run-off depth/.test(r.out),r.out);
ck('the blank field is outlined in red',/2px/.test(r.outl)&&/solid/.test(r.outl),r.outl);
ck('saving is refused while a figure is missing',r.after===r.before&&r.sheetOpen,r);
ck('filling it in works the result out and clears the outline',/Run-off depth Q/.test(r.out2)&&!r.outl2,r);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
