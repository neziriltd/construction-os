// C-OS CAD saves AutoCAD DWG (2000 format) with our own writer: the Export sheet offers DWG, the file is AC1015 with valid
// header and object CRCs, and reading it back with our own DWG reader gives the same layers and entities that were drawn.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();
p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept('T'));const ck=(k,ok,info)=>{R[k]=ok?'ok':'FAIL '+JSON.stringify(info===undefined?'':info).slice(0,600)};
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
try{
await p.evaluate(()=>go('cad'));await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=cadNew]');b&&b.click()});await p.waitForTimeout(2500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
await p.evaluate(()=>{const W=CADX.W;if(!W.layers.find(l=>l.n==='Walls'))W.layers.push({n:'Walls',c:'#ef4444',on:true});if(!W.layers.find(l=>l.n==='Off layer'))W.layers.push({n:'Off layer',c:'#22c55e',on:false});
 W.ents.push({t:'l',a:[0,0,5000,2500],ly:'Walls'},{t:'c',c:[2500,2500],r:1250,ly:'0'},{t:'a',c:[0,0],r:1000,a1:0,a2:90,ly:'Walls'},{t:'p',p:[0,0,1000,0,1000,1000,0,1000],cl:1,ly:'Off layer'},
  {t:'t',p:[100,200],s:'Ground floor plan',h:250,ly:'0'},{t:'pt',c:[50,50],ly:'0'},{t:'d',a:[0,-500,5000,-500],o:300,ly:'0'},{t:'h',b:[6000,0,7000,0,7000,800,6000,800],ang:45,sp:100,sg:[],ly:'Walls'})});
await p.evaluate(()=>H.cadExp());await p.waitForTimeout(400);
ck('the Export sheet offers DWG next to DXF',await p.evaluate(()=>!!document.querySelector('[data-act=cadExpGo][data-k=dwg]')&&/AutoCAD drawing/.test(document.querySelector('[data-act=cadExpGo][data-k=dwg]').innerText)),'');
await p.evaluate(()=>{window.SHR=null;document.querySelector('[data-act=cadExpGo][data-k=dwg]').click()});await p.waitForTimeout(800);
const r=await p.evaluate(async()=>{const s=window.SHR||(typeof SHR!=='undefined'?SHR:null);if(!s)return {err:'no file'};const u=new Uint8Array(await s.blob.arrayBuffer());
 const tag=String.fromCharCode(...u.subarray(0,6));const n=u[0x15];const end=0x19+n*9;const hcrc=COS_DWGW.crc(u,0,end,0xC0C1)===(u[end]|(u[end+1]<<8));
 const d=COS_DWG.parse(u);return {name:s.name,tag,hcrc,size:u.length,layers:d.layers,ents:d.ents,warn:d.warn}});
ck('the file is a DWG 2000 (AC1015) with a valid header CRC',r.tag==='AC1015'&&r.hcrc&&/\.dwg$/.test(r.name),r);
const by=t=>(r.ents||[]).filter(e=>e.t===t);
ck('layers come back with the drawing',['0','Walls','Off layer'].every(n=>(r.layers||[]).includes(n)),r.layers);
const L=by('l')[0];ck('the line comes back on its layer',L&&L.a.join()==='0,0,5000,2500'&&L.ly==='Walls',by('l'));
ck('circle and arc come back',by('c').some(e=>e.r===1250&&e.c.join()==='2500,2500')&&by('a').some(e=>e.r===1000&&Math.abs(e.a2-90)<1e-6),{c:by('c'),a:by('a')});
ck('the closed polyline comes back closed',by('p').some(e=>e.cl===1&&e.p.length===8&&e.ly==='Off layer'),by('p'));
ck('text comes back',by('t').some(e=>e.s==='Ground floor plan'&&e.h===250),by('t'));
ck('the dimension is saved as lines and its measurement',by('l').length>=4&&by('t').some(e=>e.s==='5000'),{l:by('l').length,t:by('t')});
ck('the hatch is saved as a real hatch with its outline',by('p').some(e=>e.hatch==='pattern'&&e.p.join()==='6000,0,7000,0,7000,800,6000,800'&&e.ly==='Walls'),by('p'));
ck('nothing was skipped while reading it back',!(r.warn||[]).length,r.warn);
ck('the file formats table says DWG is saved',await p.evaluate(()=>{const x=GLX.FMT.find(f=>f[0]==='DWG');return x&&x[2]==='🟡'&&/saves DWG 2000/.test(x[3])}),'');
}catch(e){R.EXC=String(e)}
R.errs=errs.filter(e=>!/ResizeObserver|favicon/.test(e)).slice(0,5);console.log(JSON.stringify(R,null,1));await b.close()})();
