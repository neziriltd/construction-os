# Engineering completion gate – items that need the owner's decision

The master specification says Office AI starts only after the engineering gate has been reviewed and authorised by the project owner.
The full register is in [ENGINEERING.md](ENGINEERING.md) (✅ live · 🟡 partly there · 🔜 planned).

Planned items fall into three groups. Group 1 is being built release by release. Groups 2 and 3 cannot honestly be marked complete
without an action or a decision from the owner, so they are listed here for the gate review.

## Group 1 – being built in Construction-OS, one release at a time

Calculations, drawing and model tools that run in the app with the libraries already in the repository, for example:
CAD layouts and viewports, external references, revolve / sweep / loft, georeferencing; drawing overlays and PDF/A;
door, window, roof and stair schedules and elements; timber, pile caps, rafts, trusses, wind loads, connections and bolting;
TIN surfaces, contours, road corridors and cross-sections, pipe networks, borehole logs and trial pits;
cable containment, distribution boards, emergency lighting, water and drainage services sizing, fire systems records;
IDS checking, model validation and revision comparison, 4D scheduling, exclusion zones; engineering macros and formula automation.

## Group 2 – built to use the shared C-OS AI, verified only once an AI key is set

Every “AI” item (suggest commands, drawing corrections, scope-gap suggestions, missing annotations, design options, routing alternatives,
calculation and design review assistance, technical recommendations and similar). They will use the platform's one AI service.
They stay 🟡 until the owner adds the AI key in Cloudflare and the answers have been checked on real projects.

## Group 3 – need a licence, an outside service or a large engine (owner decision)

| Item | Why it needs a decision | Options |
|---|---|---|
| DWG read and write | Closed format; reliable support needs a licensed library | Open Design Alliance licence, or a paid conversion service; DXF works today |
| DGN | Closed format | As DWG |
| STEP / IGES | Needs a solid-modelling kernel (Open CASCADE in WebAssembly, about 30 MB) | Add the kernel, or convert on a server |
| Solid, surface and mesh modelling, Boolean operations | Same kernel as STEP / IGES | As above |
| Finite element analysis, modal analysis, structural dynamics | Needs a solver | Add an open-source solver on a server, or link a licensed program |
| Fluid, thermal, environmental and energy simulation; daylight and acoustic analysis | Needs dedicated engines (for example EnergyPlus, Radiance) | Server-side engines, or a link to the consultant's software |
| Photorealistic rendering | Needs a path-tracing renderer and GPU time | Browser path tracer (slow) or a render service |
| Point clouds, laser scanning, reality capture | Very large files; needs cloud storage and a streaming viewer | R2 storage binding (owner action) plus a point-cloud viewer |
| Flood modelling | Needs a hydraulic engine | Link to specialist software |
| Python and C# integrations, plugin framework | Running other people's code inside the platform is a security decision | Sandboxed scripts in the browser only, or no plug-ins |
| Mechanical, electrical, plant and piping CAD | Each is a whole product | Agree a smaller scope (symbols, schedules, routing) |

Nothing in group 3 is marked complete until the owner has chosen an option and it has been built and tested.
