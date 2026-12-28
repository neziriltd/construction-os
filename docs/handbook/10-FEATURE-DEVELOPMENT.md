# 10. Feature development

## Recipe
1. **Read** `README.md`, `SYSTEM_ARCHITECTURE.md`, `DATABASE_SCHEMA.md` and [`CLAUDE.md`](../../CLAUDE.md).
2. **Add a block** – a self-contained `<script>` in `index.html` that wraps existing functions (`vHome`, `render`, `wtShow`…) rather than editing deep inside old code. Drawing commands go inside the CAD closure and add to `RUN`, `ALIAS` and `CMDLIST`; calculators push to `CL` / `CL_BY`.
3. **Register the view** in `SEC_ADD`, `SEC_V`, `VIEW_MOD`, `PARENT` and `APPS` so search, menus, help and tours find it.
4. **Use the shared services** – search, permissions, workflow, notifications, reporting, AI and C-OS Drive. No isolated modules.
5. **Server work** goes inside `api()` with `rank(me)` / `accWrite()` checks.
6. **Write the test** – `tests/<name>_test.js`, against a hand calculation where there are numbers; add its name (without `.js`) to `tests/ci_tests.txt`.
7. **Check** – every script block parses; every test that reads the engineering register passes when register entries change; no straight apostrophes inside register strings.
8. **Push to `staging`** with a plain-words commit message. Never push to `main`.

## Naming
Input keys of calculators are unique to the calculator (`rv`, `hv`…) because the sheet remembers values by key. Global helpers get a name that says what they belong to (`window.COSRENDER`, not a generic name another block may use).
