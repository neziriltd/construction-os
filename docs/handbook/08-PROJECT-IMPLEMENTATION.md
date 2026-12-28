# 8. Project implementation

## How work is organised
| Level | Where |
|---|---|
| Vision and order of value | [`docs/15-roadmap.md`](../15-roadmap.md) |
| Epics | [`docs/epics.md`](../epics.md) |
| Product features and status | [`docs/FEATURE_REGISTER.md`](../FEATURE_REGISTER.md) |
| Engineering capabilities (533) | [`docs/ENGINEERING.md`](../ENGINEERING.md), generated from the in-app register |
| Readiness gate for engineering items | [`docs/ENGINEERING_GATE.md`](../ENGINEERING_GATE.md) |

## The cycle for each item
1. Pick the next item by value to the site team.
2. Write down the method and the hand check (a worked example with the expected numbers).
3. Build it as a self-contained block; register it.
4. Test it against the hand check; run every test that reads the register.
5. Push to `staging`; when all checks pass it goes live on both sites automatically.
6. Update the register, README and roadmap; tell the owner what changed and what is still missing.

## Updates
A monthly update check opens an issue listing newer library versions (January's is the yearly review); tooling updates are proposed monthly after a 7-day cooldown; see [`tools/libs.json`](../../tools/libs.json).
