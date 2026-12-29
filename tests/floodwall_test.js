// Civil 22: flood wall – crest level, water thrust and Lane creep check by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* DFL 5.2 + 0.3 climate + 0.3 freeboard = crest 5.80; water 5.5 − 3.4 = 2.10 m; P = ½ × 9.81 × 2.1² = 21.6 kN/m; M = 21.6 × 0.70 = 15.1;
   head 5.5 − 3.2 = 2.30; creep 2(0.8 + 1.5) + 2.0/3 = 5.27 m; medium clay 2.0 × 2.3 = 4.60 ✓; fine sand 7.0 × 2.3 = 16.10 ✗ (5.42 m more cut-off) */
const base={fdl:5.2,ffb:0.3,fcc:0.3,fgw:3.4,fgl:3.2,fbw:2,fco:1.5,fbd:0.8};
let r=await calc('floodwall',{...base,fsoil:'mclay'});
ck('crest 5.80 m AOD, 2.10 m of water, thrust 21.6 kN/m, moment 15.1 kNm/m',val(r,'Crest level')==='5.80 m AOD'&&val(r,'Depth of water')==='2.10 m'&&val(r,'Water thrust per metre')==='21.6 kN/m'&&val(r,'Overturning moment')==='15.1 kNm/m',r.rows);
ck('creep length 5.27 m ≥ 4.60 m needed in medium clay',val(r,'Weighted creep length')==='5.27 m'&&val(r,'Needed: Lane ratio 2')==='4.60 m'&&/piping not expected/.test(r.t),r.rows);
r=await calc('floodwall',{...base,fsoil:'fsand'});
ck('in fine sand 16.10 m is needed – deepen the cut-off by 5.42 m',val(r,'Needed: Lane ratio 7')==='16.10 m'&&/deepen the cut-off by 5\.42 m/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
