/* Prayoglok glass shell — shared opening for every page.
   Extracted from the homepage glass code (index.html, commit e96e6be):
   nav glass bar + 5 Voronoi glass cells, bevel/iridescence, lavender cursor
   glow, pointer tilt, hover lift/tilt springs, drifting cut points, fly-in,
   canvas-printed text + selectable DOM layer, shatter to reveal content.
   Page config comes from data attributes on <div class="glass-shell" data-glass-shell>.
   data-glass-mode="css" builds the same look in CSS only (Open World entry,
   so no second WebGL context fights the 3D hall). */
const shell = document.querySelector('[data-glass-shell]');
if (shell) init(shell);

function splitTitle(t) {
  const w = String(t || '').trim().split(/\s+/);
  if (w.length < 2) return [t || 'Keep', 'learning.'];
  let best = 1, bd = 1e9;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' ').length, b = w.slice(i).join(' ').length;
    if (Math.abs(a - b) < bd) { bd = Math.abs(a - b); best = i; }
  }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
}
function wrapLines(text, max) {
  const words = String(text || '').split(/\s+/), lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}
function dynamicConfig(cfg) {
  const q = new URLSearchParams(location.search);
  const mods = window.PARTA_MODULES || [];
  if (cfg.dynamic === 'module') {
    const m = mods.find(x => x.id === (q.get('m') || 'a1')) || mods[0];
    if (m) {
      const [a, b] = splitTitle(m.title);
      cfg.eyebrow = (m.num > 10 ? 'PART B · MODULE B' + (m.num - 10) : 'PART A · MODULE A' + m.num);
      cfg.h1a = a; cfg.h1b = b; cfg.sub = m.desc; cfg.label = 'MODULE_' + m.id.toUpperCase() + ' · ' + m.lessons.length + '_LESSONS';
    }
  } else if (cfg.dynamic === 'lesson') {
    const id = q.get('l') || 'a1-1';
    for (const m of mods) {
      const i = m.lessons.findIndex(l => l.id === id);
      if (i >= 0) {
        const [a, b] = splitTitle(m.lessons[i].title);
        cfg.eyebrow = (m.num > 10 ? 'PART B' : 'PART A') + ' · LESSON ' + (i + 1) + ' OF ' + m.lessons.length;
        cfg.h1a = a; cfg.h1b = b; cfg.sub = m.title + ' — concept, 3D task, terminal and quiz.';
        cfg.label = 'LESSON_' + id.toUpperCase().replace('-', '_');
        break;
      }
    }
  }
  return cfg;
}

function init(shell) {
  const d = shell.dataset;
  const cfg = dynamicConfig({
    mode: d.glassMode || 'webgl', dynamic: d.dynamic || '',
    eyebrow: d.eyebrow || 'PRAYOGLOK', h1a: d.h1a || 'Learn in', h1b: d.h1b || 'real worlds.',
    sub: d.sub || '', primary: d.primary || 'Enter', primaryHref: d.primaryHref || '',
    primaryAction: d.primaryAction || (d.primaryHref ? 'link' : 'enter'),
    secondary: d.secondary || 'Explore →', secondaryHref: d.secondaryHref || '',
    secondaryAction: d.secondaryAction || (d.secondaryHref ? 'link' : 'enter'),
    label: d.label || 'PRAYOGLOK', enterText: d.enterText || 'Enter ↓',
    enterTarget: d.enterTarget || '', skipParams: d.skipParams || '',
  });
  if (cfg.skipParams) {
    const q = new URLSearchParams(location.search);
    if (cfg.skipParams.split(',').some(p => q.has(p.trim()))) { shell.remove(); return; }
  }
  if (cfg.mode === 'css') return initCss(shell, cfg);
  initWebgl(shell, cfg).catch(() => { shell.classList.add('gs-nogl'); });
}

