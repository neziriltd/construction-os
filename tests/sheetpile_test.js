// Geotechnical 9: embedded cantilever sheet pile wall against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the sheet pile calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="sheetpile"]').length)===1);
let r=await calc('sheetpile',{H:3,g:18,phi:30,F:2,fy:355,gF:1.35});
ck('3 m in sand φ 30, Fp 2: Ka 0.333, d 4.61, embed 5.53, length 8.53 m, z 2.68, M 96.6 kNm/m, Wel 367 cm³/m',val(r,'Ka / Kp').startsWith('0.333 / 3.000')&&num(r,'Depth to balance')===4.61&&num(r,'Embedment')===5.53&&num(r,'Overall pile')===8.53&&num(r,'Zero shear')===2.68&&num(r,'Largest bending')===96.6&&num(r,'Elastic section')===367,r.rows);
r=await calc('sheetpile',{H:4,g:19,phi:35,F:1.5,fy:355,gF:1.35});
ck('4 m, φ 35, Fp 1.5: embed 4.42, length 8.42 m, M 123.0, Wel 468',num(r,'Embedment')===4.42&&num(r,'Overall pile')===8.42&&num(r,'Largest bending')===123&&num(r,'Elastic section')===468,r.rows);
r=await calc('sheetpile',{H:3,g:18,phi:10,F:2,fy:355,gF:1.35});ck('too weak a soil is refused',/not practical/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
