// CAD 3D modelling: extrude, revolve, sweep, loft, primitives, surfaces, booleans (union / subtract / intersect) checked by volume,
// 3D move / rotate / scale / mirror, materials and mass, plan and vertical sections written into the drawing, STL / OBJ / GLB export
// read back, import, workspace opens, undo.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});const R={};
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,500);const near=(a,b,t)=>Math.abs(a-b)<=t;
try{
await p.evaluate(async()=>{window.__dl=[];download=function(n,blob){window.__dl.push({n,blob})};const ents=[{t:'p',p:[0,0,2000,0,2000,1000,0,1000],cl:1,ly:'0'},{t:'c',c:[5000,0],r:500,ly:'0'},{t:'l',a:[0,3000,0,6000],ly:'0'},{t:'p',p:[0,3000,1000,3000,1000,4000,0,4000],cl:1,ly:'0'},{t:'p',p:[10000,0,14000,0,14000,3000],ly:'0'}];
 const id=await ofCreate('cad',{title:'Model',data:{cad:{ents,layers:[{n:'0',c:'#fff',on:true}],grid:1000}},noOpen:true});CADX.C.id=id;CADX.C.loaded=null;go('cad');await new Promise(r=>setTimeout(r,1500));await CAD3D.get3()});
const V=await p.evaluate(async()=>{const {T}=await CAD3D.get3();const m=s=>CAD3D.massOf(T,s);const P=e=>{const o=[];for(let i=0;i<e.p.length;i+=2)o.push([e.p[i],e.p[i+1]]);return o};const E=CADX.W.ents;
 const ex=m({k:'extrude',pts:P(E[0]),h:3000,z:0,mat:'concrete'});const cyl=m({k:'cyl',x:0,y:0,z:0,r:500,h:1000});const box=m({k:'box',x:0,y:0,z:0,w:1000,d:2000,h:500,mat:'steel'});const sph=m({k:'sph',x:0,y:0,z:0,r:1000});
 const rv=m({k:'revolve',pts:P(E[3]).map(q=>[q[0],q[1]]),closed:true,ax:[[0,3000],[0,6000]],ang:360});
 const lo=m({k:'loft',profs:[{pts:[[0,0],[1000,0],[1000,1000],[0,1000]],z:0},{pts:[[0,0],[1000,0],[1000,1000],[0,1000]],z:2000}]});
 const sw=m({k:'sweep',pts:[[-100,-100],[100,-100],[100,100],[-100,100]],path:[[0,0],[4000,0]],z:0});
 const cone=m({k:'cone',x:0,y:0,z:0,r:1000,r2:0,h:3000});const surf=m({k:'psurf',pts:[[0,0],[1000,0],[1000,1000],[0,1000]],z:0});
 return {ex:ex.vol_m3,exMass:ex.mass_kg,cyl:cyl.vol_m3,box:box.mass_kg,sph:sph.vol_m3,rv:rv.vol_m3,lo:lo.vol_m3,sw:sw.vol_m3,cone:cone.vol_m3,surf:surf,exC:ex.centroid}});
ck('extrude 2 × 1 × 3 m = 6 m³, 14 400 kg concrete, centroid at the middle',near(V.ex,6,1e-6)&&near(V.exMass,14400,1e-3)&&near(V.exC[2],1500,1e-3),V);
ck('box 0.5 × 1 × 2 m steel = 7850 kg',near(V.box,7850,1e-3),V);
ck('cylinder r 0.5 × 1 m ≈ 0.785 m³ (64 sides)',near(V.cyl,Math.PI*0.25,0.002),V);
ck('sphere r 1 m ≈ 4.19 m³',near(V.sph,4/3*Math.PI,0.03),V);
ck('revolve 1 × 1 m square about an edge = cylinder r 1 m h 1 m ≈ 3.14 m³',near(V.rv,Math.PI,0.01),V);
ck('loft between equal squares 2 m apart = 2 m³',near(V.lo,2,0.001),V);
ck('sweep 0.2 m square along 4 m = 0.16 m³',near(V.sw,0.16,1e-4),V);
ck('cone r 1 m h 3 m ≈ 3.14 m³',near(V.cone,Math.PI,0.01),V);
ck('surface has area but no volume',V.surf.surf&&V.surf.vol_m3===0&&near(V.surf.area_m2,1,1e-6),V.surf);
// commands from selection + workspace
const W1=await p.evaluate(async()=>{CADX.C.sel=new Set([0]);CADX.runCmd('extrude');await new Promise(r=>setTimeout(r,200));document.querySelector('.m3_in[data-k=h]').value='3000';H.m3Ok();await new Promise(r=>setTimeout(r,1500));
 const ok3=!!document.querySelector('#m3 canvas');const S=CAD3D.sols();CADX.C.sel=new Set([2,3]);CADX.runCmd('revolve');await new Promise(r=>setTimeout(r,200));H.m3Ok();await new Promise(r=>setTimeout(r,500));
 CADX.C.sel=new Set([1,4]);CADX.runCmd('sweep');await new Promise(r=>setTimeout(r,200));H.m3Ok();await new Promise(r=>setTimeout(r,500));
 return {n:CAD3D.sols().length,kinds:CAD3D.sols().map(s=>s.k),ok3,list:document.querySelectorAll('#m3_list .item').length}});
ck('EXTRUDE, REVOLVE and SWEEP from selected 2D objects add solids',W1.n===3&&W1.kinds.join()==='extrude,revolve,sweep',W1);
ck('3D workspace opens with the solids listed',W1.ok3&&W1.list===3,W1);
// booleans by volume
const B=await p.evaluate(async()=>{const {T}=await CAD3D.get3();const add=CAD3D.addSolid;CAD3D.sols().length=0;
 const a=add({n:'A',k:'box',x:0,y:0,z:0,w:2000,d:2000,h:2000});const b2=add({n:'B',k:'box',x:1000,y:0,z:0,w:2000,d:2000,h:2000});const r={};
 const u=await CAD3D.s3Bool([a.id,b2.id],'union');r.u=CAD3D.massOf(T,u).vol_m3;CAD3D.M3.undo.length&&H.m3Undo();
 const s=await CAD3D.s3Bool([CAD3D.sols()[0].id,CAD3D.sols()[1].id],'subtract');r.s=CAD3D.massOf(T,s).vol_m3;H.m3Undo();
 const i=await CAD3D.s3Bool([CAD3D.sols()[0].id,CAD3D.sols()[1].id],'intersect');r.i=CAD3D.massOf(T,i).vol_m3;r.after=CAD3D.sols().length;H.m3Undo();r.undone=CAD3D.sols().length;return r});
ck('UNION of two 8 m³ boxes overlapping by 4 m³ = 12 m³',near(B.u,12,0.01),B);ck('SUBTRACT leaves 4 m³',near(B.s,4,0.01),B);ck('INTERSECT keeps 4 m³ and replaces the two inputs',near(B.i,4,0.01)&&B.after===1,B);ck('3D Undo brings the inputs back',B.undone===2,B);
// transforms
const X=await p.evaluate(async()=>{const {T}=await CAD3D.get3();CAD3D.sols().length=0;const s=CAD3D.addSolid({n:'C',k:'box',x:0,y:0,z:0,w:1000,d:1000,h:1000});CAD3D.M3.sel=[s.id];
 CADX.runCmd('3dmove');await new Promise(r=>setTimeout(r,150));document.querySelector('.m3_in').value='1000,0,500';H.m3Ok();const m1=CAD3D.massOf(T,s);
 CADX.runCmd('3dscale');await new Promise(r=>setTimeout(r,150));document.querySelector('.m3_in[data-k=k]').value='2';H.m3Ok();const m2=CAD3D.massOf(T,CAD3D.sols()[0]);
 CADX.runCmd('3drotate');await new Promise(r=>setTimeout(r,150));document.querySelector('.m3_in[data-k=r]').value='0,0,90';H.m3Ok();const m3=CAD3D.massOf(T,CAD3D.sols()[0]);
 CADX.runCmd('mirror3d');await new Promise(r=>setTimeout(r,150));document.querySelector('.m3_in[data-k=ax]').value='x';document.querySelector('.m3_in[data-k=at]').value='0';H.m3Ok();await new Promise(r=>setTimeout(r,400));const mm=CAD3D.massOf(T,CAD3D.sols()[1]);
 return {c1:m1.centroid,v2:m2.vol_m3,c3:m3.centroid,v3:m3.vol_m3,mv:mm.vol_m3,mc:mm.centroid,n:CAD3D.sols().length}});
ck('3DMOVE moves the centroid to 1500, 500, 1000',near(X.c1[0],1500,1)&&near(X.c1[1],500,1)&&near(X.c1[2],1000,1),X);
ck('3DSCALE ×2 makes 8 m³',near(X.v2,8,0.001),X);ck('3DROTATE keeps the volume',near(X.v3,8,0.001),X);
ck('MIRROR3D copies with the same volume on the other side',X.n===2&&near(X.mv,8,0.001)&&Math.sign(X.mc[0])===-Math.sign(X.c3[0]),X);
// materials & massprop sheet
const M=await p.evaluate(async()=>{CAD3D.M3.sel=[CAD3D.sols()[0].id];H.m3Mat({dataset:{k:'timber'}});const R=await CADX.RUN.massprop();const t=document.body.innerText;closeSheet();return {mat:CAD3D.sols()[0].mat,kg:R[0].m.mass_kg,t:/Mass properties/.test(t)}});
ck('timber 8 m³ = 4000 kg in MASSPROP',M.mat==='timber'&&near(M.kg,4000,0.1)&&M.t,M);
// sections
const S=await p.evaluate(async()=>{CAD3D.sols().length=0;CAD3D.addSolid({n:'D',k:'box',x:0,y:0,z:0,w:2000,d:1000,h:3000});const n0=CADX.W.ents.length;const a=await CAD3D.s3Section({k:'plan',z:1500});const L=CADX.W.ents.slice(n0);const xs=L.flatMap(e=>[e.a[0],e.a[2]]),ys=L.flatMap(e=>[e.a[1],e.a[3]]);
 const n1=CADX.W.ents.length;const v=await CAD3D.s3Section({k:'vert',a:[-1000,500],b:[3000,500],at:[0,-5000]});const V=CADX.W.ents.slice(n1);const vy=V.flatMap(e=>[e.a[1],e.a[3]]),vx=V.flatMap(e=>[e.a[0],e.a[2]]);
 return {a,plan:[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],ly:L[0].ly,v,vert:[Math.min(...vx),Math.max(...vx),Math.min(...vy),Math.max(...vy)],lyr:CADX.W.layers.some(l=>/^Section plan/.test(l.n))}});
ck('plan section at 1.5 m outlines the 2 × 1 m box on its own layer',S.a>0&&JSON.stringify(S.plan)==='[0,2000,0,1000]'&&S.lyr,S);
ck('vertical section is drawn at its insertion point: 2 m wide, 3 m high',S.v>0&&near(S.vert[0],1000,0.5)&&near(S.vert[1],3000,0.5)&&near(S.vert[2],-5000,0.5)&&near(S.vert[3],-2000,0.5),S);
// export and read back
const E=await p.evaluate(async()=>{const {A}=await CAD3D.get3();window.__dl=[];await CAD3D.s3Export('stl');await CAD3D.s3Export('obj');await CAD3D.s3Export('glb');const [s,o,g]=window.__dl;
 const sg=new A.STLLoader().parse(await s.blob.arrayBuffer());const og=new A.OBJLoader().parse(await o.blob.text());const gg=await new Promise((r,j)=>new A.GLTFLoader().parse(g.blob.arrayBuffer?undefined:null,'',r,j)).catch(()=>null);
 const gb=await g.blob.arrayBuffer();const magic=new TextDecoder().decode(new Uint8Array(gb,0,4));sg.computeBoundingBox();const b=sg.boundingBox;
 return {names:window.__dl.map(x=>x.n),stlTris:sg.attributes.position.count/3,size:[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map(v=>Math.round(v*1000)/1000),objMeshes:og.children.length,magic}});
ck('STL, OBJ and GLB exported',E.names.join()==='Model.stl,Model.obj,Model.glb'&&E.magic==='glTF'&&E.objMeshes===1,E);
ck('STL reads back as the 2 × 3 × 1 m box in metres (Y up)',E.stlTris===12&&JSON.stringify(E.size)==='[2,3,1]',E);
const I=await p.evaluate(async()=>{const g=window.__dl[0].blob;const f=new File([g],'Imported.stl');const n0=CAD3D.sols().length;const s=await CAD3D.s3Import(f);const {T}=await CAD3D.get3();return {n:CAD3D.sols().length-n0,k:s.k,v:CAD3D.massOf(T,s).vol_m3}});
ck('IMPORT3D brings a mesh back in',I.n===1&&I.k==='mesh'&&I.v>0,I);
const fs=require('fs');const stp=fs.readFileSync(__dirname+'/fx/cube-mm.step','latin1'),igs=fs.readFileSync(__dirname+'/fx/cube10.igs','latin1');
const OC=await p.evaluate(async([stp,igs])=>{const {T}=await CAD3D.get3();const toF=(t,n)=>new File([Uint8Array.from(t,c=>c.charCodeAt(0))],n);const n0=CAD3D.sols().length;const a=await CAD3D.s3Import(toF(stp,'cube-mm.step'));const b=await CAD3D.s3Import(toF(igs,'cube10.igs'));
 const ma=CAD3D.massOf(T,a),mb=CAD3D.massOf(T,b);return {n:CAD3D.sols().length-n0,va:ma.vol_m3*1e9,vb:mb.vol_m3*1e9,bba:ma.bbox,k:a.k}},[stp,igs]);
ck('STEP and IGES import through OpenCascade as solids with the right size',OC.n===2&&OC.k==='mesh'&&OC.vb>999&&OC.vb<1001&&OC.va>0,OC);
const Z=await p.evaluate(async()=>{H.m3Close();await new Promise(r=>setTimeout(r,2000));return {closed:!document.querySelector('#m3'),saved:(Store.office[CADX.C.id].cad.solids||[]).length}});
ck('closing the workspace returns to 2D; solids saved with the drawing',Z.closed&&Z.saved>=2,Z);
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
