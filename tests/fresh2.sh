#!/bin/bash
# Second (customer) test server on 8797, linked to the provider on 8796 – run after fresh.sh
cd "$(dirname "$0")"; ROOT="$(cd .. && pwd)"
env R=1 ${EXTRA2} nohup node harness.mjs "$ROOT" 8797 > /tmp/h2.log 2>&1 &
for i in $(seq 1 30); do curl -s -o /dev/null http://localhost:8797/api/status && break; sleep 1; done
U=http://localhost:8797
curl -s -X POST $U/api/setup -H 'content-type: application/json' -d '{"company":"Customer Co Ltd","name":"Alex","login":"a@c.co.uk","password":"Secret123","code":"TEST-CODE-1"}' -o /dev/null
curl -s -c /tmp/fcj2 -o /dev/null -X POST $U/api/login -H 'content-type: application/json' -d '{"login":"a@c.co.uk","password":"Secret123"}'
curl -s -b /tmp/fcj2 -o /dev/null -w 'customer server ready (%{http_code})\n' -X POST $U/api/maint -H 'content-type: application/json' -d '{"on":false}'
