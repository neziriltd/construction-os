// Architecture 1: room schedule from named closed outlines, door / window schedules from blocks with attributes, CSV exports.
const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
const vals=['D01','926x2040','D02','826x2040','W01','1200x1050'];let vi=0;
p.on('dialog',d=>{const m=d.message();if(d.type()==='confirm'){d.accept();return}if(m.startsWith('Which blocks?')){d.accept(p.__filter||'');return}if(/^(Door ref|Size|Window ref)/.test(m)){d.accept(vals[vi++]||'');return}d.accept('')});
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,300);
const run=f=>p.evaluate(f);
try{
await run(()=>go('cadlist'));await p.waitForTimeout(500);await run(()=>document.querySelector('[data-act=cadNew]').click());await p.waitForTimeout(1500);
// a 10 x 8 m building outline with two rooms inside it; one unnamed closed shape that is not a room
const r1=await run(async()=>{const X=CADX,W=X.W.ents,ly=X.C.layer;const files={};window.download=(n,bl)=>{files[n]=bl};
 W.push({t:'p',p:[0,0,10000,0,10000,8000,0,8000],cl:1,ly},{t:'t',p:[9000,7500],s:'House',h:200,ly});
 W.push({t:'p',p:[0,0,6000,0,6000,4000,0,4000],cl:1,ly},{t:'t',p:[2500,2000],s:'Kitchen',h:200,ly});
 W.push({t:'p',p:[6000,0,10000,0,10000,4000,6000,4000],cl:1,ly},{t:'t',p:[8000,2000],s:'Bedroom 1',h:200,ly});
 W.push({t:'p',p:[20000,0,21000,0,21000,1000,20000,1000],cl:1,ly});
 X.typed('ROOMSCHED');await new Promise(r=>setTimeout(r,100));const sh=document.querySelector('#sheet').textContent;H.cadRoomCsv();const csv=await files['Room schedule.csv'].text();closeSheet();
 return {rooms:X.C.lastRooms.map(r=>[r.name,+(r.A/1e6).toFixed(2),+(r.P/1000).toFixed(2)]),sh,csv}});
const rm=Object.fromEntries(r1.rooms.map(r=>[r[0],r]));
ck('room schedule finds each named outline once',r1.rooms.length===3&&rm.Kitchen&&rm['Bedroom 1']&&rm.House,r1.rooms);
ck('room areas and perimeters',rm.Kitchen&&rm.Kitchen[1]===24&&rm.Kitchen[2]===20&&rm['Bedroom 1'][1]===16&&rm.House[1]===80,r1.rooms);
ck('rooms are sorted by name and the CSV has a total',r1.rooms.map(r=>r[0]).join('|')==='Bedroom 1|House|Kitchen'&&/"Total","120\.00"/.test(r1.csv),r1.csv.slice(0,300));
// door and window blocks with attributes
await run(()=>{const X=CADX;X.W.blocks=X.W.blocks||{};X.W.blocks.DOOR={ents:[{t:'l',a:[0,0,900,0],ly:X.C.layer},{t:'t',p:[0,100],s:'D?',h:100,att:{tag:'REF',pr:'Door ref'},ly:X.C.layer},{t:'t',p:[0,300],s:'',h:100,att:{tag:'SIZE',pr:'Size'},ly:X.C.layer}]};
 X.W.blocks.WINDOW={ents:[{t:'l',a:[0,0,1200,0],ly:X.C.layer},{t:'t',p:[0,100],s:'W?',h:100,att:{tag:'REF',pr:'Window ref'},ly:X.C.layer},{t:'t',p:[0,300],s:'',h:100,att:{tag:'SIZE',pr:'Size'},ly:X.C.layer}]};
 X.C.blk='DOOR';X.click([1000,4000]);X.C.blk='DOOR';X.click([7000,4000]);X.C.blk='WINDOW';X.click([3000,0])});
p.__filter='door';
const r2=await run(async()=>{const files={};window.download=(n,bl)=>{files[n]=bl};CADX.typed('SCHEDULE');await new Promise(r=>setTimeout(r,100));const sh=document.querySelector('#sheet').textContent;H.cadSchedCsv();const name=Object.keys(files)[0];const csv=await files[name].text();closeSheet();return {sh,name,csv,G:CADX.C.lastSched.G.map(g=>[g.bn,g.att.REF,g.att.SIZE])}});
ck('door schedule lists only doors with their attributes',r2.G.length===2&&r2.G.every(g=>g[0]==='DOOR')&&r2.G.some(g=>g[1]==='D01'&&g[2]==='926x2040')&&r2.G.some(g=>g[1]==='D02'),r2.G);
ck('door schedule CSV has references, sizes and positions',r2.name==='DOOR schedule.csv'&&/"DOOR","D0[12]","[0-9]+x2040","\d+","\d+"/.test(r2.csv),r2.csv.slice(0,300));
p.__filter='';
const r3=await run(async()=>{CADX.typed('SCHEDULE');await new Promise(r=>setTimeout(r,100));const t=document.querySelector('#sheet').textContent;closeSheet();return {t,G:CADX.C.lastSched.G.map(g=>[g.bn,g.att.REF])}});
ck('an empty filter schedules every block',r3.G.length===3&&r3.G.some(g=>g[0]==='WINDOW'&&g[1]==='W01')&&/DOOR × 2/.test(r3.t)&&/WINDOW × 1/.test(r3.t),r3);
const g=await run(()=>ENGX.engAll().filter(i=>i.app.includes('Architecture')&&['Room schedules','Door schedules','Window schedules'].includes(i.n)).map(i=>i.s).join(''));ck('engineering register updated',g==='ppp',g);
}catch(e){R.EXC=e.message.slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
