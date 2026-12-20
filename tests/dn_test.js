// Naming & numbering: conventions, automatic numbers on upload, sequence, duplicates, revisions, original name and ID kept,
// project and client templates, handover/archive names, bulk numbering, settings page.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
try{
const A=await p.evaluate(async()=>{const c=clone(Store.c());c.projects=(c.projects||[]).concat([{id:'pA',name:'Riverside',code:'RVS',client:'Acme Homes'},{id:'pB',name:'Hilltop',code:'HTP',client:'Beta Trust'}]);
 c.dn={def:'orig',vals:{company:'NZR',originator:'NZR'},proj:{pA:'iso'},client:{},pv:{pA:{level:'01',role:'A'}},conv:[]};await Store.putCfg(c);await new Promise(r=>setTimeout(r,300));
 const fd=Object.values(Store.folders)[0];const mk=(id,name,pid)=>Store.put('files',{id,name,folderId:fd&&fd.id,projectId:pid,versions:[{n:1,type:'application/pdf',size:10,at:Date.now(),by:me()}],status:'Draft',by:me(),at:Date.now(),updatedAt:Date.now()});
 await mk('f1','Ground floor plan.pdf','pA');await mk('f2','First floor plan.pdf','pA');await mk('f3','Site photo.jpg','pB');await new Promise(r=>setTimeout(r,300));
 const F=id=>Store.files[id];return {f1:F('f1'),f2:F('f2'),f3:F('f3')}});
ck('project on ISO convention: upload gets a number automatically',A.f1.dn&&A.f1.dn.no==='RVS-NZR-ZZ-01-DR-A-0001',A.f1.dn);
ck('next upload gets the next sequence',A.f2.dn&&A.f2.dn.no==='RVS-NZR-ZZ-01-DR-A-0002',A.f2.dn);
ck('file renamed to the number, original name and ID kept',A.f1.name==='RVS-NZR-ZZ-01-DR-A-0001 Ground floor plan.pdf'&&A.f1.orig==='Ground floor plan.pdf'&&A.f1.id==='f1',[A.f1.name,A.f1.orig]);
ck('first revision P01 logged',A.f1.dn.rev==='P01'&&A.f1.dn.hist.length===1);
ck('company default "original filename" leaves other projects alone',!A.f3.dn&&A.f3.name==='Site photo.jpg'&&A.f3.orig==='Site photo.jpg',A.f3);
// new version → revision moves on
const V=await p.evaluate(async()=>{const f=clone(Store.files.f1);f.versions.push({n:2,type:'application/pdf',size:12,at:Date.now(),by:me()});await Store.put('files',f);await new Promise(r=>setTimeout(r,200));return Store.files.f1.dn});
ck('new version moves revision to P02 and logs it',V.rev==='P02'&&V.hist.length===2&&V.hist[1].v===2,V);
// duplicates
const D=await p.evaluate(async()=>{const f=clone(Store.files.f2);f.dn.no='RVS-NZR-ZZ-01-DR-A-0001';await Store.put('files',f);await new Promise(r=>setTimeout(r,200));return {d:DNX.dnDup('RVS-NZR-ZZ-01-DR-A-0001','f1').map(x=>x.id),next:DNX.dnNext(DNX.dnAll().find(c=>c.id==='iso'),{project:'RVS',originator:'NZR',volume:'ZZ',level:'01',type:'DR',role:'A'})}});
ck('duplicate number detected',D.d.includes('f2'),D);ck('next free sequence skips used numbers',D.next==='0002',D);
// client template
const T=await p.evaluate(async()=>{const c=clone(Store.c());c.dn.conv=[{id:'dn_beta',n:'Beta Trust standard',lvl:'client',pat:'BT-{project}-{type}-{seq}',digits:3,rev0:'A',auto:true,rename:false,fname:'{docno} {title}',handover:'{docno}-{rev}',archive:'ARC-{docno}'}];c.dn.client={'beta trust':'dn_beta'};await Store.putCfg(c);await new Promise(r=>setTimeout(r,200));
 const fd=Object.values(Store.folders)[0];await Store.put('files',{id:'f4',name:'Survey report.pdf',folderId:fd&&fd.id,projectId:'pB',versions:[{n:1,type:'application/pdf',size:5,at:Date.now(),by:me()}],status:'Draft',by:me(),at:Date.now(),updatedAt:Date.now()});await new Promise(r=>setTimeout(r,200));
 const f=Store.files.f4;return {why:DNX.dnConvFor('pB').why,dn:f.dn,name:f.name,h:DNX.dnHand(f,'handover'),a:DNX.dnHand(f,'archive')}});
ck('client template applies to the client\'s project',/client Beta Trust/.test(T.why)&&T.dn&&T.dn.no==='BT-HTP-SU-001'&&T.dn.rev==='A',T);
ck('convention without renaming keeps the file name',T.name==='Survey report.pdf',T.name);
ck('handover and archive names follow the convention',T.h==='BT-HTP-SU-001-A.pdf'&&T.a==='ARC-BT-HTP-SU-001.pdf',T);
ck('revision rules: P01→P02, A→B, 09→10',await p.evaluate(()=>DNX.dnNextRev('P01')==='P02'&&DNX.dnNextRev('A')==='B'&&DNX.dnNextRev('09')==='10'));
// bulk numbering of the photo with no number
const B=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,100));go('dnum');H.dnTab({dataset:{k:'reg'}});await new Promise(r=>setTimeout(r,200));const has=!!document.querySelector('[data-act=dnBulk]');await H.dnBulk();await new Promise(r=>setTimeout(r,300));return {has,f3:Store.files.f3.dn}});
ck('bulk numbering numbers the remaining files (client template)',B.has&&B.f3&&/^BT-HTP-VS-\d{3}$/.test(B.f3.no),B);
// settings page and file sheet
const U=await p.evaluate(async()=>{go('dnum');H.dnTab({dataset:{k:'reg'}});await new Promise(r=>setTimeout(r,200));const dupShown=/Duplicate numbers/.test(document.querySelector('#main').innerText);
 H.dnTab({dataset:{k:'conv'}});await new Promise(r=>setTimeout(r,150));const convs=document.querySelectorAll('#main .list .item').length;
 fileSheet(Store.files.f1);await new Promise(r=>setTimeout(r,200));const item=!!document.querySelector('[data-act=dnFile]');H.dnFile({dataset:{id:'f1'}});await new Promise(r=>setTimeout(r,200));const sh=document.body.innerText;closeSheet();
 return {dupShown,convs,item,orig:/Original name: Ground floor plan\.pdf/.test(sh),hist:/Revision history/.test(sh),inSearch:!!(APPS.dnum&&SEC_V.dnum)}});
ck('settings page lists the duplicate',U.dupShown,U);ck('conventions listed (3 built in + 1 client)',U.convs===4,U);
ck('file sheet shows number, original name and revision history',U.item&&U.orig&&U.hist,U);ck('registered for menu and search',U.inSearch);
// manual numbering + remove number restores the original name
const M=await p.evaluate(async()=>{H.dnFile({dataset:{id:'f1'}});await new Promise(r=>setTimeout(r,150));await H.dnClear({dataset:{id:'f1'}});await new Promise(r=>setTimeout(r,200));return {name:Store.files.f1.name,dn:!!Store.files.f1.dn}});
ck('removing the number restores the original name',M.name==='Ground floor plan.pdf'&&!M.dn,M);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
