#!/usr/bin/env python3
"""Give pages the Style 2.2 scene, object and font. Words, links and metadata are never touched.

  python3 scripts/style22.py                 prepare every article, library and service page
  python3 scripts/style22.py page.html ...   prepare these pages
  python3 scripts/style22.py --check [...]   report pages that still need it
  python3 scripts/style22.py --list          print the scene and object of every page

sync-avionics.py runs the same preparation, so generated pages pick it up on their own.
Looks live in assets/avionics.css. This script only adds the hooks it needs:
  - data-scene on <body>: the place the lesson happens in (the background of the header)
  - data-object on the header: which solid object belongs to the lesson
  - is-long on long article titles, which use sentence case instead of capitals
  - one self-hosted font preload in place of the retired web fonts and premium.css
  - an early request for the header picture, so pages open as fast as before
"""
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LONG_TITLE = 42
PRELOAD = '<link rel="preload" href="/assets/fonts/archivo-latin-wdth.woff2" as="font" type="font/woff2" crossorigin>'
SCENE_LINKS = re.compile(r'[ \t]*<link rel="preload" href="/assets/scenes/[^>]*>\n?')

# pages with their own place
PAGES = {
    'learn': ('above', 'plane-turn'), 'blog': ('fields', 'plane-top'), 'simply-endorsed/blog': ('paper', 'pen'),
    'discovery-flight-louisville-ky': ('morning', 'plane-hero'), 'flight-training-louisville-ky': ('runway', 'plane-land'),
    'learn-to-fly-louisville': ('sky', 'stick'), 'flight-instructor-louisville': ('morning', 'headset'),
    'bowman-field-klou': ('chart', 'tower'), 'southern-indiana-flight-training': ('fields', 'plane-top'),
    'ground-school-louisville-ky': ('paper', 'wheel'), 'private-pilot-ground-school': ('plan', 'books'),
    'faa-written-test-prep': ('paper', 'pen'), 'checkride-oral-prep': ('panel', 'check'), 'remote-ground-instruction': ('plan', 'headset'),
    'learn/private-pilot': ('sky', 'plane-hero'), 'learn/instrument-rating': ('above', 'dial-att'), 'learn/ifr-procedures': ('panelnavy', 'dial-hdg'),
    'learn/commercial-pilot': ('dusk', 'plane-turn'), 'learn/multi-engine-rating': ('panel', 'levers'), 'learn/cfi': ('dusk', 'headset'),
    'learn/faa-written-test': ('paper', 'check'), 'learn/checkride-prep': ('panel', 'check'), 'learn/checkrides-and-testing': ('panel', 'pen'),
    'learn/flight-training-costs': ('teal', 'coins'), 'learn/pilot-medicals': ('teal', 'steth'), 'learn/medical-and-certificates': ('teal', 'steth'),
    'learn/weather-for-student-pilots': ('overcast', 'cloud'), 'learn/weather-and-safety': ('overcast', 'storm'),
    'learn/airspace-radio-communications': ('radar', 'headset'), 'learn/airspace-and-atc': ('chart', 'airspace'),
    'learn/landings-and-takeoffs': ('runway', 'papi'), 'learn/pilot-careers': ('dusk', 'bars'), 'learn/career-and-cfi': ('dusk', 'bars'),
    'learn/ground-school': ('paper', 'books'), 'learn/aircraft-systems': ('blueprint', 'engine'), 'learn/aircraft-ownership': ('graphite', 'keys'),
    'learn/drones-and-remote-pilot': ('fields', 'quad'), 'learn/pilot-gear-and-tools': ('panel', 'headset'),
}
# what the lesson is about, by its address. First match wins. A None keeps the section's own place or object.
LESSONS = [
    (r'bristell|flight-bowman|discovery-flight|first-solo-flight|what-is-a-private-pilot$', 'morning', 'plane-hero'),
    (r'kentucky-derby', 'chart', 'airspace'), (r'klou', 'chart', 'tower'),
    (r'endorsement|logbook|simply-endorsed|ipc$', 'paper', 'pen'),
    (r'multi-engine-rating-explained', 'panel', 'levers'), (r'wake-turbulence', 'sky', 'plane-turn'), (r'carburetor', 'overcast', 'engine'),
    (r'ditching|off-airport|belly', 'fields', 'plane-side'), (r'landing-gear|ram-air', 'blueprint', 'works'),
    (r'part-101', 'fields', 'cloud'), (r'drone|remote-id|vlos|cbos', 'fields', 'quad'),
    (r'handheld-aviation-radio|listen-to-atc', 'radar', 'headset'),
    # who flies: health, money, work, study, gear
    (r'medical|basicmed|medexpress|lasik|color-blind|hearing-aid|height-req|too-old|imsafe|fit-to-fly|flight-anxiety|tattoo', 'teal', 'steth'),
    (r'hypoxia', 'above', 'dial-alt'),
    (r'insurance|-cost|costs|loan|scholarship|budget|salary|how-much-do-(?!airplanes-weigh)|how-much-do(es)?-it|make-money|pro-rata|save-money|how-to-pay|financ|airport-fees|fees|glider', 'teal', 'coins'),
    (r'airline|fedex|dispatcher|pilot-ranks|cadet|shortage|career|southwest|colleges|a-degree|degree-pref|low-time-pilot|pilot-cv|certificates-are-issued|atp-|transport-pilot|working-hours', 'dusk', 'bars'),
    (r'flight-instructor|cfi-recent|path-to-cfi', 'dusk', 'headset'),
    (r'purchasing|owning|ownership|registration|small-aircraft|affordable|what-is-an-fbo|aircraft-options|renters', 'graphite', 'keys'),
    (r'simulator-throttle', 'panel', 'levers'), (r'simulator', 'panel', 'stick'),
    (r'headset|sunglasses|flashlight|smartwatch|kneeboard|flight-bag|essential-items|gift|seat-cushion|cockpit-camera|aviation-apps', 'panel', 'headset'),
    (r'practice-exam|written-test|testing-center|faa-tests|ftn|checkride|acs-|flight-review|currency|airworthiness|arrow-|tomato|minimum-equipment|aviates|checklist|pave|requirements-for-dummies|what-do-you-need-to-fly', 'paper', 'check'),
    (r'study|ground-school|books|flashcard|every-aviation-word|quotes|decision-making|hazardous|situational|psycholog|proficiency', 'plan', 'books'),
    # talking and being seen
    (r'transponder|squawk|ads-b|tcas|flight-following|acars', 'radar', 'tower'),
    (r'radios-fail|radio-calls|radiotelephone|talk-to-atc|talking-to-atc|communicate-with-atc|ctaf|phonetic|alphabet|callsign', 'radar', 'headset'),
    (r'light-gun|atis-|beacons|busiest|airports-busy|airport-codes', 'chart', 'tower'),
    (r'airspace|restricted-areas|flight-restrictions|special-vfr|notam', 'chart', 'airspace'),
    # the airport
    (r'vasi|runway-lights|aiming-point|ils-|lpv|circle-to-land|mda-vs', 'runway', 'papi'),
    (r'runway-(sign|mark|num|incur)|incursion|airport-diagram|taxiway-light', 'runway', 'sign'),
    (r'crosswind|windsock|wind-speed', 'runway', 'windsock'),
    (r'pressure-systems|fronts|surface-analysis', 'paper', 'front'),
    (r'soft-field|short-field|contaminated|hydroplaning|landing|land-an|touch-and-go|go-around|takeoff|no-flaps|ground-effect|impossible-turn|land-itself', 'runway', 'plane-land'),
    (r'crash|n4467d|safer-than', 'overcast', 'plane-side'),
    # weather
    (r'thunderstorm|cumulonimbus|microburst|squall|sigmet|severe-weather|bad-weather', 'overcast', 'storm'),
    (r'metar|taf|speci|fog|turbulence|snow|icing|de-icing|inversions|weather|cloud', 'overcast', 'cloud'),
    # finding the way
    (r'e6b|flight-computer|calculate-(your-)?flight|calculate-weight|zulu|descent-profile|hobbs|build-flight-time', 'paper', 'wheel'),
    (r'cross-country|sectional|diversion|flight-plan(ning)?|true-course', 'chart', 'wheel'),
    (r'traffic-pattern|non-towered|ground-reference|turns-around|low-wing|safety-pilot', 'fields', 'plane-turn'),
    (r'bird-strike|fod', 'overcast', 'plane-side'),
    # instruments
    (r'pitot|airspeed|v-speeds|vle-|how-fast|indicated', 'blueprint', 'dial-asi'), (r'mach', 'above', 'dial-asi'),
    (r'density|how-high|types-of-altitude|msl-vs|altimeter|pressure-altitude', 'above', 'dial-alt'),
    (r'heading|compass|deviation-and|hsi-|vor|holding|rnav|raim', 'panelnavy', 'dial-hdg'),
    (r'gyro|turn-coordinator', 'blueprint', 'gyro'),
    (r'six-pack|6-pack|glass|g1000|illusion|disorientation|unusual-att|attitude-ind', 'panel', 'dial-att'),
    (r'night|pilots-see|airplane-lights', 'dusk', 'plane-side'),
    (r'instrument|ifr', 'above', 'dial-att'),
    # the machine
    (r'multi-engine|manifold|constant-speed|taa-vs', 'panel', 'levers'),
    (r'jet|turbofan|thrust-rev|afterburner|-apu-|airbus|narrowbody|pressurization|type-rating|sweep-wing', 'blueprint', 'jet'),
    (r'engine|magneto|propeller|carburetor|avgas|turboprop', 'blueprint', 'engine'),
    (r'black-box|old-planes', 'blueprint', 'works'), (r'trim', 'blueprint', 'trim'), (r'fly-by-wire|biplane', 'blueprint', 'stick'),
    # how it flies
    (r'stall-turn|aerobatic|steep|chandelle|lazy|slow-flight|flat-spin|dutch|phugoid|adverse-yaw|turning-tend|turn-radius|standard-rate|slip|tailwheel', 'sky', 'plane-turn'),
    (r'what-is-a-stall', 'blueprint', 'plane-forces'),
    (r'wing|flap|aileron|spoiler|canard|chord|tailless|axis|size-comparison|cessna|kits', 'blueprint', 'plane-top'),
    (r'lift|drag|force|newton|bernoulli|angle-of|stability|stall|-cg|weight|load|weigh', 'blueprint', 'plane-forces'),
    (r'school|how-hard|is-it-hard|returning|timeline|part-(61|91)|covid|student-pilots-quit|roadblocks|mistakes', 'sky', 'plane-side'),
    (r'pilot|fly|flight|aviation', 'sky', 'plane-hero'),
]
SECTIONS = {k.split('/', 1)[1]: v for k, v in PAGES.items() if k.startswith('learn/')}
SECTIONS['aircraft-systems'] = ('blueprint', 'plane-side')


