// MEP 5: soil and vent stack sizing checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* each floor: 2 WC × 2.0 + 2 basins × 0.5 + shower 0.6 + sink 0.8 = 6.4 DU; four floors = 25.6; Q = 0.5 × √25.6 = 2.53 l/s → Ø100 (4.0 l/s) */
const fl=f=>`${f}, WC, 2, 2.0\n${f}, Wash basin, 2, 0.5\n${f}, Shower, 1, 0.6\n${f}, Kitchen sink, 1, 0.8`;
let r=await calc('stack',{sapp:[1,2,3,4].map(fl).join('\n'),sK:'0.5',sent:'square'});
ck('6.4 DU a floor, 25.6 on the stack, Qww 2.53 l/s, Ø100 stack and vent',val(r,'Floor 4')==='6.4 DU'&&val(r,'Total on the stack')==='25.6'&&val(r,'Design flow')==='2.53 l/s'&&val(r,'Stack')==='Ø100 mm – carries 4.0 l/s with square entries'&&/continue Ø100 mm/.test(r.t),r.rows);
r=await calc('stack',{sapp:'1, Wash basin, 4, 0.5\n2, Wash basin, 4, 0.5',sK:'0.5',sent:'square'});
ck('without a WC a smaller stack is allowed: ΣDU 4, Q 1.00 l/s → Ø70',val(r,'Stack')==='Ø70 mm – carries 1.5 l/s with square entries',r.rows);
r=await calc('stack',{sapp:Array.from({length:80},(_,i)=>fl(i+1)).join('\n'),sK:'1',sent:'square'});
ck('an 80-floor stack in congested use (ΣDU 512, Q 22.6 l/s) beyond the table is flagged',/No stack in the table carries/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
