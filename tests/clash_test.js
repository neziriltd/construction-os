// BIM 1: CLASH – hard clashes with exact overlap volume, soft clashes within a clearance, clash log and CSV.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900},acceptDownloads:true});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const fill=async v=>{await p.waitForTimeout(200);await p.evaluate(v=>{const I=[...document.querySelectorAll('.d_in')];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act=dOk]').click()},v);await p.waitForTimeout(3000)};
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
/* beam 1 m cube at the origin; duct 1 m cube from (500,500,500) → overlap 0.5³ m³ = 125 litres; pipe box 100 mm clear of the beam;
   two slabs in the same group "Slab" overlapping (left out unless asked) */
await run(()=>{const W=CADX.W;W.solids=[{id:'s1',n:'Beam B1',k:'box',x:0,y:0,z:0,w:1000,d:1000,h:1000,mat:'concrete',xf:{}},{id:'s2',n:'Duct D1',k:'box',x:500,y:500,z:500,w:1000,d:1000,h:1000,mat:'steel',xf:{}},
 {id:'s3',n:'Pipe P1',k:'box',x:1100,y:0,z:0,w:100,d:400,h:100,mat:'steel',xf:{}},{id:'s4',n:'Slab #1',k:'box',x:5000,y:0,z:0,w:1000,d:1000,h:200,mat:'concrete',xf:{}},{id:'s5',n:'Slab #2',k:'box',x:5500,y:0,z:0,w:1000,d:1000,h:200,mat:'concrete',xf:{}}];CADX.typed('CLASH')});
await fill([200,0.1,'no']);
const L=await run(()=>({list:CADX.W.clashes,pairs:CADX.C.lastClash.pairs,sheet:document.querySelector('#sheet').textContent}));
const hard=(L.list||[]).filter(r=>r.type==='hard'),soft=(L.list||[]).filter(r=>r.type==='soft');
ck('one hard clash: Beam B1 with Duct D1, overlap 125.0 litres (0.5 m cube)',hard.length===1&&hard[0].a==='Beam B1'&&hard[0].b==='Duct D1'&&Math.abs(hard[0].vol-125)<0.5,hard);
ck('the clash is located at the middle of the overlap (750, 750, 750)',hard[0]&&hard[0].at.join()==='750,750,750',hard[0]);
ck('one soft clash: the pipe 100 mm clear of the beam, within the 200 mm clearance',soft.length===1&&/Beam B1|Pipe P1/.test(soft[0].a+soft[0].b)&&Math.round(soft[0].gap)===100,soft);
ck('the two slabs in the same group are left out (9 pairs checked of 10)',L.pairs===9&&!(L.list||[]).some(r=>/Slab/.test(r.a+r.b)),L.pairs);
ck('the clash log keeps ids, status and date, and the sheet lists them',L.list[0].id==='CL001'&&L.list[0].status==='open'&&/2 hard|1 hard/.test(L.sheet)&&/125\.0 litres/.test(L.sheet),L.sheet.slice(0,300));
const dl=p.waitForEvent('download');await run(()=>document.querySelector('[data-act=clashCsv]').click());const d=await dl;const fs=require('fs');const csv=fs.readFileSync(await d.path(),'utf8');
ck('CSV export with a row per clash',/^Clash,Solid A,Solid B,Type/.test(csv)&&/"CL001","Beam B1","Duct D1","hard","125\.00"/.test(csv),csv.slice(0,300));
await run(()=>closeSheet());await run(()=>CADX.typed('CLASH'));await fill([0,0.1,'yes']);
ck('with same-group checking on, the overlapping slabs are found too, and soft clashes are not reported at 0 clearance',await run(()=>{const L=CADX.W.clashes;return L.some(r=>/Slab #1/.test(r.a)&&/Slab #2/.test(r.b)&&r.type==='hard'&&Math.abs(r.vol-100)<0.5)&&!L.some(r=>r.type==='soft')}));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
