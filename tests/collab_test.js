// Drawing collaboration: two people open the same drawing in two browsers. Each sees the other in the 👥 chip,
// a markup added by one appears for the other with a notice, an edit is reported as "changed", the Live sheet lists
// the change with a Show button, and closing the drawing removes the person from the chip.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,700);
const W=ms=>new Promise(r=>setTimeout(r,ms));
async function open(name){const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(n=>{try{closeSheet()}catch(e){}LS.set('me',n);window.__t=[];const o=toast;toast=function(m){window.__t.push(String(m));return o.apply(this,arguments)}},name);return p}
try{
 const A=await open('Saimir');
 await A.evaluate(()=>go('drawings'));await A.waitForTimeout(600);await A.setInputFiles('#dw_up',__dirname+'/fx/check.pdf');await A.waitForTimeout(800);await A.evaluate(()=>{const b=document.querySelector('[data-act=dwUpload]');b&&b.click()});await A.waitForTimeout(4000);await A.evaluate(()=>{try{closeSheet()}catch(e){}});
 const id=await A.evaluate(()=>Object.values(Store.drawings).find(x=>/check/.test(x.name)).id);
 await A.evaluate(i=>openDrawing(i),id);await A.waitForTimeout(3000);
 const B=await open('Ana');await W(1500);
 await B.evaluate(i=>openDrawing(i),id);await B.waitForTimeout(3000);
 await W(5000);
 const chipA=await A.evaluate(()=>{const c=document.getElementById('dv_live');return c?{t:c.textContent,ti:c.title,inTop:!!c.closest('.dv-top')}:null});
 const chipB=await B.evaluate(()=>{const c=document.getElementById('dv_live');return c?{t:c.textContent,ti:c.title}:null});
 ck('👥 chip in each drawing header shows the other person and their page',chipA&&chipA.inTop&&chipA.t==='👥 1 here'&&/Ana \(page 1\)/.test(chipA.ti)&&chipB&&/Saimir \(page 1\)/.test(chipB.ti),{chipA,chipB});
 const iid=await A.evaluate(()=>{dvAdd({t:'rect',pts:[100,100,220,180],c:'#dc2626',w:2});return DV.stack[DV.stack.length-1]});
 await W(6500);
 const sB=await B.evaluate(k=>({has:!!DV.items[k],t:window.__t.slice(-3)}),iid);
 ck('a markup added by Saimir appears in Ana’s view within a few seconds, with a notice naming him',sB.has&&sB.t.some(x=>/✏️ Saimir added a box/.test(x)),sB);
 const tA=await A.evaluate(()=>window.__t.filter(x=>/✏️/.test(x)));
 ck('Saimir gets no notice for his own markup',tA.length===0,tA);
 await B.evaluate(k=>{const it=Object.assign({},DV.items[k],{c:'#2563eb'});DV.items[k]=it;dbWrite('drawings/'+DV.id+'/items/'+k,'set',it)},iid);
 await W(6500);
 const eA=await A.evaluate(k=>({c:DV.items[k]&&DV.items[k].c,eb:DV.items[k]&&DV.items[k].eb,t:window.__t.slice(-3)}),iid);
 ck('Ana’s edit reaches Saimir (colour changed) and is reported as “Ana changed a box”',eA.c==='#2563eb'&&eA.eb==='Ana'&&eA.t.some(x=>/✏️ Ana changed a box/.test(x)),eA);
 await A.evaluate(()=>document.getElementById('dv_live').click());await A.waitForTimeout(500);
 const sh=await A.evaluate(()=>({txt:(document.querySelector('.sheet')||{}).innerText||'',show:!!document.querySelector('.sheet [data-act=dvLiveGo][data-k]')}));
 ck('the Live sheet lists Ana as here now and her change with a Show button',/Here now/.test(sh.txt)&&/Ana/.test(sh.txt)&&/Ana changed a box · page 1/.test(sh.txt)&&sh.show,sh.txt.slice(0,400));
 await A.evaluate(()=>document.querySelector('.sheet [data-act=dvLiveGo][data-k]').click());await A.waitForTimeout(800);
 const sel=await A.evaluate(k=>({sel:DV.sel===k,t:window.__t.slice(-1)[0]||''}),iid);
 ck('Show selects the changed markup on the drawing',sel.sel&&/Selected – box changed by Ana/.test(sel.t),sel);
 await A.evaluate(()=>{try{closeSheet()}catch(e){}});
 await B.evaluate(()=>H.dvBack?H.dvBack():dvClose());await W(6500);
 const after=await A.evaluate(()=>document.getElementById('dv_live').textContent);
 ck('when Ana closes the drawing she leaves Saimir’s chip',after==='👥 Live',after);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
