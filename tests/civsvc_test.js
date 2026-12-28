// Civil 19 and 20: road gully spacing (hand check) and underground services with clash checks.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const run=f=>p.evaluate(f);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
const fill=async v=>{await p.waitForTimeout(200);await p.evaluate(v=>{const I=[...document.querySelectorAll('.d_in')];v.forEach((x,i)=>{if(I[i]&&x!==null)I[i].value=String(x)});document.querySelector('[data-act=dOk]').click()},v);await p.waitForTimeout(400)};
try{
await run(()=>go('calcs'));await p.waitForTimeout(400);
/* S = 3600 × 10 × 0.9 ÷ (0.9 × 50 × 7.3) = 98.6 m → capped 40 m; 250 m: ⌈250/40⌉ + 1 = 8, + 1 sag = 9; q = 0.9 × 50 × 7.3 × 40 ÷ 3600 = 3.65 l/s;
   T = (0.00365 × 0.016 ÷ (0.376 × 0.025^(5/3) × 0.1))^(3/8) = 0.89 m */
let r=await calc('gully',{gq:10,geff:90,gc:0.9,gi:50,gw:7.3,gl:250,gmax:40,gsag:1,gs0:1,gsx:2.5,gn:0.016,gt:1});
ck('spacing 98.6 m from the area drained, capped at 40 m',val(r,'Spacing from the area drained')==='98.6 m'&&val(r,'Spacing to use (capped')==='40.0 m',r.rows);
ck('9 gullies along 250 m with one at the sag, 3.65 l/s each, flow width 0.89 m',val(r,'Gullies along 250 m')==='8 + 1 at sag points = 9'&&val(r,'Flow arriving')==='3.65 l/s'&&val(r,'Flow width in the channel')==='0.89 m',r.rows);
r=await calc('gully',{gq:10,geff:90,gc:0.9,gi:50,gw:7.3,gl:250,gmax:40,gsag:1,gs0:1,gsx:2.5,gn:0.016,gt:0.5});
ck('a flow wider than allowed is flagged',/spreads wider than 0\.50 m/.test(r.t),r.rows);
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
/* water main along y = 0, gas main 200 mm away along y = 200, a duct crossing both at x = 5000 */
await run(()=>{const X=CADX;X.W.ents=[{t:'l',a:[0,0,10000,0],ly:'0'},{t:'l',a:[0,200,10000,200],ly:'0'},{t:'p',p:[5000,-2000,5000,3000],cl:0,ly:'0'}];X.C.sel.clear();X.C.sel.add(0);X.typed('SERVICE')});await fill(['water','150',1.0,'',250]);
await run(()=>{const X=CADX;X.C.sel.clear();X.C.sel.add(1);X.typed('SERVICE')});await fill(['gas','125',0.75,'',250]);
await run(()=>{const X=CADX;X.C.sel.clear();X.C.sel.add(2);X.typed('SERVICE')});await fill(['elec','2 × 100 duct',0.6,'',250]);
const S=await run(()=>({ly:CADX.W.ents.filter(e=>e.svc).map(e=>e.ly),lab:CADX.W.ents.filter(e=>e.svcLabel).map(e=>e.s)}));
ck('services on their own layers with labels W 150 @ 1.00 m, G 125 @ 0.75 m, E 2 × 100 duct @ 0.60 m',S.ly.join()==='U-WATER,U-GAS,U-ELECTRICITY'&&S.lab.join('|')==='W 150 @ 1.00 m|G 125 @ 0.75 m|E 2 × 100 duct @ 0.60 m',S);
await run(()=>CADX.typed('SVCCHECK'));await fill([300]);
const L=await run(()=>CADX.C.lastSvc);
ck('the gas main 200 mm from the water main is flagged (clearance 300 mm)',L.some(r=>r.k==='close'&&r.a.name==='Water'&&r.b.name==='Gas'&&Math.round(r.d)===200),L);
ck('the duct crossing both mains is found at x = 5000 with depths for the vertical check',L.filter(r=>r.k==='cross').length===2&&L.filter(r=>r.k==='cross').every(r=>r.at[0]===5000)&&L.some(r=>r.k==='cross'&&Math.round(r.dz*1000)===400),L);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
