// PDF tools 2: radius and angle values, cut-outs in measured areas, the measurement legend (screen and PDF), and bookmarks written into the exported PDF.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
try{await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',''+__dirname+'/fx/test_drawing.pdf');await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4000);
if(await p.evaluate(()=>S.view)!=='drawing'){await p.evaluate(()=>{const d=Object.values(Store.drawings)[0];openDrawing(d.id)});await p.waitForTimeout(3000)}
await p.evaluate(()=>setScale(0.01,'1 unit = 10 mm'));await p.waitForTimeout(300);
// radius and angle give the right values
const ra=await p.evaluate(()=>{dvAdd({t:'radius',pts:[100,100,130,140],c:'#2563eb'});dvAdd({t:'angle',pts:[200,100,100,100,100,0],c:'#16a34a'});const its=Object.values(DV.items);const svg=document.querySelector('#dv_svg').textContent;return svg});
ck('radius shows R 0.50 m (50 units × 10 mm) and Ø 1.00 m',/R 0\.50 m · Ø 1\.00 m/.test(ra),ra.slice(0,200));ck('angle shows 90.0°',/90\.0°/.test(ra),ra.slice(0,200));
// cut-out: 200 × 100 units area (2.00 m²) minus 50 × 40 hole (0.20 m²)
const id=await p.evaluate(()=>{dvAdd({t:'area',pts:[300,300,500,300,500,400,300,400],c:'#dc2626'});return Object.values(DV.items).find(i=>i.t==='area').id});
await p.evaluate(id=>{DV.sel=id;H.dvCutStart()},id);ck('cut-out tool shows its helper',await p.evaluate(()=>/Cut-out/.test(document.querySelector('#dv_ctx').textContent)&&DV.tool==='cutout'));
await p.evaluate(()=>{[[350,330],[400,330],[400,370],[350,370]].forEach(([x,y])=>DV_TAPX.cutout(x,y))});ck('Finish appears after 3 corners',await p.evaluate(()=>!!document.querySelector('[data-act=dvCutFinish]')));
await p.evaluate(()=>H.dvCutFinish());
const A=await p.evaluate(id=>{const it=DV.items[id];return {a:unitsArea(it.pts)*0.0001,cuts:it.cuts,tool:DV.tool}},id);ck('area after cut-out is 1.80 m²',Math.abs(A.a-1.8)<1e-9&&A.cuts===1&&A.tool==='sel',A);
await p.evaluate(()=>{const b=[...document.querySelectorAll('#toast button')].find(x=>/Undo/.test(x.innerText));b&&b.click()});await p.waitForTimeout(200);
ck('Undo puts the full area back',await p.evaluate(id=>Math.abs(unitsArea(DV.items[id].pts)*0.0001-2)<1e-9,id));
await p.evaluate(id=>{DV.sel=id;H.dvCutStart();[[350,330],[400,330],[400,370],[350,370]].forEach(([x,y])=>DV_TAPX.cutout(x,y));H.dvCutFinish()},id);
const out=await p.evaluate(id=>{DV.sel=id;H.dvCutStart();[[290,330],[400,330],[400,370]].forEach(([x,y])=>DV_TAPX.cutout(x,y));H.dvCutFinish();const r=[unitsArea(DV.items[id].pts)*0.0001,document.querySelector('#toast')&&document.querySelector('#toast').textContent];H.dvCutCancel();return r},id);
ck('a cut-out outside the area is refused',Math.abs(out[0]-1.8)<1e-9&&/inside the area/.test(out[1]||''),out);
ck('the cut-out area shows unfilled (point in the hole is not in the area)',await p.evaluate(id=>!PDF2.inPoly(375,350,DV.items[id].pts)&&PDF2.inPoly(320,350,DV.items[id].pts),id));
// a second cut-out keeps working
await p.evaluate(id=>{DV.sel=id;H.dvCutStart();[[420,320],[480,320],[480,380],[420,380]].forEach(([x,y])=>DV_TAPX.cutout(x,y));H.dvCutFinish()},id);
ck('second cut-out: 1.80 − 0.36 = 1.44 m²',await p.evaluate(id=>Math.abs(unitsArea(DV.items[id].pts)*0.0001-1.44)<1e-9&&DV.items[id].cuts===2,id));
// legend
await p.evaluate(()=>{dvAdd({t:'len',pts:[0,500,300,500],c:'#2563eb'});dvAdd({t:'len',pts:[0,520,100,520],c:'#2563eb'});dvAdd({t:'count',pts:[10,10],c:'#f59e0b'});dvAdd({t:'count',pts:[20,10],c:'#f59e0b'})});
ck('Tools sheet offers the legend and bookmarks',await p.evaluate(()=>{H.dvTool({dataset:{t:'more'}});const ok=!!document.querySelector('#sheet [data-act=dvLegend]')&&!!document.querySelector('#sheet [data-act=dvBm]');return ok||(()=>{try{chestSheet}catch(e){}return false})()})||await p.evaluate(()=>{sheet('<h3>🧰 Tools</h3><div><button class="btn" data-act="dvpML">x</button></div>');return !!document.querySelector('#sheet [data-act=dvLegend]')}));
await p.evaluate(()=>{try{closeSheet()}catch(e){}H.dvLegend();DV_TAPX.legend(600,50)});
const L=await p.evaluate(()=>({rows:PDF2.legRows(DV.page),svg:document.querySelector('#dv_svg').textContent}));
ck('legend totals: length 4.00 m from 2, area 1.44 m², count 2',L.rows.some(r=>r.l==='Length × 2'&&r.v==='4.00 m')&&L.rows.some(r=>r.l==='Area × 1'&&r.v==='1.44 m²')&&L.rows.some(r=>r.l==='Count × 2'),L.rows);
ck('legend is drawn on the drawing',/Measurement legend/.test(L.svg)&&/Length × 2/.test(L.svg)&&/4\.00 m/.test(L.svg),L.svg.slice(-300));
await p.evaluate(()=>dvAdd({t:'len',pts:[0,540,100,540],c:'#2563eb'}));ck('legend updates when you measure more',await p.evaluate(()=>/Length × 3/.test(document.querySelector('#dv_svg').textContent)));
// bookmarks
await p.evaluate(()=>{H.dvBm();document.querySelector('#bm_n').value='Ground floor plan';H.dvBmAdd()});
ck('bookmark is listed',await p.evaluate(()=>/Ground floor plan/.test(document.querySelector('#sheet').textContent)&&Object.values(DV.items).some(i=>i.t==='bookmark'&&i.txt==='Ground floor plan')));
// exported PDF carries the bookmark and the legend does not break the export
const s=await p.evaluate(async()=>{closeSheet();let out=null;const keep=download;let pr=null;download=(n,d)=>{pr=d.arrayBuffer().then(ab=>{const a=new Uint8Array(ab);let t='';for(let i=0;i<a.length;i++)t+=String.fromCharCode(a[i]);out=t})};try{await dvExportPDF();if(pr)await pr}finally{download=keep}return out||''});
ck('exported PDF has the bookmark',/\/Outlines/.test(s)&&/\/Title \(Ground floor plan\)/.test(s),s.length);
// persisted after reopen
await p.reload();await p.waitForTimeout(6000);await p.evaluate(()=>{try{closeSheet()}catch(e){}const d=Object.values(Store.drawings)[0];openDrawing(d.id)});await p.waitForTimeout(3000);
ck('cut-outs, legend and bookmark are kept after reopening',await p.evaluate(()=>{const v=Object.values(DV.items);const a=v.find(i=>i.t==='area');return a&&Math.abs(unitsArea(a.pts)*0.0001-1.44)<1e-9&&v.some(i=>i.t==='legend')&&v.some(i=>i.t==='bookmark')}));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
