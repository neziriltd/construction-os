const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
try{
 await p.evaluate(async()=>{const id='fd_test_up';await Store.put('folders',{id,name:'Upload test',parent:null,scope:'company',at:Date.now()});go('files');S.ffolder=id;render()});await p.waitForTimeout(800);
 R.btn=await p.evaluate(()=>!!document.getElementById('f_updir'));
 await p.setInputFiles('#f_updir','/tmp/upfx/Site Pack');await p.waitForTimeout(5000);
 R.tree=await p.evaluate(()=>{const F=Object.values(Store.folders);const kids=id=>F.filter(f=>f.parent===id).map(f=>f.name+'['+Object.values(Store.files).filter(x=>x.folderId===f.id).map(x=>x.name).join(',')+']'+kids(f.id).join(''));return kids('fd_test_up').join(' ')});
 // large file in parts
 const ev=[];await p.exposeFunction('__ev',x=>ev.push(x));await p.evaluate(()=>window.addEventListener('cos-upload',e=>__ev(e.detail.done)));
 await p.setInputFiles('#f_up','/tmp/upfx/big.bin');await p.waitForFunction(()=>Object.values(Store.files).some(f=>f.name==='big.bin'),null,{timeout:240000});
 R.big=await p.evaluate(async()=>{const f=Object.values(Store.files).find(f=>f.name==='big.bin');const v=f.versions[0];const r=await fetch('/_blob/'+v.assetId);const bb=await r.arrayBuffer();return {id:v.assetId,size:bb.byteLength,len:r.headers.get('content-length')}});R.progressEvents=ev.length;
 R.plan=await p.evaluate(async()=>(await (await fetch('/api/plan')).json()).usage);
 // zip unpack
 await p.setInputFiles('#f_up','/tmp/upfx/pack.zip');await p.waitForFunction(()=>Object.values(Store.files).some(f=>f.name==='pack.zip'),null,{timeout:30000});
 await p.evaluate(()=>{const f=Object.values(Store.files).find(f=>f.name==='pack.zip');fileSheet(f)});await p.waitForTimeout(400);R.unzipBtn=await p.evaluate(()=>!!document.querySelector('[data-act=fUnzip]'));
 await p.evaluate(()=>document.querySelector('[data-act=fUnzip]').click());await p.waitForTimeout(4000);
 R.zipTree=await p.evaluate(()=>Object.values(Store.folders).filter(f=>f.name==='pack').length+' pack folder; files in Sub A: '+Object.values(Store.files).filter(x=>x.name==='a.txt').length);
 // delete large file frees storage
 R.del=await p.evaluate(async()=>{const f=Object.values(Store.files).find(f=>f.name==='big.bin');const r=await fetch('/api/blob/'+f.versions[0].assetId,{method:'DELETE'});const u=(await (await fetch('/api/plan')).json()).usage;return r.status+' bytes now '+u.bytes});
R.check=(R.btn&&/Sub A\[a.txt\]/.test(R.tree)&&R.big.size===125829120&&/^j/.test(R.big.id)&&R.unzipBtn&&/^1 pack/.test(R.zipTree)&&/^200 bytes now \d{1,5}$/.test(R.del))?'ok':'FAIL '+JSON.stringify(R).slice(0,200);
}catch(e){R.EXC=e.message.slice(0,400)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
