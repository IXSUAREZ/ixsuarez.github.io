#!/usr/bin/env python3
"""Give pages the Style 2.2 scene, object and fonts. Words, links and metadata are never touched.

  python3 scripts/style22.py page.html [page.html ...]     prepare these pages
  python3 scripts/style22.py --check page.html [...]       report pages that still need it

Looks live in assets/avionics.css. This script only adds the hooks it needs:
  - data-object on the article header: which 3D object belongs to the lesson
  - is-long on long article titles, which use sentence case instead of capitals
  - one self-hosted font preload in place of the retired web fonts and premium.css
  - an early request for the header picture, so articles open as fast as before
"""
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LONG_TITLE = 42
PRELOAD = '<link rel="preload" href="/assets/fonts/archivo-latin-wdth.woff2" as="font" type="font/woff2" crossorigin>'
# the header picture of each category, asked for early so it is never the last thing to land. Day is the
# default on a first visit; Night pages load their own from the stylesheet. Keep in step with --scene in assets/avionics.css.
SCENES = {'cat-systems': 'blueprint'}
SCENE_LINKS = re.compile(r'[ \t]*<link rel="preload" href="/assets/scenes/[^>]*>\n?')
# first match wins: what the lesson is about, by its address
OBJECTS = [
    (r'vertical-speed|\bvsi\b', 'dial-vsi'),
    (r'pitot|airspeed|indicated-vs|calibrated|mach', 'dial-asi'),
    (r'altimeter|altitude|pressure|static', 'dial-alt'),
    (r'attitude-indicator|artificial-horizon', 'dial-att'),
    (r'heading-indicator|compass|magnetic', 'dial-hdg'),
    (r'gyro|turn-coordinator|vacuum', 'gyro'),
    (r'engine|magneto|propeller|carburetor|cylinder|piston|fuel|oil|mixture', 'engine'),
    (r'gear|hydraulic|brake|electrical|alternator|battery', 'works'),
    (r'lift|drag|stall|wing|flap|aileron|rudder|elevator|trim|aerodynamic|load-factor', 'plane-forces'),
]


def object_for(path):
    slug = path.parent.name if path.name == 'index.html' else path.stem
    return next((o for rx, o in OBJECTS if re.search(rx, slug)), None)


def prepare(path, s):
    s = re.sub(r'[ \t]*<link[^>]*href="https://fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?', '', s)
    s = re.sub(r'[ \t]*<link[^>]*href="/assets/premium\.css[^>]*>\n?', '', s)
    if PRELOAD not in s:
        s = re.sub(r'([ \t]*)(<link rel="stylesheet")', lambda m: m[1] + PRELOAD + '\n' + m[1] + m[2], s, count=1)
    if re.search(r'<body[^>]*\bjournal-article\b', s):
        category = re.search(r'<body[^>]*\b(cat-[\w-]+)', s)
        scene = SCENES.get(category[1] if category else '', 'sky')
        links = [f'<link rel="preload" href="/assets/scenes/{scene}{tall}.webp" as="image" type="image/webp" media="({side}-width:{px}px)" fetchpriority="high">'
                 for tall, side, px in (('-tall', 'max', 1020), ('', 'min', 1021))]
        s = SCENE_LINKS.sub('', s)
        s = re.sub(r'([ \t]*)' + re.escape(PRELOAD) + r'\n', lambda m: m[0] + ''.join(m[1] + x + '\n' for x in links), s, count=1)
        o = object_for(path)
        s = re.sub(r'<header class="article-header"(?: data-object="[^"]*")?', '<header class="article-header"' + (f' data-object="{o}"' if o else ''), s, count=1)
        def title(m):
            words = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', m[2])).strip()
            return '<h1 class="is-long">' + m[2] + '</h1>' if len(words) > LONG_TITLE else '<h1>' + m[2] + '</h1>'
        s = re.sub(r'(<h1(?: class="is-long")?>)(.*?)</h1>', title, s, count=1, flags=re.S)
    return s


def main():
    args = sys.argv[1:]
    check = '--check' in args
    todo = 0
    for a in (x for x in args if x != '--check'):
        p = (ROOT / a).resolve()
        old = p.read_text(encoding='utf-8')
        new = prepare(p, old)
        if new != old:
            todo += 1
            print(('needs 2.2: ' if check else 'prepared: ') + str(p.relative_to(ROOT)))
            if not check:
                p.write_text(new, encoding='utf-8')
    return 1 if check and todo else 0


if __name__ == '__main__':
    sys.exit(main())
