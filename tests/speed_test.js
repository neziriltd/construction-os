// Speed: on a slow connection (data takes 3 s to arrive), opening the app again shows the workspace from the device at once
// instead of waiting for the server; the server's data replaces it a moment later.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext();await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.route('**/api/all',async r=>{await new Promise(x=>setTimeout(x,3000));r.continue()});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const ready=()=>p.waitForFunction(()=>typeof Store!=='undefined'&&Store.mode==='db'&&document.querySelector('#main')&&document.querySelector('#main').textContent.length>50,null,{timeout:60000});
try{
await p.goto('http://localhost:8796/');await ready();await p.waitForTimeout(4000);
await c.request.post('http://localhost:8796/api/doc',{data:{path:'actions/sp_new',data:{id:'sp_new',title:'Added elsewhere',status:'Open'},sid:'x'}});
const T=[];for(let k=0;k<2;k++){const t0=Date.now();await p.goto('http://localhost:8796/');await ready();T.push(Date.now()-t0);await p.waitForTimeout(500)}
ck('opening again on a slow connection takes under 2 s (was over 3.5 s)',T.every(t=>t<2000),T);
await p.waitForTimeout(4500);ck('the server data arrives a moment later (a change made elsewhere shows up)',await p.evaluate(()=>!!(Store.actions||{}).sp_new));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
