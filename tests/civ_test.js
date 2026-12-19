// Civil calculations 1: setting out, level book, cut & fill grid, end areas, horizontal & vertical curves, Colebrook-White – against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,pass:/PASS/.test(t)?true:/FAIL/.test(t)?false:null}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=s=>parseFloat(String(s).replace(/,/g,''));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const tiles=await p.evaluate(()=>['setout','levelbook','cutfill','endarea','hcurve','vcurve','pipecap'].map(k=>document.querySelectorAll(`#main [data-k="${k}"]`).length));ck('the seven calculators are on the page, once each',tiles.every(n=>n===1),tiles);
let r=await calc('setout',{mode:'join',e1:1000,n1:1000,e2:1100,n2:1100});ck('join: 141.421 m at 45°',num(val(r,'Horizontal distance'))===141.421&&/^45° 00′ 00″/.test(val(r,'Whole-circle')),r.rows);
r=await calc('setout',{mode:'join',e1:1000,n1:1000,e2:900,n2:1000});ck('join: due west is 270°',/^270° 00′ 00″/.test(val(r,'Whole-circle')),r.rows);
r=await calc('setout',{mode:'polar',e1:500,n1:500,brg:150,dist:100});ck('polar: point from bearing and distance',num(val(r,'Point easting'))===550&&num(val(r,'Point northing'))===413.397,r.rows);
r=await calc('levelbook',{tbm:25,close:24.770,list:'BS 1.250\nIS 1.680\nIS 2.105\nFS 1.820\nBS 0.975\nIS 1.440\nFS 0.630'});
ck('level book: reduced levels and arithmetic check',val(r,'4 · FS')==='RL 24.430 m'&&val(r,'7 · FS')==='RL 24.775 m'&&/agrees/.test(val(r,'Arithmetic')),r.rows);ck('level book: 5 mm misclosure passes',num(val(r,'Misclosure'))===5&&r.pass===true,r.rows);
r=await calc('levelbook',{tbm:25,close:0,list:'IS 1.2\nFS 1.3'});ck('level book: must start with a BS',r.pass===false,r.rows);
r=await calc('cutfill',{grid:10,form:25,bulk:25,list:'25.5 25.5\n24.5 24.5'});ck('cut & fill: mixed square split by four-point method',num(val(r,'Cut'))===12.5&&num(val(r,'Fill'))===12.5,r.rows);
r=await calc('cutfill',{grid:5,form:20,bulk:30,list:'21 21 21\n21 21 21'});ck('cut & fill: all cut, with bulked muck-away',num(val(r,'Cut'))===50&&num(val(r,'Muck-away'))===65,r.rows);
r=await calc('endarea',{list:'0, 12.5, 0\n20, 15.2, 0\n40, 8.4, 2.1\n60, 0, 9.6'});ck('end areas: L × (A1 + A2) / 2',num(val(r,'Total cut'))===597&&num(val(r,'Total fill'))===138,r.rows);
r=await calc('hcurve',{R:300,D:30,ch:1250,step:20});ck('horizontal curve: T, L, C, E, M',num(val(r,'Tangent'))===80.385&&num(val(r,'Curve length'))===157.08&&num(val(r,'Long chord'))===155.291&&num(val(r,'External'))===10.583&&num(val(r,'Mid-ordinate'))===10.222,r.rows);
ck('horizontal curve: first setting-out angle',/^0° 59′ 30″/.test(val(r,'Ch 1180.0')),r.rows);
r=await calc('vcurve',{g1:2,g2:-3,L:120,ch0:500,z0:42,step:20});ck('vertical curve: K value and high point',num(val(r,'K value'))===24&&/ch 548\.000 · level 42\.480/.test(val(r,'High point')),r.rows);ck('vertical curve: levels along it',num(val(r,'Ch 560.0'))===42.45&&num(val(r,'Ch 620.0'))===41.4,r.rows);
r=await calc('pipecap',{D:225,S:150,ks:'0.6',Q:0});ck('Colebrook-White: 225 mm at 1 in 150',num(val(r,'Pipe-full velocity'))===1.06&&num(val(r,'Pipe-full capacity'))===42.3&&r.pass===true,r.rows);
r=await calc('pipecap',{D:150,S:500,ks:'0.6',Q:20});ck('Colebrook-White: flat pipe fails self-cleansing and capacity',r.pass===false,r.rows);
const g=await p.evaluate(()=>ENGX.engAll().filter(i=>i.app.includes('Civil')&&['Setting out','Cut and fill','Hydraulic calculations'].includes(i.n)).map(i=>i.s).join(''));ck('engineering register updated',g==='yyy',g);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
