// G-7 markup review: status, comments, groups, filters, totals, summary to Excel/CSV, my tools.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true});
 await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 p.on('dialog',d=>{const m=d.message();if(d.type()==='confirm')return d.accept();d.accept(/Group name/.test(m)?'Drainage run A':/Name for this tool/.test(m)?'Check fall':'')});
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);const R={};const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,220);
 const pdf=fs.readFileSync(path.join(__dirname,'fx','test_drawing.pdf')).toString('base64');
 try{
 await p.evaluate(async b64=>{try{closeSheet()}catch(e){}go('drawings');await new Promise(r=>setTimeout(r,600));const u=Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0));dwBatchSheet([new File([u],'DR-201 Drainage.pdf',{type:'application/pdf'})]);await new Promise(r=>setTimeout(r,400));await H.dwBatchGo(document.querySelector('[data-act=dwBatchGo]'))},pdf);
 await p.waitForTimeout(1500);await p.evaluate(()=>{const d=Object.values(Store.drawings)[0];openDrawing(d.id)});await p.waitForTimeout(3500);
 const a=await p.evaluate(async()=>{const u=Math.max(DV.W,DV.H);dvAdd({t:'len',pts:[u*.1,u*.2,u*.4,u*.2],c:'#ef4444'});dvAdd({t:'len',pts:[u*.1,u*.3,u*.3,u*.3],c:'#ef4444'});dvAdd({t:'rect',pts:[u*.6,u*.2,u*.7,u*.3],c:'#3b82f6'});
  H.dvTool({dataset:{t:'sel'}});DV_TAPX.sel(u*.25,u*.2);await new Promise(r=>setTimeout(r,150));const fields=!!document.getElementById('mk_st')&&!!document.getElementById('mk_cm');
  const st=document.getElementById('mk_st');st.value='Rejected';st.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('mk_cm').value='Fall too shallow';H.mkComment();H.mkSaveTool();
  const it=Object.values(DV.items).find(i=>i.t==='len'&&i.pts[1]===u*.2);return {fields,status:it.status,cm:it.cm,stBy:it.stBy,tools:MKR.tools().length}});
 ck('selected markup shows status and comment',a.fields);ck('status saved with who',a.status==='Rejected'&&!!a.stBy,a);ck('comment saved',a.cm==='Fall too shallow');ck('saved as my tool',a.tools===1);
 const l=await p.evaluate(async()=>{closeSheet();H.dvMk();await new Promise(r=>setTimeout(r,150));const rows=document.querySelectorAll('#mk_l .item').length;
  const f=document.querySelector('[data-mkf=st]');f.value='Rejected';f.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,100));const rej=document.querySelectorAll('#mk_l .item').length;const f2=document.querySelector('[data-mkf=st]');f2.value='';f2.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,100));
  const t=document.querySelector('[data-mkf=t]');t.value='len';t.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,100));const lens=document.querySelectorAll('#mk_l .item').length;const tot=/Totals shown:.*Length/.test(document.querySelector('#sheet').textContent);
  document.querySelectorAll('#mk_l input[type=checkbox]').forEach(x=>x.checked=true);H.mkGrp();await new Promise(r=>setTimeout(r,100));const g=Object.values(DV.items).filter(i=>i.grp==='Drainage run A').length;
  document.querySelectorAll('#mk_l input[type=checkbox]').forEach(x=>x.checked=true);const bs=document.getElementById('mk_bs');bs.value='Completed';bs.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,100));const done=Object.values(DV.items).filter(i=>i.status==='Completed').length;
  MKR.F.t='';MKR.F.st='';return {rows,rej,lens,tot,g,done}});
 ck('list shows all',l.rows===3,l);ck('filter by status',l.rej===1,l);ck('filter by type',l.lens===2,l);ck('totals of what is shown',l.tot);ck('group selected',l.g===2,l);ck('bulk status',l.done===2,l);
 const cap=await p.evaluate(async()=>{const got=[];const d=window.download;window.download=(n,b)=>got.push([n,b]);await H.mkSum({dataset:{k:'xlsx'}});await H.mkSum({dataset:{k:'csv'}});window.download=d;
  const X=await getXLSX();const wb=X.read(new Uint8Array(await got[0][1].arrayBuffer()),{type:'array'});const rows=X.utils.sheet_to_json(wb.Sheets.Markups,{header:1});
  return {xn:got[0][0],xs:got[0][1].size,sheets:wb.SheetNames,head:rows[0],n:rows.length-1,cn:got[1][0],csv:await got[1][1].text()}});
 ck('Excel summary with markups, totals and scale note',/markup summary\.xlsx$/.test(cap.xn)&&cap.sheets.includes('Markups')&&cap.sheets.includes('Totals')&&cap.sheets.includes('Note')&&cap.n===3&&cap.head.includes('Status')&&cap.head.includes('Unit'),cap);ck('Excel summary not empty',cap.xs>4000,cap.xs);
 ck('CSV summary',/\.csv$/.test(cap.cn)&&/Rejected|Completed/.test(cap.csv)&&/Fall too shallow/.test(cap.csv)&&cap.csv.split('\n').length===4,cap.csv.slice(0,200));
 const t=await p.evaluate(async()=>{closeSheet();const n0=Object.keys(DV.items).length;H.mkToolUse({dataset:{k:'0'}});const u=Math.max(DV.W,DV.H);DV_TAPX.sel(u*.5,u*.7);const n1=Object.keys(DV.items).length;const nw=Object.values(DV.items).sort((a,b)=>b.at-a.at)[0];return {added:n1-n0,c:nw.c,t:nw.t,st:nw.status||'',y:Math.abs(nw.pts[1]-u*.7)<0.2}});
 ck('place my tool with one tap',t.added===1&&t.t==='len'&&t.c==='#ef4444'&&t.y&&!t.st,t);
 }catch(e){R.EXC=e.message.slice(0,400)}
 R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
