// Architecture 4: room and door schedules go to Excel and can be placed on the drawing as a table.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
p.on('dialog',d=>{if(d.message().startsWith('Which blocks?'))d.accept('DOOR');else d.accept('')});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
await run(()=>{window.__f={};window.download=(n,bl)=>{window.__f[n]=bl};const X=CADX,W=X.W.ents,ly=X.C.layer;
 W.push({t:'p',p:[0,0,6000,0,6000,4000,0,4000],cl:1,ly},{t:'t',p:[2500,2000],s:'Kitchen',h:200,ly});
 W.push({t:'p',p:[6000,0,10000,0,10000,4000,6000,4000],cl:1,ly},{t:'t',p:[8000,2000],s:'Bedroom 1',h:200,ly});
 const blk=(id,ref,size,x)=>W.push({t:'l',a:[x,0,x+900,0],ly,bi:id,bn:'DOOR-A'},{t:'t',p:[x,100],s:ref,h:100,ly,bi:id,bn:'DOOR-A',att:{tag:'REF'}},{t:'t',p:[x,300],s:size,h:100,ly,bi:id,bn:'DOOR-A',att:{tag:'SIZE'}});
 blk('b1','D01','926x2040',1000);blk('b2','D02','826x2040',7000);
 X.typed('ROOMSCHED')});await p.waitForTimeout(300);
const btn=await run(()=>({x:!!document.querySelector('#sheet [data-act=cadRoomXlsx]'),p:!!document.querySelector('#sheet [data-act=cadRoomPlace]')}));
ck('room schedule has 📊 Excel and 📌 Place on drawing buttons',btn.x&&btn.p,btn);
await run(()=>document.querySelector('[data-act=cadRoomXlsx]').click());await p.waitForTimeout(1500);
const X1=await run(async()=>{const k=Object.keys(window.__f).find(n=>/Room schedule\.xlsx$/.test(n));if(!k)return {k:Object.keys(window.__f)};const X=await getXLSX();const wb=X.read(new Uint8Array(await window.__f[k].arrayBuffer()),{type:'array'});const ws=wb.Sheets[wb.SheetNames[0]];return {k,sh:wb.SheetNames,rows:X.utils.sheet_to_json(ws,{header:1})}});
ck('Excel room schedule: header, both rooms with numeric areas and a total',X1.rows&&X1.rows[0].join('|')==='Room|Area (m²)|Perimeter (m)'&&X1.rows.some(r=>r[0]==='Kitchen'&&r[1]===24&&r[2]===20)&&X1.rows.some(r=>r[0]==='Bedroom 1'&&r[1]===16)&&X1.rows.some(r=>r[0]==='Total 2 rooms'&&r[1]===40),X1);
await run(()=>document.querySelector('[data-act=cadRoomPlace]').click());await p.waitForTimeout(300);
const n0=await run(()=>({n:CADX.W.ents.length,tool:CADX.C.tool,tbl:CADX.C.tbl&&[CADX.C.tbl.r,CADX.C.tbl.c]}));
ck('Place on drawing waits for the corner with a 4 × 3 table ready',n0.tool==='table'&&n0.tbl&&n0.tbl[0]===4&&n0.tbl[1]===3,n0);
await run(()=>CADX.typed('20000,10000'));await p.waitForTimeout(300);
const T=await run(()=>{const E=CADX.W.ents.slice(0);const tx=E.filter(e=>e.t==='t'&&e.p[0]>=20000&&e.p[1]<=10000&&e.p[1]>7000).map(e=>e.s);const ln=E.filter(e=>e.t==='l'&&e.a[0]>=20000&&e.a[1]<=10000&&e.a[1]>=10000-2400-1);return {tx,ln:ln.length,n:E.length}});
ck('the schedule is drawn at the corner tapped: 5 + 4 grid lines and every cell’s text',T.ln===9&&['Room','Area (m²)','Kitchen','24.00','Bedroom 1','Total 2 rooms','40.00'].every(s=>T.tx.includes(s)),T);
// door schedule
await run(()=>{try{closeSheet()}catch(e){}CADX.typed('SCHEDULE')});await p.waitForTimeout(300);
await run(()=>document.querySelector('[data-act=cadSchedXlsx]').click());await p.waitForTimeout(1500);
const X2=await run(async()=>{const k=Object.keys(window.__f).find(n=>/DOOR schedule\.xlsx$/.test(n));if(!k)return {k:Object.keys(window.__f)};const X=await getXLSX();const wb=X.read(new Uint8Array(await window.__f[k].arrayBuffer()),{type:'array'});return {rows:X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1})}});
ck('Excel door schedule lists each door with its reference and size',X2.rows&&X2.rows[0].join('|')==='Block|REF|SIZE'&&X2.rows.some(r=>r.join('|')==='DOOR-A|D01|926x2040')&&X2.rows.some(r=>r.join('|')==='DOOR-A|D02|826x2040'),X2);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
