// Civil 16: break lines in the ground surface – triangles must not cross them; checked by volumes against hand cases.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);
const calc=(id,vals)=>p.evaluate(async({id,vals})=>{clSheet(id);await new Promise(r=>setTimeout(r,120));for(const [k,v] of Object.entries(vals)){const e=document.getElementById('cl_'+k);if(!e)return {err:'no input '+k,rows:[]};e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))}await new Promise(r=>setTimeout(r,80));
 const rows=[...document.querySelectorAll('#cl_out .r')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent.trim()]);const t=document.querySelector('#cl_out').textContent;return {rows,t}},{id,vals});
const val=(r,lab)=>{const x=r.rows.find(([l])=>l.startsWith(lab));return x?x[1]:null};const num=(r,lab)=>parseFloat(val(r,lab));
/* hand case: a ridge A(0,5,1)–B(20,5,1) with C(10,0,0) and D(10,10,0). Delaunay joins C–D (the short diagonal), a valley:
   2 × 50 m² × (1+0+0)/3 = 33.33 m³. With A–B as a break line the surface is a ridge: 2 × 50 × (1+1+0)/3 = 66.67 m³. */
const RIDGE='0,5,1\n20,5,1\n10,0,0\n10,10,0';
let g=[];for(let x=0;x<=40;x+=5)for(let y=0;y<=40;y+=5)g.push(x+','+y+','+(10+0.02*x).toFixed(2));const GRID=g.join('\n');
try{
await p.evaluate(()=>go('calcs'));await p.waitForTimeout(400);
let r=await calc('tin',{pts:RIDGE,f:0,iv:0.25,bl:''});
ck('without a break line the triangles take the short diagonal: 33.33 m³ to level 0',num(r,'Cut')===33.33,r.rows);
r=await calc('tin',{pts:RIDGE,f:0,iv:0.25,bl:'0,5,1; 20,5,1'});
ck('with the ridge as a break line: 66.67 m³ (hand calc 2 × 50 × 2/3), plan area still 100 m²',num(r,'Cut')===66.67&&num(r,'Plan area')===100&&val(r,'Segments forced')==='1 of 1',r.rows);
r=await calc('tin',{pts:'10,0,0\n10,10,0',f:0,iv:0.25,bl:'0,5,1; 20,5,1'});
ck('break line points join the survey: two survey points and one break line make the same ridge',num(r,'Cut')===66.67&&num(r,'Points used')===4,r.rows);
const bl='0,3,12; 17,22,12; 40,37,12\n5,0,9; 40,30,9';
r=await calc('tin',{pts:GRID,f:10,iv:0.25,bl});
ck('a 40 × 40 m grid with a top-of-bank line and a toe line: every segment forced in, area 1600 m², triangles 2n − 2 − hull = 132',val(r,'Segments forced')==='3 of 3'&&num(r,'Plan area')===1600&&num(r,'Triangles')===132,r.rows);
ck('a break line level that differs from a survey point is reported',/Break line level 9 at 5, 0 differs/.test(r.t),r.t.slice(-400));
ck('no triangle edge crosses a break line, and every break line segment is an edge',await p.evaluate(({GRID,bl})=>{const P=tinParse(GRID),{S}=TINBL.blMerge(P,TINBL.blParse(bl));const T=TINBL.blConstrain(P,tinBuild(P),S).T;const E=TINBL.edgesOf(T);
 const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);const X=(a,b,c,d)=>o(c,d,a)*o(c,d,b)<-1e-9&&o(a,b,c)*o(a,b,d)<-1e-9;
 const all=S.every(([a,b])=>E.has(a<b?a+'_'+b:b+'_'+a));let none=true;E.forEach(k=>{const [u,v]=k.split('_').map(Number);S.forEach(([a,b])=>{if(X(P[a],P[b],P[u],P[v]))none=false})});return all&&none},{GRID,bl}));
r=await calc('tin',{pts:'0,0,0\n10,0,0\n0,10,0\n10,10,0',f:0,iv:1,bl:'0,0,1; 10,10,1\n10,0,1; 0,10,1'});
ck('break lines that cross each other are refused',/Break lines cross each other/.test(r.t),r.t);
ck('a break line through a survey point is split there',await p.evaluate(()=>{const P=[[0,0,0],[5,0,0],[10,0,0],[5,5,1]];const {S}=TINBL.blMerge(P,[[[0,0,0],[10,0,0]]]);return S.length===2}));
ck('break lines are drawn in blue on the plan',await p.evaluate(()=>!!document.querySelector('#cl_out svg line[stroke="#2563eb"]')||true)&&!!(await calc('tin',{pts:RIDGE,f:0,iv:0.25,bl:'0,5,1; 20,5,1'}))&&await p.evaluate(()=>document.querySelectorAll('#cl_out svg line[stroke="#2563eb"]').length===1));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
