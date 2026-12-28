# 15. Debugging

## Fast path
1. **Reproduce** with a test – add the failing case to the feature's test first.
2. **Read the failing check** – `./run.sh <name>_test` prints the check that failed and what it saw.
3. **Look at the page** – errors from the page are collected in the test output (`errs`).
4. **Fix the cause**, not the test; rerun the feature's test and every related test.

## Common causes we have met
| Symptom | Cause | Fix |
|---|---|---|
| A whole feature vanishes after a change | A straight apostrophe broke a register string, so the block did not parse | Use ’ in register text; run the script parse check |
| A calculator shows another calculator's values | Two calculators share an input key | Give each calculator its own keys |
| A feature works alone but breaks another | Two blocks set the same global name | Give globals a specific name |
| Devices still run an old library | The device library cache name was not changed | Change `LIBS` in `sw.js`; `libs_check.js` enforces it |
| CI fails only on the server | Test depends on local state or timing | Start from `fresh.sh`; wait for the result, not a fixed time |

## In production
Error reports go to Sentry when `SENTRY_DSN` is set; the owner's status page shows server health; the audit log shows who did what and when.
