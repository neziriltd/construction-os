// Civil 13: borehole and trial pit logs and a soil profile – levels, gaps, overlaps, water and samples checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
const r1=await calc('gilog',{});
ck('the demo log: final depth 5.00 m, base at 7.45 m OD',val(r1,'Final depth')==='5.00 m (base 7.45 m OD)',r1.rows);
ck('levels of each stratum: topsoil to 12.15, made ground to 11.25, clay to 8.95',/12\.15 m OD · 0\.30 m thick/.test(val(r1,'0.00 – 0.30 m · TOPSOIL'))&&/11\.25 m OD · 0\.90 m thick/.test(val(r1,'0.30 – 1.20 m · MADE GROUND'))&&/8\.95 m OD · 2\.30 m thick/.test(val(r1,'1.20 – 3.50 m · CLAY')),r1.rows);
ck('water struck at 3.60 m rose to 3.10 m (9.35 m OD)',/rose to 3\.10 m \(9\.35 m OD\)/.test(val(r1,'Water strike at 3.60 m')||''),r1.rows);
ck('samples listed',/D1 @ 0\.50/.test(val(r1,'Samples')||'')&&/U3 @ 2\.50/.test(val(r1,'Samples')||''),r1.rows);
const sv=await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return s?{pat:!!s.querySelector('pattern#p_clay'),rects:s.querySelectorAll('rect[fill^="url(#p_"]').length,txt:s.textContent}:null});
ck('a strip log is drawn with soil patterns, levels and the end depth',sv&&sv.pat&&sv.rects===4&&/End of borehole at 5\.00 m/.test(sv.txt)&&/8\.95/.test(sv.txt),sv);
const r2=await calc('gilog',{type:'Trial pit',strata:'0.00 0.30 topsoil\n0.40 1.50 sandy clay\n1.30 2.00 gravel',depth:'1.8'});
ck('gaps and overlaps are found, and a final depth above the last base',/gap 0\.30–0\.40 m/.test(r2.t)&&/overlap 1\.30–1\.50 m/.test(r2.t)&&/final depth 1\.80 m is above/.test(r2.t),r2.t.slice(0,400));
ck('the trial pit is named on its log',await p.evaluate(()=>/End of trial pit/.test(document.querySelector('#cl_out svg').textContent)));
ck('soil kinds are read from descriptions',await p.evaluate(()=>CIV13.kindOf('Firm brown slightly sandy CLAY')[1]==='CLAY'&&CIV13.kindOf('MADE GROUND: brick and ash')[1]==='MADE GROUND'&&CIV13.kindOf('Dense sandy GRAVEL')[1]==='GRAVEL'&&CIV13.kindOf('clayey SILT')[1]==='SILT'));
const r3=await calc('soilprof',{});
ck('the soil profile lists each hole with its layer levels',/TOPSOIL to 12\.15/.test(val(r3,'BH1 at ch 0.0')||'')&&/GRAVEL to 5\.70/.test(val(r3,'BH3 at ch 40.0')||''),r3.rows);
const sp=await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return s?{paths:s.querySelectorAll('path[fill^="url(#p_"]').length,txt:s.textContent}:null});
ck('the profile joins the same soils between neighbouring holes',sp&&sp.paths>=6&&/BH1/.test(sp.txt)&&/TP2/.test(sp.txt)&&/Vertical exaggeration ×5/.test(sp.txt),sp);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
