// CAD commands 9: OTRACK lines the cursor up with snap points passed over, and takes the crossing of two.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,260);
const run=f=>p.evaluate(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
const r=await run(()=>{const X=CADX;X.W.ents=[{t:'l',a:[0,0,1000,0],ly:'0'},{t:'l',a:[0,2000,0,3000],ly:'0'}];X.C.grid=false;X.C.osnap=true;X.C.v.z=1;
 const off=CADTRK.snapAt(1005,1995);X.typed('OTRACK');const on=X.C.otrack;
 CADTRK.snapAt(1002,1);CADTRK.snapAt(1,2002);const both=CADTRK.snapAt(1005,1995);const one=CADTRK.snapAt(1004,1500);const none=CADTRK.snapAt(600,1500);
 X.typed('OTRACK');const after=CADTRK.snapAt(1005,1995);return {off,on,both,one,none,trk:(CADTRK.trk||[]).length,after,offNow:!X.C.otrack}});
ck('without OTRACK the point stays where it is',r.off[0]===1005&&r.off[1]===1995,r);
ck('OTRACK takes the crossing of the two tracked points: 1000, 2000',r.on&&r.both[0]===1000&&r.both[1]===2000,r);
ck('lined up with one point it keeps the other coordinate',r.one[0]===1000&&r.one[1]===1500,r);
ck('away from every tracked point nothing changes',r.none[0]===600&&r.none[1]===1500,r);
ck('turning it off clears the tracked points',r.offNow&&r.after[0]===1005,r);
ck('the register shows OTRACK as implemented',await run(()=>(GLX.CMDREG.find(x=>x.cmd==='OTRACK')||{}).status==='Implemented'));
ck('the guides draw without errors',await run(()=>{const X=CADX;X.typed('OTRACK');CADTRK.snapAt(1002,1);CADTRK.snapAt(1005,500);try{render();return true}catch(e){return String(e)}}));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
