// Structural 9: punching shear (EC2 6.4) against hand calculations for internal and edge columns.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the punching calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="punch"]').length)===1);
let r=await calc('punch',{V:600,c1:400,c2:400,pos:'int',d:220,rx:0.8,ry:0.8,fck:32});
ck('internal 400 × 400: u1 4365 mm, vEd 0.719 MPa > vRd,c 0.691 – shear reinforcement needed',num(r,'Basic control')===4365&&num(r,'vEd at u1')===0.719&&num(r,'vRd,c')===0.691&&/reinforcement needed/.test(val(r,'Result')),r.rows);
ck('at the face 1.960 MPa ≤ vRd,max 4.744',num(r,'vEd at the face')===1.96&&num(r,'vRd,max')===4.744,r.rows);
r=await calc('punch',{V:550});ck('550 kN: 0.659 ≤ 0.691 – no shear reinforcement',num(r,'vEd at u1')===0.659&&/No shear reinforcement/.test(val(r,'Result')),r.rows);
r=await calc('punch',{V:600,pos:'edge'});ck('edge column: u0 1060, u1 2582 mm, vEd 1.479 MPa',num(r,'Column face')===1060&&num(r,'Basic control')===2582&&num(r,'vEd at u1')===1.479,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
