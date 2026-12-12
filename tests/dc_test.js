const {chromium}=require('playwright');(async()=>{const R={};const errs=[];const b=await chromium.launch();const U='http://localhost:8796';
const c=await b.newContext({viewport:{width:1366,height:900},permissions:[]});await c.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>d.accept());await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await p.goto(U+'/');await p.waitForTimeout(6500);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
const clk=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.click()},s);const W=ms=>p.waitForTimeout(ms);
try{
const id=await p.evaluate(()=>ofCreate('doc',{title:'Lifting plan test',data:{html:'<h1>Lifting plan</h1><p>Crane lift of stair units.</p>',letterhead:true}}));await W(1500);
R.btn=await p.evaluate(()=>(document.querySelector('[data-act=dcOpen]')||{}).innerText);
await p.click('#od_ed');await p.keyboard.type(' Extra line typed.');await W(300);
await clk('[data-act=dcOpen]');await W(800);R.items=await p.locator('#sheet .list .item').count();R.savedBeforePanel=await p.evaluate(id=>Store.office[id].html.includes('Extra line typed'),id);
await clk('#sheet [data-act=dcSign]');await W(500);const bx=await p.locator('#dc_cv').boundingBox();await p.mouse.move(bx.x+30,bx.y+60);await p.mouse.down();await p.mouse.move(bx.x+120,bx.y+90,{steps:8});await p.mouse.move(bx.x+200,bx.y+40,{steps:8});await p.mouse.up();
await clk('#sheet [data-act=dcSignGo]');await W(5500);R.sign=await p.evaluate(id=>{const d=Store.office[id];return {n:(d.signs||[]).length,table:(d.html.match(/cos-signs/g)||[]).length,img:/<img src="data:image\/png/.test(d.html),code:d.signs&&d.signs[0].code}},id);
// second signature appends a row in same table
await clk('[data-act=dcOpen]');await W(600);await clk('#sheet [data-act=dcSign]');await W(400);const bx2=await p.locator('#dc_cv').boundingBox();await p.mouse.move(bx2.x+40,bx2.y+50);await p.mouse.down();await p.mouse.move(bx2.x+150,bx2.y+80,{steps:6});await p.mouse.up();await p.fill('#dc_n','Alex Smith');await clk('#sheet [data-act=dcSignGo]');await W(5500);
R.sign2=await p.evaluate(id=>{const d=Store.office[id];return {n:d.signs.length,tables:(d.html.match(/class="cos-signs"/g)||[]).length,rows:(d.html.match(/<tr>/g)||[]).length}},id);
// workflow
await clk('[data-act=dcOpen]');await W(600);await clk('#sheet [data-act=dcWf]');await W(4500);R.stage1=await p.evaluate(id=>wfeStage(Store.office[id]),id);
R.onBoard=await p.evaluate(id=>wfeItems(false).some(i=>i.col==='office'&&i.x.id===id),id);
await p.evaluate(id=>wfeSheet('office',id),id);await W(400);await clk('#sheet [data-act=wfeGo][data-a=submit]');await W(4800);R.afterSubmit=await p.evaluate(id=>wfeStage(Store.office[id]),id);
for(const a of ['approve','approve','approve']){await p.evaluate(id=>wfeSheet('office',id),id);await W(500);const has=await p.locator('#sheet [data-act=wfeGo][data-a=approve]').count();if(!has)break;await clk('#sheet [data-act=wfeGo][data-a=approve]');await W(4800)}
R.stage2=await p.evaluate(id=>wfeStage(Store.office[id]),id);await p.evaluate(()=>closeSheet());await p.evaluate(id=>{OD=null;ofOpen(id)},id);await W(1200);
R.locked=await p.evaluate(()=>({edit:document.querySelector('#od_ed').getAttribute('contenteditable'),banner:/Approved and locked/.test(document.body.innerText)}));
// audit
await clk('[data-act=dcOpen]');await W(600);await clk('#sheet [data-act=dcAudit]');await W(500);R.audit=await p.evaluate(()=>[...document.querySelectorAll('#sheet .list .item .t')].map(x=>x.innerText.split('\n')[0].replace(/\s+\d.*$/,'')).slice(0,12));
// QR
await clk('[data-act=dcOpen]');await W(600);await clk('#sheet [data-act=dcQR]');await W(1500);R.qr=await p.evaluate(()=>!!document.querySelector('#sheet img[alt="QR code"]')&&S.qr.url);
// revision
await p.evaluate(()=>closeSheet());await clk('[data-act=dcOpen]');await W(600);await clk('#sheet [data-act=dcRevNew]');await W(2500);
R.rev=await p.evaluate(id=>{const o=Store.office[id];const n=Store.office[o.supersededBy];return {old:o.supersededBy?'superseded':'no',newRev:n&&n.rev,newSigns:n&&(n.signs||[]).length,newSigTable:n&&/cos-signs/.test(n.html),open:S.ofId===o.supersededBy,editable:document.querySelector('#od_ed').getAttribute('contenteditable')}},id);
// deep link opens doc
await p.evaluate(id=>{go('home');location.hash='doc='+id},id);await W(2500);R.deep=await p.evaluate(id=>S.view+' '+(S.ofId===id),id);
R.supBanner=await p.evaluate(()=>/Superseded/.test(document.body.innerText));
// template + AI review w/o key
await clk('[data-act=dcOpen]');await W(600);await clk('#sheet [data-act=dcTpl]');await W(1200);R.tpl=await p.evaluate(id=>ofFile(Store.office[id]).status,id);
await clk('#sheet [data-act=dcReview]');await W(4000);R.review=await p.evaluate(()=>((document.querySelector('#sheet h3')||{}).innerText||'closed')+' | '+((document.querySelector('.toast')||{}).innerText||''));
await p.screenshot({path:'/tmp/cos-shots/dc_shot.png'});
}catch(e){R.EXC=String(e.stack||e).slice(0,400)}
R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
