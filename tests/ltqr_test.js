// LifeTrace phase 5: passport QR labels – id-only payload, scan resolution, replace, withdraw, scan log, A4 labels, NFC, deep link.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}window.__nfc=[];window.NDEFReader=class{async write(m){window.__nfc.push(m)}async scan(){}};});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);const W=ms=>p.waitForTimeout(ms);
try{
const ids=await p.evaluate(async()=>{const P=(Store.c().projects||[]).filter(x=>!x.archived);const pid=P[0].id;LS.set('proj',pid);
 const mk=async(ref,t)=>{const x={id:uid(),type:'wact',ref,status:'Planned',projectId:pid,createdAt:Date.now(),by:me(),v:{title:t,atype:'Repair'}};await Store.put('reg',x);return x.id};
 const a=await mk('WA-001','Secret client repair at 14 Oak Road');const b=await mk('WA-002','Pump replacement');await ltIssue('reg:'+a);await ltIssue('reg:'+b);return {a,b}});
const url=await p.evaluate(()=>ltPpUrl('PP-000001'));
ck('the label address holds only the app address and the passport number',url===await p.evaluate(()=>APP_URL)+'#pp-PP-000001'&&!/Oak|client/i.test(url),url);
// a real round trip: QR image → camera decode → passport
const rt=await p.evaluate(async()=>{const img=await qrData(ltPpUrl('PP-000001'));const blob=await (await fetch(img)).blob();const txt=await decodeQRFile(new File([blob],'x.png',{type:'image/png'}));const r=await ltResolve(txt);await new Promise(r=>setTimeout(r,200));
 return {txt,ok:r.ok,sheet:!!document.querySelector('.ltp'),label:(document.querySelector('[data-ltqr]')||{}).textContent||''}});
ck('a printed QR decodes back to the label and opens the right passport',rt.ok&&/#pp-PP-000001$/.test(rt.txt)&&rt.sheet,rt);
ck('the passport shows its label and the scan',/Label PP-000001/.test(rt.label)&&/1 scan/.test(rt.label),rt.label);
// replace: the old label stops working
await p.evaluate(async id=>{await H.ltqReplace({dataset:{ref:'reg:'+id}})},ids.a);
let r=await p.evaluate(async()=>[await ltResolve('#pp-PP-000001'),await ltResolve(ltPpUrl('PP-000001',2))].map(x=>({ok:x.ok,msg:x.msg})));
ck('after replacing, the old label is refused and the new one (version 2) opens',!r[0].ok&&/replaced/.test(r[0].msg)&&r[1].ok,r);
await p.evaluate(async id=>{await H.ltqOff({dataset:{ref:'reg:'+id}})},ids.a);
r=await p.evaluate(async()=>await ltResolve(ltPpUrl('PP-000001',2)));ck('a withdrawn label is refused',!r.ok&&/withdrawn/.test(r.msg),r);
await p.evaluate(async id=>{await H.ltqOn({dataset:{ref:'reg:'+id}})},ids.a);
r=await p.evaluate(async()=>await ltResolve(ltPpUrl('PP-000001',2)));ck('restoring it makes it work again',r.ok,r);
r=await p.evaluate(async()=>[await ltResolve('#pp-PP-999999'),await ltResolve('hello')]);ck('an unknown number and a non-LifeTrace code are refused',!r[0].ok&&/Unknown/.test(r[0].msg)&&!r[1].ok,r);
const sc=await p.evaluate(id=>{const s=Store.c().pp['reg:'+id].scans;return {n:s.length,bad:s.filter(x=>!x.ok).length,by:s[0].by}},ids.a);
ck('every scan is logged on the passport, refused ones too (5 scans, 2 refused)',sc.n===5&&sc.bad===2&&!!sc.by,sc);
// NFC
const nfc=await p.evaluate(async id=>{ltPassport('reg:'+id);await new Promise(r=>setTimeout(r,200));const btn=!!document.querySelector('[data-act="ltqNfc"]');await H.ltqNfc({dataset:{ref:'reg:'+id}});return {btn,rec:window.__nfc[0]}},ids.b);
ck('on an NFC phone the same address is written to a tag',nfc.btn&&nfc.rec&&nfc.rec.records[0].recordType==='url'&&/#pp-PP-000002$/.test(nfc.rec.records[0].data),nfc);
// bulk labels
const pr=await p.evaluate(async()=>{closeSheet();let got=null;const d0=window.download;window.download=(n,b)=>{got={n,size:b.size,type:b.type}};await H.ltqPrint();window.download=d0;return {got,n:window._ltLabels}});
ck('all labels print to one A4 PDF',pr.got&&pr.got.type==='application/pdf'&&pr.got.size>2000&&pr.n===2,pr);
// the LifeTrace page and a phone camera opening the link
await p.evaluate(()=>go('lifetrace'));await W(300);
ck('the LifeTrace page has Scan a label and Print all labels, and counts scans',await p.evaluate(()=>!!document.querySelector('[data-act="ltqScan"]')&&!!document.querySelector('[data-act="ltqPrint"]')&&/5 scans · 2 refused/.test(document.querySelector('#main').textContent)));
await p.evaluate(()=>{closeSheet();go('home')});await p.goto('http://localhost:8796/#pp-PP-000002');await W(8000);
const dl=await p.evaluate(()=>({v:S.view,t:(document.querySelector('.ltp h2')||{}).textContent||'',h:location.hash}));
ck('opening the label link from a phone camera lands on that passport and clears the address',dl.v==='lifetrace'&&/Repair passport/.test(dl.t)&&dl.h==='',dl);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
