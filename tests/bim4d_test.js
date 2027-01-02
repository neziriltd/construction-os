// 4D / 5D: link 3D model elements (one element, or every element of a type) to programme activities, then play the
// programme on the model: not started hidden, in progress amber, complete green, not linked faint; planned and earned cost
// from the cost-loaded programme; links are saved on the activities; closing 4D puts the model back.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
try{
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(7000);
 await pg.evaluate(async()=>{const pid=Store.c().projects[0].id;LS.set('proj',pid);
  await Store.put('prog',{id:'b4a',num:601,name:'Slab pour',level:0,start:'2027-01-04',end:'2027-01-08',progress:100,budget:'50000',order:601,projectId:pid,createdAt:Date.now()});
  await Store.put('prog',{id:'b4b',num:602,name:'Access road',level:0,start:'2027-01-11',end:'2027-01-15',progress:0,budget:'20000',order:602,projectId:pid,createdAt:Date.now()});
  Store.files.b4model={id:'b4model',name:'Site.obj',__blob:new Blob([b3SiteObj(80,60)],{type:'text/plain'}),createdAt:Date.now()};try{closeSheet()}catch(e){}await H.bimOpen({dataset:{id:'b4model'}})});
 await pg.waitForFunction(()=>typeof BIM!=='undefined'&&BIM&&!document.getElementById('bimLd'),null,{timeout:60000});await pg.waitForTimeout(800);
 ck('the viewer has a 4D button',await pg.evaluate(()=>!!document.querySelector('#bimHud [data-act=b4On]')));
 const sel=async n=>{await pg.evaluate(async n=>{let m=null;BIM.root.traverse(o=>{if(!m&&o.isMesh&&(o.name||o.userData.nice)===n)m=o});await bimSelect(m)},n);await pg.waitForTimeout(400)};
 await sel('Site');ck('an element offers Link to programme',await pg.evaluate(()=>!!document.querySelector('#bimP [data-act=b4Link]')));
 await pg.click('#bimP [data-act=b4Link]');await pg.waitForTimeout(300);await pg.selectOption('#b4T','b4a');await pg.click('#bimP [data-act=b4Save]');await pg.waitForTimeout(700);
 await sel('Site_road');await pg.click('#bimP [data-act=b4Link]');await pg.waitForTimeout(300);await pg.selectOption('#b4T','b4b');await pg.check('input[name=b4W][value=type]');await pg.click('#bimP [data-act=b4Save]');await pg.waitForTimeout(700);
 const L=await pg.evaluate(()=>[Store.prog.b4a.bim4d,Store.prog.b4b.bim4d]);ck('links are saved on the activities (one element, and a whole type)',JSON.stringify(L)==='[[{"f":"b4model","k":"n:Site"}],[{"f":"b4model","k":"t:Site_road"}]]',L);
 await pg.evaluate(()=>bimSelect(null));await pg.click('#bimHud [data-act=b4On]');await pg.waitForTimeout(500);
 const st=()=>pg.evaluate(()=>{const o={};BIM.root.traverse(m=>{if(m.isMesh)o[m.name||m.userData.nice]={s:m.userData.s4d,v:m.visible,c:m.material.color&&m.material.color.getHexString()}});return {o,d:B4.d,info:(document.getElementById('b4I')||{}).textContent||''}});
 let s=await st();ck('4D starts at the first activity: slab in progress, road not started',s.d==='2027-01-04'&&s.o.Site.s==='live'&&s.o.Site.c==='f59e0b'&&s.o.Site_road.v===false,s);
 const day=async n=>{await pg.evaluate(n=>{const r=document.getElementById('b4R');r.value=String(n);r.dispatchEvent(new Event('input',{bubbles:true}))},n);await pg.waitForTimeout(300);return st()};
 s=await day(8);ck('a week later the slab is complete and the road in progress',s.d==='2027-01-12'&&s.o.Site.s==='done'&&s.o.Site.c==='16a34a'&&s.o.Site_road.s==='live'&&s.o.Site_road.v===true,s);
 ck('the bar shows cost from the cost-loaded programme',/planned by this date £5\d,\d{3} of £70,000/.test(s.info)&&/earned so far £50,000/.test(s.info)&&/Access road/.test(s.info),s.info);
 s=await day(12);ck('at the end both are complete',s.o.Site.s==='done'&&s.o.Site_road.s==='done',s);
 await pg.click('#b4Bar [data-act=b4Off]');await pg.waitForTimeout(300);s=await st();ck('closing 4D puts the model back',s.o.Site.s===undefined&&s.o.Site.v===true&&s.o.Site.c!=='16a34a'&&s.o.Site_road.v===true,s);
 ck('no 4D bar left',await pg.evaluate(()=>!document.getElementById('b4Bar')));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
