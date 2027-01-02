// Technical document search: uploads are read and their text indexed on the server; words inside a PDF and a text file are
// found with a highlighted snippet; results follow the chosen project; someone limited to another project does not see them;
// existing documents can be indexed afterwards; a new version replaces the old text.
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const U='http://localhost:8796';const R={};const errs=[];const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
const b=await chromium.launch();const own=await b.newContext({viewport:{width:1366,height:900}});await own.request.post(U+'/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});
const J=async r=>{let j={};try{j=await r.json()}catch(e){}return [r.status(),j]};const O=(m,p,d)=>own.request[m](U+p,d?{data:d}:undefined).then(J);
try{
 const pg=await own.newPage();pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1')}catch(e){}});await pg.goto(U+'/');await pg.waitForTimeout(6500);
 const pdf=fs.readFileSync(__dirname+'/fx/test_drawing.pdf').toString('base64');
 const P=await pg.evaluate(async pdf=>{const c=clone(Store.c());if(!c.projects.some(p=>p.id==='dsB'))c.projects.push({id:'dsB',name:'Second site'});await Store.putCfg(c);const pA=Store.c().projects[0].id;
  const fold=async(id,scope)=>{if(!Store.folders[id])await Store.put('folders',{id,name:'Docs '+scope,parent:null,scope,at:Date.now(),updatedAt:Date.now()})};await fold('dsfA',pA);await fold('dsfB','dsB');
  const spec=new File(['Specification section 7.3\nFire stopping to all service penetrations shall be Hilti CP 611A or approved equal, rated EI 60.\nConcrete grade C32/40 for the ground bearing slab.'],'Spec_section7.txt',{type:'text/plain'});
  const bin=Uint8Array.from(atob(pdf),c=>c.charCodeAt(0));const dw=new File([bin],'Drawing_A101.pdf',{type:'application/pdf'});
  const other=new File(['Method statement for groundworks – excavation of trench for drainage run, fire stopping not applicable.'],'MS_groundworks.txt',{type:'text/plain'});
  await fUpload([spec,dw],'dsfA');await fUpload([other],'dsfB');return {pA,pdfText:(await dsText(dw)).slice(0,400)}},pdf);
 await pg.waitForTimeout(5000);
 const word=(P.pdfText.match(/[A-Za-z]{5,}/g)||[])[0]||'';ck('the PDF has text to search',!!word,P.pdfText);
 let [s,r]=await O('get','/api/ftext?q='+encodeURIComponent('fire stopping')+'&project=all');
 ck('a phrase is found in every project’s documents',s===200&&r.results.length===2&&r.results.some(x=>x.name==='Spec_section7.txt')&&r.results.some(x=>x.name==='MS_groundworks.txt'),r);
 ck('results carry a snippet around the words',r.results.find(x=>x.name==='Spec_section7.txt').snippet.includes('Fire stopping'),r.results);
 [s,r]=await O('get','/api/ftext?q=C32%2F40&project='+P.pA);ck('a concrete grade is found, in the chosen project only',r.results.length===1&&r.results[0].name==='Spec_section7.txt',r);
 [s,r]=await O('get','/api/ftext?q='+encodeURIComponent(word)+'&project=all');ck('words inside the PDF are found',r.results.some(x=>x.name==='Drawing_A101.pdf'),{word,r});
 [s,r]=await O('get','/api/ftext?q=fire+stopping&project=dsB');ck('the project filter leaves out other projects',r.results.length===1&&r.results[0].name==='MS_groundworks.txt',r);
 const T=Date.now()%1e6;const [,x]=await O('post','/api/people',{login:'dsm'+T+'@t.co.uk',name:'dsm',level:'member'});await O('post','/api/people/bulkact',{action:'projects',ids:[x.user.id],mode:'only',add:['dsB']});
 const mc=await b.newContext();await mc.request.post(U+'/api/login',{data:{login:'dsm'+T+'@t.co.uk',password:x.password}});await mc.request.post(U+'/api/password',{data:{password:'Sa'+T+'Strong!x'}});
 [s,r]=await J(await mc.request.get(U+'/api/ftext?q=fire+stopping&project=all'));ck('someone limited to the second site only sees its documents',s===200&&r.results.length===1&&r.results[0].name==='MS_groundworks.txt',r);
 [s,r]=await J(await mc.request.post(U+'/api/ftext',{data:{fid:'nope_123',text:'x'}}));ck('text cannot be added for a file that does not exist',s===404,{s,r});
 const sid=await pg.evaluate(()=>Object.values(Store.files).find(f=>f.name==='Spec_section7.txt').id);
 await O('post','/api/ftext',{fid:sid,name:'Spec_section7.txt',project:P.pA,ver:'v2',text:'Revised: intumescent mastic to penetrations.'});
 [s,r]=await O('get','/api/ftext?q=C32%2F40&project=all');const [,r2]=await O('get','/api/ftext?q=intumescent&project=all');ck('a new version replaces the old text',r.results.length===0&&r2.results.length===1,{r,r2});
 await pg.request.post(U+'/api/ftext',{data:{fid:sid,name:'Spec_section7.txt',project:P.pA,ver:'',text:''}});
 [s,r]=await O('get','/api/ftext?have');ck('the index lists what it holds',!r.have[sid]&&Object.keys(r.have).length===2,r);
 await pg.evaluate(()=>{try{closeSheet()}catch(e){}LS.set('proj','all');go('docsearch')});await pg.waitForTimeout(1200);
 await pg.click('[data-act="dsBackfill"]');await pg.waitForTimeout(5000);let tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('Index existing documents adds what is missing',/1 of 1 document added to the index/.test(tx),tx.slice(-500));
 await pg.fill('#ds_q','Hilti');await pg.click('[data-act="dsGo"]');await pg.waitForTimeout(1500);tx=await pg.evaluate(()=>document.querySelector('#main').innerText);
 ck('the screen finds and shows the document',/1 document found/.test(tx)&&/Spec_section7\.txt/.test(tx)&&!!(await pg.$('#main mark')),tx.slice(0,700));
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
