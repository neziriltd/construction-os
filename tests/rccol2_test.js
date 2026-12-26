// Structural 6: RC column slenderness (EC2 5.8.8 nominal curvature) and section check against an independent strain-compatibility scan.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
ck('both column calculators stay on the page (short-column axial and slender column)',await p.evaluate(()=>['rccol','rccol2'].every(k=>document.querySelectorAll('#main [data-k="'+k+'"]').length===1)));
let r=await calc('rccol2',{b:300,h:300,d2:50,As:1885,fck:32,fyk:500,N:1200,M02:40,M01:20,l0:4.2,phi:0});
ck('300 × 300, l0 4.2 m: λ 48.5, n 0.735, λlim 27.7 – slender',num(r,'Slenderness λ')===48.5&&num(r,'Relative axial')===0.735&&num(r,'Slenderness limit')===27.7&&/Slender/.test(val(r,'Column')),r.rows);
ck('imperfection 12.6 kNm, M2 28.5 kNm (Kr 0.696), MEd 73.1 kNm',num(r,'Imperfection')===12.6&&num(r,'Second-order moment')===28.5&&/Kr 0\.696/.test(r.rows.map(x=>x[0]).join())&&num(r,'Design moment')===73.1,r.rows);
ck('MRd at 1200 kN = 113.8 kNm (independent scan 113.76) – passes',near(num(r,'Moment resistance'),113.76,0.1)&&/MEd ≤ MRd/.test(val(r,'Result')),r.rows);
r=await calc('rccol2',{N:600,l0:2});ck('short column at 600 kN: first-order only, MRd 138.9 kNm (scan 138.87)',/Short/.test(val(r,'Column'))&&num(r,'Second-order moment')===0&&near(num(r,'Moment resistance'),138.87,0.1),r.rows);
r=await calc('rccol2',{N:2000,M02:60,M01:60,l0:5});ck('2000 kN, 60 kNm, l0 5 m: MRd 51.5 kNm (scan 51.48) – fails',near(num(r,'Moment resistance'),51.48,0.1)&&/not adequate/.test(val(r,'Result')),r.rows);
r=await calc('rccol2',{N:5000});ck('an axial load beyond the squash load is reported',/beyond/.test(val(r,'Moment resistance')),r.rows);
r=await calc('biaxial',{N:1200,b:300,h:300,As:1885,fck:32,fyk:500,Mz:60,MRz:113.8,My:40,MRy:113.8});
ck('biaxial: NRd 2452 kN, a 1.325, 0.679 ≤ 1 – passes',num(r,'NRd')===2452&&num(r,'Exponent a')===1.325&&num(r,'(MEdz/MRdz)')===0.679&&/≤ 1\.0/.test(val(r,'Result')),r.rows);
r=await calc('biaxial',{Mz:90,My:60});ck('biaxial with 90 and 60 kNm: 1.161 > 1 – fails',num(r,'(MEdz/MRdz)')===1.161&&/> 1\.0/.test(val(r,'Result')),r.rows);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
