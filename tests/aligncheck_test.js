// Civil 21: alignment check against the design-speed table – desirable, relaxation and departure.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* 100 km/h: radius desirable 720, one step 510 → 850 desirable, 600 relaxation, 420 departure; crest K 100 / 55 → 40 departure */
let r=await calc('aligncheck',{spd:'100',els:'R, HC1, 850\nR, HC2, 600\nR, HC3, 420\ncrest, VC2, 40\nssd, S1, 180',gmax:6});
ck('850 m meets desirable, 600 m is a relaxation, 420 m a departure at 100 km/h',val(r,'HC1')==='meets the desirable value'&&val(r,'HC2')==='one step below desirable – a relaxation'&&val(r,'HC3')==='below the limit – a departure needs approval',r.rows);
ck('crest K 40 is a departure, SSD 180 m a relaxation, totals 2 departures and 2 relaxations',/VC2/.test(r.t)&&val(r,'S1')==='one step below desirable – a relaxation'&&/2 departures and 2 relaxations/.test(r.t),r.rows);
r=await calc('aligncheck',{spd:'60',els:'R, HC2, 600\ngrade, G1, 7',gmax:6});
ck('at 60 km/h the same 600 m radius is desirable; a 7 % grade is a departure where 6 % is allowed',val(r,'HC2')==='meets the desirable value'&&val(r,'G1')==='below the limit – a departure needs approval',r.rows);
r=await calc('aligncheck',{spd:'100',els:'R, HC1, 650',tbl:'speed, R d, R o, cd, co, s, sd, so\n100, 600, 500, 100, 55, 26, 215, 160'});
ck('an edited table is used: 650 m now meets a desirable value of 600 m',val(r,'HC1')==='meets the desirable value',r.rows);
r=await calc('aligncheck',{spd:'100',els:'Z, X1, 10',tbl:'speed, R d, R o, cd, co, s, sd, so\n100, 720, 510, 100, 55, 26, 215, 160'});
ck('an unknown element type is pointed out',/Unknown element type/.test(r.t),r.t.slice(0,200));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
