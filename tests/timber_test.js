// Structural 11: timber beam and column (EC5) against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('both timber calculators are on the page once',await p.evaluate(()=>['timbeam','timcol'].every(k=>document.querySelectorAll('#main [data-k="'+k+'"]').length===1)));
let r=await calc('timbeam',{cl:'C24',b:75,h:225,L:4,g:1.2,q:2,dur:'med',sc:'1',psi2:0.3,lim:250});
ck('C24 75 × 225, 4 m: σm 14.60 ≤ fm,d 14.77; τ 1.226 ≤ 2.462',val(r,'Bending stress')==='14.60 / 14.77 N/mm² ✅'&&val(r,'Shear stress')==='1.226 / 2.462 N/mm² ✅',r.rows);
ck('final deflection 18.2 mm over the L/250 limit of 16.0 – not adequate',val(r,'Final deflection')==='18.2 / 16.0 mm ❌'&&/Not adequate/.test(val(r,'Result')),r.rows);
r=await calc('timbeam',{cl:'GL24h',h:400,b:90});ck('glulam 400 deep: kh 1.041, γM 1.25',/1\.25 \/ 1\.041/.test(val(r,'kmod')),r.rows);
r=await calc('timcol',{cl:'C24',b:100,h:150,L:3,N:40,dur:'med'});
ck('C24 100 × 150, 3 m: λ 103.9, λrel 1.762, kc 0.285, resistance 55.2 kN – 40 kN passes',num(r,'Slenderness λ')===103.9&&num(r,'Relative')===1.762&&num(r,'Buckling factor')===0.285&&num(r,'Buckling resistance')===55.2&&/≤/.test(val(r,'Result')),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
