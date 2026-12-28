# 13. Integrations

Overview: [`docs/10-api-integrations.md`](../10-api-integrations.md). Every key is a Cloudflare secret set by the owner.

| Service | Used for | Keys | Status |
|---|---|---|---|
| Anthropic / OpenAI / Gemini | AI writing, reading, building | `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY` | ✅ |
| DeepL | Translation | `DEEPL_API_KEY` | ✅ |
| Resend | Email | `RESEND_API_KEY`, `MAIL_FROM` | ✅ (needs key) |
| Twilio | SMS and WhatsApp | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | ✅ (needs key) |
| Stripe | Card payments, plans, licence renewal | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | 🟡 |
| Microsoft Entra ID / Google Workspace | Single sign-on | app values | ✅ |
| Sentry | Error reports | `SENTRY_DSN` | ✅ (needs DSN) |
| Cloudflare R2 | File storage and backups | `DRIVE`, `BACKUP` bindings | ✅ |
| Files | DXF, DWG, PDF, IFC, STEP, Excel, Word, PowerPoint, CSV, BCF, COBie | built in | ✅ |

## Adding one
Server side inside `api()`; the key from `env`; a clear message when the key is missing; webhooks verify their signature; the integration and its key name listed here and in `docs/10-api-integrations.md`.
