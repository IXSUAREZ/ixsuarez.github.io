> History. Replaced in January 2027 by [STYLE-2.2-WEB.md](STYLE-2.2-WEB.md). Chess still uses this look.

# Glass: the SuarezCFI interface of December 2026

Approved in December 2026. This replaces the neumorphic (clay) material on every
page and web app. `NEUMORPHISM.md`, `POLISHED_AURUM.md` and the layered notes in
`DESIGN.md` are kept as history; where they disagree with this file, this file wins.

## In one line

Bold structure, soft glass: heavy left-aligned headlines and near-black rules hold
the page; clear glass is kept for things that float or can be pressed.

## Colour

- Day is the default: canvas `#F4F1EA`, ink `#231F18`, brand gold for selection and
  the one main action. Night is `#181613`. System stays available in Menu.
- Tool category, risk, diagram and certificate colours keep their meanings and are
  never replaced by gold.

## Type

- Headlines: Archivo 800-900, tight, left-aligned. One phrase of a main headline may
  be set in gold Instrument Serif italic with `<span class="hl">`. Article titles
  have no accent. Headlines over 34 characters take `class="is-long"`.
- Everything else: Plus Jakarta Sans. All fonts are self-hosted in `assets/fonts/`.
- Small labels are sentence case, not tracked capitals.

## Structure

- 3px `--g-rule` between major blocks, 1px `--g-line` between rows.
- Lists are ruled rows or columns. Do not wrap them in cards.

## Controls

- Buttons are one pill: gold gel (`--g-gold`) for the main action, clear glass
  (`--g-clear`, `--g-clear-shadow`) for the rest. Press scales to .955 and springs back.
- Fields are soft glass pills (`--g-field`) with a gold glow on focus.
- Multi-line choices and rows use a 22-30px corner instead of a pill.
- Targets are at least 44 CSS px. Reduced motion, reduced transparency and
  increased contrast keep opaque, still fallbacks.

## Navigation

- One glass dock at the bottom of every screen size. There is no sidebar and no top
  search bar. Do not add either back.
- The dock's keys follow the page: articles offer Contents, Text and Next; training
  pages offer Call, Message and Book; tools show their own steps or sections.
- The current key sits in a gold lens that can be tapped or dragged. On screens up to
  1024px the dock folds to a round compass-star button while scrolling down.
- Search opens from the dock, or with Command/Control+K or `/`.
- An open engine in Crank & Core gets the whole window, with no dock.

## Files

| File | Owns |
| --- | --- |
| `assets/avionics.css` | Tokens, controls, page and app composition. Last stylesheet in every head. |
| `assets/glass.css`, `assets/glass.js` | Dock lens, page keys, search panel. Compiled files. |
| `assets/site-nav.js` | Dock state, scroll folding, Menu. |
| `assets/avionics-tools.js` | Mirrors a tool's own steps into the dock. |
| `pilotsolve/neumorphism.css`, `engine-explorer/app/neumorphism.css` | App-owned glass styles. The old file name is kept for released caches. |

`glass.css` and `glass.js` include licensed third-party work. This repository is
public, so only the compiled files belong here. Never commit their source.

## After a change

1. `python3 scripts/sync-avionics.py`
2. `python3 scripts/refresh-tactile-caches.py`
3. `python3 scripts/audit-aurum.py` and `python3 scripts/audit-aurum-contrast.py`
4. Look at the affected pages at 390, 820 and 1440px in Day and Night.
