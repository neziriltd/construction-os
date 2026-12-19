// Structural calculations 1: beam cases, EN 1990 combinations, RC bending, bar spacing & mesh, BBS, steel I-section – against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
// open a calculator on the page, set inputs as a user would, read the result rows
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const pass=/PASS/.test(document.querySelector('#cl_out').textContent)?true:/FAIL/.test(document.querySelector('#cl_out').textContent)?false:null;return {rows,pass,fx:document.querySelector('#cl_out .fx').textContent}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=s=>parseFloat(String(s).replace(/,/g,''));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const tiles=await p.evaluate(()=>['beam','loadcomb','rcbeam','mesh','bbs','steelib'].map(k=>!!document.querySelector(`#main [data-k="${k}"]`)));
ck('the six calculators are on the Calculations page',tiles.every(Boolean),tiles);
const one=await p.evaluate(()=>document.querySelectorAll('#main [data-k="beam"]').length);ck('the beam calculator appears once (replaced, not duplicated)',one===1,one);
let r=await calc('beam',{case:'ssu',L:5,w:12,ws:8,E:210,I:8000});ck('beam: simply supported UDL M = wL²/8',num(val(r,'Max bending'))===37.5&&num(val(r,'Max deflection'))===3.88,r.rows);
r=await calc('beam',{case:'ssp',L:6,P:20,Ps:20,E:210,I:10000});ck('beam: central point load M = PL/4, δ = PL³/48EI',num(val(r,'Max bending'))===30&&num(val(r,'Max deflection'))===4.29,r.rows);
r=await calc('beam',{case:'cp',L:2,P:10,Ps:10,E:210,I:1000});ck('beam: cantilever fails deflection at span/180',num(val(r,'Max deflection'))===12.7&&r.pass===false,r);
r=await calc('beam',{case:'ffu',L:6,w:10,ws:10,E:210,I:10000});ck('beam: fixed ends M = wL²/12',num(val(r,'Max bending'))===30,r.rows);
r=await calc('loadcomb',{G:5,Q:2.5,cat:'B',W:0});ck('load combinations: 6.10a and 6.10b (UK NA)',num(val(r,'ULS 6.10a'))===9.38&&num(val(r,'ULS 6.10b'))===9.99&&num(val(r,'Use the larger'))===9.99&&num(val(r,'SLS quasi'))===5.75,r.rows);
r=await calc('loadcomb',{G:0.5,Q:0.6,cat:'H',W:1.2});ck('load combinations: wind uplift flagged',num(val(r,'Uplift check'))===-1.3,r.rows);
r=await calc('rcbeam',{M:200,b:300,h:600,cov:35,lk:10,bar:'20',fck:'30'});ck('RC beam: d, K, z and As (EC2)',num(val(r,'Effective depth'))===545&&num(val(r,'Lever arm'))===506&&num(val(r,'As required'))===908&&/3 H20/.test(val(r,'Bars to provide')),r.rows);
r=await calc('rcbeam',{M:900,b:300,h:500,cov:35,lk:10,bar:'25',fck:'30'});ck('RC beam: refuses when compression steel is needed',r.pass===false&&r.rows.some(([l])=>/K > K′/.test(l)),r.rows);
r=await calc('mesh',{need:380,dia:'12'});ck('bar spacing and lightest mesh',/H12 @ 250/.test(val(r,'Loose bars'))&&/^B385/.test(val(r,'Lightest mesh')),r.rows);
r=await calc('bbs',{list:'01, 00, 12, 1, 20, 6000\n02, 11, 16, 4, 6, 1200, 400\n03, 21, 10, 10, 8, 300, 450, 300'});
ck('BBS: BS 8666 lengths rounded up to 25 mm',/^6,?000 mm/.test(val(r,'Mark 01'))&&/^1,?575 mm/.test(val(r,'Mark 02'))&&/^1,?025 mm/.test(val(r,'Mark 03')),r.rows);
ck('BBS: totals by diameter',num(val(r,'Total H12'))===106.5&&/216\.8/.test(val(r,'Total weight')),r.rows);
r=await calc('bbs',{list:'04, 51, 12, 1, 1, 300'});ck('BBS: an unsupported shape code is flagged, not guessed',r.pass===false,r);
r=await calc('steelib',{h:453.4,b:189.9,tw:8.5,tf:12.7,r:10.2,fy:'355',M:400,V:300});
ck('steel: 457×191×67 UB matches published properties',num(val(r,'Area'))===85.5&&num(val(r,'Iy'))===29380&&num(val(r,'Wel'))===1296&&num(val(r,'Wpl'))===1471&&val(r,'Section class')==='1',r.rows);
ck('steel: bending and shear resistance',num(val(r,'Mc,Rd'))===522.2&&num(val(r,'Vpl,Rd'))===839.2&&r.pass===true,r.rows);
// save as a calculation record
const s=await p.evaluate(async()=>{const n0=Object.values(Store.reg).filter(x=>x.type==='calc').length;await H.clSave();await new Promise(r=>setTimeout(r,300));const L=Object.values(Store.reg).filter(x=>x.type==='calc');const x=L.sort((a,b)=>b.createdAt-a.createdAt)[0];return {n:L.length-n0,kind:x&&x.v.kind,f:x&&/Wpl/.test(x.v.formula),out:x&&x.v.outcome}});
ck('a result saves as a numbered calculation record with its formula',s.n===1&&/Steel I-section/.test(s.kind)&&s.f&&s.out==='Pass',s);
const g=await p.evaluate(()=>ENGX.engAll().filter(i=>i.app.includes('Structural')&&['Beams','Load combinations','Mesh','Spacing'].includes(i.n)).map(i=>i.s).join(''));ck('engineering register updated',g==='yyyy',g);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
