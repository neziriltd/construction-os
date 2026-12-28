# 4. Database

Full table list: [`DATABASE_SCHEMA.md`](../../DATABASE_SCHEMA.md). Storage: Cloudflare D1 (SQLite) and R2.

## The model in short
- **`docs`** – the document store for every app collection (`collection/id` → JSON).
- **Core relational model** – `org`, `org_member`, `project`, `record`, `record_version`, `workflow_step`, `link`, `event`, `audit_log`.
- **Files** – `blobmeta` for every file; bytes in R2 (`DRIVE`), or in `blobs` chunks when R2 is not bound.
- **Logins** – `auth_user` and `auth_session` (only hashes of session tokens are stored).

## Rules
1. **Every object is linked** – use `link` (from, to, relation) so search, reports and AI can follow it.
2. **Never overwrite history** – a change to a `record` writes a `record_version`; a state change writes a `workflow_step`.
3. **Audit everything that matters** – `audit_log` is hash-chained; never edit or delete rows.
4. **Retention** – records carry `retain_until`; deletion respects it.
5. **No secrets in the database** – keys live in Cloudflare secrets.

## Changing the schema
Add tables or columns in the Worker's start-up migration so every customer deployment upgrades itself on its next request; never drop a column that old app versions still read; document the change in `DATABASE_SCHEMA.md`.
