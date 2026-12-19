// Menu, search and app-grid entries must each appear once at run time.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5))}catch(e){}});await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);const R={};
try{R.d=await p.evaluate(()=>{const dup=a=>{const m={};a.forEach(x=>m[x]=(m[x]||0)+1);return Object.entries(m).filter(([,n])=>n>1).map(([k,n])=>k+'×'+n)};
 const side=sideItems().flatMap(g=>g[1].map(i=>g[0]+'>'+i[0]));const menu=dup(side);
 const sec=dup(SEC_ADD.map(s=>s[0]));const reg=Object.keys(REG).length;const regNames=dup(Object.values(REG).map(r=>r.n));
 const cross=dup(sideItems().flatMap(g=>g[1].map(i=>i[0])));return {menuItems:side.length,menu,cross,sec,regs:reg,regNames}});
 R.check=(!R.d.menu.length&&!R.d.sec.length&&!R.d.regNames.length)?'ok':'FAIL';}catch(e){R.EXC=e.message.slice(0,300)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
