// Runs inside the app page: produce every kind of document and check each reaches the share screen with a real file.
module.exports=async()=>{const out={};const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const grab=async(name,fn,ms)=>{window.__got=null;try{closeSheet()}catch(e){}const _o=outSheet;outSheet=function(n,b){window.__got=[n,b&&b.size,b&&b.type];return _o.apply(this,arguments)};let err='';
  try{await fn()}catch(e){err=String(e&&e.message||e).slice(0,120)}const t0=Date.now();while(!window.__got&&Date.now()-t0<(ms||9000))await wait(250);outSheet=_o;
  const sh=document.querySelector('#sheet h3');out[name]=window.__got?(window.__got[1]>200?'OK '+window.__got[0]+' '+window.__got[1]+'B':'TINY '+JSON.stringify(window.__got)):('FAIL '+(err||'')+' sheet='+(sh?sh.textContent.slice(0,50):'none')+' toast='+((document.querySelector('#toast')||{}).textContent||'').slice(0,80))};
 const c=clone(Store.c());c.projects=c.projects&&c.projects.length?c.projects:[{id:'p1',name:'Main Site'}];await Store.putCfg(c);const pid=c.projects[0].id;LS.set('proj',pid);LS.set('outMode','ask');
 // data
 await Store.put('insp',{id:'ti1',projectId:pid,title:'Level 2 snagging',status:'Open',createdAt:Date.now()});await Store.put('issues',{id:'ts1',projectId:pid,inspId:'ti1',n:1,title:'Door damaged',status:'Open',createdAt:Date.now()});
 let T=Object.values(Store.templates||{})[0];if(!T){const l=LIB[0];T=libToTpl(l);await Store.put('templates',T)}const vals={};(T.fields||[]).forEach(f=>{vals[f.id]=f.type==='check'?'Yes':f.type==='photo'?[]:'Test answer'});await Store.put('records',{id:'tr1',templateId:T.id,templateName:T.name,category:T.category||'',projectId:pid,createdAt:Date.now(),by:'Saimir',fields:clone(T.fields||[]),values:vals,fails:[]});
 await Store.put('docs',{id:'td1',title:'Site rules',kind:'Policy',rev:'A',text:'Hard hats at all times.\nNo smoking.',createdAt:Date.now()});
 const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
 await Store.put('photos',{id:'tp1',projectId:pid,data:png,at:Date.now(),takenAt:Date.now(),caption:'Test photo'});
 await Store.put('prog',{id:'tg1',num:1,name:'Piling',level:0,start:todayISO(),end:addD(todayISO(),5),progress:0,order:1,projectId:pid});
 await Store.put('actions',{id:'ta1',projectId:pid,title:'Fix scaffold',status:'open',createdAt:Date.now()});
 // 1 snag report
 await grab('Snag report PDF',async()=>{S.insp='ti1';go('inspd');await wait(600);await H.inPDF({dataset:{}})});
 // 2 form record PDF / Word / Excel
 if(T){for(const f of ['pdf','docx','xlsx']){await grab('Form record '+f,async()=>{S.report='tr1';go('report');await wait(500);await doExport('record','tr1',f)})}}else out['Form record']='no templates';
 // 3 records Excel, actions Excel
 await grab('All records Excel',()=>H.exportXLSX());await grab('Actions Excel',()=>H.exportActsX());
 // 4 document PDF
 await grab('Document PDF',()=>H.docPDF({dataset:{id:'td1'}}));
 // 5 Docs / Sheets / Slides exports
 for(const [k,tp,fmts] of [['doc','blank',['pdf','docx']],['sheet','blank',['xlsx','pdf']],['slides','blank',['pptx','pdf']]]){try{const n0=Object.keys(Store.office||{}).length;await H.ofNew({dataset:{k,t:tp}});await wait(1500);const d=Object.values(Store.office||{}).filter(x=>x.kind===k).sort((a,b)=>(b.createdAt||b.at||0)-(a.createdAt||a.at||0))[0];
   if(!d){out[k+' create']='FAIL not created';continue}try{go('office')}catch(e){}for(const f of fmts)await grab(k+' → '+f,async()=>{S.ofExp=d.id;await H.ofExpGo({dataset:{f}})},15000)}catch(e){out[k]='ERR '+e.message}}
 // 6 photo report, gallery photo share
 await grab('Photo report PDF',()=>photoReportPDF([Store.photos.tp1]));
 // 7 programme look-ahead PDF, project status PDF
 await grab('Programme PDF',async()=>{go('programme');await wait(500);await pgPDF()},15000);
 await grab('Project status PDF',()=>H.pdPDF());
 // 8 a file from Files
 try{const blob=new Blob(['%PDF-1.4 test file content for sharing check '.repeat(20)],{type:'application/pdf'});await Store.put('folders',{id:'fdT',name:'Drawings',parent:null,scope:'company',projectId:pid,at:Date.now()});await fUpload([new File([blob],'Drawing A101.pdf',{type:'application/pdf'})],'fdT');await wait(800);const f=Object.values(Store.files).find(x=>x.name==='Drawing A101.pdf');await grab('File from Files',()=>H.fShare({dataset:{id:f.id}}))}catch(e){out['File from Files']='ERR '+e.message}
 return out}
