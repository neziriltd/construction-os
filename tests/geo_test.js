// Geotechnical calculations 1: EC7 bearing resistance, gravity wall stability, infinite slope, consolidation settlement, bored pile in clay – against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,pass:/PASS/.test(t)?true:/FAIL/.test(t)?false:null}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=s=>parseFloat(String(s).replace(/,/g,''));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const tiles=await p.evaluate(()=>['bearing','retwall','slope','settle','pileclay'].map(k=>document.querySelectorAll(`#main [data-k="${k}"]`).length));ck('the five calculators are on the page, once each',tiles.every(n=>n===1),tiles);
let r=await calc('bearing',{mode:'dr',B:1,L:0,D:1,g:20,phi:30,c:0,fac:'none',V:0});ck('EC7: bearing factors for φ′ = 30°',val(r,'Nq · Nc · Nγ')==='18.40 · 30.14 · 20.09',r.rows);ck('EC7: drained strip resistance',num(val(r,'Bearing resistance'))===569,r.rows);
r=await calc('bearing',{mode:'un',B:2,L:0,D:1,g:20,cu:50,fac:'none',V:600});ck('EC7: undrained (π + 2)cu + q, overloaded flagged',num(val(r,'Bearing resistance'))===277&&r.pass===false,r.rows);
r=await calc('bearing',{mode:'dr',B:1.5,L:1.5,D:1,g:19,phi:30,c:0,fac:'c2',V:500});ck('EC7: DA1-C2 factors reduce φ′ to 24.79°, pad passes',num(val(r,'Design φ′d'))===24.79&&r.pass===true,r.rows);
r=await calc('retwall',{H:2,B:1,gw:24,gs:18,phi:30,q:10,mu:0.5,qa:150});ck('retaining wall: thrust, overturning and sliding',num(val(r,'Thrust'))===18.7&&/^1\.64/.test(val(r,'Overturning'))&&/^1\.29/.test(val(r,'Sliding'))&&r.pass===false,r.rows);
r=await calc('retwall',{H:2,B:1.6,gw:24,gs:18,phi:30,q:10,mu:0.6,qa:150});ck('retaining wall: wider base passes every check',r.pass===true,r.rows);
r=await calc('slope',{beta:25,z:2,g:19,phi:32,c:2,m:0});ck('infinite slope: dry FoS',num(val(r,'Factor of safety'))===1.48&&r.pass===true,r.rows);
r=await calc('slope',{beta:25,z:2,g:19,phi:32,c:2,m:1});ck('infinite slope: water to the surface fails',num(val(r,'Factor of safety'))===0.79&&r.pass===false,r.rows);
r=await calc('settle',{mode:'mv',H:4,ds:50,mv:0.2});ck('settlement: mv method',num(val(r,'Primary'))===40,r.rows);
r=await calc('settle',{mode:'cc',H:4,ds:50,s0:60,Cc:0.25,e0:0.9});ck('settlement: Cc method',num(val(r,'Primary'))===139,r.rows);
r=await calc('pileclay',{D:0.6,L:15,cus:80,cub:120,a:0.5,F:2.5});ck('pile in clay: α method',num(val(r,'Shaft'))===1131&&num(val(r,'Base'))===305&&num(val(r,'Working'))===575,r.rows);
const g=await p.evaluate(()=>ENGX.engAll().filter(i=>['Bearing capacity','Slope stability','Pile analysis'].includes(i.n)).map(i=>i.s).join(''));ck('engineering register updated (slope stability and pile analysis now live)',g==='yyy',g);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
