// BIM 2: RENDER – sun position by latitude, date and solar time, image size, sun study, and the 3D view restored.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
/* 21 June: declination 23.44°; at latitude 51.5° the noon sun is 90 − 51.5 + 23.44 = 61.94° up, due south (180°) */
const s=await run(()=>({noon:COSRENDER.sunPos(51.5,172,12),pm:COSRENDER.sunPos(51.5,172,15),dec:COSRENDER.sunPos(51.5,355,12),doy:COSRENDER.doyOf('2027-06-21')}));
ck('21 June noon at 51.5° N: sun 61.9° up, due south',Math.abs(s.noon.alt-61.94)<0.05&&Math.abs(s.noon.az-180)<0.01,s.noon);
ck('3 pm the sun has moved west of south and dropped',s.pm.az>200&&s.pm.az<270&&s.pm.alt<s.noon.alt&&s.pm.alt>35,s.pm);
ck('21 December noon: sun about 15° up (90 − 51.5 − 23.4)',Math.abs(s.dec.alt-15.1)<0.3,s.dec);
ck('day of year of 21 June is 172',s.doy===172,s.doy);
await run(()=>{CADX.W.solids=[{id:'r1',n:'Block',k:'box',x:0,y:0,z:0,w:10000,d:6000,h:9000,mat:'concrete',xf:{}}];CADX.typed('RENDER')});await p.waitForTimeout(400);
await run(()=>{const I=[...document.querySelectorAll('.d_in')];const v=[51.5,'2027-06-21',15,0,800,450,1,'9,12'];v.forEach((x,i)=>{if(I[i])I[i].value=String(x)});document.querySelector('[data-act=dOk]').click()});await p.waitForTimeout(9000);
const L=await run(()=>({r:CADX.C.lastRender,img:[...document.querySelectorAll('#sheet img')].map(i=>[i.naturalWidth,i.naturalHeight]),links:[...document.querySelectorAll('#sheet a[download]')].map(a=>a.download),ui:!!(window.M3&&M3.ui&&M3.ui.run)}));
ck('a sun study of three times (15:00, 09:00, 12:00) is rendered at 800 × 450',L.r&&L.r.length===3&&L.r.every(x=>x.w===800&&x.h===450&&x.len>5000)&&L.img.length===3&&L.img.every(([w,h])=>w===800&&h===450),L);
ck('the morning sun comes from the east, the afternoon from the west',L.r&&L.r[1].az<180&&L.r[0].az>180,L.r);
ck('each image can be saved as a PNG named by date and time',L.links.join()==='render-2027-06-21-15.png,render-2027-06-21-9.png,render-2027-06-21-12.png',L.links);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
