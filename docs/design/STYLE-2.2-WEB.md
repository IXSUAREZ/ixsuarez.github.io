# Style 2.2 on the web: the current SuarezCFI interface

Approved January 2027. It brings Diego's video style (Explainer Video Style 2.2) to every page and tool.
`GLASS.md`, `NEUMORPHISM.md`, `POLISHED_AURUM.md` and the layered notes in `DESIGN.md` are kept as history;
where they disagree with this file, this file wins. Chess is the one exception: it keeps its own design.

## In one line

Every page happens in a real place, holds one solid object, and speaks in big plain type.

## Type

One family, Archivo (`assets/fonts/archivo-latin-wdth.woff2`), in two voices:

- **Act:** condensed heavy capitals (width about 74-78, weight 900). Short page titles and section titles.
- **Say:** wide sentence case (width about 108, weight 700). Labels, and page titles over 42 characters
  (`class="is-long"`, added by the sync script).

Body text is Archivo at normal width. B612 appears only on instrument faces. No serif accents.

## Color

| Name | Value | Use |
|---|---|---|
| Ink | `#0A0E1A` | Text in Day |
| Navy | `#0C1C44` | Dark panels |
| Paper | `#EEF2F6` | Day background and browser bar |
| Night | `#0A1228` | Night background and browser bar |
| Sun | `#FFC531` | The one main action, always with dark text; the current switch in the dock |
| Red-orange | `#F04E23` | Link underlines and small marks, never long text |

Day, Night and System stay in Menu. Risk, category, airspeed-arc and chart colors keep their meanings.

## Places

`assets/scenes/` holds each place as a still picture: wide, tall (`-tall`), and the night version of both.
A page names its place with `<body data-scene="sky">` and its object with `data-object="plane-hero"` on the
page header. `scripts/style22.py` chooses both from the address: `PAGES` for pages with their own place,
`LESSONS` for articles by subject. Change the choice there, then run the sync script; do not edit 500 pages.

Words sit on the calm side of a picture, with a soft haze from the place's own color behind them. Body text
never sits on a picture: articles read on solid paper, or solid night.

Only the home page runs a live scene (`assets/scenes/flight.js`, `assets/flight-home.css`). It starts after the
page is readable, pauses off screen, and follows the real sun in Louisville.

## Tools

| Tool | Place | Files that carry the look |
|---|---|---|
| PilotSolve | black instrument panel | `pilotsolve/neumorphism.css`, `panel.js` |
| FlightRisk | navy panel with an attitude indicator | `flight-risk-assessment/panel.css`, `panel.js` |
| Simply Endorsed | paper logbook | `simply-endorsed/js/workspace.css`, `logbook.js` |
| Crank & Core | blueprint and engine stand | `engine-explorer/app/neumorphism.css`, `stage.js`, `engine-explorer/model-info.css` |
| CertPath | planning desk | `part-61-calculator/storage.css` |
| Certificate Generator | print table | `assets/tool-system/certgen.css` |
| Flight Lesson Guide | drawing board | `flight-lesson-guide/styles.css` |

### Certificate cards

The ten cards in `certificate-generator/templates/` share one layout: 1080 × 1920, a metal-framed
plate, a raised title, the photo window, three lines of names, and the school badge. What changes is
the place around the plate. Keep these rules when a card is added or redrawn:

- **Gold plate means commercial. Black cockpit means multi-engine.** Commercial is gold on gold,
  Multi-Engine Commercial is a gold plate on a black panel, and Multi-Engine Rating Added is a
  graphite plate on a black panel with two RPM gauges.
- Names are printed near-black on gold plates and white on the others (`inkFor`).
- Keep the space beside the badge light: at most one small object on each side.
- The photo window (`PHOTO_BOX`) and text lines (`TEXT_LAYOUT`) are part of the artwork. Change them together.
- Names use the site's Archivo at fixed widths (`CARD_FACES`), because some browsers ignore width
  keywords in canvas text.

The packaged apps are not rebuilt. The look is CSS plus small scripts beside each app, which only read what the
app shows. FlightRisk's scenery never reacts to the score, so a pretty sky cannot read as "go". Crank & Core's
loading picture follows the real download and never adds a wait.

## Motion

Parts settle with weight, then the line draws, then the label lands. Letters gain weight once, as they arrive.
Nothing moves behind reading text. Reduced motion shows the finished picture, still.

## Structure and controls

- Lists are ruled rows or columns, not cards in cards.
- Buttons are solid keys with a visible edge that press down. One sun-yellow action per view.
- One bottom dock, drawn as a cockpit switch panel. Its behavior is unchanged.
- Targets are at least 44 CSS pixels for controls; text links inside reading text may be smaller.

## Speed: words first

- The page draws its words before anything decorative starts. `site-nav.js` (reading pages only), `tactile.js`, `glass.js` and the home flight all begin after the first frame. Apps that drive their own menu keys start the menu at once.
- `assets/glass.js` is a compiled file with that one change made by hand in its last function. Repeat it if the file is ever compiled again.
- Scripts read sizes first and write them only when they changed. Every write on the root restyles the whole page.
- A title may only gain weight while it lands if its lines break the same way light and heavy. `appearance.js` checks that and marks the title with `data-land`.
- Anything a script switches on later (lesson search, tool filters) has its space reserved.

## Adding a page

1. Create it with `scripts/render-template.py` or `scripts/new-post.py`.
2. If its subject deserves a different place, add it to `scripts/style22.py`.
3. Run `python3 scripts/sync-avionics.py`, `python3 scripts/refresh-tactile-caches.py`,
   `python3 scripts/audit-aurum.py` and `python3 scripts/audit-aurum-contrast.py`.
4. A new section also needs a sharing picture, `assets/identities/<name>/preview.png`, 1200 by 1200:
   title top left, object bottom right, the section's logo and SUAREZ.CFI bottom left.

## Kept on disk, not used by pages

`assets/premium-home.js`, `assets/premium-home.css`, `assets/home-avionics.css` and the old sky pictures belong to
the earlier home page. Two audits still protect their bytes. `assets/chess-avionics.css` is a frozen copy of the
Glass stylesheet for Chess; do not sync it with `avionics.css`.
