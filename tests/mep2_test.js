// MEP calculations 2: earth fault loop impedance, power factor correction, sensible cooling – against hand calculations and BS 7671 maximum Zs values.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,pass:/PASS/.test(t)?true:/FAIL/.test(t)?false:null}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=s=>parseFloat(String(s).replace(/,/g,''));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const tiles=await p.evaluate(()=>['zs','pfc','cooling'].map(k=>document.querySelectorAll(`#main [data-k="${k}"]`).length));ck('the three calculators are on the page, once each',tiles.every(n=>n===1),tiles);
let r=await calc('zs',{ze:0.35,L:25,line:'2.5',cpc:'1.5',type:'B',In:'20'});ck('Zs: 2.5/1.5 at 25 m on a B20',num(val(r,'Expected Zs'))===0.935&&num(val(r,'Maximum Zs'))===2.19&&r.pass===true,r.rows);
const mx=[];for(const [t,i,e] of [['B','6',7.28],['B','32',1.37],['C','16',1.37],['D','10',1.09]]){r=await calc('zs',{type:t,In:i});mx.push([t+i,num(val(r,'Maximum Zs')),e])}
ck('maximum Zs matches the BS 7671 table values',mx.every(([n,a,e])=>Math.abs(a-e)<=0.01),mx);
r=await calc('zs',{ze:0.35,L:40,line:'2.5',cpc:'1.5',type:'C',In:'32'});ck('Zs too high is flagged',r.pass===false,r.rows);
r=await calc('pfc',{P:100,pf1:0.75,pf2:0.95,ph:'3'});ck('power factor: kvar = P (tan φ1 − tan φ2)',num(val(r,'Capacitor bank'))===55.3&&/192\.5 → 151\.9/.test(val(r,'Current now')),r.rows);
r=await calc('cooling',{A:60,occ:8,sp:75,eq:15,lt:8,sol:1200,tr:24,ts:14});ck('cooling: load and supply air',num(val(r,'Sensible cooling'))===3.18&&/= 263 l\/s/.test(val(r,'Supply air flow')),r.rows);
const g=await p.evaluate(()=>ENGX.engAll().filter(i=>i.app.includes('MEP')&&['Earthing','Cooling'].includes(i.n)).map(i=>i.s).join(''));ck('engineering register updated (Cooling and Earthing now live)',g==='yy',g);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
