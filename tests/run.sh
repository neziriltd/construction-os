#!/bin/bash
# Runs each named test on a fresh server. Exit code 1 if any test fails.
cd "$(dirname "$0")"; FAILED=0; ./fixtures.sh >/dev/null 2>&1
[ $# -eq 0 ] && set -- web_all acc_api core_test web_roles doclib_test nav_test sheq_test rams2_test render_test menu_test dc_test hseq_test
# runs each named test on a fresh server and prints a one-line verdict
for t in "$@"; do
  ./fresh.sh >/dev/null 2>&1
  out=$(timeout 300 node $t.js 2>&1)
  echo "$out" | python3 -c "
import json,sys
raw=sys.stdin.read();name='$t'
try: d=json.loads(raw[raw.find('{'):])
except Exception: print(f'{name:12} ❌ NOT JSON:',raw[:200].replace(chr(10),' '));sys.exit(1)
errs=[e for e in d.get('errs',[]) if 'sessionStorage' not in e]
bad=[]
def walk(o,p=''):
  if isinstance(o,dict):
    for k,v in o.items():walk(v,p+'.'+k)
  elif isinstance(o,list):
    for i,v in enumerate(o):walk(v,p+'[%d]'%i)
  elif isinstance(o,str) and ('FAIL' in o or 'NO BUTTON' in o): bad.append(p+'='+o[:60])
walk(d)
ok=not d.get('EXC') and not errs and not bad
print(f'{name:12}', '✅' if ok else '❌', ('EXC='+str(d.get('EXC'))[:150]) if d.get('EXC') else '', ('errs='+str(errs[:2])) if errs else '', ('bad='+str(bad[:3])) if bad else '')
sys.exit(0 if ok else 1)
" || FAILED=1
done
pkill -f harness.mjs
exit $FAILED
