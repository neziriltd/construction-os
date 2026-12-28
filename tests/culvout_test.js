// Civil 18: culvert outlet control (HDS-5, barrel full) and the governing headwater, checked against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* hand: Ø600, 18 m, 1 in 200, n 0.013, 0.25 m³/s, ke 0.5. V = 0.884 m/s, V²/2g = 0.0399; R = 0.15, friction 2g·n²·L/R^4/3 = 0.749;
   H = (1 + 0.5 + 0.749)·0.0399 = 0.090; ho = (dc 0.325 + 0.6)/2 = 0.462; HW = 0.090 + 0.462 − 0.090 = 0.462 → 462 mm; inlet 479 mm governs */
let r=await calc('culvsched',{list:'C1, pipe, 600, 18, 10.250, 10.160, 0.25, 0.013, sq, 11.0',hwd:1.2});
ck('no tailwater: outlet headwater 462 mm and inlet control (479 mm) governs',/^headwater 462 mm · inlet control governs: 479 mm, level 10\.729 m/.test(val(r,'Outlet C1')||''),r.rows);
/* with 0.9 m tailwater: ho = 0.9; HW = 0.090 + 0.9 − 0.090 = 0.900 → outlet governs, level 11.150 > 11.000 and HW/D 1.50 > 1.20 */
r=await calc('culvsched',{list:'C5, pipe, 600, 18, 10.250, 10.160, 0.25, 0.013, sq, 11.0, 0.9',hwd:1.2});
ck('0.9 m tailwater: outlet headwater 900 mm governs, level 11.150 m',/^headwater 900 mm · outlet control governs: 900 mm, level 11\.150 m/.test(val(r,'Outlet C5 (ke 0.5, tailwater 0.900 m)')||''),r.rows);
ck('the governing outlet headwater is flagged against HW/D and the level limit',/C5: outlet control headwater 1\.50 × the barrel height – more than 1\.20/.test(r.t)&&/C5: outlet control headwater level 11\.150 m reaches the limit 11\.000 m/.test(r.t),r.t.slice(-400));
ck('entrance loss follows the inlet type (socket end 0.2, box straight wingwalls 0.7)',await p.evaluate(()=>CIV18.outlet({t:'pipe',D:0.6},0.25,18,0.005,0.013,'groove',0).ke===0.2&&CIV18.outlet({t:'box',B:1.5,H:0.9},1.2,12,0.0025,0.015,'w0',0).ke===0.7));
r=await calc('culvsched',{list:'C1, pipe, 600, 18, 10.250, 10.160, 0.25, 0.013\nC2, box, 1500x900, 12, 9.800, 9.770, 1.20, 0.015'});
ck('the schedule no longer says outlet control is not checked',await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return !!s&&/the higher governs/.test(s.textContent)&&!/outlet control not checked/.test(s.textContent)}));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
