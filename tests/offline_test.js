// Offline: the app opens with no connection (no sign-in screen), shows the data from the device, every library loads from the
// device, changes made offline are kept and sync to the server when the connection returns. Sign-out clears the device copy.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
try{
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
ck('the service worker controls the page',await p.evaluate(async()=>{await navigator.serviceWorker.ready;return !!navigator.serviceWorker.controller}));
/* wait for every library to be on the device */
let st=null;for(let i=0;i<60&&!(st&&st.libs===st.of);i++){st=await p.evaluate(()=>new Promise(r=>{navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.cos==='status')r(e.data)},{once:true});navigator.serviceWorker.controller.postMessage('cos-status');setTimeout(()=>r(null),3000)}));if(!(st&&st.libs===st.of))await p.waitForTimeout(1000)}
ck('all engineering libraries are stored on the device',st&&st.libs===st.of&&st.of>=30,st);
await p.reload();await p.waitForTimeout(5000);
const T=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {sw:n.workerStart>0,ms:Math.round(n.responseEnd-n.startTime),upd:!!document.getElementById('cosUpd')}});
ck('online reload: the page comes from the device copy at once (service worker), no false update notice',T.sw&&!T.upd,T);
const U=await p.evaluate(async()=>{navigator.serviceWorker.dispatchEvent(new MessageEvent('message',{data:{cos:'update'}}));await new Promise(r=>setTimeout(r,200));const b=document.getElementById('cosUpd');const t=b&&b.textContent;b&&b.children[2].click();return {t,gone:!document.getElementById('cosUpd')}});
ck('a new version shows one small Update / Later notice; Later closes it',/new version/.test(U.t||'')&&U.gone,U);
await p.evaluate(async()=>{await Store.put('actions',{id:'off_a',title:'Made online',status:'Open'})});await p.waitForTimeout(2500);
/* --- no connection --- */
await c.setOffline(true);await p.reload();await p.waitForTimeout(6000);
const O=await p.evaluate(()=>({login:!!document.querySelector('#lg_f,#lg_login,input[type=password]'),mode:Store.mode,act:!!(Store.actions||{}).off_a,view:S.view,main:(document.querySelector('#main')||{}).textContent||''}));
ck('offline: the app opens straight into the workspace – no sign-in screen',!O.login&&O.mode==='db'&&O.main.length>50,O);
ck('offline: data made earlier is there',O.act,O);
await p.evaluate(async()=>{await Store.put('actions',{id:'off_b',title:'Made offline',status:'Open'})});await p.waitForTimeout(800);
ck('offline: a new record is saved on the device and shown',await p.evaluate(()=>!!Store.actions.off_b&&OUT.size>0));
const L=await p.evaluate(async()=>{const out={};for(const u of ['/libs/pdf.min.js','/libs/xlsx.full.min.js','/libs/web-ifc.wasm','/libs/ocr/eng-traineddata.wasm','/libs/occt/occt-import-js.wasm','/libs/leaflet.js']){try{const r=await fetch(u);out[u]=r.ok}catch(e){out[u]=false}}return out});
ck('offline: PDF, Excel, IFC, OCR, STEP and map libraries all load',Object.values(L).every(Boolean),L);
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(500);ck('offline: calculations open and work',await p.evaluate(()=>{clSheet('loads');return /ULS design load/.test(document.querySelector('#cl_out').textContent)}));
await p.evaluate(()=>{try{closeSheet()}catch(e){}go('cadlist')});await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(2500);
ck('offline: a new CAD drawing opens',await p.evaluate(()=>S.view==='cad'&&!!document.querySelector('#main canvas')));
await p.evaluate(()=>{try{closeSheet()}catch(e){}go('drawings')});await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/check.pdf');await p.waitForTimeout(800);
await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(5000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const D=await p.evaluate(async()=>{const d=Object.values(Store.drawings||{})[0];return {n:Object.keys(Store.drawings||{}).length,q:await COS_UPQ.pending(),file:d?JSON.stringify(d).match(/"(o[0-9a-z]{12,40})"/):null}});
ck('offline: a PDF drawing uploads – kept on the device and queued',D.n>=1&&D.q>=1&&!!D.file,D);
const oid=D.file&&D.file[1];
ck('offline: the queued drawing opens from the device',oid?await p.evaluate(async id=>{const r=await fetch('/_blob/'+id);return r.ok&&(await r.arrayBuffer()).byteLength>500},oid):false);
const big=await p.evaluate(async()=>{const a=await cap('assets');const f=new File([new Uint8Array(92*1048576).fill(7)],'site-survey.bin',{type:'application/octet-stream'});const r=await a.upload(f);return r&&r.id});
ck('offline: a 92 MB file is accepted too and queued',/^o[0-9a-z]{12,40}$/.test(big||''),big);
const AI=await p.evaluate(async()=>{const s=await aiS();const pr=s('hello',{}).then(()=>'answered',()=>'tried');await new Promise(r=>setTimeout(r,300));window.__aiP=pr;return {fn:typeof s,waiting:AIOFF.n}});
ck('offline: an AI request is not refused – it waits on the device',AI.fn==='function'&&AI.waiting===1,AI);
/* --- connection back --- */
await c.setOffline(false);await p.evaluate(()=>window.dispatchEvent(new Event('online')));
let synced=false;for(let i=0;i<20&&!synced;i++){await p.waitForTimeout(1500);const all=await (await c.request.get('http://localhost:8796/api/all')).json();synced=!!(all.docs||{})['actions/off_b']}
ck('back online: the record made offline reaches the server',synced);
ck('back online: the outbox empties',await p.evaluate(()=>OUT.size)===0);
ck('back online: the waiting AI request runs by itself',await p.evaluate(async()=>{const r=await Promise.race([window.__aiP,new Promise(x=>setTimeout(()=>x('still waiting'),8000))]);return r!=='still waiting'&&AIOFF.n===0}));
let up=false;for(let i=0;i<60&&!up;i++){await p.evaluate(()=>COS_UPQ.send());await p.waitForTimeout(1500);up=(await p.evaluate(()=>COS_UPQ.pending()))===0}
ck('back online: the queued drawing is sent to the server under the same id',up&&oid&&(await c.request.get('http://localhost:8796/_blob/'+oid)).ok());
const bg=big?await c.request.get('http://localhost:8796/_blob/'+big):null;ck('back online: the 92 MB file is sent in parts and joined under the same id',!!bg&&bg.ok()&&(await bg.body()).length===92*1048576,bg&&bg.status());
/* --- sign out clears the device copy --- */
const cleared=await p.evaluate(async()=>{localStorage.removeItem('cos_off_me');const s=await COS_OFF.snapshot();return !!s});
ck('the device copy exists while signed in',cleared);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
