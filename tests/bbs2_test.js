// Structures 9: bar bending schedule with BS 8666 shape codes and sketches – lengths and weights checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const r=await calc('bbs2',{});
ck('mark 01: H16 straight 6000 mm × 4 = 37.9 kg',val(r,'Mark 01')==='6000 mm each · 37.9kg'||/^6000 mm each · 37\.9/.test(val(r,'Mark 01')||''),r.rows);
ck('mark 02: H12 closed link 2(400+250+100) − 2.5·24 − 5·12 = 1380 → 1400 mm, 30 = 37.3 kg',/^1400 mm each · 37\.3/.test(val(r,'Mark 02')||''),r.rows);
ck('mark 03: H20 U-bar 300+1800+300 − 70 − 40 = 2290 → 2300 mm, 12 = 68.1 kg',/^2300 mm each · 68\.1/.test(val(r,'Mark 03')||''),r.rows);
ck('mark 04: H12 L-bar 900+300 − 12 − 12 = 1176 → 1200 mm, 16 = 17.0 kg',/^1200 mm each · 17\.0/.test(val(r,'Mark 04')||''),r.rows);
ck('mark 05: H10 180° 600 + 0.57·150 + 600 − 16 = 1269.5 → 1275 mm, 24 = 18.9 kg',/^1275 mm each · 18\.9/.test(val(r,'Mark 05')||''),r.rows);
ck('total weight 179.2 kg',/^179\.[12] kg/.test(val(r,'Total weight')||''),r.rows);
const sv=await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return s?{t:s.textContent,paths:s.querySelectorAll('path').length}:null});
ck('the schedule sheet is drawn with a sketch for every bar',sv&&/Bar bending schedule – BS 8666/.test(sv.t)&&sv.paths>=6&&/Ground beam GB1/.test(sv.t)&&/2300/.test(sv.t),sv&&sv.t.slice(0,200));
const b=await calc('bbs2',{list:'X, 9, H, 14, 21, 1, 1, 300, 400, 300\nX, 10, H, 16, 42, 1, 1, 300\nX, 11, H, 16, 21, 1, 1, 300, 400'});
ck('non-standard sizes, unknown shapes and missing dimensions are flagged',/not a standard size/.test(b.t)&&/shape code 42 is not in this list/.test(b.t)&&/needs C/.test(b.t),b.t.slice(0,300));
ck('24 shape codes, each with a sketch',await p.evaluate(()=>Object.keys(BBS2.SH).length===24));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
