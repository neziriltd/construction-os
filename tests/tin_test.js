// Civil 3: ground surface – TIN, contours and exact cut/fill, against a plane surface and a single-triangle hand calculation.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
/* 34 points on the plane z = 10 + 0.02x + 0.03y over a 40 × 30 m rectangle (corners plus 30 scattered points) */
const PTS="0,0,10.0000\n40,0,10.8000\n0,30,10.9000\n40,30,11.7000\n9.97,3.89,10.3161\n16.05,5.34,10.4812\n3.53,12.24,10.4378\n35.88,23.41,11.4199\n30.08,7.21,10.8179\n21.39,8.75,10.6903\n7.56,3.97,10.2703\n9.15,26.97,10.9921\n32.5,23.59,11.3577\n31.42,6.42,10.8210\n12.77,18.56,10.8122\n28.81,24.93,11.3241\n34.44,3.43,10.7917\n24.02,19.81,11.0747\n20.23,5.98,10.5840\n19.0,3.5,10.4850\n36.51,25.23,11.4871\n21.81,9.41,10.7185\n35.54,17.03,11.2217\n34.53,24.75,11.4331\n20.32,12.59,10.7841\n23.76,13.07,10.8673\n7.13,9.54,10.4288\n31.88,2.21,10.7039\n2.76,18.54,10.6114\n11.66,15.97,10.7123\n18.91,10.6,10.6962\n38.9,6.48,10.9724\n16.69,6.67,10.5339\n25.04,8.74,10.7630";
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the ground surface calculator is on the page once',await p.evaluate(()=>document.querySelectorAll('#main [data-k="tin"]').length)===1);
let r=await calc('tin',{pts:PTS,f:11,iv:0.25});
ck('34 scattered points on a sloping plane: plan area 1200 m², levels 10.000 / 11.700',num(r,'Points used')===34&&num(r,'Plan area')===1200&&val(r,'Lowest / highest')==='10.000 / 11.700 m',r.rows);
ck('cut 95.28 m³ and fill 275.28 m³ to 11.00 (exact for a plane), net −180.00',near(num(r,'Cut'),95.28,0.02)&&near(num(r,'Fill'),275.28,0.02)&&num(r,'Net')===-180,r.rows);
ck('every point is used: triangles = 2n − 2 − hull points (n 34, hull 4) = 62',num(r,'Triangles')===62,r.rows);
const S=await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return s?{tri:s.querySelectorAll('polygon').length,lines:s.querySelectorAll('line').length,dots:s.querySelectorAll('circle').length}:null});
ck('the plan shows triangles, contours and the points',S&&S.tri===62&&S.lines>20&&S.dots===34,S);
r=await calc('tin',{pts:'0,0,10\n10,0,12\n0,10,10',f:11,iv:0.5});
ck('one triangle with one corner above formation: cut = A·h³/3(h−h2)(h−h3) = 50·1/(3·2·2) = 4.17, net 50·(−1/3) = −16.67, fill 20.83',num(r,'Cut')===4.17&&num(r,'Fill')===20.83&&num(r,'Net')===-16.67,r.rows);
r=await calc('tin',{pts:'0,0,1\n1,1,1\n2,2,1',f:0,iv:1});ck('points in a straight line are refused',/in a line|three points/.test(r.rows.map(x=>x[0]).join()),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
