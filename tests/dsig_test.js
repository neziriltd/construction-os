// PDF Tools › Certificate signature and Check signatures. Creates a personal certificate and imports a .p12, signs PDFs
// with both cross-reference styles, signs twice (incremental), detects tampering. With PYHANKO=1 every signed file is also
// validated by pyHanko (intact, valid, trusted against the test certificate, allowed changes only).
const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
(async()=>{const b=await chromium.launch();const R={};const errs=[];
const ck=(k,v,i)=>R[k]=v?'ok':'FAIL '+JSON.stringify(i===undefined?'':i).slice(0,700);
try{
 const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post('http://localhost:8796/api/login',{data:{login:'s@n.co.uk',password:'Secret123'}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});
 await p.goto('http://localhost:8796/');await p.waitForTimeout(7000);await p.evaluate(()=>{try{closeSheet()}catch(e){}});
 const revA=fs.readFileSync(__dirname+'/fx/revA.pdf').toString('base64');
 const T=await p.evaluate(async revA=>{const W=ms=>new Promise(r=>setTimeout(r,ms));go('pdftools');await W(400);
  const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));const tob64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
  const J=await getJsPDF();const jd=new J({unit:'pt',format:[500,400]});jd.text('Inspection record',40,60);const classic=new Uint8Array(jd.output('arraybuffer'));
  const xrefKind=u=>/\/Type\s*\/XRef/.test(new TextDecoder('latin1').decode(u))?'stream':'table';
  const load=async(name,u)=>{PT.files=[];PT.out=null;const dt=new DataTransfer();dt.items.add(new File([u],name,{type:'application/pdf'}));const inp=document.querySelector('#pt_in');inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));await W(1200)};
  const pick=async t=>{document.querySelector('[data-act=ptBack]')&&document.querySelector('[data-act=ptBack]').click();await W(200);document.querySelector(`[data-act=ptTool][data-t=${t}]`).click();await W(400)};
  // certificate via the buttons
  await pick('dsign');await load('revA.pdf',b64(revA));await W(600);document.querySelector('[data-act=dsNew]').click();await W(200);document.querySelector('#ds_n').value='Test Signer';document.querySelector('#ds_o').value='Test Builders Ltd';await H.dsNewGo();await W(800);
  const certs=await DSIGX.list();const opts=[...document.querySelectorAll('#ds_cert option')].map(o=>o.textContent);
  const keyExportable=certs[0]&&certs[0].key&&certs[0].key.extractable;
  // sign: xref-stream PDF and classic-table PDF, through the tool
  const signTool=async(name,u,reason)=>{await pick('dsign');await load(name,u);document.querySelector('[data-pto=reason]').value=reason;await H.ptRun();await W(800);const o=(PT.out||[])[0];return o?{name:o.name,u:new Uint8Array(await o.blob.arrayBuffer())}:null};
  const s1=await signTool('revA.pdf',b64(revA),'Checked');const s2=await signTool('record.pdf',classic,'Approved');
  const s3=await signTool('revA-signed.pdf',s1.u,'Approved for construction'); // second signature on top
  const v1=await DSIGX.verify(s1.u.buffer),v2=await DSIGX.verify(s2.u.buffer),v3=await DSIGX.verify(s3.u.buffer);
  const origKept=(()=>{const o=b64(revA);return o.every((x,i)=>s1.u[i]===x)})();
  const tam=s3.u.slice();const at=200;tam[at]=tam[at]===0x41?0x42:0x41;const vt=await DSIGX.verify(tam.buffer);
  // Check signatures tool
  await pick('vsign');await load('revA-signed-signed.pdf',s3.u);await H.ptRun();await W(600);const panel=document.querySelector('#pt_drop').parentElement.innerText;const rep=(PT.out||[]).map(o=>o.name);
  // import a .p12 made with forge
  const F=await loadLib('forge.min.js',()=>window.forge);const kp=F.pki.rsa.generateKeyPair({bits:2048,e:0x10001});const cert=F.pki.createCertificate();cert.publicKey=kp.publicKey;cert.serialNumber='0a1b2c';cert.validity.notBefore=new Date(Date.now()-864e5);cert.validity.notAfter=new Date(Date.now()+864e5*365);
  const at2=[{name:'commonName',value:'Imported Engineer'},{name:'organizationName',value:'CA Test'}];cert.setSubject(at2);cert.setIssuer(at2);cert.sign(kp.privateKey,F.md.sha256.create());
  const p12=F.asn1.toDer(F.pkcs12.toPkcs12Asn1(kp.privateKey,[cert],'pw-1234',{algorithm:'3des'})).getBytes();const p12u=Uint8Array.from(p12,c=>c.charCodeAt(0));
  let wrong='';try{await DSIGX.importP12(p12u.buffer,'nope')}catch(e){wrong=e.message}
  const imp=await DSIGX.importP12(p12u.buffer,'pw-1234');const si=await DSIGX.sign(b64(revA).buffer,imp.id,{reason:'Design check',corner:'tl'});const vi=await DSIGX.verify(si.bytes.buffer);
  const pems={personal:certs[0].certs[0],imported:imp.certs[0]};
  return {n:certs.length,opts,keyExportable,k1:xrefKind(b64(revA)),k2:xrefKind(classic),s1n:s1.name,v1,v2,v3,origKept,vt,panel,rep,wrong,vi,files:{s1:tob64(s1.u),s2:tob64(s2.u),s3:tob64(s3.u),si:tob64(si.bytes)},pems}},revA);
 const good=v=>v.length&&v.every(r=>r.ok&&r.intact&&!r.err);
 ck('➕ Create my certificate makes a certificate whose key cannot be exported',T.n===1&&T.opts.some(o=>/Test Signer · Test Builders Ltd – personal, this device/.test(o))&&T.keyExportable===false,{n:T.n,opts:T.opts,exp:T.keyExportable});
 ck('signs a PDF with a compressed cross-reference (stream) – valid and covers the whole file',T.k1==='stream'&&T.s1n==='revA-signed.pdf'&&good(T.v1)&&T.v1.length===1&&T.v1[0].whole&&T.v1[0].who==='Test Signer'&&T.v1[0].reason==='Checked',T.v1);
 ck('signs a PDF with a classic cross-reference table – valid',T.k2==='table'&&good(T.v2)&&T.v2[0].reason==='Approved',T.v2);
 ck('the original bytes are kept unchanged at the start of the signed file',T.origKept);
 ck('a second signature keeps the first one valid (incremental update)',T.v3.length===2&&good(T.v3)&&!T.v3[0].whole&&T.v3[1].whole&&T.v3[1].reason==='Approved for construction',T.v3);
 ck('changing one byte of a signed file is caught',T.vt.length===2&&T.vt.every(r=>!r.intact),T.vt);
 ck('Check signatures lists both signatures with status and gives a report',/Signature 1 – Test Signer/.test(T.panel)&&/Signature 2/.test(T.panel)&&/Valid – the document has not changed since this signature/.test(T.panel)&&/more was added later/.test(T.panel)&&T.rep[0]==='revA-signed-signed-signatures.txt',T.panel.slice(0,500));
 ck('importing a .p12 with the wrong password says so',/Wrong password/.test(T.wrong),T.wrong);
 ck('an imported .p12 certificate signs and verifies',good(T.vi)&&T.vi[0].who==='Imported Engineer'&&T.vi[0].org==='CA Test',T.vi);
 if(process.env.PYHANKO){const dir=__dirname+'/out-dsig';fs.mkdirSync(dir,{recursive:true});for(const [k,v] of Object.entries(T.files))fs.writeFileSync(dir+'/'+k+'.pdf',Buffer.from(v,'base64'));for(const [k,v] of Object.entries(T.pems))fs.writeFileSync(dir+'/'+k+'.pem',v);
  const py=`import sys,json
from pyhanko.pdf_utils.reader import PdfFileReader
from pyhanko.sign.validation import validate_pdf_signature
from pyhanko_certvalidator import ValidationContext
from pyhanko.keys import load_cert_from_pemder
d=sys.argv[1];out={}
for f,c in [('s1','personal'),('s2','personal'),('s3','personal'),('si','imported')]:
  vc=ValidationContext(trust_roots=[load_cert_from_pemder(d+'/'+c+'.pem')])
  r=PdfFileReader(open(d+'/'+f+'.pdf','rb'),strict=True)
  res=[]
  for s in r.embedded_signatures:
    st=validate_pdf_signature(s,vc)
    res.append([st.intact,st.valid,st.trusted,str(st.coverage).split('.')[-1],str(getattr(st,'modification_level','')).split('.')[-1]])
  out[f]=res
print(json.dumps(out))`;
  let o='';try{o=execFileSync('python3',['-c',py,dir],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:120000})}catch(e){o='ERR '+String(e.stderr||e).slice(-400)}let P={};try{P=JSON.parse(o)}catch(e){}
  const allOK=['s1','s2','s3','si'].every(k=>(P[k]||[]).length&&(P[k]||[]).every(r=>r[0]&&r[1]&&r[2]));
  ck('pyHanko validator: every signature intact, valid and trusted against its certificate',allOK&&P.s3.length===2,o.slice(0,600));
  ck('pyHanko: the second signature is an allowed change to the first signed version',P.s3&&P.s3[0][3]==='ENTIRE_REVISION'&&/FORM_FILLING|LTA_UPDATES|NONE/.test(P.s3[0][4])&&P.s3[1][3]==='ENTIRE_FILE',P.s3);
  fs.rmSync(dir,{recursive:true,force:true})}
}catch(e){R.EXC=String(e.stack||e).slice(0,500)}R.errs=errs;console.log(JSON.stringify(R,null,1));await b.close()})();
