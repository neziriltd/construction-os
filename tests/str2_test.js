// Structural calculations 2: RC shear and links, RC column, anchorage and laps, steel column buckling, snow load – against hand calculations.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,pass:/PASS/.test(t)?true:/FAIL/.test(t)?false:null}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=s=>parseFloat(String(s).replace(/,/g,''));
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const tiles=await p.evaluate(()=>['rcshear','rccol','anchor','steelcol','snow'].map(k=>document.querySelectorAll(`#main [data-k="${k}"]`).length));ck('the five calculators are on the page, once each',tiles.every(n=>n===1),tiles);
let r=await calc('rcshear',{V:250,bw:300,d:500,As:1257,fck:'30',link:'10',legs:2,fyk:500});ck('shear: VRd,c and links at cot θ = 2.5',num(val(r,'VRd,c'))===86.1&&num(val(r,'Asw/s'))===0.511&&/H10 @ 300/.test(val(r,'Links')),r.rows);
r=await calc('rcshear',{V:60});ck('shear: below VRd,c gives minimum links',/minimum links/.test(val(r,'Shear'))&&/@ 375/.test(val(r,'Minimum links')),r.rows);
r=await calc('rcshear',{V:900});ck('shear: crushing flagged',r.pass===false&&/too small/.test(val(r,'Section')),r.rows);
r=await calc('rccol',{N:2000,b:350,h:350,bar:'20',n:4,fck:'32',fyk:500});ck('column: NRd = 0.567 fck (Ac − As) + 0.87 fyk As',num(val(r,'Axial resistance'))===2746&&r.pass===true,r.rows);
r=await calc('rccol',{N:3200});ck('column: overload flagged',r.pass===false,r.rows);
r=await calc('anchor',{bar:'12',fck:'30',bond:'good',sig:435,lap:'1.5'});ck('anchorage: fbd and lb,rqd for H12 in C30',num(val(r,'Ultimate bond'))===3.04&&/^429 mm/.test(val(r,'Basic anchorage'))&&/^645 mm/.test(val(r,'Lap length')),r.rows);
r=await calc('anchor',{bond:'poor'});ck('anchorage: poor bond is longer',/^919 mm/.test(val(r,'Basic anchorage'))||num(val(r,'Basic anchorage'))>600,r.rows);
r=await calc('steelcol',{A:58.7,I:1548,fy:'355',L:4,curve:'c',N:1000});ck('steel column: 203×203×46 UC minor axis, 4 m',num(val(r,'Elastic critical'))===2005&&num(val(r,'Slenderness'))===1.019&&num(val(r,'Reduction'))===0.529&&num(val(r,'Buckling resistance'))===1102&&r.pass===true,r.rows);
r=await calc('snow',{Z:'2',A:100,a:20,Ce:1,Ct:1});ck('snow: UK NA zone 2 at 100 m',num(val(r,'Ground snow'))===0.4&&num(val(r,'Roof snow'))===0.32,r.rows);
r=await calc('snow',{Z:'1',A:50,a:45});ck('snow: steep roof reduces μ1',num(val(r,'Shape'))===0.4,r.rows);
const g=await p.evaluate(()=>ENGX.engAll().filter(i=>i.app.includes('Structural')&&['Anchorage','Lap lengths','Buckling','Links','Snow loads'].includes(i.n)).map(i=>i.s).join(''));ck('engineering register updated',!/n/.test(g)&&g.length===5,g);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
