/* Simply Endorsed opens like a logbook. Decoration only: it never reads, stores or changes an endorsement. */
(() => {
  const html = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)'), book = document.querySelector('.se-book'), root = document.getElementById('se-workspace');
  if (!book || !root || !Element.prototype.animate) return;
  const heavy = 'cubic-bezier(.62,.02,.18,1)', settle = 'cubic-bezier(.2,.9,.25,1)', back = 'cubic-bezier(.3,1.5,.5,1)';
  const el = (c, h = '') => { const d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); d.innerHTML = h; return d; };
  const where = () => { const p = new URLSearchParams(location.search); return ['view', 'group', 'task', 'collection', 'category', 'path', 'topic', 'mode', 'q'].map(k => p.get(k) || '').join('|'); };
  const home = () => !!root.querySelector('.se-home-heading');
  const play = (n, k, o) => n.animate(k, { fill: 'backwards', easing: settle, ...o });

  /* ---- the cover ---- */
  let cover = null, runs = [], opening = false;
  const q = new URLSearchParams(location.search), first = (() => { try { return !sessionStorage.getItem('se-logbook'); } catch { return false; } })();
  if (first && !still.matches && !document.hidden && ![...q.keys()].some(k => k !== 'view') && (q.get('view') || 'tasks') === 'tasks') {
    try { sessionStorage.setItem('se-logbook', '1'); } catch {}
    opening = true; html.classList.add('se-opening');
    cover = [el('se-back'), el('se-leaf'), el('se-leaf'), el('se-cover', '<i></i><b></b>')]; book.prepend(cover[0]); book.append(...cover.slice(1));
    setTimeout(() => opening && !runs.length && close(), 5000);
  }
  function close() {
    if (!opening) return; opening = false; for (const a of runs) a.cancel(); runs = []; cover.forEach(c => c.remove()); html.classList.remove('se-opening');
    for (const e of ['pointerdown', 'keydown', 'wheel', 'touchmove']) removeEventListener(e, close, true);
  }
  function open() {
    for (const e of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(e, close, { capture: true, passive: true });
    const tall = innerHeight > innerWidth, pose = tall ? 'perspective(1700px) translate3d(-3vw,0,0) rotateX(36deg) rotateZ(-13deg) scale(.66)' : 'perspective(2100px) translate3d(1vw,1vh,0) rotateX(42deg) rotateZ(-17deg) scale(.68)';
    const go = (n, k, d, l, e = heavy) => { const a = n.animate(k, { delay: d, duration: l, easing: e, fill: 'both' }); runs.push(a); return a; };
    const flat = go(book, [{ transform: pose }, { transform: 'perspective(2100px) translate3d(0,0,0) rotateX(0deg) rotateZ(0deg) scale(1)' }], 190, 1000);
    go(cover[3], [{ transform: 'translateZ(9px) rotateY(0deg)' }, { transform: 'translateZ(9px) rotateY(-176deg)' }], 40, 900);
    go(cover[2], [{ transform: 'translateZ(6px) rotateY(0deg)' }, { transform: 'translateZ(6px) rotateY(-174deg)' }], 190, 860);
    go(cover[1], [{ transform: 'translateZ(3px) rotateY(0deg)' }, { transform: 'translateZ(3px) rotateY(-172deg)' }], 290, 840);
    flat.finished.then(close, () => {}); arrive(660);
  }

  /* ---- things settle on the page: tabs slide out, letters gain weight, cards land, the pen signs ---- */
  function letters(h, delay) {
    if (!h || h.childElementCount || h.offsetHeight > 420) return; const t = h.firstChild, text = h.textContent; if (!t) return;
    const words = text.match(/\S+\s*/g) || [], lines = []; let top = null; // measured in the page's own layout, so a tilted book does not matter
    h.replaceChildren(...words.map(w => { const s = document.createElement('span'); s.textContent = w; return s; })); for (const s of [...h.children]) { if (s.offsetTop !== top) { lines.push(''); top = s.offsetTop; } lines[lines.length - 1] += s.textContent; }
    const H = h.offsetHeight; h.style.height = H + 'px'; h.replaceChildren(...lines.map(l => { const s = document.createElement('span'); s.style.cssText = 'display:block;white-space:nowrap'; s.textContent = l; return s; }));
    Promise.all([...h.children].map((s, i) => play(s, [{ fontWeight: 260, opacity: 0, transform: 'translateY(.22em)' }, { opacity: 1, offset: .3 }, { fontWeight: 900, opacity: 1, transform: 'none' }], { delay: delay + i * 90, duration: 620 }).finished)).catch(() => {}).then(() => { h.textContent = text; h.style.height = ''; });
  }
  function arrive(d = 0) {
    if (still.matches) return; const all = s => [...root.querySelectorAll(s)].filter(n => n.getClientRects().length).slice(0, 18);
    if (d) all('.se-category-rail .se-category-group,.se-category-rail .se-category-all').forEach((n, i) => play(n, [{ transform: 'translateX(70%)' }, { transform: 'none' }], { delay: d + 60 + i * 26, duration: 520, easing: back }));
    if (d < 100) letters(root.querySelector('.se-main h1'), d + 40); // the opening leaves the headline alone, so it is there as early as it can be
    all('.se-task-card,.se-path,.se-category-tile,.se-guide-directory>a').forEach((n, i) => play(n, [{ opacity: 0, transform: 'translateY(34px) rotate(' + (i % 2 ? 1.6 : -1.6) + 'deg)' }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'none' }], { delay: d + 130 + i * 42, duration: 560 }));
    all('.se-endorsement-row,.se-check-item,.se-guide-question').forEach((n, i) => play(n, [{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(-8px -8px -8px -8px)' }], { delay: d + 90 + i * 26, duration: 420 }));
    sign(d + 420);
  }
  const LINE = 'M18 96C40 30 74 8 78 30C82 54 40 104 34 118C30 126 46 118 60 96C72 78 86 70 88 82C90 94 76 104 84 106C96 108 106 78 116 76C126 74 112 104 122 106C134 108 150 40 166 22C176 12 180 26 168 52C156 80 146 100 152 107C160 114 176 80 188 78C198 76 186 104 196 106C208 108 214 84 226 80C238 76 232 104 244 104C262 104 268 70 300 74C330 78 300 112 352 98C380 90 396 78 408 70';
  function sign(delay) {
    const h = root.querySelector('.se-home-heading'); if (!h || h.querySelector('.se-sign')) return;
    const s = el('se-sign', `<svg viewBox="0 0 430 150"><path class="r" d="M6 128H424" pathLength="1"/><path class="i" d="${LINE}" pathLength="1"/></svg><img src="/assets/scenes/o-pen.webp" width="800" height="640" alt="">`); h.append(s);
    if (delay == null || still.matches) return; const [r, i] = s.querySelectorAll('path'), pen = s.querySelector('img'), L = i.getTotalLength(), P = [], n = 40;
    for (let k = 0; k <= n; k++) { const p = i.getPointAtLength(L * k / n); P.push({ left: p.x / 430 * 100 + '%', top: p.y / 150 * 100 + '%' }); }
    play(r, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: delay - 200, duration: 500 });
    play(i, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: delay + 300, duration: 1150, easing: 'linear' });
    play(pen, [{ opacity: 0, transform: 'translate(46%,-96%) rotate(calc(var(--r) + 20deg))' }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'translate(0,-100%) rotate(var(--r))' }], { delay, duration: 300 });
    play(pen, P, { delay: delay + 300, duration: 1150, easing: 'linear' });
  }

  /* ---- moving between views turns the page ---- */
  let key = where(), detail = null, old = null, ticked = null, backward = false;
  const note = e => {
    const c = root.querySelector('.se-content'); if (c) { const b = c.getBoundingClientRect(); old = { top: b.top, w: b.width }; }
    const t = e.target && e.target.closest ? e.target : null; backward = e.type === 'popstate' || !!(t && t.closest('.se-back-link,[data-action="back-search"]')); const k = t && t.closest('[data-check]'); ticked = k ? k.dataset.check : null;
  };
  addEventListener('click', note, true); addEventListener('popstate', note, true); addEventListener('change', note, true);
  function turn(gone) {
    const now = root.querySelector('.se-content'), shell = root.querySelector('.se-browse-shell'); if (!now || !shell || !gone || innerHeight < 300) return;
    const b = now.getBoundingClientRect(), y = Math.max(0, b.top), h = innerHeight - y; if (h < 160) return;
    const strip = n => { n.removeAttribute('id'); n.querySelectorAll('[id],[name],[for]').forEach(x => { x.removeAttribute('id'); x.removeAttribute('name'); x.removeAttribute('for'); }); n.querySelectorAll('.se-sign img').forEach(x => x.remove()); return n; };
    const page = (n, top) => { const d = el('se-face'); n.style.cssText = `position:absolute;left:0;top:${top - y}px;width:${b.width}px;margin:0`; d.append(n); return d; };
    const box = el('se-turn'), leaf = el('se-sheet'), shade = el('se-shade'); box.inert = true; box.style.cssText = `left:${b.left}px;top:${y}px;width:${b.width}px;height:${h}px`;
    const was = page(strip(gone), old ? old.top : b.top);
    if (backward) { box.append(was, shade); leaf.append(page(strip(now.cloneNode(true)), b.top), el('se-face se-blank')); } else { box.append(shade); leaf.append(was, el('se-face se-blank')); }
    box.append(leaf); root.append(box);
    const K = [{ transform: 'perspective(2400px) rotateY(0deg)' }, { transform: 'perspective(2400px) rotateY(-178deg)' }], o = { duration: 640, easing: 'cubic-bezier(.45,.04,.25,1)', fill: 'both', direction: backward ? 'reverse' : 'normal' };
    box.animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { ...o, easing: 'linear', direction: 'normal' });
    shade.animate([{ opacity: .5 }, { opacity: 0 }], { ...o, direction: backward ? 'reverse' : 'normal' }); leaf.animate(K, o).finished.then(() => box.remove(), () => box.remove());
  }
  new MutationObserver(list => {
    const shell = list.flatMap(m => [...m.addedNodes]).find(n => n.classList && n.classList.contains('se-browse-shell')); if (!shell) return;
    const gone = list.flatMap(m => [...m.removedNodes]).find(n => n.classList && n.classList.contains('se-browse-shell')), k = where(), d = root.querySelector('.se-detail'), id = d ? d.dataset.endorsement : null;
    try {
      if (!gone) { if (opening) open(); else if (still.matches || !home()) sign(); else arrive(1); }
      else if (k !== key) { if (still.matches) sign(); else { turn(gone.querySelector('.se-content')); if (home()) sign(420); } }
      else {
        sign(); if (still.matches) { ticked = null; } else {
          if (id && id !== detail) { play(d, [{ opacity: 0, transform: 'translate(30px,26px) rotate(1.8deg)' }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'none' }], { duration: 480 }); d.classList.add('is-arriving'); }
          if (ticked) { const c = root.querySelector(`[data-check="${CSS.escape(ticked)}"]`), it = c && c.closest('.se-check-item'); if (it && it.classList.contains('is-done')) it.classList.add('just-done'); }
        }
      }
    } catch (e) { root.querySelectorAll(':scope>.se-turn').forEach(n => n.remove()); close(); }
    key = k; detail = id; ticked = null; backward = false;
  }).observe(root, { childList: true });
})();
