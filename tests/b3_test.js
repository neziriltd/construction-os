const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
p.on('dialog',d=>{const m=d.message();d.accept(/Wall height/.test(m)?'2.7':/Note/.test(m)?'Check this':'')});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}window.__dl=[];});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}window.download=(n,d,m)=>{window.__dl.push({n,size:d.size||d.length,blob:d})}});
const wait=async()=>{for(let i=0;i<80;i++){if(await p.evaluate(()=>!!document.querySelector('#b3R')))return true;await p.waitForTimeout(250)}return false};
try{
await p.evaluate(()=>go('bim'));await p.waitForTimeout(500);R.btn=await p.evaluate(()=>!!document.querySelector('[data-act=b3Site]'));
await p.evaluate(()=>H.b3Site());R.ribbon=await wait();await p.waitForTimeout(600);
const box=await p.locator('#bimW canvas').first().boundingBox();const cx=box.x+box.width/2,cy=box.y+box.height/2;
// all tabs open without errors
R.tabs={};for(const k of ['disp','view','tree','ann','meas','sec','expl','col','move','plant','roam','exp','set']){await p.evaluate(k=>H.b3Tab({dataset:{k}}),k);await p.waitForTimeout(80);R.tabs[k]=await p.evaluate(()=>{const q=document.querySelector('#b3Q');return q&&!q.hidden?q.innerText.split('\n')[0].slice(0,40):'(closed)'});await p.evaluate(k=>H.b3Tab({dataset:{k}}),k)}
for(const k of ['edges','shaded','wire','hidden','xray','edges'])await p.evaluate(k=>H.b3Disp({dataset:{k}}),k);R.edges=await p.evaluate(()=>{let n=0;BIM.root.traverse(o=>{if(o.userData.b3edge&&o.visible)n++});return n});
await p.evaluate(()=>{H.b3Ortho()});R.ortho=await p.evaluate(()=>BIM.cam.fov);await p.evaluate(()=>{H.b3Ortho()});
for(const v of ['Top','SW','Front'])await p.evaluate(v=>H.b3View({dataset:{v}}),v);await p.evaluate(()=>H.b3View({dataset:{v:'Top'}}));await p.waitForTimeout(300);
// attributes of everything (ground 80x60 + road strip 80x7)
await p.evaluate(()=>H.b3Tab({dataset:{k:'meas'}}));await p.evaluate(()=>H.b3Attr({dataset:{w:'all'}}));R.attr=await p.evaluate(()=>document.querySelector('#b3out').innerText.replace(/\s+/g,' ').slice(0,200));
// point to point on the ground (top view)
await p.evaluate(()=>H.b3Mode({dataset:{m:'p2p'}}));await p.mouse.click(cx-200,cy);await p.mouse.click(cx+200,cy);await p.waitForTimeout(200);R.p2p=await p.evaluate(()=>document.querySelector('#b3out').innerText.replace(/\s+/g,' ').slice(0,120));
await p.evaluate(()=>H.b3Mode({dataset:{m:'pt'}}));await p.mouse.click(cx,cy);R.pt=await p.evaluate(()=>document.querySelector('#b3out').innerText.replace(/\s+/g,' ').slice(0,90));
await p.evaluate(()=>H.b3Mode({dataset:{m:'face'}}));await p.mouse.click(cx-300,cy-150);R.face=await p.evaluate(()=>document.querySelector('#b3out').innerText.replace(/\s+/g,' ').slice(0,90));
await p.evaluate(()=>H.b3Mode({dataset:{m:'face'}}));
// units mm
await p.evaluate(()=>H.b3Unit({dataset:{u:'mm'}}));await p.evaluate(()=>H.b3Mode({dataset:{m:'p2p'}}));await p.mouse.click(cx-100,cy);await p.mouse.click(cx+100,cy);R.p2pmm=await p.evaluate(()=>document.querySelector('#b3out').innerText.split('\n').slice(0,2).join(' '));await p.evaluate(()=>{H.b3Mode({dataset:{m:'p2p'}});H.b3Unit({dataset:{u:'m'}})});
// place plant
for(const [k,dx] of [['exc21',-150],['crane',150],['dumper',0]]){await p.evaluate(k=>H.b3Place({dataset:{k}}),k);await p.mouse.click(cx+dx,cy+80);await p.waitForTimeout(150)}
R.plant=await p.evaluate(()=>BIM.plantG.children.map(o=>o.userData.plant+'@'+o.position.toArray().map(v=>Math.round(v)).join(',')+' rings:'+o.children.filter(c=>c.userData.b3ring).length));
R.saved=await p.evaluate(()=>(LS.get('b3plant_'+'n_'+BIM.f.name,[])||[]).length);
R.labels=await p.evaluate(()=>document.querySelectorAll('.b3L.p').length);
await p.evaluate(()=>H.b3Slew());await p.evaluate(()=>H.b3PTurn());
// move selected plant
await p.evaluate(()=>{H.b3Tab({dataset:{k:'move'}});H.b3Mv({dataset:{a:'0',d:'1'}});H.b3Mv({dataset:{a:'0',d:'1'}})});R.moved=await p.evaluate(()=>document.querySelector('#b3Q').innerText.split('\n').slice(0,3).join(' | '));
await p.evaluate(()=>{H.b3Tab({dataset:{k:'view'}});H.b3View({dataset:{v:'SW'}})});await p.waitForTimeout(400);await p.screenshot({path:'/tmp/cos-shots/b3_plant.png'});
// sections
await p.evaluate(()=>{H.b3Tab({dataset:{k:'sec'}});H.b3Box({dataset:{v:'1'}})});R.box=await p.evaluate(()=>BIM.clipArr.length);await p.evaluate(()=>H.b3SecOff());R.boxOff=await p.evaluate(()=>BIM.clipArr.length);
// explode
await p.evaluate(()=>{H.b3Tab({dataset:{k:'expl'}});const r=document.querySelector('#b3ex');r.value=60;r.dispatchEvent(new Event('input',{bubbles:true}))});R.expl=await p.evaluate(()=>b3Units().map(o=>o.position.toArray().map(v=>v.toFixed(1)).join(',')).join(' / '));
await p.evaluate(()=>{const r=document.querySelector('#b3ex');r.value=0;r.dispatchEvent(new Event('input',{bubbles:true}))});
// notes
await p.evaluate(()=>{H.b3View({dataset:{v:'Top'}});H.b3Tab({dataset:{k:'ann'}});H.b3Mode({dataset:{m:'ann'}})});await p.waitForTimeout(200);await p.mouse.click(cx+50,cy-50);await p.waitForTimeout(150);R.notes=await p.evaluate(()=>[B3.ann.length,document.querySelectorAll('.b3L:not(.p)').length]);
// exports
await p.evaluate(()=>H.b3Tab({dataset:{k:'exp'}}));for(const f of ['stl','obj','glb'])await p.evaluate(f=>H.b3Exp({dataset:{f}}),f);
R.exp=await p.evaluate(async()=>{const o=[];for(const d of window.__dl){const ab=await d.blob.arrayBuffer();const u=new Uint8Array(ab);o.push(d.n.split('.').pop()+':'+ab.byteLength+(d.n.endsWith('glb')?' magic='+String.fromCharCode(...u.slice(0,4)):'')+(d.n.endsWith('stl')?' tris='+new DataView(ab).getUint32(80,true):''))}return o});
// roam
await p.evaluate(()=>{H.b3Tab({dataset:{k:'roam'}});H.b3Roam()});await p.waitForTimeout(300);const p0=await p.evaluate(()=>BIM.cam.position.toArray());await p.keyboard.down('w');await p.waitForTimeout(700);await p.keyboard.up('w');const p1=await p.evaluate(()=>BIM.cam.position.toArray());R.roam={moved:Math.hypot(p1[0]-p0[0],p1[2]-p0[2]).toFixed(2),eye:p1[1].toFixed(2),mini:await p.evaluate(()=>!!document.querySelector('#b3M')),keys:await p.evaluate(()=>!!document.querySelector('#b3K'))};
await p.screenshot({path:'/tmp/cos-shots/b3_roam.png'});await p.evaluate(()=>H.b3Roam());R.roamOff=await p.evaluate(()=>BIM.ctl.enabled);
// reopen planner: plant persisted
await p.evaluate(()=>H.bimClose());await p.evaluate(()=>H.b3Site());await wait();await p.waitForTimeout(500);R.reload=await p.evaluate(()=>[BIM.plantG.children.length,B3.ann.length]);await p.evaluate(()=>H.bimClose());
// CAD → 3D
await p.evaluate(()=>go('cadlist'));await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
R.cadBtn=await p.evaluate(()=>!!document.querySelector('[data-act=cad3D]'));
await p.evaluate(()=>{CADX.C.layer='Walls';CADX.setTool('rect');CADX.click([0,0]);CADX.typed('8000,5000');CADX.setTool('line');CADX.click([4000,0]);CADX.click([4000,5000]);CADX.C.layer='0';CADX.setTool('rect');CADX.click([10000,0]);CADX.typed('3000,3000');CADX.setTool('circle');CADX.click([15000,1500]);CADX.typed('600')});
await p.evaluate(()=>H.cad3D());R.cad3d=await wait();await p.waitForTimeout(500);R.cadTypes=await p.evaluate(()=>[...BIM.types.keys()].join(', ')+' | '+((document.querySelector('#toast')||{}).innerText||''));
await p.evaluate(()=>{H.b3View({dataset:{v:'SW'}})});await p.waitForTimeout(400);await p.screenshot({path:'/tmp/cos-shots/b3_cad.png'});await p.evaluate(()=>H.bimClose());
// new registers
R.regs=await p.evaluate(()=>['units','tenancy','gate','funder'].map(k=>REG[k]?REG[k].n:'MISSING'));await p.evaluate(()=>regSheet('units',null));await p.waitForTimeout(300);R.unitSheet=await p.evaluate(()=>(document.querySelector('#sheet')||{}).innerText.slice(0,60).replace(/\s+/g,' '));
}catch(e){R.EXC=String(e.stack||e).slice(0,600)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
