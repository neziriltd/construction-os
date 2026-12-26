// Geotechnical 3: pile in sand (β method) against an exact hand integration of the effective stress.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the pile-in-sand calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="pilesand"]').length)===1);
let r=await calc('pilesand',{D:600,L:15,g:19,gs:20,zw:3,beta:0.3,Nq:40,qmax:10000,type:'bored',xi:1.4});
ck('600 mm × 15 m, water at 3 m: σ′v toe 179.3 kPa, Qs 850 kN, Qb 2028 kN, ultimate 2878 kN',num(r,'Effective stress')===179.3&&num(r,'Shaft resistance')===850&&num(r,'Base resistance')===2028&&num(r,'Ultimate')===2878,r.rows);
ck('bored, ξ 1.4: design resistance 1372 kN',num(r,'Design resistance')===1372,r.rows);
r=await calc('pilesand',{type:'driven'});ck('driven pile (γb 1.30): 1581 kN',num(r,'Design resistance')===1581,r.rows);
r=await calc('pilesand',{qmax:5000});ck('base pressure capped at 5000 kPa: Qb 1414 kN',num(r,'Base pressure')===5000&&num(r,'Base resistance')===1414,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
