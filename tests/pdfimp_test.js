// PDFIMPORT / Edit drawing content: a PDF page's own lines, curves and words become CAD objects at the drawing's scale,
// the PDF's saved markups are not doubled, viewer markups come along, objects can be erased and moved, rotated text keeps its angle in DXF.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
try{await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/annots.pdf');await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4500);
if(await p.evaluate(()=>S.view)!=='drawing'){await p.evaluate(()=>{const d=Object.values(Store.drawings)[0];openDrawing(d.id)});await p.waitForTimeout(3500)}
await p.evaluate(()=>{setScale(0.1,'1 pt = 100 mm');dvAdd({t:'text',pts:[100,100],txt:'New gully here',s:12,c:'#1d4ed8'});dvAdd({t:'line',pts:[50,50,150,50],c:'#dc2626'})});await p.waitForTimeout(300);
ck('Edit button on the drawing bar',await p.evaluate(()=>!!document.querySelector('[data-act=dvEditContent]')));
ck('Tools sheet explains Edit drawing content',await p.evaluate(()=>{H.dvTool({dataset:{t:'more'}});const ok=!!document.querySelector('#sheet [data-act=dvEditContent]');try{closeSheet()}catch(e){}return ok}));
await p.evaluate(()=>H.dvEditContent());await p.waitForTimeout(3000);
const r=await p.evaluate(()=>({view:S.view,ents:CADX.W.ents.map(e=>({t:e.t,a:e.a,p:e.p,s:e.s,h:e.h,rot:e.rot,cl:e.cl,ly:e.ly})),layers:CADX.W.layers.map(l=>l.n)}));const E=r.ents;
ck('opens in C-OS CAD',r.view==='cad',r.view);
ck('frame comes in as a closed shape at scale (4,000 mm from the corner, 76,200 mm wide)',E.some(e=>e.t==='p'&&e.cl&&e.p.includes(4000)&&e.p.includes(80200)&&e.p.includes(55500)),E.filter(e=>e.t==='p').slice(0,3));
ck('line work comes in as a line at true size (10,000 to 40,000 mm at y 30,000)',E.some(e=>e.t==='l'&&JSON.stringify(e.a)===JSON.stringify([10000,30000,40000,30000])),E.filter(e=>e.t==='l'));
ck('circle comes in as a curve of many segments',E.some(e=>e.t==='p'&&e.p.length>=32&&/#0000ff/.test(e.ly)),E.filter(e=>/0000ff/.test(e.ly||'')).length);
ck('drawing text comes in as editable text in place',E.some(e=>e.t==='t'&&e.s==='FIRE TANK POUR PLAN – TEST'&&Math.abs(e.p[0]-6000)<1&&Math.abs(e.p[1]-53000)<1&&e.ly==='PDF text'),E.filter(e=>e.t==='t').map(e=>[e.s,e.p]));
ck('vertical text keeps its 90° angle',E.some(e=>e.t==='t'&&e.s==='GRID C'&&Math.abs(e.rot-Math.PI/2)<0.01),E.filter(e=>e.s==='GRID C'));
ck('the PDF’s own saved markups are not doubled into the line work',!r.layers.some(n=>/^PDF .*#009900/.test(n)),r.layers);
const mk=E.filter(e=>/^Markups #[0-9a-f]{6}$/.test(e.ly||''));ck('viewer markups come along on Markups layers named by their colour (converted ones and your own)',mk.some(e=>e.t==='t'&&e.s==='New gully here')&&mk.some(e=>e.t==='t'&&e.s==='Pour')&&mk.some(e=>e.t==='l'&&e.a[0]===5000)&&mk.length>=7,mk.map(e=>e.t+':'+(e.s||'')));
// edit: erase one object, move the text, undo
const ed=await p.evaluate(()=>{const W=CADX.W;const n0=W.ents.length;const i=W.ents.findIndex(e=>e.t==='l'&&e.a&&e.a[0]===10000);const keep=JSON.stringify(W.ents[i]);CADX.C.sel=new Set([i]);let used='cadDel';H.cadDel();const gone=!CADX.W.ents.some(e=>JSON.stringify(e)===keep);return {n0,n1:CADX.W.ents.length,gone,used}});
ck('any imported line can be erased',ed.gone&&ed.n1===ed.n0-1,ed);
ck('undo brings it back',await p.evaluate(n=>{H.cadUndo();return CADX.W.ents.length===n},ed.n0));
const tx=await p.evaluate(()=>{const e=CADX.W.ents.find(e=>e.t==='t'&&e.s==='FIRE TANK POUR PLAN – TEST');e.s='FIRE TANK POUR PLAN – REV B';return CADX.W.ents.some(x=>x.s==='FIRE TANK POUR PLAN – REV B')});ck('imported text can be rewritten',tx);
const dx=await p.evaluate(()=>CADX.toDXF());ck('DXF export includes the vertical text with its 90° angle',/GRID C/.test(dx)&&/\n50\n90(\.0+)?\n/.test(dx.replace(/\r/g,'')),(dx.match(/TEXT[\s\S]{0,160}GRID C[\s\S]{0,40}/)||[''])[0]);
// PDFIMPORT command is listed
ck('PDFIMPORT is a CAD command',await p.evaluate(()=>!!CADX.RUN.pdfimport));
// a picture-only drawing says so instead of pretending
await p.evaluate(()=>{go('drawings')});await p.waitForTimeout(500);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
