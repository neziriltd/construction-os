// Plumbing 1: cold water storage and wastewater drain sizing against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const APP='WC, 12, 2.0\nWash basin, 10, 0.5\nUrinal, 4, 0.5\nShower, 4, 0.6\nSink, 2, 0.8';
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('both calculators are on the page once',await p.evaluate(()=>['wstore','wwdrain'].every(k=>document.querySelectorAll('#main [data-k="'+k+'"]').length===1)));
let r=await calc('wstore',{occ:40,lpd:45,days:1,extra:0,dep:1.5,fb:150});
ck('40 people × 45 l: 1800 l, 1.20 m², 1.10 × 1.10 × 1.65 m, order 2000 l',num(r,'Storage volume')===1800&&num(r,'Plan area')===1.2&&val(r,'Square tank').startsWith('1.10 × 1.10 × 1.65')&&num(r,'Nominal')===2000,r.rows);
r=await calc('wwdrain',{app:APP,K:'0.5',qc:0,g:60,ks:1.5});
ck('ΣDU 35.0, Qww 2.96 l/s; Ø75 1.55, Ø100 3.37 l/s half full at 1:60; Ø100 chosen – pass',num(r,'Total discharge')===35&&num(r,'Design flow')===2.96&&num(r,'Ø75 at')===1.55&&num(r,'Ø100 at')===3.37&&val(r,'Smallest drain')==='Ø100 mm'&&/✓ PASS/.test(r.t),r.rows);
r=await calc('wwdrain',{app:APP,K:'1',qc:4,g:60,ks:1.5});ck('congested use plus 4 l/s pumps: 9.92 l/s just fits Ø150 (9.99)',num(r,'Design flow')===9.92&&val(r,'Smallest drain')==='Ø150 mm',r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
