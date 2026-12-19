const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};
try{
 const own=await b.newContext({viewport:{width:1280,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
 const user=async(lv,nm)=>{const [,j]=await J(await own.request.post(U+'/api/people',{data:{login:nm+'@test.co.uk',name:nm,level:lv}}));const c=await b.newContext();await c.request.post(U+'/api/login',{data:{login:nm+'@test.co.uk',password:j.password||(j.user&&j.user.password)||j.pw}});await c.request.post(U+'/api/password',{data:{password:'Str0ng-Pass-2026!'}});return c};
 const mo=await user('member','mo');const cr=await user('crew','cy');
 const p=await own.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 await p.evaluate(async()=>{await Store.put('folders',{id:'fdL',name:'Lock test',parent:null,scope:'company',at:Date.now()});await Store.put('files',{id:'f1',name:'spec.txt',folderId:'fdL',scope:'company',versions:[{n:1,at:Date.now(),by:me()}],at:Date.now()})});await p.waitForTimeout(1500);
 const get=async()=>(await J(await own.request.get(U+'/api/all')))[1].docs['files/f1'];
 const moWrite=async ch=>{const cur=await get();return (await mo.request.post(U+'/api/doc',{data:{path:'files/f1',data:Object.assign({},cur,ch,{updatedAt:Date.now()})}})).status()};
 // check out in the app
 await p.evaluate(()=>{fileSheet(Store.files.f1)});await p.waitForTimeout(300);R.outBtn=await p.evaluate(()=>!!document.querySelector('[data-act=dlOut]'));
 await p.evaluate(()=>H.dlOut({dataset:{id:'f1'}}));await p.waitForTimeout(2000);R.lock=JSON.stringify(((await get())||{}).lock||null).slice(0,80);
 R.sheetNote=await p.evaluate(()=>document.querySelector('#sheet').innerText.includes('Checked out by'));R.ownerCanCheckIn=await p.evaluate(()=>{closeSheet();fileSheet(Store.files.f1);return !!document.querySelector('#dl_ci')});
 R.moWriteLocked=await moWrite({name:'hacked.txt'});R.moDelLocked=(await mo.request.delete(U+'/api/doc?path=files/f1')).status();
 await p.evaluate(()=>H.dlRel({dataset:{id:'f1'}}));await p.waitForTimeout(2000);R.moWriteFree=await moWrite({note:'ok'});
 // legal hold: crew cannot set, manager/admin can; nobody can delete
 R.crewHold=(await cr.request.post(U+'/api/doc',{data:{path:'files/f1',data:Object.assign({},await get(),{hold:true,updatedAt:Date.now()})}})).status();
 await p.waitForTimeout(4500);await p.evaluate(()=>H.dlHold.call(null,{dataset:{id:'f1'}}));await p.waitForTimeout(2000);R.hold=!!((await get())||{}).hold;
 p.on('dialog',d=>d.accept());await p.evaluate(()=>{window.confirm=()=>true});
 if(!R.hold){await p.evaluate(()=>H.dlHold({dataset:{id:'f1'}}));await p.waitForTimeout(2000);R.hold=!!((await get())||{}).hold}
 R.ownDelHold=(await own.request.delete(U+'/api/doc?path=files/f1')).status();R.moDelHold=(await mo.request.delete(U+'/api/doc?path=files/f1')).status();
 R.dropVersion=await moWrite({versions:[]});
 // retention date
 await p.evaluate(()=>H.dlHold({dataset:{id:'f1'}}));await p.waitForTimeout(2000);await p.evaluate(async()=>{const f=clone(Store.files.f1);f.retainUntil='2099-01-01';f.updatedAt=Date.now();await Store.put('files',f)});await p.waitForTimeout(2000);
 R.holdOff=!((await get())||{}).hold;R.ownDelRetain=(await own.request.delete(U+'/api/doc?path=files/f1')).status();
 await p.evaluate(()=>{render();fileSheet(Store.files.f1)});await p.waitForTimeout(300);R.keepNote=await p.evaluate(()=>document.querySelector('#sheet').innerText.includes('Keep until'));
 R.check=(R.outBtn&&R.ownerCanCheckIn&&/"by"/.test(R.lock)&&R.sheetNote&&R.moWriteLocked===403&&R.moDelLocked===403&&R.moWriteFree===200&&R.crewHold===403&&R.hold&&R.ownDelHold===403&&R.moDelHold===403&&R.dropVersion===403&&R.holdOff&&R.ownDelRetain===403&&R.keepNote)?'ok':'FAIL';
}catch(e){R.EXC=e.message.slice(0,300)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