function enterTargetEl(shell, cfg) {
  return (cfg.enterTarget && document.querySelector(cfg.enterTarget)) || shell.nextElementSibling || document.body;
}
function scrollToContent(shell, cfg) {
  const t = enterTargetEl(shell, cfg);
  const y = t.getBoundingClientRect().top + scrollY - 8;
  scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function initCss(shell, cfg) {
  shell.classList.add('gs-css');
  const sub = wrapLines(cfg.sub, 58).join(' ');
  shell.innerHTML =
    '<div class="gs-cells" aria-hidden="true"><div class="gs-cell"></div><div class="gs-cell"></div><div class="gs-cell"></div><div class="gs-cell"></div><div class="gs-cell"></div></div>' +
    '<nav class="gs-navbar" aria-label="Main navigation"><a class="gs-logo" href="index.html">Prayoglok</a>' +
    '<a href="networking.html">Networking</a><a href="iot.html">IoT</a><a href="index.html">Domains</a>' +
    '<a class="gs-sign" href="networking.html">Start free</a></nav>' +
    '<div class="gs-hero-text"><p class="gs-eyebrow"></p><h1 class="gs-h1"></h1><p class="gs-sub"></p>' +
    '<div class="gs-actions"><button class="gs-btn-primary" type="button"></button>' +
    '<a class="gs-btn-secondary"></a></div></div>' +
    '<p class="gs-foot">© Prayoglok</p><p class="gs-label"></p>';
  shell.querySelector('.gs-eyebrow').textContent = cfg.eyebrow;
  shell.querySelector('.gs-h1').innerHTML = '';
  shell.querySelector('.gs-h1').append(cfg.h1a, document.createElement('br'), cfg.h1b);
  shell.querySelector('.gs-sub').textContent = sub;
  shell.querySelector('.gs-label').textContent = cfg.label;
  const prim = shell.querySelector('.gs-btn-primary');
  prim.textContent = cfg.primary;
  prim.addEventListener('click', () => {
    if (cfg.primaryAction === 'link' && cfg.primaryHref) { location.href = cfg.primaryHref; return; }
    shell.classList.add('gs-gone');
    setTimeout(() => shell.remove(), 520);
  });
  const sec = shell.querySelector('.gs-btn-secondary');
  sec.textContent = cfg.secondary;
  sec.href = cfg.secondaryHref || 'networking.html';
}

async function initWebgl(shell, cfg) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  shell.innerHTML =
    '<canvas class="gs-gl" aria-hidden="true"></canvas>' +
    '<div class="gs-layer gs-nav" aria-label="Main navigation">' +
    '<a class="sel" data-nav="logo" href="index.html">Prayoglok</a>' +
    '<a data-nav="networking" href="networking.html">Networking</a>' +
    '<a data-nav="iot" href="iot.html">IoT</a>' +
    '<a data-nav="domains" href="index.html">Domains</a>' +
    '<a data-nav="sign" href="networking.html">Start free</a></div>' +
    '<div class="gs-layer gs-panel">' +
    '<p class="sel" data-t="eyebrow"></p><h1 class="sel" data-t="h1"></h1><p class="sel" data-t="sub"></p>' +
    '<button data-t="primary" type="button"></button><button data-t="secondary" type="button"></button>' +
    '<p class="sel" data-t="foot">© Prayoglok</p><p class="sel" data-t="label"></p></div>' +
    '<button class="gs-enter" type="button"></button>' +
    '<button class="gs-back" type="button" aria-label="Back to glass opening">← Back</button>';
  const $ = s => shell.querySelector(s);
  $('[data-t="eyebrow"]').textContent = cfg.eyebrow;
  $('[data-t="h1"]').textContent = cfg.h1a + '\n' + cfg.h1b;
  $('[data-t="label"]').textContent = cfg.label;
  $('[data-t="primary"]').textContent = cfg.primary;
  $('[data-t="secondary"]').textContent = cfg.secondary;
  $('.gs-enter').textContent = cfg.enterText;

  let THREE = null, RoomEnvironment = null;
  if (!RM) {
    try {
      THREE = await import('three');
      ({ RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'));
    } catch (e) { THREE = null; }
  }
  const canvas = $('.gs-gl');
  let renderer = null;
  if (THREE) {
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false }); }
    catch (e) { renderer = null; }
  }
  if (!renderer) shell.classList.add('gs-nogl');
  try { await document.fonts.ready; await document.fonts.load('600 100px Inter'); await document.fonts.load('400 16px Inter'); } catch (e) {}

  const scene = THREE ? new THREE.Scene() : null;
  if (scene) scene.background = new THREE.Color(0x050507);
  const camera = THREE ? new THREE.PerspectiveCamera(30, 1, 10, 20000) : null;
  let VW = shell.clientWidth, VH = shell.clientHeight, S = 1;
  if (renderer) {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
    scene.environmentIntensity = 0.42;
    const key = new THREE.DirectionalLight(0xe6eeff, .55); key.position.set(-900, 1400, 1600); scene.add(key);
  }
  const root = THREE ? new THREE.Group() : null;
  if (scene) scene.add(root);
  let BW, NH, GAP, PW, PH, R, T, BEV, blockTop, panelTop;
  function layout() {
    VW = shell.clientWidth; VH = shell.clientHeight;
    const mx = VW < 760 ? 16 : Math.max(16, VW * .055), my = VW < 760 ? VH * .06 : VH * .085;
    BW = VW - 2 * mx; const BH = VH - 2 * my;
    S = BW / 1730;
    NH = Math.round(Math.max(56, BH * .108)); GAP = Math.max(8, 14 * S);
    PW = BW; PH = BH - NH - GAP;
    R = Math.max(10, 20 * S); T = Math.max(8, 13 * S); BEV = Math.max(2, 2.6 * S);
    blockTop = BH / 2; panelTop = blockTop - NH - GAP;
    if (camera) {
      const dist = (VH / 2) / Math.tan(THREE.MathUtils.degToRad(15));
      camera.aspect = VW / VH; camera.position.set(0, 0, dist); camera.near = dist / 20; camera.far = dist * 10; camera.updateProjectionMatrix();
    }
    if (renderer) renderer.setSize(VW, VH, false);
  }
  const DPR = Math.min(1.75, Math.max(1.25, devicePixelRatio || 1));
  const pageCv = document.createElement('canvas'), navCv = document.createElement('canvas');
  const pageTex = THREE ? new THREE.CanvasTexture(pageCv) : null;
  const navTex = THREE ? new THREE.CanvasTexture(navCv) : null;
  for (const t of [pageTex, navTex]) if (t) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
  const hov = { open: false, read: false, nav: '' };
  function L() {
    const M = VW < 760, f = M ? PW / 620 : PW / 1730, x0 = (M ? 28 : 70) * f;
    let h1 = Math.round(Math.min(PW * (M ? .2 : .078), PH * .2));
    const longest = Math.max(cfg.h1a.length, cfg.h1b.length, 1);
    h1 = Math.round(Math.min(h1, (PW * .60) / (longest * .50)));
    h1 = Math.max(h1, M ? 30 : 34);
    const subLines = wrapLines(cfg.sub, M ? 34 : 62);
    const btnW = Math.max(132, 154 * f, cfg.primary.length * 9.5 * Math.max(.8, f) + 36);
    return {
      eyebrow: { x: x0, y: PH * .135, s: Math.max(9, 11 * f), ls: .2 },
      h1: { x: x0 - h1 * .04, y: PH * .2, s: h1, lh: h1 * .97 },
      sub: { x: x0, y: PH * .2 + h1 * .97 * 2 + h1 * .3, s: Math.max(11, 15.5 * f), lh: Math.max(15, 24 * f), lines: subLines },
      btn: { x: x0 + 12 * f, y: PH * .2 + h1 * 1.94 + h1 * .3 + Math.max(15, 24 * f) * subLines.length + 44 * f, w: btnW, h: Math.max(44, 40 * f), s: Math.max(11, 13.5 * f) },
      foot: { x: x0 + 18 * f, y: PH - (M ? 30 : 34) * f, s: Math.max(9, 11 * f) },
      label: { x: PW - (M ? 24 : 64) * f, y: PH - (M ? 30 : 34) * f, s: Math.max(9, 11 * f) },
    };
  }
  const bl = (y, s, Lh = s) => y + (Lh - 1.2109 * s) / 2 + .96875 * s;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function drawPage() {
    if (!pageTex) return;
    pageCv.width = Math.round(PW * DPR); pageCv.height = Math.round(PH * DPR);
    const c = pageCv.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, PW, PH);
    const l = L(); c.textBaseline = 'alphabetic';
    c.font = `500 ${l.eyebrow.s}px Inter`; try { c.letterSpacing = `${l.eyebrow.s * l.eyebrow.ls}px`; } catch (e) {}
    c.fillStyle = 'rgba(255,255,255,.38)'; c.fillText(cfg.eyebrow, l.eyebrow.x, bl(l.eyebrow.y, l.eyebrow.s));
    c.font = `500 ${l.h1.s}px Inter`; try { c.letterSpacing = `${-l.h1.s * .045}px`; } catch (e) {}
    const g = c.createLinearGradient(0, l.h1.y, 0, l.h1.y + l.h1.lh * 2); g.addColorStop(0, '#dcdce0'); g.addColorStop(1, '#bdbdc3'); c.fillStyle = g;
    c.fillText(cfg.h1a, l.h1.x, bl(l.h1.y, l.h1.s, l.h1.lh)); c.fillText(cfg.h1b, l.h1.x, bl(l.h1.y + l.h1.lh, l.h1.s, l.h1.lh));
    c.font = `400 ${l.sub.s}px Inter`; try { c.letterSpacing = '0px'; } catch (e) {}
    c.fillStyle = 'rgba(255,255,255,.56)';
    l.sub.lines.forEach((t, i) => c.fillText(t, l.sub.x, bl(l.sub.y + l.sub.lh * i, l.sub.s, l.sub.lh)));
    const b = l.btn; c.fillStyle = hov.open ? '#36d67e' : '#d9d9dd'; rr(c, b.x, b.y, b.w, b.h, 6 * PW / 1730); c.fill();
    c.font = `500 ${b.s}px Inter`; c.fillStyle = hov.open ? '#04140a' : '#111114'; c.textBaseline = 'middle'; c.textAlign = 'center';
    c.fillText(cfg.primary, b.x + b.w / 2, b.y + b.h / 2 + .5);
    c.textAlign = 'left'; c.fillStyle = hov.read ? '#ffffff' : 'rgba(255,255,255,.88)';
    c.fillText(cfg.secondary, b.x + b.w + 28 * PW / 1730, b.y + b.h / 2 + .5);
    if (hov.read) { const w = c.measureText(cfg.secondary).width; c.fillRect(b.x + b.w + 28 * PW / 1730, b.y + b.h / 2 + b.s * .72, w, 1); }
    c.textBaseline = 'alphabetic'; c.font = `400 ${l.foot.s}px Inter`; c.fillStyle = 'rgba(255,255,255,.34)';
    c.fillText('© Prayoglok', l.foot.x, bl(l.foot.y, l.foot.s));
    c.textAlign = 'right'; c.fillText(cfg.label, l.label.x, bl(l.label.y, l.label.s)); c.textAlign = 'left';
    pageTex.needsUpdate = true;
  }
  function navL() {
    const M = VW < 760, f = M ? PW / 620 : PW / 1730, s = Math.max(11, 14 * f), y = NH / 2;
    const x = 58 * f;
    const items = [['logo', 'Prayoglok', x + 18 * f], ['networking', 'Networking', x + 140 * f], ['iot', 'IoT', x + 238 * f], ['domains', 'Domains', x + 282 * f]].filter(it => !M || it[0] === 'logo');
    return { s, y, x, items, sign: PW - 62 * f };
  }
  function drawNav() {
    if (!navTex) return;
    navCv.width = Math.round(PW * DPR); navCv.height = Math.round(NH * DPR);
    const c = navCv.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, PW, NH);
    const n = navL(); c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255,255,255,.85)'; rr(c, n.x, n.y - n.s * .3, n.s * .6, n.s * .6, 1.5); c.fill();
    for (const [id, txt, x] of n.items) {
      c.font = `${id === 'logo' ? 550 : 450} ${id === 'logo' ? n.s * 1.06 : n.s * .95}px Inter`;
      c.fillStyle = id === 'logo' ? '#f2f2f4' : (hov.nav === id ? '#ffffff' : 'rgba(255,255,255,.6)'); c.fillText(txt, x, n.y + .5);
    }
    c.font = `450 ${n.s * .95}px Inter`; c.textAlign = 'right';
    c.fillStyle = hov.nav === 'sign' ? '#fff' : 'rgba(255,255,255,.75)'; c.fillText('Start free', n.sign, n.y + .5); c.textAlign = 'left';
    navTex.needsUpdate = true;
  }
  function placeDom() {
    const l = L();
    const set = (el, o, w, h) => { el.style.left = o.x + 'px'; el.style.top = o.y + 'px'; el.style.fontSize = o.s + 'px'; if (w) el.style.width = w + 'px'; if (h) el.style.height = h + 'px'; };
    const P = $('.gs-panel'); P.style.width = PW + 'px'; P.style.height = PH + 'px';
    set($('[data-t="eyebrow"]'), l.eyebrow); $('[data-t="eyebrow"]').style.letterSpacing = l.eyebrow.ls + 'em'; $('[data-t="eyebrow"]').style.fontWeight = 500;
    set($('[data-t="h1"]'), l.h1); Object.assign($('[data-t="h1"]').style, { lineHeight: l.h1.lh + 'px', letterSpacing: -l.h1.s * .045 + 'px', fontWeight: 500 });
    set($('[data-t="sub"]'), l.sub); $('[data-t="sub"]').style.lineHeight = l.sub.lh + 'px'; $('[data-t="sub"]').textContent = l.sub.lines.join('\n');
    set($('[data-t="primary"]'), l.btn, l.btn.w, l.btn.h);
    const rx = l.btn.x + l.btn.w + 28 * PW / 1730;
    Object.assign($('[data-t="secondary"]').style, { left: rx - 6 + 'px', top: l.btn.y + 'px', height: l.btn.h + 'px', width: Math.max(120, cfg.secondary.length * l.btn.s * .62) + 'px', fontSize: l.btn.s + 'px' });
    set($('[data-t="foot"]'), l.foot);
    set($('[data-t="label"]'), { ...l.label, x: l.label.x - l.label.s * cfg.label.length * .62 });
    const N = $('.gs-nav'); N.style.width = PW + 'px'; N.style.height = NH + 'px'; const n = navL();
    ['networking', 'iot', 'domains'].forEach(id => { shell.querySelector(`[data-nav="${id}"]`).style.display = n.items.some(it => it[0] === id) ? '' : 'none'; });
    for (const [id, , x] of n.items) Object.assign(shell.querySelector(`[data-nav="${id}"]`).style, { left: x + 'px', top: n.y - n.s * .6 + 'px', fontSize: n.s + 'px', height: Math.max(44, n.s * 1.2) + 'px' });
    Object.assign(shell.querySelector('[data-nav="sign"]').style, { left: n.sign - n.s * 4.2 + 'px', top: n.y - n.s * .6 + 'px', fontSize: n.s + 'px', height: '44px' });
  }
  function mapLayer(el, w, h, P) {
    const [p0, p1, p2, p3] = P;
    const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dx3 = p0.x - p1.x + p2.x - p3.x, dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, dy3 = p0.y - p1.y + p2.y - p3.y;
    const den = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
    const a = p1.x - p0.x + g * p1.x, b = p3.x - p0.x + hh * p3.x, dd = p1.y - p0.y + g * p1.y, e = p3.y - p0.y + hh * p3.y;
    el.style.transform = `matrix3d(${a / w},${dd / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${p0.x},${p0.y},0,1)`;
  }
  const _v = THREE ? new THREE.Vector3() : null;
  function toScreen(x, y, z, obj) { _v.set(x, y, z); obj.localToWorld(_v); _v.project(camera); return { x: (_v.x + 1) / 2 * VW, y: (1 - _v.y) / 2 * VH }; }
  const PTS = { tAB: [.22, 0, 'x'], tBC: [.515, 0, 'x'], tCE: [.84, 0, 'x'], bAD: [.34, 1, 'x'], bDE: [.865, 1, 'x'], J0: [.385, .72, 'xy'], J1: [.48, .62, 'xy'], J2: [.716, .49, 'xy'] };
  const pts = Object.fromEntries(Object.entries(PTS).map(([k, [x, y, m]], i) => [k, { bx: x, by: y, x, y, m, ph: i * 1.37, f: .05 + i * .011 }]));
  const CELLS = [['00', 'tAB', 'J0', 'bAD', '01'], ['tAB', 'tBC', 'J1', 'J0'], ['tBC', 'tCE', 'J2', 'J1'], ['J0', 'J1', 'J2', 'bDE', 'bAD'], ['tCE', '10', '11', 'bDE', 'J2']];
  function cellPolys() {
    const W = PW, H = PH, tr = H > W;
    const P = k => { const [u, v] = k.length === 2 && !pts[k] ? [+k[0], +k[1]] : [pts[k].x, pts[k].y]; return tr ? [v * W, u * H] : [u * W, v * H]; };
    return CELLS.map(c => { let q = c.map(P); if (tr) q = q.reverse(); return inset(q, GAP / 2); });
  }
  function clip(poly, ux, uy, c) {
    const out = [];
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k], b = poly[(k + 1) % poly.length], da = a[0] * ux + a[1] * uy - c, db = b[0] * ux + b[1] * uy - c;
      if (da <= 0) out.push(a);
      if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  }
  function roundedShape(poly, cx, cy, r) {
    let P = poly.slice();
    for (let changed = true; changed && P.length > 2;) { changed = false; for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length]; if (Math.hypot(P[i][0] - q[0], P[i][1] - q[1]) < 1) { P.splice(i, 1); changed = true; break; } } }
    const sh = new THREE.Shape(), n = P.length, v = p => [p[0] - cx, -(p[1] - cy)];
    for (let i = 0; i < n; i++) {
      const p0 = v(P[(i - 1 + n) % n]), p1 = v(P[i]), p2 = v(P[(i + 1) % n]);
      const l1 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]), l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const rr2 = Math.min(r, l1 * .45, l2 * .45);
      const a = [p1[0] + (p0[0] - p1[0]) / l1 * rr2, p1[1] + (p0[1] - p1[1]) / l1 * rr2], b = [p1[0] + (p2[0] - p1[0]) / l2 * rr2, p1[1] + (p2[1] - p1[1]) / l2 * rr2];
      if (i === 0) sh.moveTo(a[0], a[1]); else sh.lineTo(a[0], a[1]);
      sh.quadraticCurveTo(p1[0], p1[1], b[0], b[1]);
    }
    sh.closePath(); return sh;
  }
  function inset(poly, dd) {
    const c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]);
    let out = poly;
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k], b = poly[(k + 1) % poly.length]; let nx = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nx, ny); if (l < 1e-6) continue; nx /= l; ny /= l;
      if ((c[0] - a[0]) * nx + (c[1] - a[1]) * ny > 0) { nx = -nx; ny = -ny; }
      out = clip(out, nx, ny, a[0] * nx + a[1] * ny - dd);
    }
    return out;
  }
  let cells = [], nav = null, glowU = null;
  if (THREE) {
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x17171b, roughness: .36, metalness: 0, clearcoat: .7, clearcoatRoughness: .12, iridescence: .55, iridescenceIOR: 1.3, iridescenceThicknessRange: [250, 650], specularIntensity: .7, envMapIntensity: 1 });
    glowU = { uGlowPos: { value: new THREE.Vector3() }, uGlowI: { value: 0 }, uGlowR: { value: 300 } };
    glassMat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, glowU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; uniform vec3 uGlowPos; uniform float uGlowI; uniform float uGlowR;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat gd = length(vWPos.xy - uGlowPos.xy) / uGlowR; totalEmissiveRadiance += vec3(.42,.37,.62) * uGlowI * exp(-gd * gd * 1.6);');
    };
    const printMat = new THREE.MeshBasicMaterial({ map: pageTex, transparent: true, depthWrite: false, toneMapped: false });
    const navPrintMat = new THREE.MeshBasicMaterial({ map: navTex, transparent: true, depthWrite: false, toneMapped: false });
    const mkPiece = mat => {
      const g = new THREE.Group(); const m = glassMat.clone(); m.onBeforeCompile = glassMat.onBeforeCompile; m.customProgramCacheKey = () => 'glass';
      const glass = new THREE.Mesh(new THREE.BufferGeometry(), m); g.add(glass);
      let print = null; if (mat) { print = new THREE.Mesh(new THREE.BufferGeometry(), mat); print.renderOrder = 2; g.add(print); }
      root.add(g);
      return { g, glass, print, cx: 0, cy: 0, lift: 0, liftv: 0, rx: 0, rxv: 0, ry: 0, ryv: 0, ex: null, base: { x: 0, y: 0 } };
    };
    cells = CELLS.map(() => mkPiece(printMat));
    nav = mkPiece(navPrintMat);
  }
  function setGeom(p, poly, uvW, uvH, oy) {
    const ins = inset(poly, BEV);
    const c = ins.reduce((a, q) => [a[0] + q[0] / ins.length, a[1] + q[1] / ins.length], [0, 0]);
    p.cx = c[0]; p.cy = c[1];
    const sh = roundedShape(ins, c[0], c[1], Math.max(2, R - BEV));
    p.glass.geometry.dispose();
    p.glass.geometry = new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: true, bevelThickness: BEV * 1.1, bevelSize: BEV, bevelSegments: 3, curveSegments: 5 });
    if (p.print) {
      const sh2 = roundedShape(inset(poly, Math.max(1, BEV * .6)), c[0], c[1], Math.max(2, R - BEV * .6));
      const pg = new THREE.ShapeGeometry(sh2, 5), pos = pg.attributes.position, uv = pg.attributes.uv;
      for (let i = 0; i < pos.count; i++) { const X = pos.getX(i) + c[0], Y = -pos.getY(i) + c[1]; uv.setXY(i, X / uvW, 1 - Y / uvH); }
      uv.needsUpdate = true; p.print.geometry.dispose(); p.print.geometry = pg; p.print.position.z = T + BEV * 1.1 + .4;
    }
    p.base = { x: -PW / 2 + c[0], y: oy - c[1] };
  }
  let mode = 'in', modeT = 0;
  const ptr = { has: false, sx: 0, sy: 0 };
  let tilt = { x: 0, y: 0 }, hovered = -1, time = 0, glowI = 0, visible = true;
  const hitPt = THREE ? new THREE.Vector3() : null;
  const ray = THREE ? new THREE.Raycaster() : null, ndc = THREE ? new THREE.Vector2() : null;
  function seedExplode() {
    [...cells, nav].forEach((p, i) => {
      if (!p) return;
      const dx = p.base.x / (PW / 2), dy = p.base.y / (PH / 2);
      p.ex = { vx: dx * 760 * S + (Math.random() - .5) * 360 * S, vy: dy * 380 * S - 260 * S - Math.random() * 260 * S, vz: (420 + Math.random() * 380) * S,
        ax: new THREE.Vector3(Math.random() - .5, Math.random() - .5, (Math.random() - .5) * .4).normalize(), ang: (2.0 + Math.random() * 1.6) * (Math.random() < .5 ? -1 : 1), delay: p === nav ? 0 : .03 * i };
    });
  }
  function rebuild() {
    if (!THREE) return;
    const polys = cellPolys();
    cells.forEach((p, i) => setGeom(p, polys[i], PW, PH, panelTop));
    setGeom(nav, [[0, 0], [PW, 0], [PW, NH], [0, NH]], PW, NH, blockTop);
  }
  function resize() { layout(); drawPage(); drawNav(); placeDom(); rebuild(); staticPlace(); }
  function staticPlace() {
    if (renderer) return;
    const mx = VW < 760 ? 16 : Math.max(16, VW * .055), my = VW < 760 ? VH * .06 : VH * .085;
    const N = $('.gs-nav'), P = $('.gs-panel');
    N.style.transform = `translate(${mx}px,${my}px)`;
    P.style.transform = `translate(${mx}px,${my + NH + GAP}px)`;
    N.style.visibility = P.style.visibility = 'visible';
  }
  resize(); if (THREE) seedExplode();
  addEventListener('resize', resize);
  shell.addEventListener('pointermove', e => {
    const r = shell.getBoundingClientRect();
    ptr.sx = e.clientX - r.left; ptr.sy = e.clientY - r.top; ptr.has = true;
  }, { passive: true });
  shell.addEventListener('pointerleave', () => { ptr.has = false; });
  const hoverOn = (el, k, v) => {
    el.addEventListener('pointerenter', () => { hov[k] = v === undefined ? true : v; k === 'nav' ? drawNav() : drawPage(); });
    el.addEventListener('pointerleave', () => { hov[k] = k === 'nav' ? '' : false; k === 'nav' ? drawNav() : drawPage(); });
  };
  hoverOn($('[data-t="primary"]'), 'open'); hoverOn($('[data-t="secondary"]'), 'read');
  shell.querySelectorAll('[data-nav]').forEach(a => hoverOn(a, 'nav', a.dataset.nav));
  function goEnter() {
    if (mode === 'out' || mode === 'shattered') { scrollToContent(shell, cfg); return; }
    if (!renderer) { scrollToContent(shell, cfg); return; }
    mode = 'out'; modeT = 0; seedExplode(); hov.read = false; drawPage();
    shell.classList.add('gs-shattered');
    setTimeout(() => scrollToContent(shell, cfg), 680);
  }
  function act(action, href) {
    if (action === 'link' && href) { location.href = href; return; }
    goEnter();
  }
  $('[data-t="primary"]').addEventListener('click', () => act(cfg.primaryAction, cfg.primaryHref));
  $('[data-t="secondary"]').addEventListener('click', () => act(cfg.secondaryAction, cfg.secondaryHref));
  $('.gs-enter').addEventListener('click', goEnter);
  $('.gs-back').addEventListener('click', () => {
    if (mode !== 'shattered' && mode !== 'out') return;
    mode = 'back'; modeT = 0; shell.classList.remove('gs-shattered');
    shell.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  });
  const ease = { inCubic: t => t * t * t, outBack: t => { const c1 = 1.25, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); } };
  function spring(p, k, target, dt, stiff = 170, damp = 19) { const v = k + 'v'; p[v] += (-(p[k] - target) * stiff - p[v] * damp) * dt; p[k] += p[v] * dt; }
  let lastRebuild = -1, sc = 0;
  function panelPoint() {
    ndc.set(ptr.sx / VW * 2 - 1, -(ptr.sy / VH * 2 - 1)); ray.setFromCamera(ndc, camera);
    const pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), -T).applyMatrix4(root.matrixWorld); const hit = new THREE.Vector3();
    if (!ray.ray.intersectPlane(pl, hit)) return null; root.worldToLocal(hit);
    return { x: (hit.x + PW / 2) / PW, y: (panelTop - hit.y) / PH };
  }
  function screenToWorld(x, y) { ndc.set(x / VW * 2 - 1, -(y / VH * 2 - 1)); ray.setFromCamera(ndc, camera); const t = -camera.position.z / ray.ray.direction.z; return camera.position.clone().add(ray.ray.direction.clone().multiplyScalar(t)); }
  function step(dt) {
    time += dt; modeT += dt;
    /* same as the homepage: scrolling past the opening breaks the glass apart */
    const amount = Math.min(1, Math.max(0, -shell.getBoundingClientRect().top / (VH * .9)));
    sc += (amount - sc) * Math.min(1, dt * 9);
    const scrolled = mode === 'idle' && sc > .02;
    const pn = ptr.has && mode === 'idle' && !scrolled ? panelPoint() : null;
    for (const q of Object.values(pts)) {
      let tx = q.bx + Math.sin(time * q.f * 6.283 + q.ph) * .03, ty = q.by + (q.m === 'xy' ? Math.cos(time * q.f * 5.1 + q.ph * 1.3) * .05 : 0);
      if (pn) { const dx = (q.bx - pn.x) * PW / PH, dy = q.by - pn.y, dd = Math.hypot(dx, dy); if (dd < .6) { const f = .05 * (1 - dd / .6); tx += dx / (dd + 1e-3) * f * PH / PW; if (q.m === 'xy') ty += dy / (dd + 1e-3) * f; } }
      q.x += (tx - q.x) * Math.min(1, dt * 2.5); q.y += (ty - q.y) * Math.min(1, dt * 2.5);
    }
    if (time - lastRebuild > 1 / 45) { const polys = cellPolys(); cells.forEach((p, i) => setGeom(p, polys[i], PW, PH, panelTop)); lastRebuild = time; }
    const nx = ptr.has ? ptr.sx / VW * 2 - 1 : 0, ny = ptr.has ? -(ptr.sy / VH * 2 - 1) : 0;
    const k = 1 - Math.exp(-dt / .3);
    tilt.y += ((nx * 7 - 1.2) * Math.PI / 180 - tilt.y) * k; tilt.x += ((-ny * 5.5 + .8) * Math.PI / 180 - tilt.x) * k;
    root.rotation.set(tilt.x, tilt.y, 0);
    hovered = -1;
    if (ptr.has && mode === 'idle' && !scrolled) {
      ndc.set(ptr.sx / VW * 2 - 1, -(ptr.sy / VH * 2 - 1)); ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects([...cells.map(c => c.glass), nav.glass], false)[0];
      if (hit) { hovered = [...cells, nav].findIndex(p => p.glass === hit.object); hitPt.copy(hit.point); }
    }
    const all = [...cells, nav];
    all.forEach((p, i) => {
      let lift = 0, rx = 0, ry = 0;
      if (i === hovered) {
        lift = (i === all.length - 1 ? 32 : 50) * S;
        const lp = root.worldToLocal(hitPt.clone()); lp.x -= p.base.x; lp.y -= p.base.y;
        const hx = THREE.MathUtils.clamp(lp.x / (PW * .14), -1, 1), hy = THREE.MathUtils.clamp(lp.y / (PH * .22), -1, 1);
        ry = -hx * .24; rx = hy * .24;
      }
      spring(p, 'lift', lift, dt);
      p.hv = (p.hv || 0) + ((i === hovered ? 1 : 0) - (p.hv || 0)) * Math.min(1, dt * 7);
      p.glass.material.iridescence = .5 + p.hv * .5; p.glass.material.envMapIntensity = 1 + p.hv * .9;
      spring(p, 'rx', rx, dt, 150, 17); spring(p, 'ry', ry, dt, 150, 17);
      let ox = 0, oy = 0, oz = 0, ang = 0, vis = true;
      if (p.ex && (mode === 'out' || mode === 'shattered' || mode === 'in' || mode === 'back' || scrolled)) {
        let u;
        if (scrolled) u = ease.inCubic(THREE.MathUtils.clamp((sc - p.ex.delay) / .82, 0, 1));
        else if (mode === 'out') u = ease.inCubic(THREE.MathUtils.clamp((modeT - p.ex.delay) / .72, 0, 1));
        else if (mode === 'shattered') u = 1;
        else { const dd = (i === all.length - 1 ? 0 : .05 + .03 * i) + (mode === 'back' ? .02 : .1); u = 1 - ease.outBack(THREE.MathUtils.clamp((modeT - dd) / .72, 0, 1)); }
        const tt = u * 1.4; ox = p.ex.vx * tt; oy = p.ex.vy * tt - 420 * S * tt * tt; oz = p.ex.vz * tt; ang = p.ex.ang * u; vis = u < .999;
      }
      p.g.visible = vis;
      p.g.position.set(p.base.x + ox, p.base.y + oy, p.lift + oz);
      p.g.quaternion.setFromAxisAngle(p.ex ? p.ex.ax : new THREE.Vector3(0, 0, 1), ang);
      p.g.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx, p.ry, 0)));
    });
    if (mode === 'out' && modeT > 1.0) { mode = 'shattered'; modeT = 0; }
    if ((mode === 'in' || mode === 'back') && modeT > 1.12) { mode = 'idle'; modeT = 0; }
    glowI += (((ptr.has && mode === 'idle') ? 1 : 0) - glowI) * k;
    const gp = screenToWorld(ptr.sx || VW / 2, ptr.sy || VH / 2);
    glowU.uGlowPos.value.copy(gp); glowU.uGlowI.value = glowI * .16; glowU.uGlowR.value = 300 * S;
    mapLayer($('.gs-panel'), PW, PH, [toScreen(-PW / 2, panelTop, T, root), toScreen(PW / 2, panelTop, T, root), toScreen(PW / 2, panelTop - PH, T, root), toScreen(-PW / 2, panelTop - PH, T, root)]);
    mapLayer($('.gs-nav'), PW, NH, [toScreen(-PW / 2, blockTop, T, root), toScreen(PW / 2, blockTop, T, root), toScreen(PW / 2, blockTop - NH, T, root), toScreen(-PW / 2, blockTop - NH, T, root)]);
    const dim = mode !== 'idle' || scrolled;
    $('.gs-panel').style.visibility = $('.gs-nav').style.visibility = dim ? 'hidden' : 'visible';
  }
  if (!renderer) { mode = 'idle'; staticPlace(); return; }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0.02 }).observe(shell);
  let last = performance.now();
  const loop = now => {
    const dt = Math.min(1 / 30, (now - last) / 1000); last = now;
    if (!document.hidden && visible) { step(dt); renderer.render(scene, camera); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
