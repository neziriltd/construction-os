# 12. MCP connection

The **Model Context Protocol (MCP)** lets AI assistants call outside tools in a standard way.

## Today
| Where | What | Status |
|---|---|---|
| Construction-OS inside the Claude app | Uses the Claude app's connected MCP servers for web search (Parallel Search) through the artifact capability `cap('mcp')` – see `bxMcp()` in `index.html` | ✅ |
| Cloudflare editions | AI features call providers directly with the customer's keys; no MCP needed | ✅ |
| A Construction-OS MCP server | Let any MCP-capable assistant read and update records through the core API | 🔜 |

## Planned Construction-OS MCP server
- Built on the versioned core API (`/api/core/v1`) – no second set of rules.
- Signs in with a per-person API key or OAuth; every call runs with that person's permissions and limits.
- First tools: search records, read a record and its links, create a snag / RFI / diary entry, move a record through its workflow, list overdue items.
- Every call written to the audit log; nothing issued, sent, signed or paid without a person's approval.
