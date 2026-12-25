// Architecture 6: ramp design – flights, landings and length against hand calculations using the Approved Document M guide figures.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t,pass:/PASS/.test(t)?true:/FAIL/.test(t)?false:null}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));if(!x)return null;const v=x[1];return /^[\d.]+ (m|mm)$/.test(v)?v.replace(/ (m|mm)$/,''):v};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const tile=await p.evaluate(()=>document.querySelectorAll('#main [data-k="rampdesign"]').length);ck('the ramp design calculator is on the page once',tile===1,tile);
let r=await calc('rampdesign',{rise:600,g:15,w:1500,sec:'no'});
ck('600 mm at 1:15: two 4.5 m flights of 300 mm, one landing, 12.90 m on plan',val(r,'Longest flight')==='5.00'&&val(r,'Largest rise')==='333'&&val(r,'Flights')==='2'&&/4\.50 m long, 300 mm rise/.test(val(r,'Each flight'))&&val(r,'Intermediate')==='1'&&val(r,'Length on plan')==='12.90'&&r.pass===true,r.rows);
r=await calc('rampdesign',{rise:500,g:20});ck('500 mm at 1:20 is one 10 m flight (12.40 m with end landings)',val(r,'Flights')==='1'&&/10\.00 m long/.test(val(r,'Each flight'))&&val(r,'Length on plan')==='12.40',r.rows);
r=await calc('rampdesign',{rise:450,g:13.5});ck('in between: 1:13.5 allows 3.5 m flights (259 mm rise), so two flights',val(r,'Longest flight')==='3.50'&&val(r,'Largest rise')==='259'&&val(r,'Flights')==='2',r.rows);
r=await calc('rampdesign',{rise:300,g:10});ck('steeper than 1:12 fails',r.pass===false&&/Steeper than 1:12/.test(r.t),r.rows);
r=await calc('rampdesign',{rise:2400,g:20});ck('over 2 m total rise asks for a lift as well',r.pass===false&&/Over 2 m rise/.test(r.t),r.rows);
r=await calc('rampdesign',{rise:300,g:15,w:1200,sec:'no'});const r2=await calc('rampdesign',{rise:300,g:15,w:1200,sec:'yes'});
ck('1.2 m wide is too narrow as the main route but fine as a secondary route',r.pass===false&&r2.pass===true,{a:r.rows,b:r2.rows});
ck('the working says where the figures come from',/Approved Document M \(England\)/.test(r2.t),r2.t.slice(-200));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
