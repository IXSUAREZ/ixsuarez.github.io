/* Crank & Core stage: studio light, engine materials and the opening animation.
   A presentation layer around the pinned app. It never changes geometry, part data, teaching colours or
   calculations, never delays the model, and does nothing at all if a hook it needs is missing.
   While the model downloads, the engine's real crankshaft, rods and pistons turn on the sheet: drawn in line,
   then filled with metal exactly as far as the download has come. When the model arrives it assembles around them. */
(() => {
  'use strict';
  const HERE = new URL('.', document.currentScript.src).href, LIB = HERE + 'assets/lycoming-3188311/';
  const still = matchMedia('(prefers-reduced-motion: reduce)'), RAD = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, d) => clamp((t - a) / d);
  // the films' easings: heavy parts settle slowly, small parts snap with a little overshoot
  const heavy = t => t <= 0 ? 0 : t >= 1 ? 1 : (1 - (1 + 8.5 * t) * Math.exp(-8.5 * t)) / (1 - 9.5 * Math.exp(-8.5));
  const back = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-7 * t) * Math.cos(9.6 * t) * (1 - t * t * t);
  const inout = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 3);

  /* ---- real download progress ---- */
  const net = { file: '', got: 0, size: 0, seq: 0 };
  const fetch0 = window.fetch, SIZE = { rotax: 19.7e6, lycoming: 75.1e6 };
  window.fetch = function (input) {
    const m = /models\/(rotax|lycoming)[\w-]*\.(json|glb\.gz)/.exec(String(input && input.url || input)), r = fetch0.apply(this, arguments);
    if (!m) return r;
    if (m[2] === 'json') { net.file = m[1]; net.got = 0; net.size = SIZE[m[1]]; net.seq++; trainFor(m[1]); return r; }
    const seq = net.seq;
    return r.then(res => {
      if (!res.ok || !res.body || typeof TransformStream !== 'function') return res;
      net.size = +res.headers.get('content-length') || net.size;
      try {
        return new Response(res.body.pipeThrough(new TransformStream({ transform(chunk, c) { if (seq === net.seq) net.got += chunk.byteLength; c.enqueue(chunk); } })), { status: res.status, statusText: res.statusText, headers: res.headers });
      } catch { return res; }
    });
  };

  /* ---- the crank train ---- */
  const files = {}, trains = {};
  let T = null, V = null, stage = null, failed = false;
  function trainFor(file) {
    return files[file] ||= fetch0(HERE + 'loader/' + file + '.bin').then(r => { if (!r.ok) throw 0; return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(unpack).catch(() => null);
  }
  function unpack(buf) {
    const b = new Uint8Array(buf), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), { lo, s } = head; let o = 4 + n;
    const u16 = c => { const a = new Uint16Array(c); let p = 0; for (let i = 0; i < c; i++) { p = (p + b[o + i] + (b[o + c + i] << 8)) & 65535; a[i] = p; } o += c * 2; return a; };
    const u8 = c => { const a = new Uint8Array(c); let p = 0; for (let i = 0; i < c; i++) { p = (p + b[o + i]) & 255; a[i] = p; } o += c; return a; };
    head.mesh = {};
    for (const [k, nv, ni, nl] of head.parts) {
      const P = [u16(nv), u16(nv), u16(nv)], N = [u8(nv), u8(nv)], index = u16(ni), line = u16(nl), pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3);
      for (let i = 0; i < nv; i++) {
        for (let a = 0; a < 3; a++) pos[i * 3 + a] = lo + P[a][i] * s;
        let x = N[0][i] / 127.5 - 1, y = N[1][i] / 127.5 - 1; const z = 1 - Math.abs(x) - Math.abs(y);
        if (z < 0) { const q = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = q; }
        const l = Math.hypot(x, y, z) || 1; nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l;
      }
      head.mesh[k] = { pos, nor, index, line };
    }
    return head;
  }
  function buildTrain(d) {
    const below = new T.Plane(new T.Vector3(0, 0, -1), 0), above = new T.Plane(new T.Vector3(0, 0, 1), 0), group = new T.Group(), spin = new T.Group(), rods = [], pistons = [];
    const metal = (hex, metalness, roughness) => new T.Std({ color: hex, metalness, roughness, clippingPlanes: [below] });
    const M = { crank: metal(0xa3adb7, .96, .25), dark: metal(0x5f6c7a, .9, .34), rod: metal(0x8f9aa5, .96, .3), piston: metal(0xd3d8dc, .84, .3), rings: metal(0xb4bcc4, .96, .2) };
    const cut = new T.Basic({ color: 0xffb400, side: 1, clippingPlanes: [below], toneMapped: false });
    const mask = new T.Basic({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5, clippingPlanes: [above] });
    const ink = new T.LineMat({ color: 0xffffff, transparent: true, opacity: .78, clippingPlanes: [above] });
    const G = {};
    for (const k in d.mesh) {
      const m = d.mesh[k], g = G[k] = new T.Geometry(), e = new T.Geometry(), P = new T.Attr(m.pos, 3);
      g.setAttribute('position', P); g.setAttribute('normal', new T.Attr(m.nor, 3)); g.setIndex(new T.Attr(m.index, 1)); e.setAttribute('position', P); e.setIndex(new T.Attr(m.line, 1)); g.edges = e;
    }
    const put = (k, to) => {
      const a = new T.Mesh(G[k], M[k]); a.castShadow = a.receiveShadow = true;
      const c = new T.Mesh(G[k], cut), m = new T.Mesh(G[k], mask), l = new T.Lines(G[k].edges, ink); m.renderOrder = -2; l.renderOrder = -1; to.add(a, c, m, l);
    };
    put('crank', spin); put('dark', spin); group.add(spin);
    for (let i = 0; i < d.cyl.length; i++) { const r = new T.Group(), p = new T.Group(); put('rod', r); put('piston', p); put('rings', p); group.add(r, p); rods.push(r); pistons.push(p); }
    let z0 = 1, z1 = -1, x1 = 0; for (const k of ['crank', 'dark']) { const p = d.mesh[k].pos; for (let i = 2; i < p.length; i += 3) { z0 = Math.min(z0, p[i]); z1 = Math.max(z1, p[i]); } } x1 = d.r + d.L + .05;
    // the measuring frame that travels with the download
    const h = x1 * .62, w = x1 * 1.12, t = x1 * .07, q = [], L = (...a) => q.push(...a);
    for (const [a, b] of [[[-w, -h], [w, -h]], [[w, -h], [w, h]], [[w, h], [-w, h]], [[-w, h], [-w, -h]]]) L(...a, 0, ...b, 0);
    for (const [x, y] of [[-w, -h], [w, -h], [w, h], [-w, h]]) { const sx = Math.sign(x), sy = Math.sign(y); L(x, y, 0, x + sx * t, y, 0, x, y, 0, x, y + sy * t, 0); }
    const fg = new T.Geometry(); fg.setAttribute('position', new T.Attr(new Float32Array(q), 3)); const frame = new T.Lines(fg, new T.LineMat({ color: 0xffc531, transparent: true, opacity: 1, toneMapped: false })); group.add(frame);
    const pose = deg => {
      spin.rotation.z = deg * d.ratio * RAD;
      d.cyl.forEach(([ax, z, phase, sw], i) => { const s = (deg + phase) * RAD, bx = ax * d.r * Math.cos(s), by = sw * d.r * Math.sin(s), sx = ax * (d.r * Math.cos(s) + Math.sqrt(d.L * d.L - (d.r * Math.sin(s)) ** 2)); rods[i].position.set(bx, by, z); rods[i].rotation.z = Math.atan2(-by, sx - bx) - Math.PI; pistons[i].position.set(sx, 0, z); pistons[i].rotation.z = ax < 0 ? 0 : Math.PI; });
    };
    const fill = p => { const z = lerp(z0 - .012, z1 + .012, p); below.constant = z; above.constant = -z; frame.position.z = z; frame.material.opacity = p > .999 ? 0 : .95; frame.visible = p < .999; };
    pose(0); fill(0);
    return { group, pose, fill, size: [x1, h, z1 - z0], center: new T.Vector3(0, 0, (z0 + z1) / 2) };
  }

  /* ---- studio light and materials ---- */
  function studio(v) {
    const S = new T.Scene(), c = document.createElement('canvas'); c.width = 8; c.height = 256; const x = c.getContext('2d'), G = x.createLinearGradient(0, 0, 0, 256);
    for (const [o, k] of [[0, '#ffffff'], [.36, '#d9dee6'], [.5, '#9aa2af'], [.56, '#4c5361'], [.7, '#7f8794'], [1, '#b9bec6']]) G.addColorStop(o, k); x.fillStyle = G; x.fillRect(0, 0, 8, 256);
    const t = new T.CanvasTexture(c); t.colorSpace = 'srgb'; S.add(new T.Mesh(new T.Sphere(20, 32, 24), new T.Basic({ map: t, side: 1 })));
    const box = (w, h, p, k) => { const m = new T.Mesh(new T.Plane3(w, h), new T.Basic({ color: new T.Color(k, k, k), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); S.add(m); };
    box(9, 5, [-7, 9, 7], 7); box(3, 9, [11, 3, 5], 5); box(12, 2.2, [0, 5, -12], 4); box(9, 5, [-2.5, 2, 13], 2.4);
    const pm = new T.PMREM(v.renderer), env = pm.fromScene(S, .02).texture; pm.dispose(); t.dispose();
    v.scene.environment = env; v.scene.environmentIntensity = .95;
    v.renderer.toneMapping = 7; v.renderer.toneMappingExposure = 1.02;
    const lights = v.scene.children.filter(o => o.isDirectionalLight), key = lights[0], rim = lights[1], hemi = v.scene.children.find(o => o.isHemisphereLight);
    if (hemi) hemi.intensity = .18;
    key.color.set(0xffffff); key.intensity = 2.5; key.position.set(-1.5, 3.1, 1.9); rim.color.set(0xdfe9ff); rim.intensity = 1.25; rim.position.set(2.6, 1.2, -2.4);
    const R = v.renderer.shadowMap; R.enabled = true; R.type = 1; R.autoUpdate = false; R.needsUpdate = true;
    key.castShadow = true; const sh = key.shadow, big = matchMedia('(min-width:700px)').matches; sh.mapSize.set(big ? 2048 : 1024, big ? 2048 : 1024); sh.radius = 3.2; sh.bias = -.0012; sh.normalBias = .004; const q = sh.camera; q.left = q.bottom = -1.15; q.right = q.top = 1.15; q.near = .2; q.far = 8; q.updateProjectionMatrix();
    v.scene.add(key.target);
    // the sheet behind the engine takes its shadow
    class SheetShadow extends T.Material { constructor() { super(); this.isShadowMaterial = true; this.type = 'ShadowMaterial'; this.color = new T.Color(0x020a26); this.transparent = true; this.opacity = .42; this.fog = false; this.depthWrite = false; } }
    const wall = new T.Mesh(new T.Plane3(12, 12), new SheetShadow()); wall.receiveShadow = true; wall.renderOrder = -5; wall.visible = false; v.scene.add(wall);
    return { key, wall };
  }
  // richer metal, paint and rubber. Hue stays; only how the surface takes light changes.
  function surface(s) {
    const c = s.color, hsl = {}; c.getHSL(hsl); const m = s.metalness;
    if (m > .78) { c.offsetHSL(0, 0, hsl.l < .3 ? .03 : .1); s.metalness = .97; s.roughness = clamp(s.roughness * .92, .2, .4); s.envMapIntensity = 1.12; }
    else if (m > .45) { if (hsl.s < .14) c.offsetHSL(0, 0, .035); s.metalness = .86; s.roughness = clamp(s.roughness * 1.02, .3, .46); s.envMapIntensity = 1.1; }
    else if (hsl.l < .1) { s.roughness = clamp(s.roughness, .42, .62); s.envMapIntensity = .95; }
    else if (hsl.s > .25) { c.offsetHSL(0, .05, 0); s.metalness = Math.min(m, .1); s.roughness = clamp(s.roughness * .72, .24, .42); s.envMapIntensity = 1; }
    else s.envMapIntensity = 1;
  }
  const dressed = new WeakSet();
  function dress(v) {
    if (!v.engine || dressed.has(v.engine)) return; dressed.add(v.engine);
    const seen = new Set();
    for (const it of v.engine.items) for (const m of [].concat(it.mesh.material)) { const s = m.userData && m.userData.studySurface; if (!s || seen.has(s)) continue; seen.add(s); surface(s); }
    if (v.propeller) v.propeller.group.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    v.materialSignature = '';
  }

  /* ---- finding the viewer behind the canvas ---- */
  function viewerOf(controls) {
    const host = controls.domElement && controls.domElement.closest && controls.domElement.closest('.canvas-host'); if (!host) return null;
    const k = Object.keys(host).find(k => k.startsWith('__reactFiber$'));
    for (let f = k && host[k]; f; f = f.return) for (let m = f.memoizedState; m && typeof m === 'object' && 'next' in m; m = m.next) { const c = m.memoizedState && m.memoizedState.current; if (c && c.controls === controls && c.group && c.applyPose && c.fitCollectionPresentation) return c; }
    return null;
  }

  // how the camera is turned when it looks along the opening direction
  function eyeQ(cam, d) { const q = cam.quaternion.clone(), p = cam.position.clone(), c = cam.quaternion.clone(); cam.position.copy(d); cam.lookAt(0, 0, 0); q.copy(cam.quaternion); cam.position.copy(p); cam.quaternion.copy(c); return q; }

  function attach(v) {
    const { key, wall } = studio(v), host = v.renderer.domElement.closest('.canvas-host'), root = document.documentElement;
    const s = { v, mode: 'idle', train: null, file: '', t0: 0, deg: 0, last: 0, p: 0, engine: null, parts: null, cam: new T.Vector3(), tgt: new T.Vector3(), from: null, size: '' };
    let pace = 16, beat = 0, owed = 0; // on a slow device the shadow follows a playing engine every fourth frame
    const pose0 = v.applyPose, dir = new T.Vector3(-1, .56, 1).normalize();
    v.applyPose = function () { if (this.engine) dress(this); pose0.call(this); const g = this.settings; key.shadow.intensity = g.xray || g.combustion || g.section !== 'off' ? 0 : .86; if (pace < 30 || ++beat % 4 === 0 || !g.playing) v.renderer.shadowMap.needsUpdate = true; };
    let inside = 0; for (const k of ['setEngine', 'setView', 'setCollectionPresentation', 'resizeViewport', 'renderPresentation', 'fit', 'fitCollectionPresentation']) { const f = v[k]; if (typeof f === 'function') v[k] = function (...a) { inside++; try { return f.apply(this, a); } finally { inside--; } }; }
    s.busy = () => inside > 0;
    const loading = app => app.classList.contains('is-loading');
    const place = (dist, target, d) => { v.controls.target.copy(target); v.camera.position.copy(target).addScaledVector(d, dist); };
    // the sheet: always square to the eye, just behind the engine
    const mid = new T.Vector3(), look = new T.Vector3(); let gap = .5;
    const sheet = (at, g) => { mid.copy(at); gap = g; };

    function begin(app) {
      s.mode = 'load'; s.file = ''; s.p = 0; s.t0 = performance.now(); s.deg = still.matches ? 24 : 0; s.parts = null; s.engine = null; drop();
    }
    function drop() { if (s.train) { v.scene.remove(s.train.group); s.train = null; } }
    async function need(file) {
      s.file = file; const d = await trainFor(file); if (!d || s.file !== file || s.mode !== 'load') return;
      drop(); s.train = trains[file] ||= buildTrain(d); s.train.fill(s.p); v.scene.add(s.train.group); s.born = performance.now();
    }
    function load(now, dt, app) {
      if (net.file && net.file !== s.file) { s.p = 0; need(net.file); }
      const real = net.size ? net.got / net.size : 0; s.p += (Math.min(real, 1) * .97 - s.p) * (1 - Math.exp(-dt * 5)); root.style.setProperty('--load', s.p.toFixed(4));
      if (!s.train) return true;
      const born = (now - s.born) / 1000; if (!still.matches) s.deg += dt * 250 * out(seg(born, 0, 1.2));
      s.train.pose(s.deg); s.train.fill(s.p); const fov = Math.tan(v.camera.fov * Math.PI / 360), [x, , z] = s.train.size, wide = (x * 2 + z) * .74, d = Math.max(wide / 2 / (fov * v.camera.aspect), (x + z) * .46 / fov * .78) * 1.2;
      const a = still.matches ? 0 : Math.sin(now / 5200) * .09; s.eye = dir.clone(); s.eye.applyAxisAngle(new T.Vector3(0, 1, 0), a);
      s.dist = d * lerp(1.1, 1, still.matches ? 1 : out(seg(born, 0, 1.6))); place(s.dist, s.train.center, s.eye); v.camera.near = .01; v.camera.far = 20; v.camera.updateProjectionMatrix(); wall.visible = true; sheet(s.train.center, .42); v.effects.ao.enabled = false; v.renderer.shadowMap.needsUpdate = true;
      return true;
    }

    /* the model has arrived: everything flies in from where it is taken off, inside first */
    function arrive(now, app) {
      s.engine = v.engine; root.style.setProperty('--load', '1'); s.p = 1;
      s.coll = app.classList.contains('collection');
      if (still.matches || !s.train || document.hidden) return finish();
      s.mode = 'build'; s.t0 = now; s.cam.copy(v.camera.position); s.tgt.copy(v.controls.target); s.from = { eye: s.eye.clone(), dist: s.dist, at: s.train.center.clone() };
      const next = Math.ceil((s.deg + 110) / 360) * 360; s.d0 = s.deg; s.d1 = next; const size = new T.Vector3(), parts = v.partIndex; let far = 0;
      s.parts = v.engine.items.map(it => {
        const g = it.mesh.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const r = g.boundingSphere.radius, part = parts.get(it.partId) || { tags: [] }, home = it.mesh.position.clone(), off = it.offset, l = off.length(), m = it.motion;
        const train = m && (m.kind === 'piston' || m.kind === 'connectingRod' || m.kind === 'rotation' && !m.pivot[0] && !m.pivot[1]), shell = part.role === 'housing' && part.tags.includes('case');
        const radius = Math.hypot(home.x * .8, home.y); far = Math.max(far, radius); const dir = l > .001 ? off.clone().multiplyScalar(1 / l) : new T.Vector3(Math.sign(home.x) || 1, 0, 0); if (shell) dir.set(Math.sign(off.x) || 1, 0, 0);
        return { it, home, r, train, shell, radius, dir, reach: shell ? .25 : clamp(.12 + l * .85, .14, .5), bolt: part.tags.includes('fastener') || r < .012 };
      });
      let n = 0; for (const q of s.parts) { const k = q.radius / far, j = ((n++ * 97) % 31) / 31; q.a = q.shell ? .12 : .34 + k * .85 + j * .16 + (q.bolt ? .3 : 0); q.d = q.shell ? .95 : q.r > .06 ? .95 : q.r > .02 ? .75 : .55; if (q.train) q.it.mesh.visible = false; q.vis = v.visibleInPreset(q.it); }
      s.end = 2.5; v.propeller && (s.prop = v.propeller.group.position.clone()); wall.visible = s.coll;
      build(now);
    }
    function build(now) {
      const t = (now - s.t0) / 1000; if (v.engine !== s.engine || t >= s.end) return finish();
      // a resize or a view change made the app fit the camera again: take that as the new destination
      if (s.put && (v.camera.position.distanceToSquared(s.put) > 1e-10)) { s.cam.copy(v.camera.position); s.tgt.copy(v.controls.target); }
      const spin = out(seg(t, 0, 1.15)); s.train.pose(lerp(s.d0, s.d1, spin)); s.train.fill(1); const swap = t > 1.12; s.train.group.visible = !swap;
      for (const q of s.parts) {
        const m = q.it.mesh, k = seg(t, q.a, q.d); if (q.train) { m.visible = swap && q.vis; continue; }
        m.visible = q.vis && k > 0; if (!m.visible) continue; const e = q.r > .05 ? heavy(k) : back(k);
        m.position.copy(q.home).addScaledVector(q.dir, q.reach * (1 - e)); m.scale.setScalar(k < .22 ? .02 + .98 * out(k / .22) : 1);
      }
      if (v.propeller && s.prop) { const k = seg(t, 1.25, 1.15), g = v.propeller.group; g.visible = k > 0; g.position.copy(s.prop); g.position.z += .55 * (1 - heavy(k)); g.scale.setScalar(Math.max(.02, out(seg(k, 0, .3)))); g.updateMatrixWorld(true); }
      const c = inout(seg(t, -.12, 1.75)), at = s.from.at.clone().lerp(s.tgt, c), e1 = s.cam.clone().sub(s.tgt), d1 = e1.length(), eye = s.from.eye.clone().lerp(e1.normalize(), c).normalize(); s.eye = eye;
      place(lerp(s.from.dist, d1, c), at, eye); s.put = v.camera.position.clone(); sheet(at, lerp(.42, .62, c));
      v.effects.ao.enabled = t > 1.7; v.renderer.shadowMap.needsUpdate = true;
    }
    function finish() {
      const was = s.mode; s.mode = 'done'; drop(); if (s.train) s.train.group.visible = true;
      if (s.parts) { for (const q of s.parts) { q.it.mesh.scale.setScalar(1); q.it.mesh.position.copy(q.home); } s.parts = null; }
      for (const k in trains) trains[k].group.visible = true;
      if (v.propeller && s.prop) { v.propeller.group.position.copy(s.prop); v.propeller.group.scale.setScalar(1); s.prop = null; }
      s.put = null; if (v.engine) { v.appliedAssembly = NaN; v.applyPose(); if (was === 'build' || was === 'load') { if (v.collectionPresentation) v.fitCollectionPresentation(); else v.fit('all', 'iso'); } }
      rest();
    }
    // at rest the sheet sits behind whatever is on show, so its shadow never cuts through a part
    function rest() {
      const g = v.settings, on = !!v.engine && !g.xray && !g.combustion && g.section === 'off'; wall.visible = on;
      if (on) { const b = v.bounds(); if (b.isEmpty()) wall.visible = false; else { const c = b.getCenter(new T.Vector3()); sheet(c, Math.max(.06, b.getSize(new T.Vector3()).length() * (v.collectionPresentation ? .3 : .36))); } }
      v.dirty = true;
    }
    const snap = () => { if (s.mode === 'build') finish(); };
    for (const e of ['pointerdown', 'keydown', 'click', 'wheel']) addEventListener(e, snap, { capture: true, passive: true });

    s.frame = now => {
      const app = host.closest('.app'); if (!app) return; const dt = Math.min(.05, (now - (s.last || now)) / 1000); s.last = now; pace += (dt * 1000 - pace) * .08;
      const busy = loading(app);
      if (busy && s.mode !== 'load') begin(app);
      if (s.mode === 'load') { if (v.engine) arrive(now, app); else if (!busy) { s.mode = 'idle'; drop(); wall.visible = false; v.dirty = true; } else if (load(now, dt, app)) v.dirty = true; }
      else if (s.mode === 'build') { build(now); v.dirty = true; }
      else { const g = v.settings, key = [app.classList.contains('collection'), g.preset, g.assembly, g.isolated, g.xray, g.combustion, g.section, g.propeller, g.hidden.size].join(); if (key !== s.size) { s.size = key; rest(); } }
    };
    s.reset = finish;
    const lamp = [key, v.scene.children.filter(o => o.isDirectionalLight)[1]].map(l => [l, l.position.clone().applyQuaternion(eyeQ(v.camera, dir).invert())]), was = v.camera.quaternion.clone(); let lit = 0;
    s.after = () => {
      if (!was.equals(v.camera.quaternion) || !lit) {
        const turned = was.angleTo(v.camera.quaternion); was.copy(v.camera.quaternion); for (const [l, p] of lamp) l.position.copy(p).applyQuaternion(was);
        if (turned > 1e-5 || !lit) { if (pace < 30 || ++beat % 4 === 0) { v.renderer.shadowMap.needsUpdate = true; owed = 0; } else owed = 1; } lit = 1;
      } else if (owed) { owed = 0; v.renderer.shadowMap.needsUpdate = true; v.dirty = true; }
      if (!wall.visible) return; look.copy(v.camera.position).sub(v.controls.target).normalize(); wall.position.copy(mid).addScaledVector(look, -gap); wall.quaternion.copy(was);
    };
    return s;
  }

  Promise.all([import(LIB + 'index-CMQZnME_.js'), import(LIB + 'three-BxxSwtIj.js')]).then(([app, L]) => {
    const names = { Mesh: 'E', Group: 'U', Scene: 'aP', Std: 'v', Basic: 'x', Lines: 'G', LineMat: 'u', Geometry: 'z', Attr: 'B', Plane: 'aO', Material: 't', Plane3: 'bC', Sphere: 'bt', CanvasTexture: 'bB', Color: 'C', Vector3: 'V', PMREM: 'by' };
    T = {}; for (const k in names) { T[k] = L[names[k]]; if (typeof T[k] !== 'function') throw Error('stage: ' + k); }
    const proto = app.O && app.O.prototype; if (!proto || typeof proto.update !== 'function') throw Error('stage: hooks');
    const update = proto.update;
    proto.update = function (...a) {
      if (!failed) try {
        if (this !== (V && V.controls)) { const v = viewerOf(this); if (v) { V = v; stage = attach(v); } }
        if (stage && this === V.controls && !stage.busy()) stage.frame(performance.now());
      } catch (e) { failed = true; console.warn('Crank & Core stage switched off', e); try { stage && stage.reset(); } catch {} if (stage) document.documentElement.classList.add('stage-off'); }
      const r = update.apply(this, a); if (stage && !failed && this === V.controls) stage.after(); return r;
    };
    document.documentElement.classList.add('stage-on');
  }).catch(e => { failed = true; console.warn('Crank & Core stage unavailable', e); });
})();
