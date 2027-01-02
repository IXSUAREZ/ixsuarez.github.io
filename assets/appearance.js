/* Shared Style 2.2 appearance; paper (Day) on first visit. */
(function () {
  'use strict';
  var key = 'suarez-cfi-appearance', legacyKey = 'suarez:appearance', solidKey = 'suarez:solid-controls';
  var root = document.documentElement;
  function valid(v) { return ['day', 'dark', 'system'].includes(v); }
  function normalize(v) { return v === 'light' ? 'day' : v; }
  function read(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }
  var stored = read(key), preference = stored;
  // Migrate only when the canonical key is absent. An invalid canonical value
  // deliberately resolves to Day instead of resurrecting a stale override.
  if (stored === null) {
    preference = normalize(read(legacyKey));
    if (!valid(preference)) {
      try { var prior = JSON.parse(read('pilotsolve:app')); preference = normalize(prior && prior.settings && prior.settings.theme); } catch (_) {}
    }
    if (valid(preference)) save(key, preference);
  }
  if (!valid(preference)) preference = 'day';
  var solid = read(solidKey) === 'true';
  var os = matchMedia('(prefers-color-scheme: dark)');
  var transparency = matchMedia('(prefers-reduced-transparency: reduce)');
  // Chess keeps its own design, so it also keeps its own browser bar colors.
  var own = /^\/chess(\/|$)/.test((window.location && window.location.pathname) || '');
  function themeColor(theme) {
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
      meta.setAttribute('content', theme === 'dark' ? (own ? '#181613' : '#0A1228') : (own ? '#F4F1EA' : '#EEF2F6'));
    });
  }
  function apply() {
    var dark = preference === 'system' ? os.matches : preference === 'dark';
    var theme = dark ? 'dark' : 'light';
    root.dataset.theme = preference;
    root.dataset.goldMode = dark ? 'dark' : 'day';
    root.dataset.goldFinish = 'aurum';
    root.dataset.design = 'glass';
    root.dataset.goldEffects = solid || transparency.matches ? 'quiet' : 'normal';
    root.dataset.suarezTheme = theme;
    root.dataset.suarezPreference = preference === 'day' ? 'light' : preference;
    root.dataset.suarezSolid = String(solid || transparency.matches);
    root.style.colorScheme = theme;
    themeColor(theme);
    document.querySelectorAll('[data-appearance]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(normalize(button.dataset.appearance) === preference));
      if (button.dataset.appearance === 'dark' && button.textContent.trim() === 'Dark') button.textContent = 'Night';
    });
    window.dispatchEvent(new CustomEvent('suarez:appearance', {detail: {preference: preference === 'day' ? 'light' : preference, theme: theme, solid: solid}}));
  }
  window.SuarezAppearance = {
    getPreference: function () { return preference === 'day' ? 'light' : preference; },
    getTheme: function () { return root.dataset.suarezTheme; },
    getSolid: function () { return solid; },
    setPreference: function (value) {
      value = normalize(value);
      if (!valid(value)) return;
      preference = value; save(key, value);
      // Compatibility for existing app settings consumers; canonical storage
      // continues to use only dark/day/system.
      save(legacyKey, value === 'day' ? 'light' : value); apply();
    },
    setSolid: function (value) { solid = !!value; save(solidKey, String(solid)); apply(); }
  };
  window.addEventListener('storage', function (event) {
    if (event.key === key || event.key === null) {
      var next = event.key === null ? read(key) : event.newValue;
      preference = valid(next) ? next : 'day';
      if (event.key === null) solid = read(solidKey) === 'true';
      apply();
    } else if (event.key === legacyKey) {
      var migrated = normalize(event.newValue);
      preference = valid(migrated) ? migrated : 'day'; save(key, preference); apply();
    } else if (event.key === solidKey) { solid = event.newValue === 'true'; apply(); }
  });
  [os, transparency].forEach(function (media) {
    if (media.addEventListener) media.addEventListener('change', apply); else media.addListener(apply);
  });
  apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply, {once: true});
  // Titles gain weight as they land. Heavier letters are wider, so first make sure the words break into
  // the same lines light and heavy; if they would not, the title simply stays still and nothing jumps.
  // A frame callback runs before the title is first painted, so this is never seen.
  if (!own && typeof window.requestAnimationFrame === 'function' && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var tries = 0;
    var land = function () {
      var title = document.querySelector('.page-hero h1, .article-header h1, main.info h1');
      if (!title) { if (document.readyState === 'loading' && tries++ < 600) window.requestAnimationFrame(land); return; }
      if (!document.createRange || document.fonts && !document.fonts.check('900 20px "Archivo 22"')) return;
      // Measure a hidden copy in a sealed box, so the page itself is laid out only once.
      var box = document.createElement('div'), copy = title.cloneNode(true), width = title.clientWidth;
      box.setAttribute('aria-hidden', 'true');
      box.style.cssText = 'position:absolute;left:0;top:0;width:' + width + 'px;height:1px;overflow:hidden;visibility:hidden;contain:strict';
      copy.style.cssText = 'width:' + width + 'px;max-width:none;margin:0;animation:none'; copy.removeAttribute('id');
      box.appendChild(copy); title.parentNode.insertBefore(box, title.nextSibling);
      var breaks = function (weight) {
        copy.style.fontWeight = weight;
        var range = document.createRange(), walk = document.createTreeWalker(copy, 4), top = copy.getBoundingClientRect().top, lines = '', node, match, word = /\S+/g;
        while ((node = walk.nextNode())) {
          word.lastIndex = 0;
          while ((match = word.exec(node.data))) {
            range.setStart(node, match.index); range.setEnd(node, match.index + match[0].length);
            lines += Math.round((range.getBoundingClientRect().top - top) / 12) + ' ';
          }
        }
        return lines;
      };
      var heavy = breaks(''), same = breaks('420') === heavy && breaks('560') === heavy && breaks('720') === heavy;
      box.remove();
      if (same) title.setAttribute('data-land', '');
    };
    window.requestAnimationFrame(land);
  }
  var viewport = window.visualViewport;
  var inset = null, usable = null;
  function layout() {
    // Read first, then write only what changed: each write restyles the whole page.
    var height = viewport ? viewport.height : window.innerHeight;
    var nextInset = (viewport ? Math.max(0, window.innerHeight - height - viewport.offsetTop) : 0) + 'px', nextUsable = height + 'px';
    if (nextInset !== inset) root.style.setProperty('--av-keyboard-inset', inset = nextInset);
    if (nextUsable !== usable) root.style.setProperty('--av-usable-height', usable = nextUsable);
  }
  if (viewport) { viewport.addEventListener('resize', layout); viewport.addEventListener('scroll', layout); }
  window.addEventListener('resize', layout); layout();
})();
