// CAD coordinates, georeferencing, GIS & survey: proj4 national grids (exact origin values), OSTN15 for Great Britain, round trips,
// calibration from two points, UCS typed points / relative / polar, GeoJSON export and import, Shapefile reading, survey import with
// line codes, setting-out table, map sheet.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(async()=>{window.__dl=[];download=function(n,blob){window.__dl.push({n,blob})};const id=await ofCreate('cad',{title:'Site',data:{cad:{ents:[],layers:[{n:'0',c:'#fff',on:true}],grid:1000}},noOpen:true});CADX.C.id=id;CADX.C.loaded=null;go('cad');await new Promise(r=>setTimeout(r,1500))});
const P=await p.evaluate(async()=>{const G=CADGEO;const o={};o.l93=await G.ll2g('EPSG:2154',3,46.5);o.utm=await G.ll2g('EPSG:32630',-3,0);o.alb=await G.ll2g('EPSG:6870',20,41);o.albBack=await G.g2ll('EPSG:6870',o.alb[0],o.alb[1]);
 o.bngBack=await G.g2ll('EPSG:27700',651409.903,313177.270);o.bng=await G.ll2g('EPSG:27700',o.bngBack[0],o.bngBack[1]);o.lon=await G.ll2g('EPSG:27700',-0.1276,51.5072);o.itm=await G.ll2g('EPSG:2157',-8,53.5);o.conv=await G.convert('EPSG:2154','WGS84',700000,6600000);return o});
ck('Lambert-93 origin 46.5°N 3°E = 700000, 6600000',near(P.l93[0],700000,0.001)&&near(P.l93[1],6600000,0.001),P.l93);
ck('UTM 30N at 0°N 3°W = 500000, 0',near(P.utm[0],500000,0.001)&&near(P.utm[1],0,0.001),P.utm);
ck('Irish TM origin = 600000, 750000',near(P.itm[0],600000,0.001)&&near(P.itm[1],750000,0.001),P.itm);
ck('Albania TM 2010: central meridian gives E 500000 and converts back',near(P.alb[0],500000,0.001)&&near(P.albBack[0],20,1e-8)&&near(P.albBack[1],41,1e-8),P);
ck('British National Grid via OSTN15: exact round trip, and central London lands near 530000, 180000',near(P.bng[0],651409.903,0.001)&&near(P.bng[1],313177.270,0.001)&&near(P.lon[0],530000,500)&&near(P.lon[1],180000,500),P);
ck('COORDCONV converts grid to WGS84',near(P.conv[0],46.5,1e-9)&&near(P.conv[1],3,1e-9),P.conv);
const K=await p.evaluate(()=>{const g=CADGEO.geoCalib([0,0],[1000,2000],[10000,0],[1000,2010],'EPSG:27700');const a=CADGEO.d2g(10000,0,g),b=CADGEO.g2d(1000,2010,g);return {g,a,b}});
ck('calibration from two points: 90° rotation, 1 mm = 1 mm, round trip',near(K.g.rot,90,1e-9)&&near(K.g.k,0.001,1e-12)&&near(K.a[0],1000,1e-6)&&near(K.a[1],2010,1e-6)&&near(K.b[0],10000,1e-6)&&near(K.b[1],0,1e-6),K);
// UCS
const U=await p.evaluate(async()=>{CADX.W.ucs={on:true,o:[1000,1000],a:90,n:'Grid A'};const T=CADX.typed;T('line');T('0,0');T('1000,0');CADX.finish();const L1=CADX.W.ents[CADX.W.ents.length-1];T('line');T('0,0');T('@0,500');CADX.finish();const L2=CADX.W.ents[CADX.W.ents.length-1];
 CADX.runCmd('ucs');await new Promise(r=>setTimeout(r,200));const t=document.body.innerText;H.ucsWorld();T('line');T('0,0');T('100,0');CADX.finish();const L3=CADX.W.ents[CADX.W.ents.length-1];return {a:L1.a,b:L2.a,c:L3.a,sheet:/Grid A/.test(t)}});
