const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const E=()=>p.evaluate(()=>CADX.W.ents.map(e=>e.t+(e.a?':'+e.a.map(Math.round).join(','):'')+(e.p&&e.t!=='t'?':p'+e.p.length+(e.cl?'c':''):'')+(e.r?':r'+Math.round(e.r):'')+(e.a1!=null?':'+Math.round(e.a1)+'-'+Math.round(e.a2):'')));
const T=(t,pts,typed)=>p.evaluate(([t,pts,typed])=>{CADX.setTool(t);if(typed)CADX.typed(typed);pts.forEach(q=>CADX.click(q))},[t,pts,typed]);
const clear=()=>p.evaluate(()=>{CADX.W.ents.length=0;CADX.C.sel.clear()});
try{
await p.evaluate(()=>go('cadlist'));await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
R.tools=await p.evaluate(()=>['spline','stretch','fillet','chamfer','break','join','explode','align'].map(t=>t+':'+!!document.querySelector('#cad_tools [data-t='+t+']')).join(' '));
// spline
await clear();await T('spline',[[0,0],[1000,1000],[2000,0],[3000,1000]]);await p.evaluate(()=>CADX.finish());R.spline=(await E()).join('|')+' ends '+await p.evaluate(()=>{const e=CADX.W.ents[0];return e.p.slice(0,2).concat(e.p.slice(-2)).join(',')});
// fillet radius 1000 on an L
await clear();await T('line',[[0,0],[5000,0]]);await p.keyboard.press('Escape');await T('line',[[5000,0],[5000,5000]]);await p.keyboard.press('Escape');
await T('fillet',[[2000,0],[5000,3000]],'1000');R.fillet=(await E()).join(' | ');
// chamfer 500,500 on an L
await clear();await T('line',[[0,0],[5000,0]]);await p.keyboard.press('Escape');await T('line',[[5000,0],[5000,5000]]);await p.keyboard.press('Escape');
await T('chamfer',[[2000,0],[5000,3000]],'500,500');R.chamfer=(await E()).join(' | ');
// fillet radius 0 on crossing lines -> sharp corner
await clear();await T('line',[[0,0],[6000,0]]);await p.keyboard.press('Escape');await T('line',[[5000,-1000],[5000,5000]]);await p.keyboard.press('Escape');await T('fillet',[[2000,0],[5000,3000]],'0');R.fillet0=(await E()).join(' | ');
// break a line between 2000 and 4000
await clear();await T('line',[[0,0],[6000,0]]);await p.keyboard.press('Escape');await T('break',[[2000,0],[4000,0]]);R.break=(await E()).join(' | ');
// break closed rectangle
await clear();await T('rect',[[0,0]],'4000,2000');await T('break',[[1000,0],[3000,0]]);R.breakRect=(await E()).join(' | ');
// join 3 lines into polyline, then explode back
await clear();await T('line',[[0,0],[1000,0]]);await p.keyboard.press('Escape');await T('line',[[1000,1000],[1000,0]]);await p.keyboard.press('Escape');await T('line',[[1000,1000],[0,1000]]);await p.keyboard.press('Escape');
await p.evaluate(()=>{CADX.C.sel=new Set([0,1,2]);CADX.setTool('join');CADX.finish()});R.join=(await E()).join(' | ');
await p.evaluate(()=>{CADX.C.sel=new Set([0]);CADX.setTool('explode');CADX.finish()});R.explode=(await E()).join(' | ');
// stretch: rectangle right side moved 1000
await clear();await T('rect',[[0,0]],'4000,2000');await T('stretch',[[3500,-500],[4500,2500],[4000,0],[5000,0]]);R.stretch=(await E()).join(' | ')+' pts '+await p.evaluate(()=>CADX.W.ents[0].p.join(','));
// align: line 0,0-1000,0 aligned to 5000,5000-5000,7000 (rotate 90, scale x2 accepted)
await clear();await T('line',[[0,0],[1000,0]]);await p.keyboard.press('Escape');await p.evaluate(()=>{CADX.C.sel=new Set([0])});await T('align',[[0,0],[5000,5000],[1000,0],[5000,7000]]);R.align=(await E()).join(' | ');
// typed aliases
R.alias=await p.evaluate(()=>['spl','str','fil','cha','br','j','x','al'].map(a=>{CADX.typed(a);return CADX.C.tool}).join(','));
// persistence: draw fillet, save, reopen
await clear();await T('line',[[0,0],[5000,0]]);await p.keyboard.press('Escape');await T('line',[[5000,0],[5000,5000]]);await p.keyboard.press('Escape');await T('fillet',[[2000,0],[5000,3000]],'1000');
R.dxfArc=await p.evaluate(()=>(CADX.toDXF().match(/\r\nARC\r\n/g)||[]).length);
const before=await E();await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
await p.evaluate(()=>{go('cadlist')});await p.waitForTimeout(600);await p.evaluate(()=>{const d=Object.values(Store.office).filter(d=>d.kind==='cad').sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0))[0];const el=document.querySelector('[data-id="'+d.id+'"]');el?el.click():null});await p.waitForTimeout(1500);
R.reopen=JSON.stringify(await E())===JSON.stringify(before)?'same':'DIFFERENT '+JSON.stringify(await E());
}catch(e){R.EXC=e.message.slice(0,300)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
