// Project management: labour & plant histogram from the programme – people and machines per activity per day,
// summed over working days, peak per week, peak by trade, person-days and plant-days.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
try{
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 // Mon 4 Jan – Fri 8 Jan 2027: groundworks 6 people, 2 machines; Wed 6 – Tue 12 Jan: drainage 4 people, 1 machine
 await pg.evaluate(async()=>{const pid=Store.c().projects[0].id;await Store.put('prog',{id:'rh1',num:901,name:'Bulk dig',level:0,start:'2027-01-04',end:'2027-01-08',trade:'Groundworks',progress:0,order:901,projectId:pid,createdAt:Date.now()});
  await Store.put('prog',{id:'rh2',num:902,name:'Drainage runs',level:0,start:'2027-01-06',end:'2027-01-12',trade:'Drainage',progress:0,order:902,projectId:pid,createdAt:Date.now()});
  await Store.put('prog',{id:'rh3',num:903,name:'Handover',level:0,start:'2027-01-15',end:'2027-01-15',milestone:true,progress:0,order:903,projectId:pid,createdAt:Date.now()});try{closeSheet()}catch(e){}go('reshist')});
 await pg.waitForTimeout(1500);let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen lists activities without milestones and asks for numbers',/Labour & plant histogram/.test(tx)&&/Bulk dig/.test(tx)&&/Drainage runs/.test(tx)&&!/Handover/.test(tx)&&/No numbers yet/.test(tx),tx.slice(0,900));
 const set=async(id,k,v)=>{await pg.fill(`[data-rh="${k}"][data-id="${id}"]`,String(v));await pg.dispatchEvent(`[data-rh="${k}"][data-id="${id}"]`,'change');await pg.waitForTimeout(700)};
 await set('rh1','labour',6);await set('rh1','plant',2);await set('rh2','labour',4);await set('rh2','plant',1);
 const sv=await pg.evaluate(()=>[Store.prog.rh1.labour,Store.prog.rh1.plant,Store.prog.rh2.labour,Store.prog.rh2.plant]);ck('numbers are saved on the programme activities',JSON.stringify(sv)==='[6,2,4,1]',sv);
 const D=await pg.evaluate(()=>{const d=rhData();return {w:d.all.map(([k,o])=>[k,o.l,o.p]),tr:d.trade,m:d.mdays,p:d.pdays}});
 ck('weeks run Monday to Monday with the peak day in each',JSON.stringify(D.w)==='[["2027-01-04",10,3],["2027-01-11",4,1]]',D.w);
 ck('weekends are not counted: 50 person-days and 17 plant-days',D.m===6*5+4*5&&D.p===2*5+1*5,{m:D.m,p:D.p});
 ck('peak people by trade',D.tr.Groundworks===6&&D.tr.Drainage===4,D.tr);
 tx=await pg.evaluate(()=>document.querySelector('#main').innerText);ck('the screen shows the peaks and totals',/Peak labour 10 people/.test(tx)&&/Peak plant 3 machines/.test(tx)&&/50 person-days/.test(tx)&&/Labour per week/.test(tx)&&/Plant per week/.test(tx),tx.slice(0,900));
 await pg.evaluate(()=>{go('programme')});await pg.waitForTimeout(1200);ck('the programme screen links to the histogram',await pg.evaluate(()=>!!document.querySelector('[data-act="nav"][data-v="reshist"]')));await pg.evaluate(()=>go('reshist'));await pg.waitForTimeout(800);
 await set('rh2','labour',0);ck('clearing a number removes it',await pg.evaluate(()=>Store.prog.rh2.labour===undefined&&rhData().mdays===30));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
