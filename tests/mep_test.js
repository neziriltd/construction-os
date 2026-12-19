// MEP calculations 1: current, voltage drop, heat loss, lumen method, duct size, pipe size & pressure loss, pump power, hot water – against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,pass:/PASS/.test(t)?true:/FAIL/.test(t)?false:null}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=s=>parseFloat(String(s).replace(/,/g,''));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const tiles=await p.evaluate(()=>['current','vdrop','heatloss','lumen','duct','pipesize','pump','hwheat'].map(k=>document.querySelectorAll(`#main [data-k="${k}"]`).length));ck('the eight calculators are on the page, once each',tiles.every(n=>n===1),tiles);
let r=await calc('current',{ph:'1',P:9.2,pf:0.95,div:100});ck('current: single-phase Ib = P/(230 pf)',num(val(r,'Design current'))===42.1&&val(r,'Next standard')==='50 A',r.rows);
r=await calc('current',{ph:'3',P:22,pf:0.85,div:100});ck('current: three-phase Ib = P/(√3 × 400 × pf)',num(val(r,'Design current'))===37.4&&val(r,'Next standard')==='40 A',r.rows);
r=await calc('vdrop',{mv:18,I:20,L:25,ph:'1',use:'5'});ck('voltage drop within 5%',num(val(r,'Voltage drop'))===9&&num(val(r,'As a percentage'))===3.91&&r.pass===true,r.rows);
r=await calc('vdrop',{mv:18,I:20,L:25,ph:'1',use:'3'});ck('voltage drop over the 3% lighting limit',r.pass===false,r.rows);
r=await calc('heatloss',{ti:21,to:-3,vol:45,ach:1,list:'External wall, 12.5, 0.28\nWindow, 3.2, 1.4\nRoof, 18, 0.16\nFloor, 18, 0.22'});ck('heat loss: fabric and ventilation',num(val(r,'Fabric loss'))===356&&num(val(r,'Ventilation loss'))===356&&num(val(r,'Total heat loss'))===712,r.rows);
r=await calc('lumen',{E:500,L:10,W:8,F:3600,n:1,UF:0.6,MF:0.8});ck('lumen method: N = E A / (F n UF MF)',num(val(r,'Luminaires needed'))===23.15&&num(val(r,'Round up to'))===24,r.rows);
r=await calc('duct',{mode:'ach',vol:300,ach:6,v:5,ar:2});ck('duct: flow from air changes and round size',num(val(r,'Air flow'))===0.5&&num(val(r,'Round duct'))===357,r.rows);
r=await calc('pipesize',{Q:0.6,vmax:1.5,d:22,ks:'0.0015',L:20});ck('pipe: velocity and Darcy pressure loss',num(val(r,'Velocity in'))===1.58&&num(val(r,'Pressure loss'))===1334&&r.pass===false,r.rows);
r=await calc('pump',{Q:5,H:25,eta:65,etam:90,rho:1000});ck('pump: ρgQH and motor size',num(val(r,'Hydraulic power'))===1.23&&num(val(r,'Electrical input'))===2.1&&val(r,'Next standard motor')==='3 kW',r.rows);
r=await calc('hwheat',{V:210,t1:10,t2:60,P:3,eff:95});ck('hot water: energy and heat-up time',num(val(r,'Energy needed'))===12.21&&/^4\.28 h/.test(val(r,'Heat-up time')),r.rows);
r=await calc('hwheat',{V:210,t1:10,t2:50,P:3,eff:95});ck('hot water: below 60 °C flagged',r.pass===false,r.rows);
const g=await p.evaluate(()=>{const L=ENGX.engAll().filter(i=>i.app.includes('MEP'));return {y:L.filter(i=>i.s==='y').length,names:L.filter(i=>['Load calculations','Lighting','Pipe sizing','Heating'].includes(i.n)).map(i=>i.s).join('')}});ck('engineering register updated for MEP',g.y>=1&&!/n/.test(g.names),g);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
