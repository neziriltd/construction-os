// Civil 9: surface comparison – cut and fill between two surfaces against exact hand volumes.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
const SQ=z=>`0 0 ${z}\n20 0 ${z}\n20 20 ${z}\n0 20 ${z}`;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the surface comparison calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="surfcomp"]').length)===1);
let r=await calc('surfcomp',{a:SQ(10),b:SQ(9),iv:0});
ck('flat 10 m over flat 9 m on 20 × 20: cut 400 m³, no fill, area 400 m²',num(r,'Cut')===400&&num(r,'Fill')===0&&num(r,'Plan area')===400,r.rows);
r=await calc('surfcomp',{a:SQ(10),b:'0 0 9\n20 0 11\n20 20 11\n0 20 9',iv:0.5});
ck('a design sloping 9 to 11 m under flat 10 m: cut 100 m³, fill 100 m³, net 0, depth −1 to +1',num(r,'Cut')===100&&num(r,'Fill')===100&&num(r,'Net')===0&&val(r,'Depth range').startsWith('-1.000 to 1.000'),r.rows);
const S=await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return s?{tri:s.querySelectorAll('polygon').length,lines:s.querySelectorAll('line').length}:null});
ck('an isopach plot is drawn with the zero-depth line',S&&S.tri===2&&S.lines>0,S);
r=await calc('surfcomp',{a:SQ(10),b:'10 0 9\n30 0 9\n30 20 9\n10 20 9',iv:0});
ck('surfaces overlapping by half: only the 200 m² overlap is measured, cut 200 m³',num(r,'Plan area')===200&&num(r,'Cut')===200,r.rows);
r=await calc('surfcomp',{a:SQ(10),b:'40 0 9\n60 0 9\n60 20 9',iv:0});ck('surfaces that do not overlap are reported',/do not overlap/.test(r.rows[0][0]),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