def place(path):
    """(scene, object) for a page, or None when it has no scene header."""
    if path.name == '404.html':  # off course: the chart, and the airplane looking for its route
        return ('chart', 'plane-top')
    rel = path.relative_to(ROOT).parent.as_posix()
    if rel in PAGES:
        return PAGES[rel]
    slug = path.parent.name
    section = SECTIONS.get(path.parent.parent.name, ('sky', 'plane-side'))
    if rel.startswith('simply-endorsed/'):
        return ('paper', 'pen')
    for rx, scene, obj in LESSONS:
        if re.search(rx, slug):
            return (scene or section[0], obj or section[1])
    return section


def prepare(path, s):
    if path.relative_to(ROOT).parts[0] == 'templates':  # authoring sources: font in, retired sheet out
        s = re.sub(r'[ \t]*<link[^>]*href="/assets/premium\.css[^>]*>\n?', '', s)
        if PRELOAD not in s:
            s = re.sub(r'([ \t]*)(<link rel="stylesheet")', lambda m: m[1] + PRELOAD + '\n' + m[1] + m[2], s, count=1)
        return s
    if '<main class="info">' in s:  # the analytics overview, privacy and terms
        s = re.sub(r'<style>\s*main\.info\{.*?</style>\n?', '', s, flags=re.S)
        if PRELOAD not in s:
            s = s.replace('<link rel="stylesheet"', PRELOAD + '\n<link rel="stylesheet"', 1)
        return re.sub(r'<body(?![^>]*data-page)([^>]*)>', r'<body\1 data-page="info">', s, count=1)
    if not re.search(r'<body[^>]*\b(journal-article|journal-library|editorial-page)\b', s) or 'class="tools-' in s:
        return s
    s = re.sub(r'[ \t]*<link[^>]*href="https://fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?', '', s)
    s = re.sub(r'[ \t]*<link[^>]*href="/assets/premium\.css[^>]*>\n?', '', s)
    if PRELOAD not in s:
        s = re.sub(r'([ \t]*)(<link rel="stylesheet")', lambda m: m[1] + PRELOAD + '\n' + m[1] + m[2], s, count=1)
    scene, obj = place(path)
    links = [f'<link rel="preload" href="/assets/scenes/{scene}{tall}.webp" as="image" type="image/webp" media="({side}-width:{px}px)" fetchpriority="high">'
             for tall, side, px in (('-tall', 'max', 1020), ('', 'min', 1021))]
    s = SCENE_LINKS.sub('', s)
    s = re.sub(r'([ \t]*)' + re.escape(PRELOAD) + r'\n', lambda m: m[0] + ''.join(m[1] + x + '\n' for x in links), s, count=1)
    s = re.sub(r'<body([^>]*?)(?: data-scene="[^"]*")?>', lambda m: f'<body{m[1]} data-scene="{scene}">', s, count=1)
    s = re.sub(r'<header class="article-header"(?: data-object="[^"]*")?', f'<header class="article-header" data-object="{obj}"', s, count=1)
    s = re.sub(r'(<section class="page-hero[^"]*")(?: data-object="[^"]*")?', lambda m: f'{m[1]} data-object="{obj}"', s, count=1)
    if re.search(r'<body[^>]*\bjournal-article\b', s):
        def title(m):
            words = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', m[2])).strip()
            return '<h1 class="is-long">' + m[2] + '</h1>' if len(words) > LONG_TITLE else '<h1>' + m[2] + '</h1>'
        s = re.sub(r'(<h1(?: class="is-long")?>)(.*?)</h1>', title, s, count=1, flags=re.S)
    return s


def pages():
    for d in ('learn', 'blog', 'simply-endorsed/blog'):
        yield from (p for p in sorted((ROOT / d).rglob('index.html')) if not p.name.startswith('._') and '_template' not in p.parts)
    yield from (ROOT / k / 'index.html' for k in PAGES if '/' not in k and k not in ('learn', 'blog'))
    yield ROOT / '404.html'
    yield from (ROOT / k / 'index.html' for k in ('analytics', 'analytics/privacy', 'analytics/terms'))


def main():
    args = sys.argv[1:]
    todo = 0
    files = [(ROOT / a).resolve() for a in args if not a.startswith('--')] or list(pages())
    for p in files:
        if '--list' in args:
            print(*place(p), p.relative_to(ROOT).parent)
            continue
        old = p.read_text(encoding='utf-8')
        new = prepare(p, old)
        if new != old:
            todo += 1
            if '--check' in args:
                print('needs 2.2: ' + str(p.relative_to(ROOT)))
            else:
                p.write_text(new, encoding='utf-8')
    if '--list' not in args:
        print(('Need' if '--check' in args else 'Prepared'), todo, 'of', len(files), 'pages')
    return 1 if '--check' in args and todo else 0


if __name__ == '__main__':
    sys.exit(main())
