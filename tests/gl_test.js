// Countries, project location, standards starting points, units, UTM coordinates, CAD command register, file formats.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});
 await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);const R={};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,220);
 try{
  const m=await p.evaluate(()=>{const G=GLX;const u=G.toUTM(51.5074,-0.1278);const back=G.fromUTM(u.E,u.N,u.zone,u.hemi);const s=G.toUTM(-33.8688,151.2093);
   return {u,back,s,ft:G.convert('length',1,'ft','m'),inch:G.convert('length',1,'in','mm'),c:G.convert('temperature',100,'°C','°F'),k:G.convert('temperature',0,'°C','K'),kip:G.convert('force',1,'kip','kN'),psi:G.convert('pressure',1,'MPa','psi'),gal:G.convert('volume',1,'US gal','L'),bad:G.convert('length','x','m','ft'),
    n:G.CTRY.length,uk:G.suggestions('GB'),de:G.suggestions('DE'),us:G.suggestions('US'),cmds:G.CMDREG.length,impl:G.CMDREG.filter(r=>r.status==='Implemented').length,fmt:G.FMT.length}});
  ck('UTM London (zone 30N, published E 699316 / N 5710164)',m.u.zone===30&&m.u.hemi==='N'&&Math.abs(m.u.E-699316)<2&&Math.abs(m.u.N-5710164)<2&&m.u.epsg===32630,m.u);
  ck('UTM round trip under 1 mm',Math.abs(m.back.lat-51.5074)<1e-8&&Math.abs(m.back.lon+0.1278)<1e-8,m.back);
  ck('UTM Sydney (zone 56S, published E 334369 / N 6250948)',m.s.zone===56&&m.s.hemi==='S'&&Math.abs(m.s.E-334369)<3&&Math.abs(m.s.N-6250948)<3,m.s);
  ck('exact unit factors',m.ft===0.3048&&Math.abs(m.inch-25.4)<1e-12&&Math.abs(m.c-212)<1e-9&&Math.abs(m.k-273.15)<1e-9&&Math.abs(m.kip-4.4482216152605)<1e-9&&Math.abs(m.psi-145.03773773)<1e-6&&Math.abs(m.gal-3.785411784)<1e-9,m);
  ck('no silent result for bad input',m.bad!==m.bad);
  ck('countries in every region',m.n>=100,m.n);ck('UK suggestion uses UK law',/CDM/.test(m.uk.hsRegs)&&/Approved Documents/.test(m.uk.buildRegs)&&m.uk.currency==='GBP');
  ck('Germany suggestion uses Eurocodes, not UK law',/EN 1992/.test(m.de.stdDesign)&&!/CDM|COSHH/.test(m.de.hsRegs)&&m.de.currency==='EUR');
  ck('USA suggestion uses IBC, OSHA and US units',/IBC/.test(m.us.buildRegs)&&/OSHA/.test(m.us.hsRegs)&&m.us.units==='US customary'&&m.us.currency==='USD');
  ck('CAD command register',m.cmds>=130&&m.impl>=30,m);ck('file format matrix',m.fmt>=25);
  // project location
  const pl=await p.evaluate(async()=>{const c=clone(Store.c());if(!c.projects.length){c.projects.push({id:'pDE1',name:'Berlin Depot'})}else c.projects[0].name='Berlin Depot';await Store.putCfg(c);const pid=Store.c().projects[0].id;LS.set('proj',pid);await new Promise(r=>setTimeout(r,900));
   go('global');H.glTab({dataset:{t:'proj'}});await new Promise(r=>setTimeout(r,600));const sel=document.querySelector('#gl_c');sel.value='DE';sel.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,300));
   const note=/starting points/.test(document.querySelector('#main').textContent);H.glFill();const sd=document.querySelector('[data-glf=stdDesign]').value;document.querySelector('[data-glf=region]').value='Berlin';document.querySelector('[data-glf=lat]').value='52.52';document.querySelector('[data-glf=lon]').value='13.405';
   document.querySelector('[data-glf=crs]').value='25833';document.querySelector('[data-glf=checkedBy]').value='A. Engineer CEng';await H.glSave();await new Promise(r=>setTimeout(r,300));const L=Store.c().projects.find(x=>x.id===pid).loc;
   document.querySelector('[data-glf=lat]').value='95';const t0=L.savedAt;await H.glSave();const L2=Store.c().projects.find(x=>x.id===pid).loc;
   go('doclib');await new Promise(r=>setTimeout(r,700));const warn=(document.getElementById('gl_juris')||{}).textContent||'';return {note,sd,L,unchanged:L2.savedAt===t0,warn}});
  ck('location form shows the starting-point note',pl.note);ck('suggested standards filled for Germany',/EN 1990/.test(pl.sd),pl.sd);
  ck('location saved with country, region, CRS and checker',pl.L.country==='DE'&&pl.L.region==='Berlin'&&pl.L.crs==='25833'&&pl.L.checkedBy==='A. Engineer CEng'&&pl.L.currency==='EUR',pl.L);
  ck('impossible latitude refused',pl.unchanged);ck('UK-only templates flagged on a German project',/Germany|Deutschland/.test(pl.warn)&&/UK terms/.test(pl.warn),pl.warn);
  const ui=await p.evaluate(async()=>{const out={};go('global');await new Promise(r=>setTimeout(r,400));for(const t of ['std','units','coord','cmd','fmt']){H.glTab({dataset:{t}});await new Promise(r=>setTimeout(r,150));await new Promise(r=>setTimeout(r,250));out[t]=document.querySelector('#main').textContent.length}
   H.glTab({dataset:{t:'coord'}});await new Promise(r=>setTimeout(r,400));document.querySelector('#gl_lat').value='40.7128';document.querySelector('#gl_lon').value='-74.0060';H.glToUtm();out.ny=document.querySelector('#gl_cr').textContent;
   H.glTab({dataset:{t:'cmd'}});await new Promise(r=>setTimeout(r,400));let blob=null;const d=window.download;window.download=(n,b)=>{blob=[n,b.size]};H.glCmdCsv();window.download=d;out.csv=blob;
   H.glTab({dataset:{t:'units'}});await new Promise(r=>setTimeout(r,400));const q=document.querySelector('#gl_uq');q.value='pressure';q.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,150));out.unitsRes=document.querySelector('#gl_ur').textContent;return out});
  ck('every tab renders',['std','units','coord','cmd','fmt'].every(k=>ui[k]>400),ui);ck('New York UTM zone 18N',/Zone 18N \(EPSG:32618\)/.test(ui.ny)&&/E 583959/.test(ui.ny),ui.ny);ck('command register CSV',ui.csv&&/command register\.csv$/.test(ui.csv[0])&&ui.csv[1]>3000,ui.csv);ck('unit converter switches quantity',/Pa/.test(ui.unitsRes),ui.unitsRes);
 }catch(e){R.EXC=e.message.slice(0,400);R.at=Object.keys(R).length;try{R.view=await p.evaluate(()=>S.view+' '+(document.querySelector('.chip.on')||{}).textContent)}catch(_){}}
 R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
