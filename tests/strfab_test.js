// Structures 12 and 13: fabrication list (weights, stock lengths) and RC beam design alternatives, by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* 8 × 4150 + 4 × 3600 of 254×254×73 in 12 m bars with 5 mm kerf: 4150 + 4150 + 3600 + 10 = 11910 → 4 bars, offcuts 90; 73 × 4.15 × 8 = 2424 kg */
let r=await calc('fablist',{list:'C1, UKC 254×254×73, 4150, 8, , 1.49, 16, cap and base\nC2, UKC 254×254×73, 3600, 4, , 1.49, 16, cap and base',stock:12000,kerf:5,rate:0});
ck('C1 weighs 2424 kg (73 kg/m read from the serial size) with 49.5 m² of paint',val(r,'C1 – 8')==='2424 kg · paint 49.5 m²',r.rows);
ck('order 4 × 12000 mm, offcuts 90 mm each, waste 0.8 %',val(r,'UKC 254×254×73: order 4 × 12000 mm')==='cut 12 pieces · offcuts 90, 90, 90, 90 mm · waste 0.8 %',r.rows);
r=await calc('fablist',{list:'B2, UKB 356×171×45, 6000, 2',stock:12000,kerf:5});
ck('two 6000 mm pieces do not fit one 12 m bar with the kerf: 2 bars, 50 % waste flagged',/order 2 × 12000 mm/.test(r.t)&&/waste 50\.0 %/.test(r.t),r.rows);
r=await calc('fablist',{list:'B9, UKB 457×191×67, 13000, 1',stock:12000,kerf:5});
ck('a member longer than the stock length is pointed out',/longer than the 12000 mm stock length/.test(r.t),r.t.slice(0,300));
/* 300 × 600, 7 m, 45 kN/m + 1.35 × 25 × 0.18 = 51.075 kN/m: MEd 312.8 kNm; d = 600 − 35 − 10 − 10 = 545; K = 0.110; z = 485.9; As = 1480 → 5H20 (1571) */
r=await calc('rcalt',{span:7,w:45,fck:32,fyk:500,cov:35,link:10,bs:'300',hmin:600,hmax:600,hstep:50,ld:20,cc:180,sc:1400});
ck('300 × 600: As 1480 mm² needed, 5H20 (1571) given, L/d 12.8',val(r,'1. 300 × 600 – 5H20 bottom')==='As 1480 needed, 1571 given · L/d 12.8 · £50/m',r.rows);
ck('MEd 312.8 kNm, K 0.110, z 486 mm, d 545 mm',val(r,'For the suggested size')==='MEd 312.8 kNm (self-weight included) · K 0.110 · z 486 mm · d 545 mm',r.rows);
r=await calc('rcalt',{span:7,w:45,fck:32,fyk:500,cov:35,link:10,bs:'250,300,350,400',hmin:400,hmax:900,hstep:50,ld:20,cc:180,sc:1400});
ck('a range gives ranked options with a suggestion',/Suggested: \d+ × \d+ with \dH\d+/.test(r.t)&&r.rows.filter(x=>/^\d\. /.test(x[0])).length===8,r.rows.slice(0,3));
r=await calc('rcalt',{span:7,w:45,fck:32,fyk:500,cov:35,link:10,bs:'300',hmin:400,hmax:450,hstep:50,ld:12,cc:180,sc:1400});
ck('a tight span/depth limit leaves no suggestion and says so',/No option meets the span\/depth limit|No size in the range works/.test(r.t),r.t.slice(0,300));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
