const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:1366,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
try{
 await p.evaluate(()=>go('bim'));await p.waitForTimeout(500);await p.evaluate(()=>H.b3Site());
 await p.waitForFunction(()=>!!document.querySelector('#vcube .vcF'),null,{timeout:30000});await p.waitForTimeout(500);
 R.parts=await p.evaluate(()=>[document.querySelectorAll('#vcube .vcF').length,document.querySelectorAll('#vcube .vcE').length,document.querySelectorAll('#vcube .vcC').length].join('/'));
 const dir=()=>p.evaluate(()=>{const v=BIM.cam.position.clone().sub(BIM.ctl.target).normalize();return [v.x,v.y,v.z].map(n=>Math.round(n*100)/100)});
 const m0=await p.evaluate(()=>document.getElementById('vcR').style.transform);
 // face, edge, corner – click the real elements
 await p.evaluate(()=>document.querySelector('#vcube .vcF[title=Top]').click());await p.waitForTimeout(300);R.top=await dir();
 await p.evaluate(()=>document.querySelector('#vcube .vcF[title=Front]').click());await p.waitForTimeout(300);R.front=await dir();
 await p.evaluate(()=>document.querySelector('#vcube .vcE[title="Top / Right"]').click());await p.waitForTimeout(300);R.edge=await dir();
 await p.evaluate(()=>document.querySelector('#vcube .vcC[title="Bottom / Back / Left"]').click());await p.waitForTimeout(300);R.corner=await dir();
 const m1=await p.evaluate(()=>document.getElementById('vcR').style.transform);R.cubeTurns=m0!==m1;
 // orbit with the mouse: cube follows
 const box=await p.locator('#bimW canvas').first().boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.mouse.move(box.x+box.width/2+120,box.y+box.height/2+40,{steps:8});await p.mouse.up();await p.waitForTimeout(400);
 R.follows=(await p.evaluate(()=>document.getElementById('vcR').style.transform))!==m1;
 await p.evaluate(()=>document.querySelector('#vcube .vcH').click());await p.waitForTimeout(300);R.home=await dir();
 await p.screenshot({path:'/tmp/cos-shots/vcube.png'});
 const near=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<0.08);const s3=1/Math.sqrt(3),s2=1/Math.sqrt(2);
 R.check=(R.parts==='6/12/8'&&near(R.top,[0,1,0])&&near(R.front,[0,0,1])&&near(R.edge,[s2,s2,0])&&near(R.corner,[-s3,-s3,-s3])&&R.cubeTurns&&R.follows)?'ok':'FAIL';
}catch(e){R.EXC=e.message.slice(0,300)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
