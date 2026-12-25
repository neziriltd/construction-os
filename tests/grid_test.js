// Architecture 5: GRIDLINES draws a structural grid from bay sizes – numbered lines across, lettered lines up (I and O skipped),
// bubbles at both ends, bay sizes between the bubbles, on layer S-GRID.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async v=>{await p.waitForTimeout(200);await p.evaluate(v=>{const I=[...document.querySelectorAll('.d_in')];v.forEach((x,i)=>{if(I[i])I[i].value=String(x)});document.querySelector('[data-act=dOk]').click()},v);await p.waitForTimeout(400)};
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
await run(()=>{window.__t=[];const o=toast;toast=function(m){window.__t.push(String(m));return o.apply(this,arguments)};CADX.typed('GRIDLINES')});
await fill(['6000,6000,4500','5000,5000','1000,2000',1500,800]);
const G=await run(()=>{const E=CADX.W.ents.filter(e=>e.grid);const L=E.filter(e=>e.t==='l');return {
 vx:L.filter(e=>e.grid.k==='x').map(e=>[e.grid.lab,...e.a]),hy:L.filter(e=>e.grid.k==='y').map(e=>[e.grid.lab,...e.a]),
 bub:E.filter(e=>e.t==='c').length,labs:[...new Set(E.filter(e=>e.t==='t'&&e.grid.k!=='dim').map(e=>e.s))].sort(),dims:E.filter(e=>e.t==='t'&&e.grid.k==='dim').map(e=>e.s),
 ly:[...new Set(E.map(e=>e.ly))],c1:E.filter(e=>e.t==='c'&&e.grid.lab==='1').map(e=>[...e.c,e.r]),t:window.__t.slice(-1)[0]}});
ck('4 numbered lines at the bay positions, running 1.5 m past the outer grid',G.vx.length===4&&G.vx.map(v=>v[1]).join()==='1000,7000,13000,17500'&&G.vx.every(v=>v[2]===500&&v[4]===13500),G.vx);
ck('3 lettered lines A, B, C at 2000, 7000, 12000',G.hy.length===3&&G.hy.map(v=>v[0]).join()==='A,B,C'&&G.hy.map(v=>v[2]).join()==='2000,7000,12000'&&G.hy.every(v=>v[1]===-500&&v[3]===19000),G.hy);
ck('a bubble at each end of every line (14), 800 mm across, just beyond the line end',G.bub===14&&G.c1.some(c=>c[0]===1000&&c[1]===100&&c[2]===400)&&G.c1.some(c=>c[0]===1000&&c[1]===13900),G.c1);
ck('labels 1–4 and A–C, bay sizes between the bubbles, all on S-GRID',G.labs.join()==='1,2,3,4,A,B,C'&&G.dims.join()==='6000,6000,4500,5000,5000'&&G.ly.length===1&&G.ly[0]==='S-GRID',G);
ck('notice gives the grid size',/Grid 4 × 3 – 1 to 4 across, A to C up, 16\.50 × 10\.00 m/.test(G.t||''),G.t);
// a long grid skips I and O
await run(()=>CADX.typed('gridlines'));await fill(['6000','1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000','50000,0',1000,600]);
const L2=await run(()=>CADX.W.ents.filter(e=>e.grid&&e.grid.k==='y'&&e.t==='l'&&e.a[0]<50000&&e.a[0]>40000).map(e=>e.grid.lab));
ck('lettered lines skip I and O (A … H, J … N, P, Q, R)',L2.join('')==='ABCDEFGHJKLMNPQR',L2.join(''));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
