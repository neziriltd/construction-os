// CIVIL 25: priority T-junction capacity checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
const base={pjW:7.3,pjWcr:0,pjwba:3,pjwbc:3,pjwcb:2.5,pjvrba:100,pjvlba:100,pjvrbc:100,pjvrcb:150,pjqac:600,pjqab:100,pjqca:650,pjqcb:80,pjqba:90,pjqbc:120,pjl:0.85};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* Y = 0.748; E = 0.9389 × 0.982 = 0.922, Q b-c = 0.922 × (745 − 0.748 × 232.8) = 526; F = 0.8919 × 1.027 = 0.916, Q c-b = 0.916 × (745 − 0.364 × 0.748 × 700) = 508 */
let r=await calc('priorityjn',base);
ck('Y 0.748, left turn 526, major right turn 508, minor right turn 278',val(r,'Major road factor')==='0.748'&&val(r,'Minor left turn b-c')==='capacity 526 pcu/h · RFC 0.23'&&val(r,'Major right turn c-b')==='capacity 508 pcu/h · RFC 0.16'&&val(r,'Minor right turn b-a')==='capacity 278 pcu/h · RFC 0.32',r.rows);
r=await calc('priorityjn',Object.assign({},base,{pjqac:1100,pjqca:1100,pjqba:250}));
ck('busy major road pushes the minor right turn over the limit',/At least one stream over/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
