# Platform architecture

See SYSTEM_ARCHITECTURE.md for the full picture. This page lists the design rules every module follows.

- One data model: every object is a record that can be linked, searched, reported on and read by AI.
- One workflow engine: approvals, returns, escalation, sign-off evidence and lock-on-close are the same everywhere.
- One permission model: levels, roles, projects, areas, working hours and read-only limits.
- Offline first: changes queue on the device and sync when signal returns.
- Customer-neutral: nothing is hard-coded to a company.
