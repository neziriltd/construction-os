// Civil 8: GNSS data – NMEA and lat/long lines to OS National Grid, checked against the platform's own OSTN15 conversion.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the GNSS calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="gnss"]').length)===1);
await p.evaluate(()=>GLX.ostnLoad());
const ref=await p.evaluate(async()=>await GLX.toOSGB(51.5,-0.125,58));
let r=await calc('gnss',{txt:'A, 51.5, -0.125, 58',avg:'no'});
const m=val(r,'A').match(/E ([\d.]+)\s+N ([\d.]+)\s+H ([\d.-]+)/);
ck('a lat/long line matches the OSTN15 conversion to the millimetre',m&&near(+m[1],ref.E,0.0015)&&near(+m[2],ref.N,0.0015)&&near(+m[3],ref.H,0.0015),[r.rows,ref]);
r=await calc('gnss',{txt:'$GNGGA,101530.00,5130.0000,N,00007.5000,W,4,18,0.7,11.000,M,47.000,M,1.0,0000*5C',avg:'no'});
const g=r.rows.find(x=>x[0].startsWith('Fix 1'));const gm=g&&g[1].match(/E ([\d.]+)\s+N ([\d.]+)\s+H ([\d.-]+)/);
ck('an NMEA GGA sentence gives the same point; height = altitude + geoid separation',gm&&near(+gm[1],ref.E,0.0015)&&near(+gm[2],ref.N,0.0015)&&near(+gm[3],ref.H,0.0015),r.rows);
ck('fix quality, satellites and HDOP are read',g&&/RTK fixed, 18 sats, HDOP 0.7/.test(g[0]),g);
r=await calc('gnss',{txt:'A, 51.5, -0.125, 58\nB, 51.5, -0.125, 58.02',avg:'yes'});
ck('two fixes average: mean height 10 mm above the single fix, 2 fixes',near(parseFloat(val(r,'Mean ODN height')),ref.H+0.01,0.0015)&&num(r,'Fixes averaged')===2,r.rows);
r=await calc('gnss',{txt:'P, 48.1, 11.5, 500',avg:'no'});ck('a point outside Great Britain is flagged, not converted',num(r,'Outside the OS grid')===1,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
