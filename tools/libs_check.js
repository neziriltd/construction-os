#!/usr/bin/env node
/* Library update check for Construction-OS.
   node tools/libs_check.js            – every bundled file must match its recorded fingerprint, and sw.js must use the recorded
                                         library cache name (so a changed library always reaches devices). Exit 1 if not.
   node tools/libs_check.js --record   – record the current fingerprints (after upgrading a library on purpose).
   node tools/libs_check.js --latest   – also look up the newest published version of each library and print a Markdown
                                         report (used by the monthly update check, which opens an issue). */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), https = require('https');
const root = path.join(__dirname, '..'), mf = path.join(__dirname, 'libs.json');
const M = JSON.parse(fs.readFileSync(mf, 'utf8'));
const fp = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'libs', f))).digest('hex').slice(0, 16);
const arg = process.argv.slice(2);
if (arg.includes('--record')) { M.fingerprints = {}; M.libs.forEach(l => { M.fingerprints[l.file] = fp(l.file) }); fs.writeFileSync(mf, JSON.stringify(M, null, 2) + '\n'); console.log('Recorded', M.libs.length, 'fingerprints'); process.exit(0) }
const problems = [];
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), m = sw.match(/LIBS\s*=\s*'([^']+)'/);
if (!m || m[1] !== M.cache) problems.push(`sw.js uses library cache "${m && m[1]}" but tools/libs.json records "${M.cache}" – change both together`);
M.libs.forEach(l => { if (!fs.existsSync(path.join(root, 'libs', l.file))) { problems.push('missing libs/' + l.file); return }
  const h = fp(l.file); if (M.fingerprints[l.file] !== h) problems.push(`libs/${l.file} changed (fingerprint ${h}, recorded ${M.fingerprints[l.file] || 'none'}) – record its version, run --record and change LIBS in sw.js`) });
/* every PDF must be opened with isEvalSupported:false while pdf.js is below 4.2.67 (CVE-2024-4367) */
{ const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'); const calls = html.match(/getDocument\(\{[^{}]{0,300}\}/g) || [];
  const bad = calls.filter(c => !/isEvalSupported:false/.test(c)); if (bad.length) problems.push(bad.length + ' PDF open(s) in index.html without isEvalSupported:false: ' + bad[0].slice(0, 80)) }
const get = u => new Promise(r => https.get(u, { headers: { accept: 'application/json' } }, res => { let d = ''; res.on('data', c => d += c); res.on('end', () => { try { r(JSON.parse(d)) } catch (e) { r(null) } }) }).on('error', () => r(null)));
const major = v => +(String(v).split('.')[0] === '0' ? String(v).split('.')[1] : String(v).split('.')[0]);
(async () => {
  if (arg.includes('--latest')) {
    const seen = new Map(); for (const l of M.libs) if (l.package && !seen.has(l.package)) seen.set(l.package, l);
    const rows = []; let behind = 0;
    for (const [pkg, l] of seen) { const j = await get('https://registry.npmjs.org/' + encodeURIComponent(pkg) + '/latest'); const latest = j && j.version || '?';
      let state = 'up to date'; if (!l.version) state = 'version not recorded – confirm and record'; else if (latest === '?') state = 'could not check'; else if (latest !== l.version) { state = major(latest) > major(l.version) ? 'MAJOR update available' : 'update available'; behind++ }
      rows.push(`| ${pkg} | ${l.version || '–'} | ${latest} | ${state} | ${l.note || ''} |`) }
    console.log(`# Library update check – ${new Date().toISOString().slice(0, 10)}\n\n${behind} of ${seen.size} libraries have a newer release.\n\n| Library | Bundled | Newest | State | Note |\n|---|---|---|---|---|\n${rows.join('\n')}\n\n` +
      `To upgrade one: replace the file in libs/, record its version in tools/libs.json, run \`node tools/libs_check.js --record\`, change LIBS in sw.js, run the checks, push to staging.`) }
  if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
  if (!arg.includes('--latest')) console.log('Libraries OK:', M.libs.length, 'files match their fingerprints; cache', M.cache);
})();
