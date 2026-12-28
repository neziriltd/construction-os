// Civil 17: culvert inlet control headwater (HDS-5 equations), checked against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* hand: Ø600 concrete, square edge with headwall, 0.25 m³/s at 1 in 200. q = 1.811·0.25/(0.2827·√0.6) = 2.07 (unsubmerged).
   Critical depth 0.325 m, Hc 0.455 m; HW/D = 0.455/0.6 + 0.0098·2.07² − 0.5·0.005 = 0.80; HW 479 mm; level 10.250 + 0.479 = 10.729 */
let r=await calc('culvsched',{list:'C1, pipe, 600, 18, 10.250, 10.160, 0.25, 0.013, sq, 11.0',hwd:1.2});
ck('Ø600 square edge with headwall at 0.25 m³/s: headwater 479 mm, HW/D 0.80, unsubmerged, level 10.729, 0.271 below an 11.000 limit',/^headwater 479 mm \(HW\/D 0\.80, unsubmerged\) · level 10\.729 m · 0\.271 m below the limit/.test(val(r,'Inlet C1')||''),r.rows);
/* hand: 1500×900 box, 30°–75° flares, 1.2 m³/s at 1 in 400. q = 1.811·1.2/(1.35·√0.9) = 1.70; dc = (1.2²/(9.81·1.5²))^⅓ = 0.403, Hc = 1.5·dc = 0.604;
   HW/D = 0.604/0.9 + 0.026·1.70 − 0.5·0.0025 = 0.71; HW 642 mm */
r=await calc('culvsched',{list:'C2, box, 1500x900, 12, 9.800, 9.770, 1.20, 0.015, w30'});
ck('1500×900 box with 30°–75° wingwalls at 1.2 m³/s: headwater 642 mm, HW/D 0.71',/^headwater 642 mm \(HW\/D 0\.71, unsubmerged\)/.test(val(r,'Inlet C2')||''),r.rows);
/* hand: Ø600 socket end with headwall at 0.60 m³/s: q = 4.96 (submerged); HW/D = 0.0292·4.96² + 0.74 − 0.0025 = 1.46 > 1.2 */
r=await calc('culvsched',{list:'C4, pipe, 600, 18, 10.250, 10.160, 0.60, 0.013, groove',hwd:1.2});
ck('Ø600 socket end at 0.60 m³/s is submerged, HW/D 1.46 and flagged above 1.20',/HW\/D 1\.46, submerged/.test(val(r,'Inlet C4')||'')&&/C4: headwater 1\.46 × the barrel height – more than 1\.20/.test(r.t),r.rows);
r=await calc('culvsched',{list:'C1, pipe, 600, 18, 10.250, 10.160, 0.25, 0.013, sq, 10.700'});
ck('a headwater above the road or bank level given is flagged',/headwater level 10\.729 m reaches the limit 10\.700 m/.test(r.t),r.t.slice(-300));
r=await calc('culvsched',{list:'C1, pipe, 600, 18, 10.250, 10.160, 0.25, 0.013, w30'});
ck('a box inlet type on a pipe is refused with the types that fit',/inlet type "w30" is not known for a pipe – use sq, groove/.test(r.t),r.t.slice(-300));
ck('between q 3.5 and 4.0 the headwater lies between the unsubmerged and submerged values',await p.evaluate(()=>{const I=CIV17.inlet({t:'pipe',D:0.6},0.434,0.005,'sq');return I.q>3.5&&I.q<4&&I.HWD>=Math.min(I.un,I.sub)-1e-9&&I.HWD<=Math.max(I.un,I.sub)+1e-9&&/between/.test(I.state)}));
r=await calc('culvsched',{list:'C1, pipe, 600, 18, 10.250, 10.160, 0.25, 0.013\nC2, box, 1500x900, 12, 9.800, 9.770, 1.20, 0.015'});
ck('the schedule draws an inlet control table and no longer says inlet control is not checked',await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return !!s&&/Inlet control headwater/.test(s.textContent)&&!/inlet control and headwater not checked/.test(s.textContent)}));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
