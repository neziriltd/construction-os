// 3D & BIM 2: COBie workbook from an IFC model (checked against a hand-written IFC), BCF 2.1 issue export and import (round trip, no duplicates).
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,400);
try{const ifc=fs.readFileSync(__dirname+'/fx/cobie_test.ifc','utf8');
const C=await p.evaluate(async ifc=>{const M=await BIM2.cobieOpen(new TextEncoder().encode(ifc));try{const r=await BIM2.cobieBuild(M.api,M.mid,{by:'tester@example.com',on:'2026-12-20T09:00:00'});return r}finally{M.close()}},ifc);
const S=C.S,col=(sh,name)=>S[sh][0].indexOf(name),rows=sh=>S[sh].slice(1);
ck('COBie counts: 2 floors, 2 spaces, 2 types (wall type left out), 4 components',C.counts.floors===2&&C.counts.spaces===2&&C.counts.types===2&&C.counts.components===4,C.counts);
ck('Facility: building, project and site names, millimetres',rows('Facility')[0][0]==='Clinic Block A'&&rows('Facility')[0][col('Facility','ProjectName')]==='Riverside Clinic'&&rows('Facility')[0][col('Facility','SiteName')]==='Riverside Site'&&rows('Facility')[0][col('Facility','LinearUnits')]==='millimetres',rows('Facility')[0]);
ck('Floor: First Floor elevation 3600',rows('Floor').some(r=>r[0]==='First Floor'&&r[col('Floor','Elevation')]==='3600'),rows('Floor'));
ck('Space: G01 on Ground Floor, description Reception, net area 24.5',rows('Space').some(r=>r[0]==='G01'&&r[col('Space','FloorName')]==='Ground Floor'&&r[col('Space','Description')]==='Reception'&&r[col('Space','NetArea')]==='24.5'),rows('Space'));
ck('Type: pump with manufacturer, model and Uniclass category',rows('Type').some(r=>r[0]==='Circulating Pump CP1'&&r[col('Type','Manufacturer')]==='Acme Pumps'&&r[col('Type','ModelNumber')]==='CP-25-60'&&r[col('Type','Category')]==='Pr_65_53_59: Circulating pumps'&&r[col('Type','ExtObject')]==='IfcPumpType'),rows('Type'));
ck('Type: door type present, wall type left out',rows('Type').some(r=>r[0]==='Door Single 926x2040'&&r[col('Type','ExtObject')]==='IfcDoorType')&&!rows('Type').some(r=>/Wall/.test(r[0])),rows('Type').map(r=>r[0]));
ck('Component: D101 in space 101, tag and GlobalId',rows('Component').some(r=>r[0]==='Door D101'&&r[col('Component','Space')]==='101'&&r[col('Component','TypeName')]==='Door Single 926x2040'&&r[col('Component','TagNumber')]==='D101'&&r[col('Component','ExtIdentifier')]==='1H$7a8z0LBbvEkg1ZbUqEb'),rows('Component'));
ck('Attribute: pump manufacturer recorded',rows('Attribute').some(r=>r[0]==='Manufacturer'&&r[col('Attribute','RowName')]==='Pump P01'&&r[col('Attribute','Value')]==='Acme Pumps'),rows('Attribute'));
ck('Checks sheet flags the door type with no manufacturer',S.Checks.some(r=>/Door Single 926x2040 has no manufacturer/.test(r[1])),S.Checks);
ck('created by and on are filled',rows('Component').every(r=>r[1]==='tester@example.com'&&r[2]==='2026-12-20T09:00:00'));
// workbook download from the 3D models page
await p.evaluate(()=>go('bim'));await p.waitForTimeout(500);
ck('3D models page has BCF and COBie buttons',await p.evaluate(()=>['bimBcfOut','bimBcfPick','bimCobieList'].every(k=>document.querySelector('#main [data-act='+k+']'))));
// BCF export: two issues
await p.evaluate(()=>{const pid=(Store.c().projects||[])[0];const pr=pid&&pid.id;const cv=document.createElement('canvas');cv.width=40;cv.height=30;const g=cv.getContext('2d');g.fillStyle='#f00';g.fillRect(0,0,40,30);const ph=cv.toDataURL('image/jpeg',.8);
 Store.put('reg',{id:'iss1',type:'models',status:'Open',projectId:pr,createdAt:Date.parse('2026-12-01T10:00:00Z'),by:'Site Engineer',v:{title:'Clash: duct through beam B12',models:'Clinic.ifc',loc:'Level 1 grid C/4',notes:'Duct 600x400 hits beam'},bim:{gid:'2HuuGv8iH8cOdfC5VJ2sTe',cam:[10,5,20],tgt:[0,0,0]}});
 Store.put('reg',{id:'iss2',type:'models',status:'Resolved',projectId:pr,createdAt:Date.parse('2026-12-02T10:00:00Z'),by:'Designer',v:{title:'Door swing clashes with riser',photo:ph},bim:{gid:'0r3gA1j8X9cOWE0oYFvVSA'}})});await p.waitForTimeout(300);
const B=await p.evaluate(async()=>{const L=Object.values(Store.reg).filter(x=>x.type==='models');const blob=await BIM2.bcfBuild(L,'Riverside');const Z=await getJSZip();const z=await Z.loadAsync(blob);const files=Object.keys(z.files);
 const g1=BIM2.guidOf('iss1');const m1=await z.file(g1+'/markup.bcf').async('string');const v1=await z.file(g1+'/viewpoint.bcfv').async('string');const snap2=!!z.file(BIM2.guidOf('iss2')+'/snapshot.png');const ver=await z.file('bcf.version').async('string');
 window.__bcf=blob;return {files,m1,v1,snap2,ver,g1}});
ck('BCF zip has version file and a folder per issue',/VersionId="2.1"/.test(B.ver)&&B.files.filter(f=>/markup\.bcf$/.test(f)).length===2,B.files);
ck('BCF markup: title, type Clash, status, author',/<Title>Clash: duct through beam B12<\/Title>/.test(B.m1)&&/TopicType="Clash"/.test(B.m1)&&/TopicStatus="Open"/.test(B.m1)&&/<CreationAuthor>Site Engineer<\/CreationAuthor>/.test(B.m1),B.m1);
ck('BCF viewpoint: element GlobalId and camera (Z up)',/IfcGuid="2HuuGv8iH8cOdfC5VJ2sTe"/.test(B.v1)&&/<CameraViewPoint><X>10.0000<\/X><Y>-20.0000<\/Y><Z>5.0000<\/Z>/.test(B.v1),B.v1);
ck('BCF snapshot is a PNG',B.snap2);
ck('topic GUIDs are valid UUIDs',/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(B.g1),B.g1);
// BCF import of a file from other software, then again (no duplicates)
const ext=await p.evaluate(async()=>{const Z=await getJSZip();const z=new Z();z.file('bcf.version','<Version VersionId="2.1"/>');const g='11111111-2222-4333-8444-555555555555';
 z.folder(g).file('markup.bcf',`<?xml version="1.0"?><Markup><Topic Guid="${g}" TopicType="Request" TopicStatus="Closed"><Title>Confirm fire damper access</Title><CreationDate>2026-11-30T08:00:00Z</CreationDate><CreationAuthor>mep@consultant.example</CreationAuthor><AssignedTo>Contractor</AssignedTo><Description>Access panel needed</Description></Topic><Comment Guid="c1"><Date>2026-11-30T09:00:00Z</Date><Author>Architect</Author><Comment>Agreed, show on ceiling plan</Comment></Comment><Viewpoints Guid="v1"><Viewpoint>viewpoint.bcfv</Viewpoint><Snapshot>snapshot.png</Snapshot></Viewpoints></Markup>`);
 z.folder(g).file('viewpoint.bcfv','<VisualizationInfo Guid="v1"><Components><Selection><Component IfcGuid="3Vf_7fhs57Hhs3zq9rdbJz"/></Selection></Components></VisualizationInfo>');
 const blob=await z.generateAsync({type:'blob'});const before=Object.values(Store.reg).filter(x=>x.type==='models').length;const r1=await BIM2.bcfImport(blob,'consultant.bcfzip');const r2=await BIM2.bcfImport(blob,'consultant.bcfzip');
 const rt=await BIM2.bcfImport(window.__bcf,'ours.bcfzip');await new Promise(r=>setTimeout(r,300));const L=Object.values(Store.reg).filter(x=>x.type==='models');const x=L.find(i=>i.bim&&i.bim.bcf===g);return {before,after:L.length,r1,r2,rt,x}});
ck('BCF import adds the topic once',ext.r1.n===1&&ext.r2.n===0&&ext.r2.skip===1&&ext.after===ext.before+1,ext);
ck('re-importing our own BCF export adds nothing',ext.rt.n===0&&ext.rt.skip===2,ext.rt);
ck('imported issue: title, closed → Resolved, GlobalId, comment, assignee',ext.x&&ext.x.v.title==='Request: Confirm fire damper access'&&ext.x.status==='Resolved'&&ext.x.v.loc==='GlobalId 3Vf_7fhs57Hhs3zq9rdbJz'&&/Architect: Agreed/.test(ext.x.v.notes)&&ext.x.v.owner==='Contractor',ext.x);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
