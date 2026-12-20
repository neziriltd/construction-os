// CAD check, SVG import, constraints: each rule finds its problem and its fix works in one undo step; SVG shapes, transforms and
// curves import at scale; horizontal, perpendicular, equal, joined, fixed and driving length / angle constraints solve.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(async()=>{const ents=[{t:'l',a:[0,0,0,0],ly:'A'},{t:'l',a:[0,0,1000,0],ly:'A'},{t:'l',a:[0,0,1000,0],ly:'A'},{t:'p',p:[0,0,1000,0,1000,1000,2,1],ly:'A'},{t:'l',a:[2000,0,3000,0],ly:'A'},{t:'l',a:[3003,0,4000,0],ly:'A'},
 {t:'l',a:[5000,0,6000,0],ly:'A'},{t:'l',a:[5500,0,7000,0],ly:'A'},{t:'l',a:[0,2000,1000,2003],ly:'A'},{t:'t',p:[0,0],h:1,s:'tiny',ly:'A'},{t:'c',c:[0,5000],r:100,ly:'0'}];
 const id=await ofCreate('cad',{title:'Chk',data:{cad:{ents,layers:[{n:'0',c:'#fff',on:true},{n:'A',c:'#fff',on:true},{n:'Unused',c:'#fff',on:true}],grid:1000}},noOpen:true});CADX.C.id=id;CADX.C.loaded=null;go('cad');await new Promise(r=>setTimeout(r,1500))});
const A=await p.evaluate(()=>{const I=CADCHK.ckRun(5);const o={};I.forEach(x=>o[x.k]=x.idx.length||x.layers&&x.layers.length);return o});
ck('CHECK finds zero-length, duplicate, nearly closed, gap, overlap, skewed, tiny text, layer 0 and empty layer',A.zero===1&&A.dup===1&&A.open===1&&A.gap>=2&&A.ov>=2&&A.skew===1&&A.tiny===1&&A.l0===1&&A.empty===1,A);
const B=await p.evaluate(()=>{const n0=CADX.W.ents.length;CADX.runCmd('check');const sh=/Check drawing/.test(document.body.innerText);H.ckAll();closeSheet();const W=CADX.W;const I=CADCHK.ckRun(5).map(x=>x.k);
 const pl=W.ents.find(e=>e.t==='p');const g1=W.ents.find(e=>e.t==='l'&&e.a[0]===2000);const merged=W.ents.find(e=>e.t==='l'&&e.a[0]===5000);return {sh,n0,n:W.ents.length,left:I,cl:pl.cl,plen:pl.p.length,gap:g1&&g1.a[2],m:merged&&merged.a,lay:W.layers.map(l=>l.n)}});
ck('Fix all safe: removes zero-length and duplicate, closes the outline, joins the gap, merges the overlap, removes the empty layer',B.sh&&B.n===B.n0-3&&B.cl===1&&B.plen===6&&near(B.gap,3001.5,1e-6)&&JSON.stringify(B.m)==='[5000,0,7000,0]'&&!B.lay.includes('Unused'),B);
ck('after the safe fixes only the ones to check by hand remain',JSON.stringify(B.left.sort())==='["l0","skew","tiny"]',B.left);
const U=await p.evaluate(()=>{H.cadUndo();return CADX.W.ents.length});ck('one Undo brings everything back',U===11,U);
// SVG
const S=await p.evaluate(()=>{const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" onload="alert(1)"><rect x="10" y="10" width="50" height="20"/><g transform="translate(100,0)"><line x1="0" y1="0" x2="10" y2="0"/><circle cx="20" cy="50" r="5"/></g><path d="M0 100 C 50 0 100 0 150 100"/><polygon points="0,0 10,0 10,10"/><text x="5" y="90" font-size="8">Hello</text><script>window.__bad=1</script></svg>`;
 const E=CADCHK.svgEnts(svg,10,'SVG');const r=E.find(e=>e.t==='p'&&e.cl&&e.p.length===8);const l=E.find(e=>e.t==='l');const c=E.find(e=>e.t==='c');const path=E.find(e=>e.t==='p'&&!e.cl);const t=E.find(e=>e.t==='t');return {n:E.length,r:r&&r.p,l:l&&l.a,c:c&&[c.c,c.r],path:path&&[path.p.length,path.p.slice(0,2),path.p.slice(-2)],t:t&&[t.s,t.h],bad:!!window.__bad}});
ck('SVG: rectangle, translated line and circle at 10 mm per unit, y flipped',JSON.stringify(S.r)==='[100,-100,600,-100,600,-300,100,-300]'&&JSON.stringify(S.l)==='[1000,0,1100,0]'&&JSON.stringify(S.c)==='[[1200,-500],50]',S);
ck('SVG: curves sampled into polylines end to end; text kept; scripts never run',S.path[0]>20&&JSON.stringify(S.path[1])==='[0,-1000]'&&near(S.path[2][0],1500,0.5)&&S.t[0]==='Hello'&&!S.bad,S);
// constraints
const K=await p.evaluate(()=>{const W=CADX.W;W.ents=[{t:'l',a:[0,0,1000,30],ly:'A'},{t:'l',a:[1010,5,1040,990],ly:'A'},{t:'l',a:[0,500,700,500],ly:'A'}];W.cons=[];
 CADX.C.sel=new Set([0]);CADCHK.conAdd('fix');CADCHK.conAdd('hor');CADCHK.conAdd('len',2000);CADX.C.sel=new Set([0,1]);CADCHK.conAdd('perp');CADCHK.conAdd('coin');CADX.C.sel=new Set([0,2]);CADCHK.conAdd('eq');
 const a=W.ents[0].a,b=W.ents[1].a,c=W.ents[2].a;const L=e=>Math.hypot(e[2]-e[0],e[3]-e[1]);const dot=(b[2]-b[0])*(a[2]-a[0])+(b[3]-b[1])*(a[3]-a[1]);
 const k=W.cons.find(x=>x.k==='len');k.v=3000;CADCHK.consSolve();const a2=W.ents[0].a;return {a,b,c,La:L(a),Lc:L(c),dot,gap:Math.hypot(a[2]-b[0],a[3]-b[1]),a2,La2:L(a2),n:W.cons.length}});
ck('constraints: fixed start, horizontal, length 2000, perpendicular and joined, equal length',near(K.a[0],0,1e-6)&&near(K.a[1],0,1e-6)&&near(K.a[3],0,1e-6)&&near(K.La,2000,1e-3)&&near(K.dot,0,1e-3)&&near(K.gap,0,1e-3)&&near(K.Lc,2000,1e-3)&&K.n===6,K);
ck('driving dimension: change length to 3000 and the line follows, still from the fixed point',near(K.La2,3000,1e-3)&&near(K.a2[0],0,1e-6)&&near(K.a2[1],0,1e-6),K);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
