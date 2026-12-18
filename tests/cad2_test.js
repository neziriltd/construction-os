const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
const ans={'Scale factor':'2','Array:':'2,3,2000,3000','Hatch line spacing':'250','Hatch angle':'45','Number of sides':'6','Offset distance':'500','Block name':'Cabin','Insert which':'Cabin'};
p.on('dialog',d=>{const m=d.message();if(d.type()==='confirm'){d.accept();return}const k=Object.keys(ans).find(k=>m.startsWith(k));d.accept(k?ans[k]:'')});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const E=()=>p.evaluate(()=>CADX.W.ents.map(e=>e.t+(e.a?':'+e.a.map(Math.round).join(','):'')+(e.p&&e.t!=='t'?':p'+e.p.length:'')+(e.r?':r'+Math.round(e.r):'')+(e.sg?':h'+e.sg.length:'')));
const T=(t,pts,typed)=>p.evaluate(([t,pts,typed])=>{CADX.setTool(t);pts.forEach(q=>CADX.click(q));if(typed)CADX.typed(typed)},[t,pts,typed]);
try{
await p.evaluate(()=>go('cadlist'));await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
R.tools=await p.evaluate(()=>[...document.querySelectorAll('#cad_tools [data-t]')].map(b=>b.dataset.t).join(','));
// line 0,0 -> 10000,0 ; rotate 90 about origin
await T('line',[[0,0],[10000,0]]);await p.keyboard.press('Escape');
await p.evaluate(()=>{CADX.C.sel=new Set([0])});await T('rotate',[[0,0]],'90');R.rot=(await E())[0];
// scale x2 about origin
await p.evaluate(()=>{CADX.C.sel=new Set([0])});await T('scale',[[0,0]]);R.scale=(await E())[0];
// mirror about x=5000 vertical line keep originals (confirm accepted => delete originals? OK=delete)
await p.evaluate(()=>{CADX.C.sel=new Set([0])});await T('mirror',[[5000,0],[5000,1000]]);R.mirror=(await E()).join(' | ');
// rectangle and hatch inside it
await T('rect',[[20000,0]],'4000,2000');await T('hatch',[[21000,1000]]);R.hatch=(await E()).slice(-1)[0];
// circle + offset outward
await T('circle',[[40000,0]],'1000');await p.evaluate(()=>{CADX.C.od=0});await T('offset',[[41000,0],[42000,0]]);R.offset=(await E()).slice(-2).join(' | ');
// trim: two crossing lines, trim right part of horizontal
await T('line',[[0,20000],[10000,20000]]);await p.keyboard.press('Escape');await T('line',[[5000,15000],[5000,25000]]);await p.keyboard.press('Escape');
const n0=(await E()).length;await T('trim',[[8000,20000]]);R.trim=(await E()).slice(n0-2).join(' | ');
// extend: short line to a wall
await T('line',[[0,30000],[3000,30000]]);await p.keyboard.press('Escape');await T('line',[[8000,28000],[8000,32000]]);await p.keyboard.press('Escape');
const n1=(await E()).length;await T('extend',[[2900,30000]]);R.extend=(await E())[n1-2];
// corner: two lines not meeting
await T('line',[[0,40000],[4000,40000]]);await p.keyboard.press('Escape');await T('line',[[6000,42000],[6000,46000]]);await p.keyboard.press('Escape');
const n2=(await E()).length;await T('corner',[[1000,40000],[6000,45000]]);R.corner=(await E()).slice(n2-2).join(' | ');
// polygon & ellipse
await T('polygon',[[50000,20000],[52000,20000]]);R.poly=(await E()).slice(-1)[0];
await T('ellipse',[[60000,20000],[63000,20000],[60000,21000]]);R.ell=(await E()).slice(-1)[0];
// array 2x3 of the rectangle (index of rect)
const ri=await p.evaluate(()=>CADX.W.ents.findIndex(e=>e.t==='p'&&e.cl&&e.p.length===8));const n3=(await E()).length;
await p.evaluate(ri=>{CADX.C.sel=new Set([ri]);CADX.setTool('array')},ri);await p.waitForTimeout(400);R.array=(await E()).length-n3;
// area
await p.evaluate(()=>{CADX.setTool('area');[[0,0],[10000,0],[10000,5000],[0,5000]].forEach(q=>CADX.click(q));H.cadFin()});await p.waitForTimeout(200);R.area=await p.evaluate(()=>[...document.querySelectorAll('#toast')].map(t=>t.innerText).join(' / '));
// block save and insert
await p.evaluate(ri=>{CADX.C.sel=new Set([ri]);CADX.setTool('block')},ri);await p.waitForTimeout(400);R.blocks=await p.evaluate(()=>Object.keys(CADX.W.blocks||{}));
const n4=(await E()).length;await p.evaluate(()=>{CADX.C.sel=new Set();CADX.setTool('block')});await p.waitForTimeout(400);await p.evaluate(()=>CADX.click([80000,0]));R.inserted=(await E()).length-n4;
// DXF includes hatch lines
R.dxf=await p.evaluate(()=>{const t=CADX.toDXF();return {len:t.length,lines:(t.match(/\r\nLINE\r\n/g)||[]).length}});
// typed aliases
await p.evaluate(()=>CADX.typed('tr'));R.alias=await p.evaluate(()=>CADX.C.tool);
await p.evaluate(()=>H.cadFit&&H.cadFit());await p.waitForTimeout(300);await p.screenshot({path:'/tmp/cos-shots/cad3.png'});
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
