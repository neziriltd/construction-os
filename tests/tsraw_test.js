// Civil 16: total station raw data – Leica GSI-8/GSI-16 and reading lists reduced to coordinates.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);return {rows}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
const enh=s=>{const m=/E ([\d.-]+)\s+N ([\d.-]+)(?:\s+H ([\d.-]+))?/.exec(s||'');return m?m.slice(1).map(Number):null};const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the total station calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="tsraw"]').length)===1);
let r=await calc('tsraw',{});
ck('the demo GSI-8 file: station from the file, 4 readings on 3 points',val(r,'Format')==='GSI-8'&&val(r,'Readings')==='4'&&val(r,'Points')==='3'&&/E 1000.000\s+N 5000.000/.test(val(r,'Station STN')),r.rows);
let a=enh(val(r,'A ('));ck('point A: both faces meaned, 100 m at 45°',a&&near(a[0],1070.711,0.002)&&near(a[1],5070.710,0.002),r.rows);
ck('the 2C between faces is shown and within tolerance',/2C -2.0″/.test((r.rows.find(x=>x[0].includes('Faces of A'))||[''])[0])&&/within/.test(val(r,'  Faces of A')),r.rows);
let bb=enh(val(r,'B ('));ck('point B level = station + hi + SD·cos V − target height',bb&&near(bb[2],11.594,0.002),r.rows);
// GSI-16 with gon angles (unit 2) and 1/10 mm distances (unit 6)
const g16='*110001+0000000000000STN 84..16+0000000002000000 85..16+0000000030000000 86..16+0000000000500000 88..16+0000000000015000\n*110002+00000000000000P1 21.322+0000000010000000 22.322+0000000010000000 31..06+0000000000500000 87..16+0000000000015000';
r=await calc('tsraw',{txt:g16,ori:'asis'});const q=enh(val(r,'P1 ('));
ck('GSI-16: gon and 1/10 mm units read; 100 gon = east, 50 m',val(r,'Format')==='GSI-16'&&q&&near(q[0],250,0.002)&&near(q[1],3000,0.002)&&near(q[2],50,0.002),r.rows);
// a reading list in DDD.MMSS with a backsight bearing of 90°
r=await calc('tsraw',{txt:'RO, 10.0000, 90.0000, 20\nX, 100.0000, 90.0000, 30, 1.5',fmt:'dms',ori:'bs',bsb:'90.0000',E0:0,N0:0,H0:0,hi:1.5});
const x=enh(val(r,'X ('));ck('a reading list: the backsight turns bearings; X lies due south 30 m',x&&near(x[0],0,0.002)&&near(x[1],-30,0.002)&&near(x[2],0,0.002),r.rows);
r=await calc('tsraw',{txt:'nothing here'});ck('text with no readings is flagged',/No readings/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