ck('UCS: typed points follow the UCS origin and angle',JSON.stringify(U.a.map(Math.round))==='[1000,1000,1000,2000]',U);
ck('UCS: @relative directions are rotated too',near(U.b[2],500,1e-6)&&near(U.b[3],1000,1e-6),U);
ck('back to World: typed points are world points again',JSON.stringify(U.c)==='[0,0,100,0]'&&U.sheet,U);
// GeoJSON round trip
const J=await p.evaluate(async()=>{const W=CADX.W;W.geo={crs:'EPSG:27700',bx:0,by:0,E:530000,N:180000,rot:0,k:.001};W.ents=[{t:'p',p:[0,0,10000,0,10000,10000,0,10000],cl:1,ly:'Site boundary'},{t:'pt',c:[5000,5000],z:12.3,ly:'0'}];window.__dl=[];const n=await CADGEO.geoExport();const f=window.__dl[0];const j=JSON.parse(await f.blob.text());
 W.ents=[];const back=await CADGEO.geoImport([new File([JSON.stringify(j)],'site.geojson')]);const poly=W.ents.find(e=>e.t==='p');return {n,name:f.n,types:j.features.map(x=>x.geometry.type).join(),c0:j.features[0].geometry.coordinates[0][0],back,poly:poly&&poly.p,cl:poly&&poly.cl}});
ck('GEOEXPORT writes GeoJSON in WGS84 (polygon + point with level)',J.n===2&&J.name==='Site.geojson'&&J.types==='Polygon,Point'&&near(J.c0[0],-0.1,0.05)&&near(J.c0[1],51.5,0.05),J);
ck('GEOIMPORT brings it back to the same drawing coordinates (within 1 mm)',J.back===2&&J.cl===1&&J.poly.every((v,i)=>near(v,[0,0,10000,0,10000,10000,0,10000][i],1)),J);
// Shapefile: one polyline in grid metres
const S=await p.evaluate(async()=>{const pts=[[530001,180001],[530003,180001],[530003,180004]];const n=pts.length;const content=4+32+4+4+4+16*n;const buf=new ArrayBuffer(100+8+content);const v=new DataView(buf);v.setInt32(0,9994);v.setInt32(24,(100+8+content)/2);v.setInt32(28,1000,true);v.setInt32(32,3,true);
 let o=100;v.setInt32(o,1);v.setInt32(o+4,content/2);v.setInt32(o+8,3,true);v.setInt32(o+44,1,true);v.setInt32(o+48,n,true);v.setInt32(o+52,0,true);pts.forEach((q,i)=>{v.setFloat64(o+56+i*16,q[0],true);v.setFloat64(o+64+i*16,q[1],true)});
 const F=CADGEO.shpParse(buf,null);CADX.W.ents=[];const k=await CADGEO.geoImport([new File([buf],'pipes.shp')]);const e=CADX.W.ents.find(x=>x.t==='p');return {F:F.length,type:F[0].type,k,p:e&&e.p}});
ck('Shapefile polyline read and placed through the georeference (grid metres → mm)',S.F===1&&S.type==='LineString'&&S.k===1&&JSON.stringify(S.p)==='[1000,1000,3000,1000,3000,4000]',S);
// survey
const V=await p.evaluate(async()=>{CADX.W.ents=[];const txt='P,E,N,Z,CODE\n1,530000,180000,12.450,KERB\n2,530010,180000,12.430,KERB\n3,530010,180010,12.400,KERB\n4,530005,180005,12.900,TREE\n';const P=CADGEO.surveyParse(txt);const r=CADGEO.surveyAdd(P,['KERB'],250);const W=CADX.W;
 const kerb=W.ents.find(e=>e.ly==='Survey KERB');const lbl=W.ents.find(e=>e.t==='t'&&/^1 /.test(e.s));const sp=CADGEO.surveyParse('1 530000 180000 12.45 KERB\n2 530010 180000 12.43 KERB');
 const csv=CADGEO.surveyCSV(W.ents.filter(e=>e.t==='pt'));return {n:P.length,r,kerb:kerb&&kerb.p,lbl:lbl&&lbl.s,sp:sp.length&&sp[1].code,csv}});
ck('SURVEYIN: 4 points with levels, KERB joined into one line string',V.n===4&&V.r.pts===4&&V.r.lines===1&&JSON.stringify(V.kerb)==='[0,0,10000,0,10000,10000]',V);
ck('labels show point number and level; space-separated files work',V.lbl==='1 12.450'&&V.sp==='KERB',V);
ck('SURVEYOUT setting-out table gives grid coordinates and levels',/^Point,Easting,Northing,Level,Code\r\n1,530000,180000,12.45,KERB/.test(V.csv),V.csv.slice(0,120));
const M=await p.evaluate(async()=>{CADX.runCmd('georef');await new Promise(r=>setTimeout(r,500));const t=document.body.innerText;closeSheet();return /British National Grid/.test(t)&&/base point is at 51\.5/.test(t)});
ck('GEOREF shows the system and where the base point is',M);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
