// Architecture 17: massing options for a site, checked by hand.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
/* 60 × 40 m site, 5 m setbacks → 50 × 30 m; 12 m plate; 5 storeys × 3.2 = 16 m (limit 18 m).
   Bar 50×12 = 600 → 3000; L 600 + 18×12 = 816 → 4080; U 600 + 2×216 = 1032 → 5160, wings 26 m apart; two bars 1200 → 6000, 6 m apart; courtyard 1500 − 26×6 = 1344 → 6720, 6 m */
let r=await calc('massopt',{sw:60,sd:40,sb:5,pd:12,st:5,ftf:3.2,maxh:18,target:5000});
const t=r.t;
ck('floor areas by hand: bar 3000, L 4080, U 5160, two bars 6000, courtyard 6720 m²',/Single bar.*GIA 3000/.test(t)&&/L-shape.*GIA 4080/.test(t)&&/U-shape.*GIA 5160/.test(t)&&/Two parallel bars.*GIA 6000/.test(t)&&/Courtyard block.*GIA 6720/.test(t),r.rows);
ck('the U-shape is suggested: it meets 5000 m² and its wings are 26 m apart (more than the 16 m height)',/Suggested: U-shape/.test(t)&&/^1\. U-shape/.test(r.rows[2][0]),r.rows);
ck('two bars and the courtyard are flagged: wings 6 m apart, less than 16 m',/Two parallel bars: facing wings 6\.0 m apart – less than the 16\.0 m/.test(t)&&/Courtyard block: facing wings 6\.0 m apart/.test(t),t.slice(-600));
r=await calc('massopt',{sw:60,sd:40,sb:5,pd:12,st:8,ftf:3.2,maxh:18,target:5000});
ck('the height limit caps the storeys at 5 (18 m ÷ 3.2 m)',val(r,'Storeys used')==='5 storeys, 16.0 m',r.rows);
ck('plans of the options are drawn side by side',await p.evaluate(()=>{const s=document.querySelector('#cl_out svg');return !!s&&/U-shape/.test(s.textContent)&&s.querySelectorAll('rect').length>15}));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
