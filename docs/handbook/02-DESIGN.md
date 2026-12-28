# 2. Design

## Principles
- **One tap to the job** – quick-access row on every device; search finds any record, file, register or command.
- **Phone first** – every screen works at 380 px, with big targets for gloved hands; desktop adds width, not new rules.
- **Plain words** – short labels, no jargon the site team would not use; numbers carry their units.
- **Show status honestly** – green ✅, amber 🟡, grey 🔜; red only for a real failure.
- **The C-OS logo is always the app logo**; customers add their own brand card beside it, never instead of it.

## Building blocks
| Block | Use |
|---|---|
| Sheet | The pop-up panel for forms, details and results (`sheet()`, `closeSheet()`) |
| List and item | Rows of records with a title and a grey sub-line |
| Buttons | `btn` main action, `btn sm` small, grouped in `sbtns` at the foot of a sheet |
| Calculator | Inputs on the left, results rows (`ok` / `bad`), a drawing (SVG) and the formulae shown under it |
| Drawing tools | CAD and PDF use the same command line, aliases and help |

## Theming
The menu studio sets colours, themes, shortcuts and department menus per company. Dark and light both pass contrast checks. Accessibility target: WCAG 2.1 AA, voice input, captions and 157 languages.

## Words
Write as the user would say it on site. Avoid “error”, “invalid”, “failed to” – say what to do instead (“Give the width and floor heights in mm”).
