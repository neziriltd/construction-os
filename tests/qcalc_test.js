// Take-off quantity calculators (steel from section size, masonry, roofing with pitch, paint) against hand-worked answers.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,800);
try{
 const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/revA.pdf');await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(()=>openDrawing(Object.values(Store.drawings).find(x=>/revA/.test(x.name)).id));await p.waitForTimeout(3000);
 const X=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));setScale(0.05,'test 1 pt = 50 mm',true);await W(200);
  document.querySelector('[data-t=len]').click();await W(300);const opts=[...document.querySelectorAll('#dv_qi option')].map(o=>[o.value,o.textContent]);const id=n=>(opts.find(o=>o[1].startsWith(n))||[])[0];
  const add=(t,pts,n,extra)=>dvAdd(Object.assign({t,pts,c:'#ef4444',qi:id(n)},extra||{}));
  add('len',[100,100,200,100],'UB 305x165x40');add('len',[100,150,200,150],'SHS 100x100x5');add('area',[300,100,400,100,400,200,300,200],'Steel plate 10 mm');
  add('len',[100,300,300,300],'Facing brick – half-brick wall',{wallH:2.4,wallO:2});
  add('area',[500,100,600,100,600,200,500,200],'Plain clay roof tiles 35°');add('area',[500,100,600,100,600,200,500,200],'Tiling battens 25×50, 100 mm gauge 35°');
  add('area',[500,300,600,300,600,400,500,400],'Emulsion paint, 2 coats, 12 m²/L');
  window.__dl=[];const _d=download;download=function(n,blob){window.__dl.push({n,blob})};
  go('takeoff');await W(2500);const rows=[...document.querySelectorAll('#main table.tbl tr')].map(r=>[...r.querySelectorAll('td')].map(td=>td.innerText.trim()));
  document.querySelector('[data-act=qtoXLSX]').click();await W(1500);const XL=await getXLSX();const f=window.__dl.find(d=>/Take-off/.test(d.n));let boq=[];if(f){const wb=XL.read(new Uint8Array(await f.blob.arrayBuffer()),{type:'array'});boq=XL.utils.sheet_to_json(wb.Sheets['Bill of quantities'],{header:1})}
  go('takeoff');await W(1500);document.querySelector('[data-act=qtoRfq]').click();await W(2500);const rfq=Object.values(Store.reg).filter(x=>x.type==='rfq').pop();const sh=(document.querySelector('.sheet')||{}).innerText||'';
  const rq=rfq?{title:rfq.v.title,status:rfq.status,lines:rfq.lines.map(l=>[l.title,l.qty,l.unit]),view:S.view,tab:S.mk&&S.mk.tab,sheet:sh.slice(0,300)}:null;
  return {rq,n:opts.length,has:['UB 305x165x40','SHS 100x100x5','Facing brick','Plain clay roof tiles 35°','Emulsion paint'].every(n=>opts.some(o=>o[1].startsWith(n))),rows,boq}});
 ck('steel, masonry, roofing and finishes items are in the take-off item list',X.has,X.n);
 const row=n=>X.rows.find(r=>r[0]&&r[0].startsWith(n))||[];const q=n=>+String(row(n)[1]||'').replace(/,/g,'');const near=(a,b,t)=>Math.abs(a-b)<=t;
 ck('UB 305x165x40: 5 m × 40 kg/m + 5% = 0.21 t, with “40 kg/m from the section size”',near(q('UB 305x165x40'),0.21,0.005)&&/40 kg\/m from the section size/.test(row('UB 305x165x40')[0]),row('UB 305x165x40'));
 ck('SHS 100x100x5: 14.9 kg/m worked out → 0.078 t',near(q('SHS 100x100x5'),0.0783,0.002)&&/14\.9 kg\/m/.test(row('SHS 100x100x5')[0]),row('SHS 100x100x5'));
 ck('10 mm plate: 25 m² × 78.5 kg/m² + 5% = 2.06 t',near(q('Steel plate 10 mm'),2.06,0.01),row('Steel plate 10 mm'));
 ck('bricks from wall area: (10 m × 2.4 m − 2 m²) × 60 + 5% = 1,386',near(q('Facing brick'),1386,1)&&/60 bricks per m²/.test(row('Facing brick')[0]),row('Facing brick'));
 ck('plain tiles on a 35° roof: 25 m² plan ÷ cos 35° × 60 + 5% = 1,923',near(q('Plain clay roof tiles'),1922.7,2)&&/35° pitch/.test(row('Plain clay roof tiles')[0]),row('Plain clay roof tiles'));
 ck('battens: 25 m² ÷ cos 35° ÷ 0.1 m gauge + 10% = 336 m',near(q('Tiling battens'),335.7,1),row('Tiling battens'));
 ck('paint: 25 m² × 2 coats ÷ 12 m²/L + 10% = 4.58 L',near(q('Emulsion paint'),4.583,0.02),row('Emulsion paint'));
 ck('📨 Request quotes turns the bill into a draft RFQ, one line per item with quantities rounded up, and opens it in the marketplace',X.rq&&X.rq.status==='Draft'&&/^Take-off – \d+ items/.test(X.rq.title)&&X.rq.lines.some(l=>l[0]==='UB 305x165x40'&&l[1]===0.21&&l[2]==='t')&&X.rq.lines.some(l=>l[0].startsWith('Facing brick')&&l[1]===1386&&l[2]==='nr')&&X.rq.view==='shop'&&X.rq.tab==='rfq',X.rq);
 const bh=X.boq[0]||[];const ub=X.boq.find(r=>r[1]==='UB 305x165x40')||[];
 ck('Excel bill of quantities has a “How it is worked out” column with the rule and waste',bh[6]==='How it is worked out'&&/40 kg\/m from the section size; \+5% waste/.test(ub[6]||''),{bh,ub});
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
