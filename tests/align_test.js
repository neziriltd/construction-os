// Civil 5: horizontal alignment (IPs, circular curve, chainage/offset) and vertical profile (VIPs, parabolic curve) against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('both alignment calculators are on the page once',await p.evaluate(()=>['halign','valign'].every(k=>document.querySelectorAll('#main [data-k="'+k+'"]').length===1)));
let r=await calc('halign',{ips:'1000, 5000\n1200, 5000, 150\n1350, 5150',ch0:0,iv:25,qE:1250,qN:5020});
ck('45° left curve, R 150: T 62.132, arc 117.810, length 405.678',val(r,'Curve at IP1: R 150 m, deflection 45.0000° left')==='T 62.132 m, arc 117.810 m'&&num(r,'Alignment length')===405.678,r.rows);
ck('TC at ch 137.868 (E 1137.868), CT at ch 255.678 (E 1243.934 N 5043.934)',val(r,'TC1 – ch 137.868')==='E 1137.868  N 5000.000'&&val(r,'CT1 – ch 255.678')==='E 1243.934  N 5043.934',r.rows);
ck('point E 1250 N 5020 on the outside of the curve: ch 244.629, 21.679 m right',val(r,'Point E 1250 N 5020')==='ch 244.629, offset 21.679 m right',r.rows);
ck('setting out every 25 m, on the straight and on the curve',val(r,'Set out ch 50.000')==='E 1050.000  N 5000.000'&&!!val(r,'Set out ch 200.000')&&!!val(r,'Set out ch 400.000'),r.rows.slice(-6));
r=await calc('halign',{qE:1050,qN:4990});ck('point south of the first straight: ch 50.000, 10.000 m right',val(r,'Point E 1050 N 4990')==='ch 50.000, offset 10.000 m right',r.rows);
r=await calc('halign',{ips:'0,0\n100,0,500\n200,100'});ck('a radius too big for the straights is refused',/overlap/.test(r.rows[0][0]),r.rows);
r=await calc('valign',{vips:'0, 50.000\n200, 54.000, 120\n450, 49.000',iv:25,q:175});
ck('grades +2% and −2%, crest L 120: A −4%, K 30.0',num(r,'Grade 1')===2&&num(r,'Grade 2')===-2&&val(r,'Curve at VIP ch 200: L 120 m, crest')==='A -4.000%, K 30.0',r.rows);
ck('high point at ch 200, level 53.400; level at ch 175 = 53.296',val(r,'  High point')==='ch 200.000, level 53.400'&&num(r,'Level at ch 175.000')===53.296,r.rows);
ck('levels on the straight grades: ch 100 = 52.000, ch 400 = 50.000',num(r,'ch 100.000')===52&&num(r,'ch 400.000')===50,r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
