/* FlightRisk 2.2: the attitude gyro on the panel. Decoration only. It never reads the score, the answers or the profile,
   so a level horizon can never be mistaken for a "go". The app owns #root; this stands beside it. */
(() => {
  const root = document.getElementById('root'); if (!root || !document.body.animate) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), first = (() => { try { const k = sessionStorage.getItem('fr-panel'); sessionStorage.setItem('fr-panel', '1'); return !k; } catch { return false; } })();
  const box = document.createElement('div'); box.className = 'fr-dial'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<i class="fr-hole"></i><i class="fr-shade"></i><div class="fr-unit"><canvas></canvas><i class="fr-glass"></i><img src="/assets/scenes/o-bezel.webp" alt="" width="920" height="920" decoding="async"></div>' + [0, 1, 2, 3].map(i => `<i class="fr-screw s${i}"></i>`).join('');
  const bay = document.createElement('div'); bay.className = 'fr-bay'; bay.setAttribute('aria-hidden', 'true'); bay.append(box); root.before(bay);
  const cv = box.querySelector('canvas'), x = cv.getContext('2d'), unit = box.querySelector('.fr-unit');
  let size = 0; const fit = () => { const w = Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 2)); if (w && w !== size) { size = cv.width = cv.height = w; } };
  /* the face: 540 units from center to rim. bank > 0 is a left bank, so the horizon turns clockwise */
  function face(bank, pitch) {
    fit(); if (!size) return; const k = size / 1080, py = pitch * 13, R = Math.PI / 180;
    x.setTransform(k, 0, 0, k, size / 2, size / 2); x.save(); x.beginPath(); x.arc(0, 0, 540, 0, 7); x.clip(); x.rotate(bank * R);
    let g = x.createLinearGradient(0, -560 + py, 0, py); g.addColorStop(0, '#1553D8'); g.addColorStop(1, '#7CC0FF'); x.fillStyle = g; x.fillRect(-800, -1100 + py, 1600, 1100);
    g = x.createLinearGradient(0, py, 0, 560 + py); g.addColorStop(0, '#A5672B'); g.addColorStop(1, '#4A2A12'); x.fillStyle = g; x.fillRect(-800, py, 1600, 1100);
    x.fillStyle = '#fff'; x.fillRect(-800, py - 5, 1600, 10);
    for (const d of [-20, -10, 10, 20]) { const w = Math.abs(d) === 10 ? 90 : 140; x.fillRect(-w, py - d * 13 - 4, w * 2, 8); }
    for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) { x.save(); x.rotate(a * R); const y = Math.abs(a) === 45; x.fillStyle = y ? '#FFC531' : '#fff'; const w = y ? 16 : 10, t = a % 30 ? 478 : 455; x.fillRect(-w / 2, -532, w, 532 - t); x.restore(); }
    x.restore(); x.fillStyle = '#FFC531'; x.beginPath(); x.moveTo(0, -452); x.lineTo(-30, -398); x.lineTo(30, -398); x.closePath(); x.fill(); x.strokeStyle = '#1A1405'; x.lineWidth = 6; x.stroke();
    x.lineCap = 'round'; x.lineJoin = 'round'; for (const [w, c] of [[34, '#1A1405'], [22, '#FFC531']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(-300, 0); x.lineTo(-130, 0); x.lineTo(-90, 44); x.moveTo(300, 0); x.lineTo(130, 0); x.lineTo(90, 44); x.stroke(); }
    x.fillStyle = '#FFC531'; x.beginPath(); x.arc(0, 0, 17, 0, 7); x.fill();
  }
  /* a gyro coming up to speed: it starts tumbled, wanders in a slowing circle, and ends level */
  const SPIN = 3.1, heavy = u => { u = Math.min(1, Math.max(0, u)); return 1 - Math.pow(1 - u, 3.2); };
  const pose = t => { const e = heavy(t / SPIN), w = Math.exp(-t * 1.15) * Math.min(1, t * 2.4), n = 6.1 * t - .55 * t * t * (t < 3.6 ? 1 : 0);
    return [-66 * (1 - e) + 19 * w * Math.sin(n), 21 * (1 - e) + 8 * w * Math.cos(n) + .22 * w * Math.sin(t * 92)]; };
  const idle = t => [.55 * Math.sin(t * .83) + .3 * Math.sin(t * 1.91 + 1), .35 * Math.sin(t * .61 + 2)];
  let seen = true, t0 = 0, from = 0, raf = 0, last = 0, rest = false;
  const loop = now => { raf = 0; if (still.matches) { face(0, 0); return; } const t = (now - t0) / 1000 - from;
    if (t < SPIN + 1.6) { const a = pose(Math.max(0, t)), i = idle(t), m = heavy((t - 1.4) / 2.6); face(a[0] + i[0] * m, a[1] + i[1] * m); } else if (now - last > 40) { last = now; const i = idle(t); face(i[0], i[1]); }
    if (seen && !document.hidden) raf = requestAnimationFrame(loop); else rest = true; };
  const wake = () => { if (!raf && t0) { rest = false; raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(box); document.addEventListener('visibilitychange', () => document.hidden || wake()); addEventListener('resize', () => { size = 0; if (still.matches || rest) face(0, 0); else wake(); });
  const settle = 'cubic-bezier(.2,1.24,.36,1)', drop = 'cubic-bezier(.3,.02,.2,1)', play = (n, k, o) => n.animate(k, { fill: 'backwards', easing: settle, ...o });
  function mount() { // the hole first, then the instrument drops in, four screws turn home, and the gyro spins up
    play(unit, [{ transform: 'translate(9%,-46%) scale(1.5) rotate(17deg)', opacity: 0 }, { opacity: 1, offset: .22 }, { transform: 'translate(0,0) scale(.985) rotate(-.6deg)', offset: .82 }, { transform: 'none' }], { duration: 760, easing: drop });
    play(box.querySelector('.fr-shade'), [{ transform: 'translate(-6%,22%) scale(1.16)', opacity: 0 }, { opacity: .5, offset: .4 }, { transform: 'none', opacity: 1 }], { duration: 760, easing: drop });
    box.querySelectorAll('.fr-screw').forEach((n, i) => play(n, [{ transform: 'scale(2.1) rotate(-560deg)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none', opacity: 1 }], { delay: 600 + [0, 2, 1, 3][i] * 110, duration: 620 }));
  }
  const plates = () => [...root.querySelectorAll('#profile .shadow-e1.bg-white,#profile aside>.bg-white')].filter(n => n.offsetHeight && n.getBoundingClientRect().top < innerHeight);
  function arrive(d) { // the page's own parts: the headline gains weight once, and the plates settle onto the panel
    const h = root.querySelector('h1'); if (h) play(h, [{ fontWeight: 300 }, { fontWeight: 900 }], { delay: d, duration: 620, easing: drop });
    plates().forEach((n, i) => play(n, [{ transform: 'perspective(1400px) translateY(46px) rotateX(-13deg)' }, { transform: 'none' }], { delay: d + 60 + i * 110, duration: 720 }));
  }
  let here = null;
  const look = () => { const h = root.querySelector('h1'); if (!h || h === here) return; const again = here; here = h; if (still.matches) { t0 = performance.now(); face(0, 0); box.classList.add('on'); return; }
    box.classList.add('on'); t0 = performance.now(); if (first && !again) { from = .42; face(-66, 21); mount(); arrive(120); } else { from = -SPIN - 2; if (again) arrive(0); } wake(); };
  /* the live number turns over like a counter when the app changes it. The text itself is the app's. */
  const roll = m => { if (still.matches) return; for (const r of m) { const n = r.target.nodeType === 3 ? r.target.parentElement : null; if (!n || !n.matches('.tnum') || !n.closest('aside,[aria-label="Assessment progress and risk summary"],#profile')) continue; const up = (parseFloat(r.target.data) || 0) >= (parseFloat(r.oldValue) || 0);
      n.animate([{ transform: `translateY(${up ? .42 : -.42}em)`, opacity: .15 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: settle }); } };
  new MutationObserver(m => { look(); roll(m); }).observe(root, { childList: true, subtree: true, characterData: true, characterDataOldValue: true }); look();
})();
