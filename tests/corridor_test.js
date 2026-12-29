// CIVIL 26: road corridor sections checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* flat ground, 1 m fill, half-width 5, slopes 1:2: each side 5×1 + ½×2×1 = 6 → 12 m², catch at 7 m; 1 m cut 10 m on: 12 m²; volumes 10 × 6 = 60 each */
let r=await calc('corridor',{crs:'0, 51, 50, 0\n10, 49, 50, 0',crw:5,crcf:0,crnc:2,crnf:2});
ck('12 m² fill then 12 m² cut, catch 7 m, 60 m³ each way',r.rows.some(([l,v])=>l==='Ch 0: cut 0.00 m², fill 12.00 m²'&&v==='catch -7.00 / 7.00 m')&&r.rows.some(([l])=>l==='Ch 10: cut 12.00 m², fill 0.00 m²')&&val(r,'Cut volume')==='60.0 m³'&&val(r,'Fill volume')==='60.0 m³',r.rows);
/* crossfall 2.5 %, ground 0.8 m below: formation fill (0.8 + 0.675)/2 × 5 = 3.6875, slope ½ × 0.675 × 1.35 = 0.456 → 8.29 m², catch 6.35 */
r=await calc('corridor',{crs:'0, 50, 49.2, 0\n20, 50, 49.2, 0',crw:5,crcf:2.5,crnc:2,crnf:2});
ck('crossfall section: 8.29 m² fill, catch 6.35 m',r.rows.some(([l,v])=>l==='Ch 0: cut 0.00 m², fill 8.29 m²'&&v==='catch -6.35 / 6.35 m'),r.rows);
/* ground at 30 % across: a 1 in 2 cut slope rises at 50 % so meets; a 1 in 2 fill on the low side falls at 50 % against ground falling 30 % → meets; ground 60 % never meets the fill slope */
r=await calc('corridor',{crs:'0, 50, 50, 60\n10, 50, 50, 60',crw:5,crcf:0,crnc:1,crnf:2});
ck('a fill slope that never meets steep ground is flagged',/never met the ground/.test(r.t),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
