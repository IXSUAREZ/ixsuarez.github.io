# SuarezCFI active interface direction

Glass is the site-wide interface: bold structure, soft glass, off-white (`#F4F1EA`) by default with the brand gold, Night `#181613`. Read `docs/design/GLASS.md` before interface work. It replaces the neumorphic (clay) system in `docs/design/NEUMORPHISM.md`, which is kept as history.

Navigation is one page-aware glass dock at the bottom of every screen. Do not add a sidebar or a top search bar.

Use `assets/avionics.css` as the shared material authority and `assets/appearance.js` for appearance. `assets/glass.css` and `assets/glass.js` are compiled from licensed work; this repository is public, so never commit their source. Do not restore earlier palettes or the gray clay surfaces.

FOI Cards is retired (`/foi-cards/` forwards to `/tools/`). CertPath is retired from every menu, but `/part-61-calculator/` must keep working: saved student plans and the submissions inbox open through it.

Preserve application navigation, data/calculation logic, direct links, meaningful category/risk colors, scientific diagrams, and exported artwork. The user explicitly approved replacing every tool carousel with the complete iPhone Home Screen-style direct-link app grid. Integrate app-owned source styles and their export/cache processes explicitly.

After page generation or standalone app packaging, run `python3 scripts/sync-avionics.py`, `python3 scripts/refresh-tactile-caches.py`, and `python3 scripts/audit-aurum.py`. The audit proves asset wiring only. Verify rendered templates and actual affected interactions separately. Check `docs/design/IMPLEMENTATION_STATUS.md` for incomplete migration and acceptance work before calling the site-wide migration complete.
