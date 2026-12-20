// Civil calculations 2: soakaway (BRE 365 method), attenuation storage, open-channel and part-full pipe flow – against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,pass:/PASS/.test(t)?true:/FAIL/.test(t)?false:null}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=s=>parseFloat(String(s).replace(/,/g,''));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const tiles=await p.evaluate(()=>['soakaway','attenuation','channel','partpipe'].map(k=>document.querySelectorAll(`#main [data-k="${k}"]`).length));ck('the four calculators are on the page, once each',tiles.every(n=>n===1),tiles);
let r=await calc('soakaway',{A:150,f:0.00001,L:3,W:2,n:30});ck('soakaway: 2.44 m depth, 240-minute storm, half-empty in 5.0 hours',num(val(r,'Effective depth'))===2.44&&/240/.test(val(r,'Critical storm'))&&num(val(r,'Time to half-empty'))===5&&r.pass===true,r.rows);
r=await calc('soakaway',{f:0.0000002});ck('soakaway in slow-draining ground fails the 24-hour check',r.pass===false,r.rows);
r=await calc('soakaway',{list:'60 x'});ck('soakaway refuses a bad rainfall table',r.pass===false,r.rows);
r=await calc('attenuation',{A:2000,Cv:0.95,Q:5});ck('attenuation: 39.0 m³ for the 60-minute storm',num(val(r,'Attenuation storage'))===39&&/60/.test(val(r,'Critical storm')),r.rows);
r=await calc('channel',{b:1,z:1.5,y:0.6,S:500,nm:0.025});ck('channel: A 1.140 m², V 0.91 m/s, subcritical',num(val(r,'Flow area'))===1.14&&num(val(r,'Velocity'))===0.91&&/subcritical/.test(val(r,'Froude')),r.rows);
r=await calc('partpipe',{D:300,y:150,S:150,nm:0.012});ck('half-full pipe carries half the pipe-full flow at the same velocity',Math.abs(num(r.rows.find(x=>x[0]==='Flow')[1])*2-num(val(r,'Pipe-full flow')))<0.2&&val(r,'Velocity')===val(r,'Pipe-full velocity'),r.rows);
r=await calc('partpipe',{y:400});ck('depth more than the diameter is refused',r.pass===false,r.rows);
const g=await p.evaluate(()=>ENGX.engAll().filter(i=>i.app.includes('Civil')&&['Culverts','Attenuation systems'].includes(i.n)).map(i=>i.s).join(''));ck('engineering register updated',g==='pp',g);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
