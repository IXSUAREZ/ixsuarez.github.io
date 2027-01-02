# SuarezCFI active interface direction

Style 2.2 is the site-wide interface: every page happens in a real place, holds one solid object, and speaks in big plain Archivo type. Day is paper `#EEF2F6`, Night is `#0A1228`, and the one main action is sun yellow `#FFC531`. Read `docs/design/STYLE-2.2-WEB.md` before interface work. It replaces Glass (`docs/design/GLASS.md`) and the clay system in `docs/design/NEUMORPHISM.md`, which are kept as history. Chess keeps its own design through `assets/chess-avionics.css`; leave both alone.

Navigation is one page-aware dock at the bottom of every screen, drawn as a cockpit switch panel. Do not add a sidebar or a top search bar.

Use `assets/avionics.css` as the shared material authority and `assets/appearance.js` for appearance. `assets/glass.css` and `assets/glass.js` are compiled from licensed work; this repository is public, so never commit their source. `scripts/style22.py` gives each page its place and object; `scripts/sync-avionics.py` applies it. Do not restore earlier palettes, serif accents or the gray clay surfaces.

FOI Cards is retired (`/foi-cards/` forwards to `/tools/`). CertPath is retired from every menu, but `/part-61-calculator/` must keep working: saved student plans and the submissions inbox open through it.

Preserve application navigation, data/calculation logic, direct links, meaningful category/risk colors, scientific diagrams, and exported artwork. The user explicitly approved replacing every tool carousel with the complete iPhone Home Screen-style direct-link app grid. Integrate app-owned source styles and their export/cache processes explicitly.

After page generation or standalone app packaging, run `python3 scripts/sync-avionics.py`, `python3 scripts/refresh-tactile-caches.py`, `python3 scripts/audit-aurum.py`, and `python3 scripts/audit-aurum-contrast.py`. The audit proves asset wiring only. Verify rendered templates and actual affected interactions separately. Check `docs/design/IMPLEMENTATION_STATUS.md` for incomplete migration and acceptance work before calling the site-wide migration complete.
