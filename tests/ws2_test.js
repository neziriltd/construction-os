// Engineering workspace 2: CAD ribbon (every button runs a real command or tool), drawing menu bar (every entry calls a real action),
// ☰ Menu on phones, and full screen (button, Esc, leaving the screen, first touch on a phone).
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,600);
async function page(w,h){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<800});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});return p}
const openCad=async p=>{await p.evaluate(()=>go('cadlist'));await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(2000);await p.evaluate(()=>{try{closeSheet()}catch(e){}})};
const openDw=async p=>{await p.evaluate(()=>go('drawings'));await p.waitForTimeout(600);await p.setInputFiles('#dw_up',__dirname+'/fx/check.pdf');await p.waitForTimeout(800);await p.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await p.waitForTimeout(4000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const id=await p.evaluate(()=>Object.values(Store.drawings)[0].id);await p.evaluate(i=>openDrawing(i),id);await p.waitForTimeout(2500)};
try{
const p=await page(1366,900);await openCad(p);
const RB=await p.evaluate(()=>{const tools=new Set(['select','line','pline','rect','circle','arc','text','dim','measure','move','copy','rotate','scale','mirror','offset','array','trim','extend','corner','hatch','polygon','ellipse','area','block','spline','stretch','fillet','chamfer','break','join','explode','align','erase','pan',...Object.keys(CADX.NEWT||{})]);
 const bad=[];let n=0;CADRIB.forEach(([tab,P])=>P.forEach(([pn,B])=>B.forEach(([ty,k,ic,lb])=>{n++;const ok=ty==='t'?tools.has(k):ty==='c'?typeof CADX.RUN[k]==='function':ty==='h'?typeof H[k]==='function':true;if(!ok)bad.push(tab+'/'+lb+'('+ty+':'+k+')')})));
 return {tabs:CADRIB.map(x=>x[0]),n,bad,shown:document.querySelectorAll('#cadrib .rbt').length,oldHidden:[...document.querySelectorAll('#cad_tools [data-act=cadTool]')].every(b=>getComputedStyle(b).display==='none'),stripHidden:!document.querySelector('.cad-top .cadstrip')||getComputedStyle(document.querySelector('.cad-top .cadstrip')).display==='none'}});
ck('CAD ribbon has Home, Insert, Annotate, Architecture, Structure, MEP, 3D, View and Output',RB.tabs.join()==='Home,Insert,Annotate,Architecture,Structure,MEP,3D,View,Output'&&RB.shown===9,RB.tabs);
ck('every one of the '+RB.n+' ribbon buttons runs a real command, tool or action',RB.n>140&&!RB.bad.length,RB.bad);
ck('the old single tool strip and duplicate header row are hidden while the ribbon is on',RB.oldHidden&&RB.stripHidden,RB);
await p.click('#cadrib .rbb[data-k=circle]');await p.waitForTimeout(250);ck('Home › Circle starts the circle tool and lights the button',await p.evaluate(()=>CADX.C.tool==='circle'&&document.querySelector('#cadrib .rbb[data-k=circle]').classList.contains('on')));
await p.click('#cadrib .rbt[data-i="3"]');await p.waitForTimeout(200);
const A=await p.evaluate(()=>({labs:[...document.querySelectorAll('#cadrib .rbb .rl')].map(x=>x.textContent),saved:LS.get('ribTab')}));
ck('Architecture tab shows Wall, Door, Window, Stair, Roof, Section, Elevation … and is remembered',['Wall','Door','Window','Stair','Roof','Section','Elevation','3D model'].every(x=>A.labs.includes(x))&&A.saved===3,A);
await p.evaluate(()=>{try{closeSheet()}catch(e){}});
await p.click('#cadrib .rbt[data-i="4"]');await p.waitForTimeout(150);await p.click('#cadrib .rbb[data-k=gridlines]');await p.waitForTimeout(300);
ck('Structure › Grid lines opens the grid dialog',await p.evaluate(()=>document.querySelectorAll('.d_in').length===5));await p.evaluate(()=>{try{closeSheet()}catch(e){}});
// full screen in CAD
await p.click('.cad-top [data-act=fsToggle]');await p.waitForTimeout(300);
const F1=await p.evaluate(()=>({on:document.body.classList.contains('cosfs'),pressed:document.querySelector('[data-act=fsToggle]').getAttribute('aria-pressed'),lab:getComputedStyle(document.querySelector('#qat .qab'),'::after').display}));
ck('⛶ turns full screen on (toolbar compact)',F1.on&&F1.pressed==='true'&&F1.lab==='none',F1);
await p.keyboard.press('Escape');await p.waitForTimeout(200);ck('Esc leaves full screen',await p.evaluate(()=>!document.body.classList.contains('cosfs')));
await p.click('.cad-top [data-act=fsToggle]');await p.waitForTimeout(200);await p.evaluate(()=>go('home'));await p.waitForTimeout(400);
ck('leaving the CAD screen leaves full screen',await p.evaluate(()=>!document.body.classList.contains('cosfs')));
// drawing menu bar
await openDw(p);
const MB=await p.evaluate(()=>{const bad=[];let n=0;DVMENU.forEach(([m,I])=>I.forEach(([a,d,l])=>{n++;if(a!=='fs'&&typeof H[a]!=='function')bad.push(m+'/'+l)}));return {menus:[...document.querySelectorAll('#dvmbar [data-act=dvMenu]')].map(b=>b.textContent),n,bad,vis:getComputedStyle(document.getElementById('dvmbar')).display}});
ck('drawing menu bar: File, Edit, View, Document, Markup, Measure, Tools on a wide screen',MB.menus.join()==='File,Edit,View,Document,Markup,Measure,Tools'&&MB.vis!=='none',MB);
ck('every one of the '+MB.n+' menu entries calls a real action',MB.n>=40&&!MB.bad.length,MB.bad);
await p.click('#dvmbar [data-i="4"]');await p.waitForTimeout(200);const items=await p.evaluate(()=>[...document.querySelectorAll('#dvmdrop button')].map(b=>b.textContent));
ck('Markup menu drops down with its tools',items.some(x=>/Cloud/.test(x))&&items.some(x=>/Markups list/.test(x)),items);
await p.evaluate(()=>{const b=[...document.querySelectorAll('#dvmdrop button')].find(x=>/Cloud/.test(x.textContent));b.click()});await p.waitForTimeout(200);
ck('Markup › Cloud picks the cloud tool and closes the menu',await p.evaluate(()=>DV.tool==='cloud'&&!document.getElementById('dvmdrop')),await p.evaluate(()=>DV.tool));
await p.click('#dvmbar [data-i="0"]');await p.waitForTimeout(150);await p.mouse.click(700,600);await p.waitForTimeout(150);
ck('clicking elsewhere closes an open menu',await p.evaluate(()=>!document.getElementById('dvmdrop')));
await p.click('#dvmbar [data-i="2"]');await p.waitForTimeout(150);await p.evaluate(()=>{const b=[...document.querySelectorAll('#dvmdrop button')].find(x=>/Full screen/.test(x.textContent));b.click()});await p.waitForTimeout(200);
ck('View › Full screen works on the drawing too',await p.evaluate(()=>document.body.classList.contains('cosfs')));await p.evaluate(()=>COSFS.toggle());
// phone
const q=await page(390,844);await openDw(q);
const P=await q.evaluate(()=>({bar:getComputedStyle(document.getElementById('dvmbar')).display,first:document.querySelector('.dvstrip').firstElementChild.dataset.act}));
ck('phone: no menu bar row; ☰ Menu is the first tool instead',P.bar==='none'&&P.first==='dvMenuAll',P);
await q.click('.dvstrip [data-act=dvMenuAll]');await q.waitForTimeout(300);const sh=await q.evaluate(()=>(document.querySelector('#sheet')||{}).textContent||'');
ck('☰ Menu lists every menu with its entries',['File','Edit','View','Document','Markup','Measure','Tools','Set scale','Compare revisions'].every(x=>sh.includes(x)),sh.slice(0,200));
await q.evaluate(()=>{try{closeSheet()}catch(e){}});
const vp=await q.evaluate(()=>{const r=document.getElementById('dv_vp').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await q.touchscreen.tap(vp[0],vp[1]);await q.waitForTimeout(300);
ck('phone: the first touch on the drawing goes full screen',await q.evaluate(()=>document.body.classList.contains('cosfs')));
await q.click('.dv-top [data-act=fsToggle]');await q.waitForTimeout(200);await q.touchscreen.tap(vp[0],vp[1]);await q.waitForTimeout(200);
ck('phone: after leaving full screen with ⛶ it does not jump back in on the next touch',await q.evaluate(()=>!document.body.classList.contains('cosfs')));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
