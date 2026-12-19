# Construction-OS™ Global – worldwide engineering programme

Source: the owner's "Digital-OS™ Global" master specification (19 December 2026).
Decision (owner, 19 Dec 2026): build it **inside Construction-OS now**, then split the engineering core into a separate Digital-OS product later. The CAD, PDF, 3D, standards and units modules are written as self-contained blocks so they can be lifted out.

Status words follow the specification: Not researched · Planned · In development · Implemented · Testing · Verified · Deployed · Blocked · Not feasible · Requires licence · Requires professional approval.
"Verified" here means an automated test proves it (test file named). Nothing is called compliant with any law or code.

## Rules this programme keeps

- No copying of proprietary software, text or standards. Product names (AutoCAD, Bluebeam, Revit …) are benchmarks only.
- No invented commands or capabilities. The CAD command register lists real AutoCAD command names and whether C-OS has the same function.
- No silent unit mixing. Every value carries its unit; conversions use exact factors.
- No country's rules applied to another. A project's country drives the suggestions; UK-only templates are flagged on non-UK projects.
- No automatic approval of safety-critical design or legal compliance. A named competent person records the check.

## Packages

| ID | Package | Status | Evidence |
|---|---|---|---|
| G-1 | Country registry (100+ countries, region, currency, usual units), project location settings (all 20 fields of §2.2), standards families by country as starting points, unit converter, WGS 84 ⇄ UTM, CRS list (EPSG), CAD command register, file-format matrix, UK-only template warning | Deployed | `tests/gl_test.js` |
| G-2 | National grid transformations using official grids | 🟡 Great Britain done: GPS (ETRS89) ⇄ OS National Grid and ODN heights by OSTN15/OSGM15, grid references both ways, matches all 80 OS test conversions to 1 mm. Irish ITM, RD New, LV95 and others planned | `tests/os_test.js` |
| G-3 | Standards register per project: edition, national annex, local amendments, revision history, change alerts, comparison | Planned | Needs the owner's licensed standards subscriptions for any text |
| G-4 | Jurisdiction-aware HSEQ: local templates and terms (OSHA, WHS, EU directives) instead of UK COSHH/CDM where the project is abroad | Planned | — |
| G-5 | CAD commands: POINT, XLINE, RAY, DONUT, REVCLOUD, DIVIDE, MEASURE, LENGTHEN, OVERKILL, PEDIT, MATCHPROP, DRAWORDER, REVERSE, DIMANGULAR, DIMRADIUS, DIMDIAMETER, CENTERMARK, MLEADER, LIST, ID, UNITS, PURGE, LAYISO/LAYUNISO/LAYOFF/LAYON/LAYFRZ/LAYTHW/LAYLOCK/LAYULK/LAYMRG/LAYDEL, DXF POINT in and out, ⌨ Commands palette. Part 2: MLINE (walls, corners joined), DIMBASELINE, DIMCONTINUE, CENTERLINE, TABLE, DATAEXTRACTION (CSV of lengths, areas, totals), WBLOCK (selection to DXF), AUDIT, named VIEWs, REGEN, QSAVE, and PLOT/PAGESETUP/ORTHO/GRID/OSNAP linked to the tools that already existed Part 3: BOUNDARY (also lets HATCH and GRADIENT fill areas closed by separate lines), REGION, GRADIENT, POLAR tracking, ATTDEF/ATTEDIT/BATTMAN and BCOUNT – placed blocks are now kept as tagged groups (100 of 140 benchmark commands). Still planned: FIELD, TOLERANCE, XREF/XATTACH, PUBLISH, UCS, VPORTS, 3D solids (G-6). Limits: XLINE/RAY drawn 1 km, DONUT not filled, LAYFRZ acts like LAYOFF (no viewports) | Deployed (part) | `tests/cad4_test.js`, `tests/cad5_test.js`, `tests/cad6_test.js` |
| G-6 | 3D solids (BOX…CHAMFEREDGE) in the 3D workspace | Planned | — |
| G-7 | Bluebeam-style review: markup status, grouping, filtering, summaries, custom columns, tool sets, overlay compare | 🟡 Partial – status (open, accepted, rejected, completed, cancelled), comments, groups, filters, bulk status, summary to Excel/CSV and saved tools done (`tests/g7_test.js`, release 25896f0). Custom columns and overlay compare 🔜 | 25896f0 |
| G-8 | Measurement legends and material quantities (concrete, excavation, reinforcement, formwork, pipe, cable, door/window counts) linked to take-off | 🟡 Partial – quantities from a measured markup: concrete, rebar (user's kg/m³), formwork, excavation, sub-base, pipe, cable, kerb, with formulas shown and refusal when no scale is set (`tests/g8_test.js`, release 25896f0). Door/window counts and a legend 🔜 | 25896f0 |
| G-9 | BCF and IDS for the clash log and model checking | Planned | — |
| G-10 | Structural, geotechnical, civil and MEP calculation engines | Requires professional approval – each engine needs a named standard, validated method and a competent checker before use | — |
| G-11 | Right-to-left interface (Arabic, Hebrew, Persian, Pashto, Urdu, Yiddish) | Existing – page direction flips with the language | — |
| G-12 | Regional hosting and data residency | Requires owner's hosting choices (Cloudflare locations) | — |
| G-13 | Split engineering core into Digital-OS | Planned – after G-1…G-9 | — |

## Software benchmarks (inventory)

AutoCAD and verticals (Architecture, Civil 3D, Mechanical, Electrical, MEP, Plant 3D, Map 3D), Revit, Inventor, Fusion, Navisworks, InfraWorks, ReCap, Bluebeam Revu / Max, Tekla Structures / Structural Designer, Archicad, MicroStation, OpenRoads / OpenRail / OpenBuildings / OpenSite / OpenBridge / OpenFlows, SketchUp, Rhino / Grasshopper, Blender, 3ds Max, Maya, SOLIDWORKS, CATIA, Siemens NX, ANSYS, Abaqus, ETABS, SAP2000, SAFE, STAAD.Pro, Robot, RFEM, IDEA StatiCa, QGIS, ArcGIS, Primavera P6, Microsoft Project, Asta Powerproject, Synchro 4D, Procore, Autodesk Construction Cloud, CostX, RIB.
Status for every one: **Not researched** beyond naming. Integration with any of them needs that vendor's published API and, usually, a licence – recorded as "Requires licence" when researched.

## Where to find it

Menu → **🌍 Countries & standards** (`global`): Project location · Standards by country · Units · Coordinates · CAD commands · File formats.
