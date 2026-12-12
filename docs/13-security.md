# Security and compliance

What protects customers’ data today and what is planned.

- ✅ Passwords hashed with PBKDF2; sessions stored as hashes
- ✅ Multi-factor authentication with authenticator apps (TOTP)
- ✅ Role-based access with per-person project, area, working-hours and read-only limits
- ✅ IP allow-lists
- ✅ Rate limiting on every route; security headers including CSP and HSTS
- ✅ Hash-chained audit log; per-document audit trail
- ✅ Encryption in transit (HTTPS); Cloudflare encrypts data at rest in D1 and R2
- ✅ Isolated database and storage per customer
- ✅ Single sign-on with Microsoft Entra ID and Google Workspace (domain rules, optional self-join)
- 🔜 SCIM user provisioning
- 🔜 Field-level permissions; device management
- 🔜 Data residency choice per customer; ISO 27001 and SOC 2 readiness; UK GDPR records of processing
