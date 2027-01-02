// Programme logic links: finish-to-start, start-to-start, finish-to-finish and start-to-finish, each with lead or lag in
// working days; linked tasks move when their predecessor moves; the critical path treats each link type correctly.
const {chromium}=require('playwright');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
try{
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 ck('all four link types are read, with lags',await pg.evaluate(()=>JSON.stringify(parsePred('3, 5ss+2, 7FF, 9FS-1, 4SF+3'))==='[{"n":3,"type":"FS","lag":0},{"n":5,"type":"SS","lag":2},{"n":7,"type":"FF","lag":0},{"n":9,"type":"FS","lag":-1},{"n":4,"type":"SF","lag":3}]'));
 const D=await pg.evaluate(async()=>{const pid=Store.c().projects[0].id;const mk=(id,num,name,start,end,pred)=>Store.put('prog',{id,num,name,level:0,start,end,pred:pred||'',progress:0,order:num,projectId:pid,createdAt:Date.now()});
  await mk('pl1',801,'Base slab','2027-01-04','2027-01-08');
  await mk('pl2',802,'Rebar – starts 2 days after the slab starts','2027-01-04','2027-01-06','801SS+2');
  await mk('pl3',803,'Cure – finishes with the slab','2027-01-04','2027-01-05','801FF');
  await mk('pl4',804,'Formwork strip – 1 day overlap','2027-01-04','2027-01-05','801FS-1');
  await mk('pl5',805,'Temporary works – must finish before the slab starts + 3','2027-01-04','2027-01-05','801SF+3');
  await mk('pl6',806,'Walls – after the slab','2027-01-04','2027-01-05','801');
  await pgCommit([]);return ['pl1','pl2','pl3','pl4','pl5','pl6'].map(k=>[Store.prog[k].start,Store.prog[k].end])});
 ck('finish-to-start: starts the next working day',D[5][0]==='2027-01-11'&&D[5][1]==='2027-01-12',D[5]);
 ck('start-to-start +2: starts 2 working days after',D[1][0]==='2027-01-06'&&D[1][1]==='2027-01-08',D[1]);
 ck('finish-to-finish: finishes the same day',D[2][1]==='2027-01-08'&&D[2][0]==='2027-01-07',D[2]);
 ck('finish-to-start −1: overlaps one day',D[3][0]==='2027-01-08'&&D[3][1]==='2027-01-11',D[3]);
 ck('start-to-finish +3: finishes by 3 working days after the start',D[4][1]==='2027-01-06'&&D[4][0]==='2027-01-05',D[4]);
 const M=await pg.evaluate(async()=>{const t=clone(Store.prog.pl1);t.start='2027-01-11';t.end='2027-01-15';Store.prog=Object.assign({},Store.prog,{pl1:t});const n=await pgCommit(['pl1']);return {n,d:['pl2','pl3','pl4','pl6'].map(k=>[Store.prog[k].start,Store.prog[k].end])}});
 ck('moving the slab a week moves every linked task',M.n>=5&&M.d[0][0]==='2027-01-13'&&M.d[1][1]==='2027-01-15'&&M.d[2][0]==='2027-01-15'&&M.d[3][0]==='2027-01-18',M);
 const C=await pg.evaluate(async()=>{const pid=Store.c().projects[0].id;Object.keys(Store.prog).filter(k=>/^pl/.test(k)).forEach(k=>{const o=Object.assign({},Store.prog);delete o[k];Store.prog=o});
  const mk=(id,num,name,start,end,pred)=>Store.put('prog',{id,num,name,level:0,start,end,pred:pred||'',progress:0,order:num,projectId:pid,createdAt:Date.now()});
  await mk('cp1',851,'Short task','2027-02-01','2027-02-05');await mk('cp2',852,'Long task finishing with it or later','2027-02-01','2027-02-12','851FF');
  const L=progRows().filter(t=>/^cp/.test(t.id));const c=critical(L);return {a:c.has('cp1'),b:c.has('cp2')}});
 ck('critical path: a finish-to-finish predecessor with float is not critical',C.a===false&&C.b===true,C);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}go('programme')});await pg.waitForTimeout(1200);await pg.evaluate(()=>pgSheet('cp2'));await pg.waitForTimeout(600);
 const tx=await pg.evaluate(()=>document.body.innerText);ck('the task form explains the link types',/FF finish→finish/.test(tx)&&/SF start→finish/.test(tx),tx.slice(0,300));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
