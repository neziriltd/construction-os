// Takes the real screenshots used by the 🎬 tutorials (media/help/<view>.jpg). Run after fresh.sh:
//   NODE_PATH=/opt/npm-tools/node_modules node tests/help_shots.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'..','media','help');fs.mkdirSync(OUT,{recursive:true});
const VIEWS=['home','drawings','takeoff','bim','cadlist','pdftools','docsreview','drive','doclib','rams','itp','insp','cde','handover','approvals','shop','office','calcs','kpis','plans','backup','support','tutorials','accessctl'];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});
 await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);
 // a drawing with a few markups for the drawing screens
 const pdf=fs.readFileSync(path.join(__dirname,'fx','test_drawing.pdf')).toString('base64');
 await p.evaluate(async b64=>{try{closeSheet()}catch(e){}go('drawings');await new Promise(r=>setTimeout(r,800));const u=Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0));dwBatchSheet([new File([u],'GA-101 Ground floor drainage.pdf',{type:'application/pdf'})]);await new Promise(r=>setTimeout(r,500));await H.dwBatchGo(document.querySelector('[data-act=dwBatchGo]')||{disabled:false,innerHTML:''})},pdf);
 await p.waitForTimeout(2500);
 const shot=async n=>{await p.waitForTimeout(1800);await p.screenshot({path:path.join(OUT,n+'.jpg'),type:'jpeg',quality:62});console.log('📸',n)};
 for(const v of VIEWS){try{await p.evaluate(v=>{try{closeSheet()}catch(e){}try{if(typeof vdStop==='function')vdStop(true)}catch(e){}try{window.cosAccess&&cosAccess.close()}catch(e){}go(v);scrollTo(0,0)},v);await shot(v)}catch(e){console.log('skip',v,e.message.slice(0,80))}}
 try{await p.evaluate(()=>{try{window.cosAccess&&cosAccess.close()}catch(e){}go('drawings');const d=Object.values(Store.drawings)[0];if(d)openDrawing(d.id)});await p.waitForTimeout(4000);
  await p.evaluate(()=>{const u=Math.max(DV.W,DV.H);dvAdd({t:'len',pts:[u*.2,u*.3,u*.55,u*.3],c:'#ef4444'});dvAdd({t:'area',pts:[u*.25,u*.4,u*.45,u*.4,u*.45,u*.55,u*.25,u*.55],c:'#22c55e'});dvAdd({t:'cloud',pts:[u*.6,u*.2,u*.75,u*.32],c:'#3b82f6'});DV.tool='sel';dvTools();dvCtx();MKX.mkList()});
  await shot('drawing')}catch(e){console.log('skip drawing',e.message)}
 console.log(JSON.stringify({errs}));await b.close()})();
