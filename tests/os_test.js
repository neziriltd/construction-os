// GPS ⇄ OS National Grid (OSTN15/OSGM15) in the browser, checked against Ordnance Survey's own test points.
const fs=require('fs');const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const rd=f=>fs.readFileSync(__dirname+'/data/'+f,'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(','));
const IN=rd('OSTN15_OSGM15_TestInput_ETRStoOSGB.txt'),OUT=rd('OSTN15_OSGM15_TestOutput_ETRStoOSGB.txt');
const IN2=rd('OSTN15_OSGM15_TestInput_OSGBtoETRS.txt'),OUT2=rd('OSTN15_OSGM15_TestOutput_OSGBtoETRS.txt').filter(r=>r[1]==='RESULT');
try{
const before=await p.evaluate(()=>!!window.OSTN15);
const r=await p.evaluate(async({IN,OUT,IN2,OUT2})=>{const o={n:0,worst:0,miss:[],n2:0,worst2:0,out:0};const X=Object.fromEntries(OUT.map(r=>[r[0],r]));
 for(const [id,la,lo,h] of IN){const r=await GLX.toOSGB(+la,+lo,+h);const x=X[id];if(!x){if(r&&r.flag)o.out++;continue}if(!r){o.miss.push(id);continue}o.n++;o.worst=Math.max(o.worst,Math.abs(r.E-x[1]),Math.abs(r.N-x[2]),Math.abs(r.H-x[3]))}
 const Y=Object.fromEntries(OUT2.map(r=>[r[0],r]));for(const [id,E,N,H] of IN2){const r=await GLX.fromOSGB(+E,+N,+H);const y=Y[id];if(!y||!r)continue;o.n2++;o.worst2=Math.max(o.worst2,Math.abs(r.lat-y[2])*111320,Math.abs(r.lon-y[3])*111320*Math.cos(r.lat*Math.PI/180),Math.abs(r.h-y[4]))}return o},{IN,OUT,IN2,OUT2});
ck('OS data loads only when needed',!before);
ck('GPS → OS grid matches every OS test point to 1 mm',r.n===40&&r.worst<0.001&&!r.miss.length,r);
ck('OS grid → GPS matches every OS test point to 1 mm',r.n2===40&&r.worst2<0.001,r);
ck('points outside Great Britain are not converted',r.out===0,r.out);
const g=await p.evaluate(()=>({a:GLX.gridRef(651409.903,313177.270),b:GLX.gridRef(529067,179644,6),c:GLX.parseGridRef('NN 166 712'),d:GLX.parseGridRef('TQ2906779644'),e:GLX.parseGridRef('XX 123'),f:GLX.parseGridRef('TQ 12 345')}));
ck('grid references are written correctly',g.a==='TG 51409 13177'&&g.b==='TQ 290 796',g);
ck('grid references are read correctly',g.c&&g.c.E===216600&&g.c.N===771200&&g.d&&g.d.E===529067&&g.d.N===179644&&g.e===null&&g.f===null,g);
// the page itself
const ui=await p.evaluate(async()=>{go('global');H.glTab({dataset:{t:'coord'}});await new Promise(r=>setTimeout(r,300));const card=/OS National Grid/.test(document.querySelector('#main').textContent);
 $('#gl_olat').value='51.48936564950';$('#gl_olon').value='-0.11992557180';$('#gl_oh').value='66.0572';await H.glToOs();const out=$('#gl_os').textContent;
 $('#gl_oref').value='TQ 30000 76000';await H.glFromOs();const back=$('#gl_os').textContent;
 $('#gl_oref').value='';$('#gl_olat').value='48.0';$('#gl_olon').value='2.3';await H.glToOs();const refuse=$('#gl_os').textContent;
 return {card,out,back,refuse,lic:/Ordnance Survey/.test(document.querySelector('#main').textContent)}});
ck('converter is on the Coordinates tab with the OS licence',ui.card&&ui.lic,ui);
ck('page converts GPS to E, N, ODN height and grid reference',/Easting 530624\.97\d/.test(ui.out)&&/Northing 178388\.46\d/.test(ui.out)&&/ODN height 20\.54\d/.test(ui.out)&&/TQ 30624 78388/.test(ui.out),ui.out);
ck('page converts a grid reference back to GPS',/Latitude 51\.4\d+/.test(ui.back)&&/Longitude -0\.1\d+/.test(ui.back),ui.back);
ck('page refuses a point outside Great Britain',ui.refuse==='',ui.refuse);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
