// CAD: our own DWG reader (R2000–R2018) – a known drawing saved as DWG 2000 is read back exactly, opened in C-OS CAD and Drawings.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();
p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept());
const ck=(k,ok,info)=>{R[k]=ok?'ok':'FAIL '+JSON.stringify(info===undefined?'':info).slice(0,600)};const F=path.join(__dirname,'fx','dwg_r2000.dwg');
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
try{
const r=await p.evaluate(b=>{const x=COS_DWG.parse(new Uint8Array(b));return {v:x.version,n:x.count,warn:x.warn,ly:x.layers.sort().join(','),e:x.ents}},[...fs.readFileSync(F)]);const E=r.e,near=(a,b,t=0.001)=>Math.abs(a-b)<=t;
ck('DWG 2000 read: 9 elements, layers WALLS, KERB, TEXT and 0, nothing skipped',r.v==='R2000'&&r.n===9&&!r.warn.length&&r.ly==='0,KERB,TEXT,WALLS',r);
ck('wall lines 0,0→5000,0 and 5000,0→5000,3000 on WALLS',E[0].t==='l'&&E[0].a.join()==='0,0,5000,0'&&E[1].a.join()==='5000,0,5000,3000'&&E[0].ly==='WALLS',E.slice(0,2));
ck('circle r 400 at 2500,1500 and arc r 300 from 30° to 150°',E[2].t==='c'&&E[2].r===400&&E[2].c.join()==='2500,1500'&&E[3].t==='a'&&near(E[3].a1,30)&&near(E[3].a2,150),E.slice(2,4));
const pl=E[4];ck('closed light polyline keeps its bulge as an arc below the straight',pl.t==='p'&&pl.cl===1&&pl.p.slice(0,4).join()==='0,4000,2000,4000'&&pl.p[5]<4000&&pl.p.length>10,pl.p&&pl.p.slice(0,8));
ck('text "Site Office" at 100,7000, 250 high',E[5].t==='t'&&E[5].s==='Site Office'&&E[5].p.join()==='100,7000'&&E[5].h===250,E[5]);
ck('block MH inserted at 8000,2000, ×2, turned 90°: circle r 1200, bar 8000,800 → 8000,3200',E[6].t==='c'&&E[6].r===1200&&E[6].c.join()==='8000,2000'&&E[7].t==='l'&&near(E[7].a[0],8000)&&near(E[7].a[1],800)&&near(E[7].a[3],3200),E.slice(6,8));
ck('point at 9000,9000',E[8].t==='pt'&&E[8].c.join()==='9000,9000',E[8]);
// C-OS CAD import
await p.evaluate(()=>go('cadlist'));await p.waitForTimeout(600);
let fc=p.waitForEvent('filechooser');await p.evaluate(()=>document.querySelector('[data-act=cadImpNew]').click());let ch=await fc;
ck('the CAD import picker accepts .dwg',/\.dwg/.test(await ch.element().evaluate(i=>i.accept).catch(()=>'')),'');await ch.setFiles(F);await p.waitForTimeout(2500);
const w=await p.evaluate(()=>({n:CADX.W.ents.length,t:CADX.W.ents.map(e=>e.t).join(''),ly:CADX.W.layers.map(l=>l.n).join(',')}));
ck('the DWG opens in C-OS CAD with its 9 elements and layers',w.n>=9&&/a/.test(w.t)&&/c/.test(w.t)&&/t/.test(w.t)&&/WALLS/.test(w.ly)&&/KERB/.test(w.ly),w);
// Drawings viewer
await p.evaluate(()=>go('drawings'));await p.waitForTimeout(800);
fc=p.waitForEvent('filechooser');await p.evaluate(()=>document.querySelector('#dw_up, #dw_up2').closest('label').click());ch=await fc;await ch.setFiles(F);await p.waitForTimeout(4000);
const sh=await p.evaluate(()=>{const s=document.querySelector('.sheet, #sheet');return s?s.innerText:''});
ck('Drawings turns the DWG into a drawing ready to save, scale from the file',/dwg_r2000\.pdf/.test(sh)&&/Upload drawing/.test(sh),sh.slice(0,300));
await p.evaluate(()=>{try{closeSheet()}catch(e){}});
// DWG 2007 and non-DWG files get clear messages
const m1=await p.evaluate(()=>{const b=new Uint8Array(256);b.set([65,67,49,48,50,49]);try{COS_DWG.parse(b);return 'none'}catch(e){return e.message}});
ck('a damaged DWG 2007 file gets a clear message',/2007/.test(m1)&&!/not read yet/.test(m1),m1);
const v=await p.evaluate(()=>{const s=[0x00,65,66,67,68,69,70,71,72,0x30,0x00];const d=COS_DWG.dec21(new Uint8Array(s),0,s.length,11);const r=COS_DWG.rs21(new Uint8Array([1,4,2,5,3,6]),0,2,3);return [String.fromCharCode(...d),[...r].join()]});
ck('DWG 2007 decompression and page de-interleaving work',v[0]==='ABCDEFGHHHH'&&v[1]==='1,2,3,4,5,6',v);
const m2=await p.evaluate(()=>{try{COS_DWG.parse(new Uint8Array(64));return 'none'}catch(e){return e.message}});ck('a file that is not DWG is refused',/not a DWG/.test(m2),m2);
}catch(e){R.EXC=String(e)}
R.errs=errs.filter(e=>!/ResizeObserver|favicon/.test(e)).slice(0,5);console.log(JSON.stringify(R,null,1));await b.close()})();
