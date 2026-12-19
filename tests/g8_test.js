// G-8 material quantities from measured areas and lengths.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});
 await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);const R={};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,240);
 const pdf=fs.readFileSync(path.join(__dirname,'fx','test_drawing.pdf')).toString('base64');
 try{
 await p.evaluate(async b64=>{try{closeSheet()}catch(e){}go('drawings');await new Promise(r=>setTimeout(r,600));const u=Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0));dwBatchSheet([new File([u],'GA.pdf',{type:'application/pdf'})]);await new Promise(r=>setTimeout(r,400));await H.dwBatchGo(document.querySelector('[data-act=dwBatchGo]'))},pdf);
 await p.waitForTimeout(1500);await p.evaluate(()=>{const d=Object.values(Store.drawings)[0];openDrawing(d.id)});await p.waitForTimeout(3500);
 const noScale=await p.evaluate(async()=>{dvAdd({t:'area',pts:[100,100,200,100,200,150,100,150],c:'#22c55e'});H.dvTool({dataset:{t:'sel'}});DV_TAPX.sel(150,100);await new Promise(r=>setTimeout(r,150));const btn=!!document.querySelector('#sheet [data-act=qOpen]');H.qOpen();await new Promise(r=>setTimeout(r,100));return {btn,msg:document.querySelector('#sheet').textContent}});
 ck('Quantities button on a measured area',noScale.btn);ck('refuses without a scale',/Set the scale first/.test(noScale.msg),noScale.msg.slice(0,120));
 // scale: 1 drawing unit = 0.1 m → rectangle 100 × 50 units = 10 m × 5 m = 50 m², perimeter 30 m
 const r=await p.evaluate(async()=>{closeSheet();setScale(0.1,'test 1 unit = 0.1 m',true);await new Promise(r=>setTimeout(r,100));DV_TAPX.sel(150,100);await new Promise(r=>setTimeout(r,150));H.qOpen();await new Promise(r=>setTimeout(r,100));
  const set=async(k,v)=>{const e=document.querySelector('[data-qf="'+k+'"]');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,450))};const txt=()=>document.querySelector('#sheet').textContent;const sw=async k=>{const s=document.querySelector('#q_k');s.value=k;s.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,150))};
  const head=txt();await set('th','200');const half=txt();await set('waste','5');const conc=txt();
  await sw('rebar');await set('th','200');await set('rate','120');const reb=txt();
  await sw('formwork');await set('th','200');const fw=txt();
  await sw('excav');await set('d','1.5');await set('bulk','25');const ex=txt();
  await sw('subbase');await set('th','150');await set('rho','2.1');const sb=txt();
  H.qNote();const it=Object.values(DV.items)[0];return {head,half,conc,reb,fw,ex,sb,cm:it.cm}});
 ck('area and perimeter from the scale',/Area 50 m²/.test(r.head)&&/perimeter 30 m/.test(r.head),r.head.slice(0,120));
 ck('waits for every figure',/Type every figure/.test(r.half));
 ck('concrete 50 m² × 200 mm = 10 m³, 10.5 with 5 %',/Volume[^]*10 m³/.test(r.conc)&&/10\.5 m³/.test(r.conc),r.conc.slice(0,300));
 ck('reinforcement 10 m³ × 120 kg/m³ = 1,200 kg = 1.2 t',/1,200 kg|1200 kg/.test(r.reb)&&/1\.2 t/.test(r.reb),r.reb.slice(0,300));
 ck('edge formwork 30 m × 200 mm = 6 m²',/6 m²/.test(r.fw),r.fw.slice(0,300));
 ck('excavation 75 m³ solid, 93.75 m³ loose',/75 m³/.test(r.ex)&&/93\.75 m³/.test(r.ex),r.ex.slice(0,300));
 ck('sub-base 7.5 m³ = 15.75 t',/7\.5 m³/.test(r.sb)&&/15\.75 t/.test(r.sb),r.sb.slice(0,300));ck('added to the comment',/Sub-base/.test(r.cm||''),r.cm);
 const l=await p.evaluate(async()=>{closeSheet();dvAdd({t:'len',pts:[0,300,250,300],c:'#3b82f6'});DV_TAPX.sel(120,300);await new Promise(r=>setTimeout(r,150));H.qOpen();await new Promise(r=>setTimeout(r,100));
  const set=async(k,v)=>{const e=document.querySelector('[data-qf="'+k+'"]');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,450))};const sw=async k=>{const s=document.querySelector('#q_k');s.value=k;s.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,150))};const txt=()=>document.querySelector('#sheet').textContent;
  const opts=[...document.querySelectorAll('#q_k option')].map(o=>o.value);await set('allow','10');await set('unit','6');const pipe=txt();await sw('cable');await set('allow','10');await set('tails','4');const cab=txt();await sw('kerb');await set('unit','0.915');const kb=txt();return {opts,pipe,cab,kb}});
 ck('length offers pipe, cable, kerb only',JSON.stringify(l.opts)==='["pipe","cable","kerb"]',l.opts);ck('pipe 25 m + 10 % = 27.5 m, 5 pieces of 6 m',/27\.5 m/.test(l.pipe)&&/5 no\./.test(l.pipe),l.pipe.slice(0,300));
 ck('cable 25 × 1.1 + 4 = 31.5 m',/31\.5 m/.test(l.cab),l.cab.slice(0,300));ck('kerbs 25 m ÷ 0.915 = 28 units',/28 no\./.test(l.kb),l.kb.slice(0,300));
 }catch(e){R.EXC=e.message.slice(0,400)}
 R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
