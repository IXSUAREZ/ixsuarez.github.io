/* PilotSolve 2.2: a flight computer lines up, then the view dives through its center onto the panel.
   Decoration only. It never covers a tap: touches go straight to the tools underneath and close it at once.
   The speed index stops on 12 (120 knots), with both log scales at their true angles. */
(() => {
  const root = document.getElementById('root'); if (!root || !document.body.animate) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), settle = 'cubic-bezier(.2,1.24,.36,1)', drop = 'cubic-bezier(.3,.02,.2,1)';
  const play = (n, k, o) => n.animate(k, { fill: 'both', easing: settle, ...o }), A = n => 360 * Math.log10(n / 10), all = q => [...root.querySelectorAll(q)];
  const land = (n, d, i) => n.animate([{ transform: 'perspective(900px) translateY(54px) rotateX(-24deg) scale(.96)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { delay: d + i * 55, duration: 620, easing: settle, fill: 'backwards' });
  const KEY = 'suarez-ps-opening', due = (() => { try { return Date.now() - (+localStorage.getItem(KEY) || 0) > 432e5; } catch { return false; } })() && !still.matches; // at most once in 12 hours
  const load = u => { const i = new Image(); i.alt = ''; i.src = '/assets/scenes/wheel-' + u + '.webp'; return i; }, o = due && load('outer'), n = due && load('inner'); // asked for before the app itself, so they are ready when it is
  /* ---- the page's own parts ---- */
  function arrive(d, full) {
    const h = root.querySelector('.pilot-content h1'); if (h) h.animate([{ fontWeight: 300 }, { fontWeight: 900 }], { delay: d, duration: 560, easing: drop, fill: 'backwards' });
    if (full) { all('.favorite-tile').forEach((n, i) => land(n, d + 40, i)); all('.utilities button').forEach((n, i) => land(n, d + 240, i));
      all('.favorite-tile>svg').forEach((n, i) => n.animate([{ rotate: '-130deg' }, { rotate: '0deg' }], { delay: d + 190 + i * 55, duration: 900, easing: 'cubic-bezier(.25,1.5,.4,1)', fill: 'backwards' })); }
  }
  /* ---- the flight computer ---- */
  function open() {
    const late = new Promise((_, no) => setTimeout(no, 420)); // on a slow line the tools matter more than the show
    Promise.race([Promise.all([o.decode(), n.decode()]), late]).then(() => {
      if (!root.querySelector('.favorite-tile') || touched) return;
      try { localStorage.setItem(KEY, Date.now()); } catch {}
      const box = document.createElement('div'); box.className = 'ps-open'; box.setAttribute('aria-hidden', 'true'); const w = document.createElement('div'); w.className = 'ps-wheel'; const hair = document.createElement('i'); hair.className = 'ps-hair'; o.className = 'ps-disc'; n.className = 'ps-disc'; w.append(o, n, hair); box.append(w); document.body.append(box);
      const turn = -A(12), stop = turn + A(12) - A(60); // the index ends on 12, at the top
      play(w, [{ transform: 'perspective(1500px) translateY(6%) rotateX(56deg) rotateZ(-34deg) scale(.82)' }, { transform: 'perspective(1500px) rotateX(0deg) rotateZ(0deg) scale(1)' }], { duration: 900, easing: 'cubic-bezier(.3,.1,.15,1)' });
      play(o, [{ rotate: turn - 96 + 'deg' }, { rotate: turn + 'deg' }], { duration: 960, easing: 'cubic-bezier(.16,.8,.24,1)' });
      play(n, [{ rotate: stop + 620 + 'deg' }, { rotate: stop - 5 + 'deg', offset: .86 }, { rotate: stop + 'deg' }], { duration: 1040, easing: 'cubic-bezier(.12,.7,.2,1)' });
      play(hair, [{ rotate: '148deg', opacity: 0 }, { opacity: 1, offset: .2 }, { rotate: '0deg', opacity: 1 }], { delay: 380, duration: 640 });
      const dive = play(w, [{ scale: '1', opacity: 1 }, { opacity: 1, offset: .6 }, { scale: '7.5', opacity: 0 }], { delay: 1130, duration: 520, easing: 'cubic-bezier(.6,.02,.5,1)' });
      play(box, [{ backgroundColor: 'rgb(12 14 20/1)', '--ps-v': 1 }, { backgroundColor: 'rgb(12 14 20/0)', '--ps-v': 0 }], { delay: 1190, duration: 330, easing: 'ease-in' });
      arrive(1290, true);
      const shut = () => { box.remove(); EV.forEach(e => removeEventListener(e, now, true)); }, now = () => { shut(); root.getAnimations({ subtree: true }).forEach(a => a instanceof CSSTransition || a.finish?.()); }, EV = ['pointerdown', 'keydown', 'wheel', 'touchstart']; EV.forEach(e => addEventListener(e, now, { capture: true, passive: true }));
      dive.finished.then(shut, shut); setTimeout(shut, 4000);
    }).catch(() => {});
  }
  let touched = false, view = ''; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = true; }, { capture: true, once: true, passive: true });
  /* ---- a new page settles, and a result turns over like a counter. The text is always the app's own. ---- */
  new MutationObserver(m => {
    const h = root.querySelector('.pilot-app h1'); if (!h) return;
    if (h.textContent !== view) { const first = !view; view = h.textContent; if (still.matches) return; if (first) { if (root.querySelector('.favorite-tile') && due) open(); return; }
      if (root.querySelector('.favorite-tile')) { arrive(0, true); return; }
      h.animate([{ fontWeight: 300 }, { fontWeight: 900 }], { duration: 480, easing: drop });
      const face = root.querySelector('.pilot-content .result-panel'); if (face) face.animate([{ transform: 'perspective(900px) translateY(-34px) rotateX(26deg) scale(1.05)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: settle }); // the readout drops into the panel, then the inputs line up under it
      all('.pilot-content>:not(.result-panel,.input-group),.pilot-content .input-group>*,.pilot-content .panel').slice(0, 12).forEach((n, i) => n.animate([{ transform: 'translateX(38px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 70 + i * 32, duration: 380, easing: settle, fill: 'backwards' })); return; }
    if (still.matches) return; const seen = new Set();
    for (const r of m) { const e = r.target.nodeType === 1 ? r.target : r.target.parentElement, n = e?.closest?.('.result-number,.result-value'); if (!n || seen.has(n)) continue; seen.add(n); n.animate([{ transform: 'translateY(.38em)', opacity: .1 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: settle }); }
  }).observe(root, { childList: true, subtree: true, characterData: true });
})();
