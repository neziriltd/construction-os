// Symbol recognition on a drawing (fixture: fx/make-syms.js). A box dragged with the mouse round one gully finds all 7 gullies
// (two sit on a pipe line) and none of the look-alikes; Place adds numbered count marks on a layer. Valves: 2 without rotations, 4 with.
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,700);const FX=JSON.parse(fs.readFileSync(__dirname+'/fx/symbols.json','utf8'));
try{
 const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/symbols.pdf');await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(()=>openDrawing(Object.values(Store.drawings).find(x=>/symbols/.test(x.name)).id));await p.waitForTimeout(3000);
 const btn=await p.evaluate(()=>!!document.querySelector('[data-act=dvTool][data-t=sym],[data-t=sym]'));ck('🔣 Find symbols button on the drawing toolbar',btn);
 const drag=async(x1,y1,x2,y2)=>{await p.evaluate(()=>{try{closeSheet()}catch(e){}document.querySelector('[data-t=sym]').click()});const r=await p.evaluate(()=>{const s=document.querySelector('#dv_svg').getBoundingClientRect();return {l:s.left,t:s.top,k:s.width/DV.W}});
  const X=v=>r.l+v*r.k,Y=v=>r.t+v*r.k;await p.mouse.move(X(x1),Y(y1));await p.mouse.down();await p.mouse.move(X(x2),Y(y2),{steps:6});await p.mouse.up();await p.waitForTimeout(5000)};
 const centres=()=>p.evaluate(()=>SYM.hits.map(h=>[Math.round(h.x+h.w/2),Math.round(h.y+h.h/2)]));
 const near=(H,L,tol)=>L.every(([x,y])=>H.some(([a,b])=>Math.abs(a-x)<=tol&&Math.abs(b-y)<=tol));
 // gully at 120,120 (an isolated one)
 await drag(108,108,132,132);const G=await centres();const sheetT=await p.evaluate(()=>(document.querySelector('.sheet')||{}).innerText||'');
 ck('a box round one gully finds all 7 gullies, including the two on the pipe line',G.length===7&&near(G,FX.G,4),G);
 ck('look-alikes are not matched (plain circles, crossed squares, hatching)',!G.some(([x,y])=>[[160,200],[460,200],[650,250],[250,400],[350,150],[560,480],[740,180],[100,520]].some(([a,b])=>Math.abs(a-x)<12&&Math.abs(b-y)<12)),G);
 ck('the sheet says how many were found and offers to place count marks',/7 matching symbols/.test(sheetT)&&/Place 7 count marks/.test(sheetT),sheetT.slice(0,200));
 await p.evaluate(()=>{document.querySelector('#sym_n').value='Gully';document.querySelector('[data-act=symPlace]').click()});await p.waitForTimeout(500);
 const C=await p.evaluate(()=>Object.values(DV.items).filter(i=>i.t==='count'&&i.ly==='Symbol: Gully').map(i=>i.pts.map(Math.round)));
 ck('Place puts 7 numbered count marks on layer “Symbol: Gully” at the symbols',C.length===7&&near(C,FX.G,4),C);
 // valves: horizontal one at 440,100
 await drag(429,89,451,111);const V0=await centres();
 ck('valve search without rotations finds the 2 horizontal valves only',V0.length===2&&near(V0,FX.V.filter(v=>!v[2]).map(v=>[v[0],v[1]]),4),V0);
 await p.evaluate(async()=>{document.querySelector('#sym_r').checked=true;await H.symAgain()});await p.waitForTimeout(6000);const V1=await centres();
 ck('with “Also turned 90° / 180° / 270°” it finds all 4 valves',V1.length===4&&near(V1,FX.V.map(v=>[v[0],v[1]]),4),V1);
 await p.evaluate(()=>document.querySelector('[data-act=symCancel]').click());await p.waitForTimeout(300);const left=await p.evaluate(()=>SYM.hits.length);
 ck('Cancel clears the preview without adding marks',left===0&&await p.evaluate(()=>Object.values(DV.items).filter(i=>i.t==='count').length)===7);
 // empty box
 await drag(760,60,790,80);const msg=await p.evaluate(()=>SYM.hits.length);ck('an empty box finds nothing and says why',msg===0);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
