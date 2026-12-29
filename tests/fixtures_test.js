// MEP 6: plumbing fixture schedule checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* 120 people, half women: 60 each → 4 WCs and 4 basins each (51–75 band); men: 1 urinal replaces 1 WC; +2 accessible rooms. WC 9, basin 10: ΣDU = 9×2 + 1×0.5 + 10×0.5 + 2×0.6 = 24.7 */
let r=await calc('fixtures',{fxn:120,fxf:50,fxu:'yes',fxs:2,fxa:2,fxb:1});
ck('120 people: women 4 WC 4 basins, men 3 WC 1 urinal 4 basins, totals and ΣDU 24.7',val(r,'Women\u2019s rooms')==='4 WCs, 4 basins'&&val(r,'Men\u2019s rooms')==='3 WCs, 1 urinals, 4 basins'&&val(r,'Totals')==='WC 9 · urinal 1 · basin 10 · shower 2'&&val(r,'Discharge units')==='24.7',r.rows);
r=await calc('fixtures',{fxn:300,fxf:0,fxu:'no',fxs:0,fxa:1,fxb:0});
ck('300 men, no urinals: 100 band 5, then 200 more = 8 further steps → 13 WCs',val(r,'Men\u2019s rooms')==='13 WCs, 13 basins',r.rows);
r=await calc('fixtures',{fxn:40,fxf:50,fxu:'no',fxs:0,fxa:0,fxb:0});
ck('no accessible room is flagged',val(r,'Accessible WC rooms')==='0 (each with WC and basin)',r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
