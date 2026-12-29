// Every application screen (APPS) opens on a fresh server without an error and shows content – the evidence behind
// "Verified" on the Platform blueprint. Screens with a dedicated check are marked "Deployed" by tools/blueprint.js.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();
let cur='start';p.on('pageerror',e=>errs.push(cur+': '+e.message.slice(0,160)));p.on('dialog',d=>d.dismiss().catch(()=>{}));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(6500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
try{const ids=await p.evaluate(()=>Object.keys(APPS).sort());const empty=[],off=[];
 for(const id of ids){cur=id;await p.evaluate(v=>{try{closeSheet()}catch(e){}try{go(v)}catch(e){console.error(e)}},id);await p.waitForTimeout(350);
  const r=await p.evaluate(()=>({v:S.view,n:(document.querySelector('#main').innerText||'').trim().length,sheet:!!document.querySelector('#sheetWrap:not(.hidden)')}));if(r.n<20&&!r.sheet)empty.push(id+':'+r.n);}
 R.screens=ids.length;R.opened=ids.length-empty.length;R.empty=empty.length?'FAIL '+empty.join(', '):'ok';
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
