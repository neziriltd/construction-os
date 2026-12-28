# 14. Testing & QA

## The checks
- **Browser tests** – one `tests/<name>_test.js` per feature (Playwright), each printing `ok` or `FAIL` per check. The list that runs on every change is `tests/ci_tests.txt` (160+ tests).
- **Hand calculations** – every calculator is tested against a worked example written in the test, not against its own output.
- **Register tests** – tests that read the engineering register (`grep -l "engAll()" tests/*_test.js`) run whenever register entries change.
- **Script parse check** – every `<script>` block in `index.html` must parse.
- **Library check** – `node tools/libs_check.js`: libraries match their record, devices get new copies, every PDF opens safely.

## Running
```bash
cd tests
./run.sh rcbeam_test connsched_test     # named tests on a fresh server
bash fresh.sh &                         # or start the server and run one directly
NODE_PATH=/opt/npm-tools/node_modules node rcbeam_test.js
```

## The gate
GitHub Actions (`.github/workflows/tests.yml`) runs everything on a fresh server for each push to `staging` and publishes to `main` only when **every** check passes. Nothing reaches customers red.
