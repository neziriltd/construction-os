// Drawing screen layout and editing with real taps: the quick-access toolbar sits in its own row under the drawing header
// (no button covers another, on desktop and phone), the ✏ Edit button is reachable, a box drawn with the mouse can be undone and
// redone from the toolbar, and converting the drawing to CAD keeps markup colours, fills, text borders and clean text.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
try{
for(const vp of [{width:1280,height:900,n:'desktop'},{width:390,height:844,n:'phone'}]){
 const c=await b.newContext({viewport:{width:vp.width,height:vp.height},hasTouch:vp.width<500});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(vp.n+': '+e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/annots.pdf');await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(()=>openDrawing(Object.values(Store.drawings).find(x=>/annots/.test(x.name)).id));await p.waitForTimeout(3000);
 const L=await p.evaluate(()=>{const bs=[...document.querySelectorAll('#main button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0});const o=[];for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){if(bs[i].contains(bs[j])||bs[j].contains(bs[i]))continue;const a=bs[i].getBoundingClientRect(),c=bs[j].getBoundingClientRect();const x=Math.min(a.right,c.right)-Math.max(a.left,c.left),y=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);if(x>2&&y>2)o.push((bs[i].title||bs[i].innerText)+' ✕ '+(bs[j].title||bs[j].innerText))}
  const qd=document.querySelector('.qadk');const q=(qd||document.querySelector('#qat')).getBoundingClientRect(),t=document.querySelector('.dv-top').getBoundingClientRect(),v=document.querySelector('#dv_vp').getBoundingClientRect();const strip=document.querySelector('.dv-top .dvstrip');const sc=!!strip&&strip.scrollWidth>strip.clientWidth+1&&getComputedStyle(strip).overflowX==='auto';const off=[...document.querySelectorAll('.dv-top button')].filter(b=>{const r=b.getBoundingClientRect();if(sc&&strip.contains(b))return false;return r.width>0&&(r.left<0||r.right>innerWidth+1)}).map(b=>b.innerText.trim());return {o,off,order:qd?(document.querySelector('.dv-top').contains(qd)&&v.top>=t.bottom-1):(q.top>=t.bottom-1&&v.top>=q.bottom-1),sheet:v.height>150}});
 ck(vp.n+': toolbar in the drawing menu row (no separate row), nothing covers another button',!L.o.length&&L.order&&L.sheet,L);
 ck(vp.n+': every drawing header button is on screen or in the sideways-scrolling tool row (none pushed off the edge)',!L.off.length,L.off);await p.screenshot({path:'/tmp/dvlay_'+vp.n+'.png'});
 const eb=await p.evaluate(()=>{const e=document.querySelector('[data-act=dvEditContent]');e.scrollIntoView({inline:'nearest',block:'nearest'});const r=e.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const top=document.elementFromPoint(x,y);return top===e||e.contains(top)});
 ck(vp.n+': ✏ Edit button is not covered',eb);
 const sv=await p.evaluate(()=>{const r=document.querySelector('#dv_svg').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
 await p.evaluate(()=>document.querySelector('[data-t=rect]').click());const n0=await p.evaluate(()=>Object.keys(DV.items).length);
 await p.mouse.move(sv.x+sv.w*.3,sv.y+sv.h*.3);await p.mouse.down();await p.mouse.move(sv.x+sv.w*.5,sv.y+sv.h*.5,{steps:5});await p.mouse.up();await p.waitForTimeout(400);const n1=await p.evaluate(()=>Object.keys(DV.items).length);
 const clk=async re=>{const xy=await p.evaluate(s=>{const e=[...document.querySelectorAll('.qadk .qab,#qat:not(.qadocked) .qab')].find(x=>new RegExp(s).test(x.title||''));e.scrollIntoView({inline:'nearest',block:'nearest'});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}},re);await p.mouse.click(xy.x,xy.y);await p.waitForTimeout(400);return p.evaluate(()=>Object.keys(DV.items).length)};
 const n2=await clk('^Undo'),n3=await clk('^Redo');
 ck(vp.n+': box drawn with the mouse, toolbar Undo removes it, Redo brings it back',n1===n0+1&&n2===n0&&n3===n1,[n0,n1,n2,n3]);
 if(vp.n==='desktop'){
  const box=await p.evaluate(()=>{const e=document.querySelector('[data-act=dvEditContent]').getBoundingClientRect();return {x:e.left+e.width/2,y:e.top+e.height/2}});await p.mouse.click(box.x,box.y);await p.waitForTimeout(3500);
  const C=await p.evaluate(()=>{const E=CADX.W.ents;const has=(ly,t)=>E.some(e=>e.ly===ly&&e.t===t);const lc=n=>(CADX.W.layers.find(l=>l.n===n)||{}).c;
   return {view:S.view,green:has('Markups #009900','p')&&has('Markups #009900','h'),greenCol:lc('Markups #009900'),red:has('Markups #ff0000','h'),pourBox:E.filter(e=>e.ly==='Markups #ff0000'&&e.t==='p').length,txt:E.filter(e=>e.t==='t').map(e=>e.s),fillO:(E.find(e=>e.t==='h')||{gr:{}}).gr.o}});
  ck('✏ Edit opens CAD with each markup on a layer of its own colour, filled boxes filled, the text border kept',C.view==='cad'&&C.green&&C.greenCol==='#009900'&&C.red&&C.pourBox>=2&&C.fillO===0.18,C);
  ck('control codes in PDF notes are cleaned (RFI 042 – confirm cover)',C.txt.includes('RFI 042 – confirm cover')&&!C.txt.some(s=>/[\u0000-\u001f]/.test(s)),C.txt);
 }
 await c.close()}
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
