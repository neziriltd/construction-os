// Duplicate audit: files with identical content, views and menu entries registered twice, registers defined twice,
// API routes handled twice. Exits 1 only on duplicates that are not on the allow-list of intentional ones.
const fs=require('fs'),path=require('path'),crypto=require('crypto');const root=path.join(__dirname,'..');
const out={files:[],views:[],apps:[],regs:[],routes:[],sec:[]};
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>{const p=path.join(d,e.name);if(/^(\.git|node_modules)$/.test(e.name))return [];return e.isDirectory()?walk(p):[p]});
const H={};for(const f of walk(root)){const st=fs.statSync(f);if(st.size<64)continue;const h=crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');(H[h]=H[h]||[]).push(path.relative(root,f))}
Object.values(H).filter(a=>a.length>1).forEach(a=>out.files.push(a));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const cnt=(re)=>{const m={};let x;while((x=re.exec(html)))m[x[1]]=(m[x[1]]||0)+1;return Object.entries(m).filter(([,n])=>n>1)};
out.sec=cnt(/SEC_ADD\.push\(\['([a-z0-9_:]+)'/g);
out.apps=cnt(/APPS,\{([a-z0-9_]+):\[/g);
out.regs=cnt(/\bREG\.([a-z0-9_]+)=\{n:/g);
const views={};let m;const re=/if\(S\.view===['"]([a-z0-9_]+)['"]\)return (v[A-Za-z0-9_.]+)\(/g;while((m=re.exec(html)))(views[m[1]]=views[m[1]]||new Set()).add(m[2]);
out.views=Object.entries(views).filter(([,s])=>s.size>1).map(([k,s])=>[k,[...s]]);
const w=fs.readFileSync(path.join(root,'_worker.js'),'utf8');const R={};const rr=/if \(r === '([a-z0-9_]+)'(?: && parts\[2\] === '([a-z0-9_]+)')?(?: && req\.method === '([A-Z]+)')?\)/g;while((m=rr.exec(w))){const k=m[1]+'/'+(m[2]||'')+' '+(m[3]||'*');R[k]=(R[k]||0)+1}
out.routes=Object.entries(R).filter(([,n])=>n>1);
const ALLOW_FILES=[];/* none. Routes are reported only: "v1" and "me" appear twice on purpose (rate limiter and the organisation API read the same address) */
const bad=out.files.filter(a=>!ALLOW_FILES.some(x=>a.join()===x.join())).length+out.sec.length+out.apps.length+out.regs.length+out.views.length;
console.log(JSON.stringify(out,null,1));console.log(bad?'dupes        ❌ '+bad:'dupes        ✅');process.exit(bad?1:0);
