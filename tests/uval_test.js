// Architecture 12: U-value of a build-up against hand calculations (R = d/λ, BS EN ISO 6946 surface resistances).
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t,pass:/PASS/.test(t)?true:/FAIL/.test(t)?false:null}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?parseFloat(x[1]):null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const tile=await p.evaluate(()=>document.querySelectorAll('#main [data-k="uvalue"]').length);ck('the U-value calculator is on the page once',tile===1,tile);
let r=await calc('uvalue',{el:'wall',m1:'brick',t1:102.5,m2:'cavity',t2:50,m3:'pir',t3:100,m4:'block_med',t4:100,m5:'plaster',t5:13,m6:'none',t6:0,target:0.18});
ck('cavity wall with 100 mm PIR: ΣR 5.247, U 0.191 – above a 0.18 target',val(r,'Total resistance')===5.247&&val(r,'U-value')===0.191&&r.pass===false,r.rows);
r=await calc('uvalue',{t3:110});ck('with 110 mm PIR: U 0.175 meets 0.18',val(r,'U-value')===0.175&&r.pass===true,r.rows);
r=await calc('uvalue',{el:'roof',m1:'tile',t1:15,m2:'mw',t2:300,m3:'plasterboard',t3:12.5,m4:'none',m5:'none',m6:'none',target:0.15});
ck('roof: tiles ignored, 300 mm mineral wool + board, Rsi 0.10: U = 1/(0.10+8.571+0.060+0.04) = 0.114',val(r,'U-value')===0.114&&val(r,'Inside surface')===0.1&&r.pass===true,r.rows);
ck('the working names the method and its limits',/BS EN ISO 6946/.test(r.t)&&/thermal bridges/.test(r.t),r.t.slice(-200));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
