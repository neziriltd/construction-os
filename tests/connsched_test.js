// Structures 11: steel connection schedule – bolt shear, bearing and plate shear by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* M20 8.8: Fv = 0.6 × 800 × 245 ÷ 1.25 = 94.08 kN; d0 22, e1 44: αb = 0.667; Fb = 2.5 × 0.667 × 410 × 20 × 10 ÷ 1.25 = 109.33 kN;
   3 bolts: plate 220 deep: Vpl = 220 × 10 × 275 ÷ √3 = 349.3 kN; governs 3 × 94.08 = 282.2 kN; 120 ÷ 282.2 = 43 % */
let r=await calc('connsched',{list:'C1, B1, C1, 120, fin, 3, M20, 8.8, 10, S275\nC3, B3, C2, 320, end, 6, M20, 8.8, 10, S275\nC4, B4, C1, 160, fin, 2, M16, 8.8, 8, S275'});
const v=l=>(r.rows.find(x=>x[0].startsWith(l))||[])[1];
ck('C1: resistance 282.2 kN by bolt shear, 43 %',v('C1 Fin plate')==='V 120 kN · resistance 282.2 kN (bolt shear) · 43 %',r.rows);
ck('C3 end plate: 6 bolts in 3 rows, plate shear 349.3 kN governs, 92 %',v('C3 End plate')==='V 320 kN · resistance 349.3 kN (plate shear) · 92 %',r.rows);
ck('C4: 2 M16 give 120.6 kN for 160 kN – fails at 133 %',v('C4 Fin plate')==='V 160 kN · resistance 120.6 kN (bolt shear) · 133 %'&&/1 connection fail/.test(r.t),r.rows);
const h=await p.evaluate(()=>({f:STR11.connCheck(['X','b','s','100','fin','2','M20','10.9','10','S355'])}));
ck('grade 10.9 uses αv 0.5: Fv = 0.5 × 1000 × 245 ÷ 1.25 = 98.0 kN',Math.abs(h.f.Fv-98)<0.01,h.f);
ck('a schedule table is drawn',await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return !!s&&/Connection schedule/.test(s.textContent)&&/C4/.test(s.textContent)}));
r=await calc('connsched',{list:'C9, B9, C9, 100, fin, 2, M19, 8.8, 10, S275'});
ck('an unknown bolt size is pointed out',/C9: check this line/.test(r.t),r.t.slice(0,200));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
