// Civil 4: traverse – misclosure, accuracy and Bowditch adjustment against hand calculations (loop, and link with DDD.MMSS bearings).
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the traverse calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="traverse"]').length)===1);
let r=await calc('traverse',{legs:'A-B, 45, 100\nB-C, 135, 100\nC-D, 225, 100.05\nD-A, 315, 99.98',fmt:'dec',E0:1000,N0:5000,type:'loop',acc:5000});
ck('square loop: misclosure −0.0212 / −0.0495 m, 0.0539 m, 1 in 7428 – passes 1 in 5000',val(r,'Misclosure ΔE')==='-0.0212 / -0.0495 m'&&num(r,'Linear misclosure')===0.0539&&val(r,'Accuracy')==='1 in 7428'&&/Better/.test(val(r,'Result')),r.rows);
ck('Bowditch: B at E 1070.716 N 5070.723, C at E 1141.432 N 5000.025, closes on A',val(r,'Adjusted end of A-B')==='E 1070.716  N 5070.723'&&val(r,'Adjusted end of B-C')==='E 1141.432  N 5000.025'&&val(r,'Adjusted end of D-A')==='E 1000.000  N 5000.000',r.rows);
r=await calc('traverse',{acc:10000});ck('the same loop fails a 1 in 10 000 requirement',/Worse/.test(val(r,'Result')),r.rows);
r=await calc('traverse',{legs:'P1-P2, 30.1500, 150\nP2-P3, 120.3045, 80',fmt:'dms',E0:1000,N0:5000,type:'link',E1:1144.5,N1:5088.95,acc:5000});
ck('link traverse with DDD.MMSS bearings: misclosure −0.0124 / +0.0072 m, 1 in 16000, ends on the known point',val(r,'Misclosure ΔE')==='-0.0124 / 0.0072 m'&&val(r,'Accuracy')==='1 in 16000'&&val(r,'Adjusted end of P2-P3')==='E 1144.500  N 5088.950',r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
