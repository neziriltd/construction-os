#!/bin/bash
# Starts a fresh private test server (in-memory database) with an owner signed up.
cd "$(dirname "$0")"; ROOT="$(cd .. && pwd)"
pkill -f harness.mjs; sleep 1; rm -f /tmp/maint.db; mkdir -p /tmp/cos-shots
env R=1 ${EXTRA} nohup node harness.mjs "$ROOT" 8796 > /tmp/h.log 2>&1 &
for i in $(seq 1 30); do curl -s -o /dev/null http://localhost:8796/api/status && break; sleep 1; done
U=http://localhost:8796
curl -s -X POST $U/api/setup -H 'content-type: application/json' -d '{"company":"Your Company Ltd","name":"Test Owner","login":"s@n.co.uk","password":"Secret123","code":"TEST-CODE-1"}' -o /dev/null
curl -s -o /dev/null $U/api/status
TP=$(cat /tmp/ownerpw.txt); curl -s -c /tmp/fcj -o /dev/null -X POST $U/api/login -H 'content-type: application/json' -d "{\"login\":\"s@n.co.uk\",\"password\":\"$TP\"}"
curl -s -b /tmp/fcj -o /dev/null -X POST $U/api/password -H 'content-type: application/json' -d '{"password":"Secret123"}'
curl -s -c /tmp/fcj -o /dev/null -X POST $U/api/login -H 'content-type: application/json' -d '{"login":"s@n.co.uk","password":"Secret123"}'
curl -s -b /tmp/fcj -o /dev/null -w 'fresh server ready (%{http_code})\n' -X POST $U/api/maint -H 'content-type: application/json' -d '{"on":false}'
