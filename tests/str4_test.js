// Structural 4: loads and combinations, nominal cover (EC2 4.4) and span/depth deflection check (EC2 7.4.2) against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('the three calculators are on the page once each',await p.evaluate(()=>['loads','cover','deflect'].every(k=>document.querySelectorAll('#main [data-k="'+k+'"]').length===1)));
let r=await calc('loads',{t:200,dens:25,fin:1.2,svc:0.5,part:1.0,qk:2.5,gG:1.35,gQ:1.5,psi2:0.3,area:30});
ck('200 mm slab + 2.7 kN/m² build-up: gk 7.70, qk 2.50',num(r,'Dead load gk')===7.7&&num(r,'Imposed load qk')===2.5,r.rows);
ck('ULS 1.35·7.7 + 1.5·2.5 = 14.145; SLS 10.20; quasi-permanent 8.45',near(num(r,'ULS design load'),14.145,0.006)&&num(r,'SLS characteristic gk')===10.2&&num(r,'SLS quasi-permanent')===8.45,r.rows);
ck('30 m² tributary area: ULS 424.35 kN, SLS 306.0 kN',near(num(r,'ULS load on the tributary'),424.35,0.06)&&num(r,'SLS characteristic load on')===306,r.rows);
r=await calc('cover',{exp:'XC2/XC3',sc:'S4',phi:16,dev:10});ck('XC3, S4, 16 mm bar: cmin,dur 25, cnom 35 mm',num(r,'cmin,dur')===25&&num(r,'Nominal cover')===35,r.rows);
r=await calc('cover',{exp:'XD3/XS3',sc:'S4',phi:12});ck('XS3, S4: cnom 55 mm',num(r,'Nominal cover')===55,r.rows);
r=await calc('cover',{exp:'X0',sc:'S4',phi:8});ck('X0, 8 mm bar: the 10 mm minimum governs, cnom 20 mm',num(r,'cmin =')===10&&num(r,'Nominal cover')===20,r.rows);
r=await calc('cover',{exp:'XC1',sc:'S4',phi:32});ck('32 mm bar in XC1: bond governs, cnom 42 mm',num(r,'cmin =')===32&&num(r,'Nominal cover')===42,r.rows);
ck('the cover working says to use BS 8500 / the UK National Annex',/BS 8500/.test(r.t),r.t.slice(-200));
r=await calc('deflect',{sys:'ss',fck:30,rho:0.5,rhoc:0,L:6,d:300,ratio:1,flg:'no'});ck('simply supported, ρ 0.5% < ρ0: limit 20.5, actual 20.0 – passes',num(r,'Limiting l/d')===20.5&&num(r,'Actual l/d')===20&&/Passes/.test(val(r,'Result')),r.rows);
r=await calc('deflect',{sys:'end',rho:0.8,ratio:1.2,L:6,d:250});ck('end span, ρ 0.8% > ρ0, steel factor 1.2: limit 25.9, actual 24.0 – passes',num(r,'Basic limiting')===21.6&&num(r,'Limiting l/d')===25.9&&/Passes/.test(val(r,'Result')),r.rows);
r=await calc('deflect',{sys:'int',rho:0.4,ratio:1,flg:'yes',L:9,d:280});ck('interior flanged 9 m span: ×0.8 and ×7/9 – limit 24.4, actual 32.1 – fails',num(r,'Long-span factor')===0.778&&num(r,'Limiting l/d')===24.4&&num(r,'Actual l/d')===32.1&&/Fails/.test(val(r,'Result')),r.rows);
r=await calc('crack',{b:1000,h:250,d:205,As:785,phi:10,c:40,fck:30,ss:250,kt:0.4,wmax:0.3});
ck('crack width, 250 mm slab, H10 @ 100: x 39.8, hc,eff 70.1, sr,max 287.8, wk 0.216 mm – within 0.3',num(r,'Neutral axis')===39.8&&num(r,'hc,eff')===70.1&&num(r,'sr,max')===287.8&&num(r,'Crack width wk')===0.216&&/Within/.test(val(r,'Result')),r.rows);
r=await calc('crack',{b:300,h:600,d:540,As:1473,phi:25,c:35,fck:32,ss:280,kt:0.4,wmax:0.2});
ck('crack width, 300×600 beam with 3 H25: wk 0.293 mm – over a 0.2 mm limit',num(r,'Crack width wk')===0.293&&/Over/.test(val(r,'Result')),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
