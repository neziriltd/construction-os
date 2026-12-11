# Database schema

## 1. Tables in production (Cloudflare D1)
| Table | Purpose | Key columns |
|---|---|---|
| `kv` | Settings and small state | `k`, `v` (JSON) |
| `docs` | Document store for every app collection (`collection/id`) | `path`, `data` (JSON), `updated`, `deleted` |
| `blobmeta` | Metadata for every stored file | `id`, `type`, `size`, `parts` (-1 = R2), `by`, `at` |
| `blobs` | File chunks when R2 is not bound | `id`, `idx`, `data` |
| `auth_user` | Logins | `id`, `data` (JSON: login, level, access limits, MFA, password hash), `updated` |
| `auth_session` | Sessions (hashed tokens) | `h`, `uid`, `exp`, `data` |
| `org` | Organisations, with parent for groups | `id`, `parent_id`, `name`, `org_type`, `country`, `currency`, `settings` |
| `org_member` | People in organisations | `org_id`, `user_id`, `role`, `title`, `department`, `status` |
| `project` | Projects | `id`, `org_id`, `code`, `name`, `sector`, `funding`, `stage`, `status` |
| `record` | Every controlled record (snag, NCR, RFI, inspection, ITP, permit…) | `id`, `org_id`, `project_id`, `location_id`, `type`, `ref`, `title`, `state`, `workflow_def_id`, `workflow_version`, `assignee_id`, `due_at`, `priority`, `data`, `version`, `retain_until` |
| `record_version` | Full history of every record | `record_id`, `version`, `data`, `changed_by`, `changed_at` |
| `workflow_step` | Every workflow transition | `record_id`, `from_state`, `to_state`, `action`, `by_user`, `note`, `override`, `at` |
| `link` | Knowledge graph edges between any two objects | `from_id`, `to_id`, `relation` |
| `event` | Event stream for notifications, webhooks and AI | `seq`, `kind`, `subject_id`, `actor_id`, `payload` |
| `audit_log` | Tamper-evident audit trail (hash chain) | `seq`, `actor_id`, `action`, `subject_id`, `detail`, `ip`, `prev_hash`, `hash` |
| `rate` | Rate-limit counters | `k`, `n`, `reset` |

App records saved in `docs` are mirrored into `record` (read-only through the core API) so reporting and AI see one model.

## 2. Target entity model
```
Company ─┬─ User ── Competency ── Training
         ├─ Project ─┬─ Building ── Level ── Room ── Asset
         │           ├─ Document ── Revision ── Signature ── Approval
         │           ├─ Photo / Video / Drawing / Model
         │           ├─ RFI / TQ / Snag / NCR / ITP / Inspection / Permit
         │           ├─ RAMS ── RiskAssessment ── COSHH ── SDS
         │           └─ Contract ── Variation ── PurchaseOrder ── Supplier
         ├─ Workflow ── WorkflowStep ── Approval
         ├─ Notification
         └─ AuditLog
```
Every entity has: `id`, `org_id`, `project_id` (when relevant), `created_by`, `created_at`, `updated_at`, `version`, `status`, `retain_until`, and can be linked to any other entity through `link`.

### Planned tables
| Table | Purpose |
|---|---|
| `location` | Building → level → room hierarchy (today held in the app's locations register) |
| `asset` | Asset register with lifecycle, warranties and maintenance |
| `document`, `document_revision`, `signature` | Document control as relational data (today held in the app's `office` collection) |
| `competency`, `training_record` | Training matrix as relational data |
| `contract`, `variation`, `purchase_order`, `supplier` | Commercial and procurement |
| `notification` | Delivery log for email, SMS and push |
| `knowledge_item` | C-OS Knowledge™ entries (legislation, standards, SDS, lessons learned) |
| `subscription` | Plan, add-ons and usage history (today in environment variables) |
