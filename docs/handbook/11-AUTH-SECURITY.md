# 11. Authentication & security

Full list: [`docs/13-security.md`](../13-security.md).

## Sign-in
- Passwords hashed with PBKDF2; sessions stored only as hashes; sign out everywhere.
- Multi-factor: authenticator apps (TOTP) and passkeys.
- Single sign-on with Microsoft Entra ID and Google Workspace (domain rules, optional self-join); SCIM 🔜.
- Owner recovery by a recovery code held offline.

## Permissions
Levels owner › admin › manager › editor › crew › viewer; a role-to-module matrix; per-person limits by project, area, working hours and read-only. The server decides – the app only explains.

## Protections
Rate limits on every route; CSP, HSTS and other security headers; IP allow-lists; lockdown and maintenance switches; hash-chained audit log; per-customer isolated database and files; HTTPS everywhere, encryption at rest by Cloudflare.

## In the code
- Secrets only in Cloudflare secrets – the repository is public.
- Every PDF is opened with script evaluation off; `tools/libs_check.js` fails the build if one is not.
- Text from uploads, emails and web pages is data, never instructions.
- Security scanners run in the editor; a finding is fixed, never bypassed.
