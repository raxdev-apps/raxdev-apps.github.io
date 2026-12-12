// v2.2 · RX »po kockicah« (razširjen intro iz F2).
// Znak RX je razdeljen na mrežo kockic (telefon 24×12, zmogljiv računalnik 36×18, šibka naprava 18×9).
// 1. Kockice priletijo iz naključnih smeri in globin (3D, rotacija, zakasnitev po valu) in se zložijo v RX.
// 2. Blisk: val svetlobe čez znak, sij in delci; znak se umiri.
// 3. Kockice se razpršijo v škatle 3D vrtiljaka (iz RX se »izluščijo« projekti).
// Ponovni klik na logotip: škatle se zrušijo nazaj v kockice, ki znova sestavijo RX, nato spet v škatle.
// v2.3: intro ob vsakem nalaganju strani (≤ 2 s, preskok s klikom ali tipko), nato se vse škatle zavrtijo za 360°. Pri »zmanjšaj gibanje« se znak samo pojavi (fade-in).
// Zmogljivost: en canvas čez zaslon, en rAF, brez branja postavitve med animacijo (pravokotniki se preberejo enkrat).
import { local, KEYS } from './store.js';
import { cubePalette } from './mosaic.js';
import { buildGate } from './gate.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const F = 1000;                        // goriščna razdalja za perspektivo kockic

// v2.7 · Slog sestavljanja znaka RX (predstran, intro, dvoklik na logotip):
//   'A' = Roj   – kocke priletijo iz vseh smeri in globin
//   'B' = Dež   – kocke padajo v stolpcih od zgoraj in se odbijejo na mesto
//   'C' = Vrtinec – kocke se v spirali zavrtijo proti središču
//   'D' = Laser – žarek skenira znak od zgoraj navzdol, kocke se za njim dvignejo iz globine
//   'E' = Big bang – kocke izbruhnejo iz točke na sredini in se vrnejo na svoja mesta
// Izbran slog je DEFAULT_ANIM; za ogled drugega dodajte ?anim=B v naslov strani.
const DEFAULT_ANIM = 'C';   // v3.0: izbrano »Vrtinec«
function animStyle() {
  try {
    const v = (new URLSearchParams(location.search).get('anim') || '').toUpperCase();
    return ['A', 'B', 'C', 'D', 'E'].includes(v) ? v : DEFAULT_ANIM;
  } catch { return DEFAULT_ANIM; }
}
const bounce = (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; };

let car = null;
const waiting = [];
/** main.js poveže vrtiljak, ko je katalog naložen. */
export function connectCarousel(api) { car = api; waiting.splice(0).forEach((r) => r(api)); }
const whenCarousel = (ms) => (car ? Promise.resolve(car) : new Promise((r) => { waiting.push(r); setTimeout(() => r(car), ms); }));

let current = null;                    // animacija, ki teče
export const rxBusy = () => !!current;

/* ---------- Pomožno ---------- */
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rnd = (a, b) => a + Math.random() * (b - a);

function rgb(color, ctx) {
  ctx.fillStyle = '#000'; ctx.fillStyle = color;            // brskalnik normalizira barvo
  const s = ctx.fillStyle;
  if (s[0] === '#') return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const m = s.match(/[\d.]+/g) || [0, 0, 0];
  return [+m[0], +m[1], +m[2]];
}
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const css = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;

function tier() {
  const cores = navigator.hardwareConcurrency || 4;
  const save = navigator.connection && navigator.connection.saveData;
  const mem = navigator.deviceMemory || 8;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  // v4.4 · telefon dobi enak znak kot računalnik (36 × 18); prej je pri 24 × 12 lok R in diagonale X razpadle.
  // Samo res šibke naprave dobijo 30 × 15 z rahlo odebeljenimi črkami (še vedno cel R in X).
  if (save || cores <= 2 || mem <= 2) return { cols: 30, rows: 15, dpr: 1, sparks: 40, stroke: 0.2, thr: 10 };
  return { cols: 36, rows: 18, dpr: innerWidth < 760 ? Math.min(dpr, 2) : dpr, sparks: innerWidth < 760 ? 80 : 120, stroke: 0, thr: 11 };
}

/** Celice mreže, ki jih pokriva znak RX (izris pisave izven zaslona). */
function rxCells(cols, rows, stroke = 0, thr = 11) {
  const S = 10, c = document.createElement('canvas');
  c.width = cols * S; c.height = rows * S;
  const o = c.getContext('2d', { willReadFrequently: true });
  let fs = c.height;
  const font = (n) => `700 ${n}px "Space Grotesk", Arial, sans-serif`;
  o.font = font(fs);
  let m = o.measureText('RX');
  const hgt = (m.actualBoundingBoxAscent || fs * 0.7) + (m.actualBoundingBoxDescent || 0);
  fs *= Math.min((c.width * 0.97) / m.width, (c.height * 0.97) / hgt);
  o.font = font(fs);
  m = o.measureText('RX');
  const asc = m.actualBoundingBoxAscent || fs * 0.7, des = m.actualBoundingBoxDescent || 0;
  o.fillStyle = '#fff'; o.textAlign = 'center'; o.textBaseline = 'alphabetic';
  const ty = (c.height + asc - des) / 2;
  o.fillText('RX', c.width / 2, ty);
  if (stroke) { o.strokeStyle = '#fff'; o.lineWidth = S * stroke; o.lineJoin = 'round'; o.strokeText('RX', c.width / 2, ty); }
  const d = o.getImageData(0, 0, c.width, c.height).data;
  const out = [];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    let n = 0;
    for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) if (d[((r * S + y) * c.width + q * S + x) * 4 + 3] > 128) n++;
    if (n >= thr) out.push([q, r]);                    // dovolj pokrita celica
  }
  return out;
}

/* ---------- Motor ---------- */
// mode: 'gate' (predstran, enkrat na sejo), 'intro' (nalaganje), 'replay' (klik na RX), 'fade' (zmanjšaj gibanje)
async function play(mode) {
  if (current) return current.promise;
  const root = document.documentElement;
  try { await Promise.race([document.fonts.load('700 100px "Space Grotesk"'), new Promise((r) => setTimeout(r, 250))]); } catch { /* prezri */ }

  const T = tier();
  const W = innerWidth, H = innerHeight, dpr = T.dpr;
  const isIntro = mode === 'intro' || mode === 'gate';
  let entered = false, goOrder = false;
  const gate = mode === 'gate' ? buildGate({ onEnter: () => enter(), onOrder: () => { goOrder = true; enter(); } }) : null;
  const canvas = document.createElement('canvas');
  canvas.className = 'rx-cubes' + (gate ? ' in-gate' : mode === 'intro' ? ' is-intro' : '');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) { root.classList.remove('rx-intro'); return; }
  (gate ? gate.el : document.body).append(canvas);

  // Barve po temi: preliv logotipa (a → b → c) + nekaj kock v barvi poudarka.
  // v3.2 · Znak RX: večina kock v barvah logotipa (bele, v svetli temi temne), manjšina v zeleni GoalCompound.
  // v4.5 · barve se preberejo znova ob menjavi teme (preklop svetla/temna na predstrani)
  let pal, A, B, C, ACC, WHITE, glowMode;
  function readPal() {
    pal = cubePalette();
    pal.acc = pal.light ? '#15803D' : '#2FBF5B';
    A = rgb(pal.a, ctx); B = rgb(pal.b, ctx); C = rgb(pal.c, ctx); ACC = rgb(pal.acc, ctx);
    WHITE = pal.light ? ACC : [255, 255, 255];
    glowMode = pal.light ? 'source-over' : 'lighter';
  }
  readPal();

  // Postavitev znaka.
  let cx = W / 2, cy = H / 2, rxW = Math.min(W * 0.72, 560);
  if (gate) {
    const small = W < 760;
    const g = gate.place(W, H, small);              // položaj in velikost znaka glede na dizajn predstrani
    cx = g.x; cy = g.y; rxW = g.w;
    gate.layout({ x: cx, y: cy, gw: rxW, gh: (rxW / T.cols) * T.rows });
    whenCarousel(10000).then(() => gate.fill());
  }
  const api = isIntro ? null : await whenCarousel(0);
  if (api && !isIntro) {
    const s = api.stageRect();
    if (s.width > 0 && s.bottom > 0 && s.top < H) {
      cx = s.left + s.width / 2;
      cy = Math.max(H * 0.28, Math.min(H * 0.72, s.top + s.height / 2));
      rxW = Math.min(s.width * 0.86, W * 0.84, 520);
    }
  }
  const cells = rxCells(T.cols, T.rows, T.stroke, T.thr);
  const cell = rxW / T.cols, size = cell * 0.9;
  const ox = cx - rxW / 2, oy = cy - (cell * T.rows) / 2;

  const ANIM = animStyle();
  const cubes = cells.map(([q, r], k) => {
    const g = clamp01((q / T.cols) * 0.65 + (r / T.rows) * 0.35);
    const ac = Math.random() < 0.1;
    const ang = Math.random() * Math.PI * 2, dist = Math.max(W, H) * rnd(0.55, 1.05);
    return {
      q, r, k,
      tx: ox + (q + 0.5) * cell, ty: oy + (r + 0.5) * cell,
      // začetek iz naključne smeri in globine
      sx: cx + Math.cos(ang) * dist, sy: cy + Math.sin(ang) * dist, sz: rnd(-700, 650),
      rx0: rnd(-1, 1) * Math.PI * 2, ry0: rnd(-1, 1) * Math.PI * 2, rz0: rnd(-1, 1) * Math.PI,
      d: (q / T.cols) * 0.55 + Math.random() * 0.25,          // val od leve proti desni (0..0.8)
      g, ac, col: '', side: '', hi: '',
      box: -1, bx: 0, by: 0, arc: rnd(90, 260), sp: rnd(-1, 1) * Math.PI * 2, pz: rnd(-1, 1),
      // B · dež
      fall: H * rnd(0.6, 1.15),
      // C · vrtinec
      th0: rnd(0, Math.PI * 2), rad0: Math.max(W, H) * rnd(0.35, 0.7), zc: rnd(150, 520),
      // v4.7 · mehke kocke: vsaka malo zamaknjena, zasukana in drugače velika ter rahlo lebdi
      jx: rnd(-0.1, 0.1) * cell, jy: rnd(-0.1, 0.1) * cell, jr: rnd(-0.14, 0.14), js: rnd(0.88, 1.03),
      ph: rnd(0, Math.PI * 2), ph2: rnd(0, Math.PI * 2), fr: rnd(0.75, 1.3)
    };
  });
  function paint() {
    for (const c of cubes) {
      let col = c.g < 0.55 ? mix(A, B, c.g / 0.55) : mix(B, C, (c.g - 0.55) / 0.45);
      if (c.ac) col = mix(col, ACC, 0.85);
      if (!c.ac && !pal.light) col = mix(col, [205, 205, 200], 0.18);   // v4.7 · mehkejša, rahlo siva bela
      c.col = css(col); c.side = css(mix(col, [0, 0, 0], 0.42)); c.hi = css(mix(col, WHITE, 0.9));
      c.top = css(mix(col, [255, 255, 255], 0.35)); c.low = css(mix(col, [0, 0, 0], 0.22));
    }
  }
  paint();
  const onTheme = () => { readPal(); paint(); };
  document.addEventListener('rx:theme', onTheme);
  if (ANIM === 'B') cubes.forEach((c) => { c.d = (c.q / T.cols) * 0.5 + ((T.rows - c.r) / T.rows) * 0.12 + Math.random() * 0.12; });
  if (ANIM === 'D') cubes.forEach((c) => { c.d = (c.r / T.rows) * 0.85 + Math.random() * 0.06; });
  if (ANIM === 'E') cubes.forEach((c) => { const a = Math.random() * Math.PI * 2, m = Math.max(W, H) * rnd(0.18, 0.48); c.bx0 = cx + Math.cos(a) * m; c.by0 = cy + Math.sin(a) * m * 0.8; c.d = Math.random() * 0.22; });
  if (ANIM === 'C') cubes.forEach((c) => { const dd = Math.hypot(c.tx - cx, c.ty - cy) / (rxW / 2); c.d = clamp01(dd) * 0.45 + Math.random() * 0.3; });

  // Časovnica (ms).
  const fromBoxes = mode === 'replay' && api && api.shown();
  const P = gate
    ? { asm: 1100, fly: 720, flash: 340, hold: 0, dis: 980, disFly: 700 }
    : mode === 'intro'
    ? { asm: 760, fly: 520, flash: 260, hold: 120, dis: 620, disFly: 470 }
    : { asm: 960, fly: 620, flash: 320, hold: 420, dis: 760, disFly: 560 };
  const tFlash = P.asm, tHold = tFlash + P.flash;
  let tDis = gate ? Infinity : tHold + P.hold, tEnd = tDis + P.dis;

  // Ponovitev: škatle se zrušijo v kockice (začetek kock v pravokotnikih škatel).
  let rects = [];
  if (api) api.hold(true);
  if (fromBoxes) {
    rects = api.rects();
    api.hideAll();
    cubes.forEach((c, k) => {
      const R = rects[k % rects.length]; if (!R) return;
      c.sx = rnd(R.r.left + R.r.width * 0.08, R.r.right - R.r.width * 0.08);
      c.sy = rnd(R.r.top + R.r.height * 0.08, R.r.bottom - R.r.height * 0.08);
      c.sz = rnd(-40, 80);
      c.d = (k % rects.length) * 0.03 + Math.random() * 0.3;
    });
  }

  // Delci ob blisku.
  const sparks = [];
  let sparked = false;
  function spawnSparks() {
    sparked = true;
    for (let i = 0; i < T.sparks; i++) {
      const c = cubes[(Math.random() * cubes.length) | 0]; if (!c) break;
      const a = Math.atan2(c.ty - cy, c.tx - cx) + rnd(-0.6, 0.6), v = rnd(90, 320);
      sparks.push({ x: c.tx, y: c.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: rnd(450, 900), s: rnd(1.2, 3), c: Math.random() < 0.6 ? css(ACC) : css(WHITE) });
    }
  }

  // Razpršitev v škatle: pravokotniki se preberejo enkrat (vrtiljak je med tem ustavljen).
  let disReady = false, revealAt = [], revealed = [];
  async function prepareDisperse() {
    const a = car || (await whenCarousel(gate ? 2500 : mode === 'intro' ? 350 : 0));
    if (!a) return;
    a.hold(true);
    rects = a.rects();
    if (!rects.length) return;
    a.hideAll();
    const n = rects.length;
    const order = cubes.map((_, i) => i).sort(() => Math.random() - 0.5);
    order.forEach((ci, k) => {
      const c = cubes[ci], j = k % n, R = rects[j].r;
      c.box = j;
      c.bx = rnd(R.left + R.width * 0.1, R.right - R.width * 0.1);
      c.by = rnd(R.top + R.height * 0.1, R.bottom - R.height * 0.1);
      c.dd = j * (P.dis - P.disFly) / Math.max(1, n) * 0.9 + Math.random() * 60;
    });
    revealAt = rects.map((_, j) => j * (P.dis - P.disFly) / Math.max(1, n) * 0.9 + P.disFly * 0.72);
    revealed = rects.map(() => false);
    disReady = true;
  }
  let disAsked = !!gate;

  // Predstran: vstop (gumb, Enter, preslednica, Esc) → kartice in kockice odletijo v vrtiljak.
  async function enter() {
    if (!gate || entered) return;
    entered = true;
    try { sessionStorage.setItem('rx_gate', '1'); } catch { /* prezri */ }
    await prepareDisperse();
    const now = performance.now() - t0;
    tDis = Math.max(now, tHold); tEnd = tDis + P.dis;
    gate.leave(disReady ? rects : [], P.disFly + 260);
  }
  function gateKey(e) {
    if (!gate || entered) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { if (!e.target.closest?.('button')) { e.preventDefault(); enter(); } }
  }

  const t0 = performance.now();
  let raf = 0, done = false, resolveP;
  const promise = new Promise((r) => (resolveP = r));
  current = { promise };

  const rr = (x, y, w, h, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); };
  function drawCube(x, y, z, s0, ax, ay, az, c, alpha, flash) {
    // v4.7 · mehka kocka: lastni zamik, zasuk in velikost + počasno lebdenje (enako na predstrani, introu in telefonu)
    const f = done ? 0 : 1, tt = (performance.now() - t0) * c.fr;
    x += c.jx + Math.sin(tt / 900 + c.ph) * cell * 0.07 * f;
    y += c.jy + Math.cos(tt / 1100 + c.ph2) * cell * 0.07 * f;
    az += c.jr + Math.sin(tt / 1300 + c.ph2) * 0.07 * f;
    s0 *= c.js;
    const k = F / (F - z);
    const px = cx + (x - cx) * k, py = cy + (y - cy) * k, s = s0 * k;
    if (s < 0.4 || alpha <= 0.01) return;
    const ca = Math.cos(ax), cb = Math.cos(ay);
    const w = s * Math.max(0.08, Math.abs(cb)), hh = s * Math.max(0.08, Math.abs(ca));
    const dx = Math.sin(ay) * s * 0.55, dy = -Math.sin(ax) * s * 0.55;
    const cz = Math.cos(az) * dpr, sz = Math.sin(az) * dpr;
    const R = Math.min(w, hh) * 0.2;
    ctx.setTransform(cz, sz, -sz, cz, px * dpr, py * dpr);
    // mehka senca pod kocko
    ctx.globalAlpha = alpha * (pal.light ? 0.18 : 0.4);
    ctx.fillStyle = '#000';
    rr(-w / 2 + s * 0.06, -hh / 2 + s * 0.09, w, hh, R); ctx.fill();
    ctx.globalAlpha = alpha;
    if (Math.abs(dx) + Math.abs(dy) > 0.5) {                      // stranska ploskev (globina kocke)
      ctx.fillStyle = c.side;
      rr(-w / 2 + Math.min(0, dx), -hh / 2 + Math.min(0, dy), w + Math.abs(dx), hh + Math.abs(dy), R); ctx.fill();
    }
    ctx.fillStyle = c.low;                                        // spodnji rob (relief)
    rr(-w / 2, -hh / 2, w, hh, R); ctx.fill();
    ctx.fillStyle = c.col;
    rr(-w / 2, -hh / 2, w, hh * 0.9, R); ctx.fill();
    ctx.globalAlpha = alpha * 0.55; ctx.fillStyle = c.top;        // svetel zgornji rob
    rr(-w / 2 + w * 0.08, -hh / 2 + hh * 0.06, w * 0.84, hh * 0.18, R * 0.6); ctx.fill();
    const shade = 1 - Math.abs(ca * cb);
    if (shade > 0.05) { ctx.globalAlpha = alpha * shade * 0.35; ctx.fillStyle = '#000'; rr(-w / 2, -hh / 2, w, hh, R); ctx.fill(); }
    if (flash > 0.02) { ctx.globalAlpha = alpha * flash; ctx.fillStyle = c.hi; rr(-w / 2, -hh / 2, w, hh, R); ctx.fill(); }
  }

  function frame(now) {
    const t = now - t0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Fade (zmanjšaj gibanje): znak se samo pojavi in izgine.
    if (mode === 'fade') {
      const a = t < 450 ? t / 450 : t < 1350 ? 1 : 1 - (t - 1350) / 450;
      for (const c of cubes) drawCube(c.tx, c.ty, 0, size, 0, 0, 0, c, clamp01(a), 0);
      if (t >= 1800) return finish();
      raf = requestAnimationFrame(frame); return;
    }

    // Blisk: intenziteta in pop.
    const fl = t >= tFlash && t < tHold + 200 ? clamp01((t - tFlash) / (P.flash + 200)) : 0;
    const I = fl ? (fl < 0.22 ? fl / 0.22 : Math.pow(1 - (fl - 0.22) / 0.78, 2)) : 0;
    if (I > 0) {
      if (!sparked) spawnSparks();
      ctx.globalCompositeOperation = glowMode;
      const g = ctx.createRadialGradient(cx * dpr, cy * dpr, 0, cx * dpr, cy * dpr, rxW * 0.8 * dpr);
      g.addColorStop(0, `rgba(${ACC[0]},${ACC[1]},${ACC[2]},${(pal.light ? 0.22 : 0.55) * I})`);
      g.addColorStop(1, `rgba(${ACC[0]},${ACC[1]},${ACC[2]},0)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (!disAsked && t >= tHold - 40) { disAsked = true; prepareDisperse(); }

    // Intro: tančica čez stran zbledi med razpršitvijo.
    if (isIntro) root.style.setProperty('--intro-bg', String(1 - clamp01((t - tDis + 60) / (P.dis * 0.75))));
    if (gate && !entered) gate.tick(t);

    const pop = 1 + 0.12 * I;
    // D · laserski žarek čez znak med sestavljanjem
    if (ANIM === 'D' && !fromBoxes && t < P.asm + 120) {
      const gh = cell * T.rows, ly = oy + clamp01(t / ((P.asm - P.fly) * 0.85 + P.fly * 0.2)) * gh;
      const la = t < P.asm ? 1 : 1 - (t - P.asm) / 120;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = glowMode;
      const g = ctx.createLinearGradient(0, ly - 26, 0, ly + 26);
      g.addColorStop(0, `rgba(${ACC[0]},${ACC[1]},${ACC[2]},0)`); g.addColorStop(0.5, `rgba(${ACC[0]},${ACC[1]},${ACC[2]},${0.55 * la})`); g.addColorStop(1, `rgba(${ACC[0]},${ACC[1]},${ACC[2]},0)`);
      ctx.fillStyle = g; ctx.fillRect(ox - rxW * 0.15, ly - 26, rxW * 1.3, 52);
      ctx.globalAlpha = la; ctx.fillStyle = pal.light ? css(ACC) : '#fff'; ctx.fillRect(ox - rxW * 0.12, ly - 1, rxW * 1.24, 2);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    for (const c of cubes) {
      if (t < tDis || !disReady) {
        // 1. Let v znak RX
        const k = easeOut(clamp01((t - c.d * (P.asm - P.fly)) / P.fly));
        const e = 1 - k;
        let alpha = 1, s = size;
        if (fromBoxes) { alpha = clamp01(t / 140); s = size * (0.55 + 0.45 * k); }
        // val bliska: od leve proti desni
        const wave = I ? clamp01(1 - Math.abs(fl * 1.6 - 0.15 - (c.q / T.cols) * 0.9) * 3) : 0;
        let a2 = alpha;
        if (t >= tDis && !disReady) a2 = alpha * (1 - clamp01((t - tDis) / 300));   // ni vrtiljaka: znak zbledi
        // Predstran: znak »diha«, sledi kazalcu (paralaksa po globini kocke), čez gre periodičen sij.
        let ix = 0, iy = 0, shine = 0;
        if (gate && t > tHold) {
          const ti = t - tHold, ramp = clamp01(ti / 600);
          // paralaksa: znak se kot celota rahlo zamakne (berljiv), kocke se med seboj ločijo le malo po globini
          iy = Math.sin(ti / 650 + c.q * 0.32 + c.r * 0.21) * cell * 0.08 * ramp - gate.py * (cell * 2 + c.pz * cell * 0.2) * ramp;
          ix = -gate.px * (cell * 3 + c.pz * cell * 0.25) * ramp;
          const ph = (ti % 3400) / 3400;
          shine = clamp01(1 - Math.abs(ph * 1.7 - 0.2 - (c.q / T.cols + c.r / T.rows * 0.3)) * 5) * 0.6;
        }
        const fl2 = Math.max(I * 0.35, wave * 0.85, shine), sz2 = s * (k >= 1 ? pop : 1);
        if (!fromBoxes && ANIM === 'D') {
          // Laser: kocka se dvigne iz globine in se obrne v ravnino, ko čez njeno vrstico gre žarek
          const kk = clamp01((t - c.d * (P.asm - P.fly)) / (P.fly * 0.75)), ke = easeOut(kk), u = 1 - ke;
          drawCube(c.tx + ix, c.ty + iy, -900 * u, sz2, u * Math.PI * 0.9, 0, 0, c, a2 * clamp01(kk * 3), Math.max(fl2, kk > 0 && kk < 0.5 ? 0.9 * (1 - kk * 2) : 0));
        } else if (!fromBoxes && ANIM === 'E') {
          // Big bang: iz središča navzven, nato nazaj na mesto s prenihajem
          const kk = clamp01((t - c.d * (P.asm - P.fly)) / P.fly);
          let x, y, z, sp;
          if (kk < 0.38) { const a = easeOut(kk / 0.38); x = cx + (c.bx0 - cx) * a; y = cy + (c.by0 - cy) * a; z = 420 * a; sp = a; }
          else { const q = (kk - 0.38) / 0.62, b = 1 + 2.2 * Math.pow(q - 1, 3) + 1.2 * Math.pow(q - 1, 2); x = c.bx0 + (c.tx - c.bx0) * b; y = c.by0 + (c.ty - c.by0) * b; z = 420 * (1 - Math.min(1, b)); sp = 1 - Math.min(1, q * 1.1); }
          drawCube(x + ix, y + iy, z, sz2, c.rx0 * sp, c.ry0 * sp, c.rz0 * sp, c, a2 * (kk > 0 ? 1 : 0), Math.max(fl2, kk < 0.15 ? 1 - kk / 0.15 : 0));
        } else if (!fromBoxes && ANIM === 'B') {
          // Dež: pade v stolpcu in se odbije
          const kk = clamp01((t - c.d * (P.asm - P.fly)) / P.fly), b = bounce(kk), u = 1 - kk;
          drawCube(c.tx + ix, c.ty - c.fall * (1 - b) + iy, 0, sz2, 0, 0, c.rz0 * u * 0.35, c, a2 * clamp01(kk * 5), fl2);
        } else if (!fromBoxes && ANIM === 'C') {
          // Vrtinec: spirala proti cilju, globina in vrtenje se umirita
          const kk = clamp01((t - c.d * (P.asm - P.fly)) / P.fly), ke = easeOut(kk), u = 1 - ke;
          const th = c.th0 + u * Math.PI * 3.2, rad = c.rad0 * Math.pow(u, 1.15);
          drawCube(c.tx + Math.cos(th) * rad + ix, c.ty + Math.sin(th) * rad * 0.75 + iy, c.zc * u, sz2, u * 5, u * 3.5, th * u, c, a2 * clamp01(kk * 4), fl2);
        } else {
          drawCube(
            c.sx + (c.tx - c.sx) * k + ix, c.sy + (c.ty - c.sy) * k + iy, c.sz * e + Math.sin(k * Math.PI) * (fromBoxes ? 160 : 0),
            sz2, c.rx0 * e, c.ry0 * e, c.rz0 * e, c, a2, fl2
          );
        }
      } else {
        // 3. Razpršitev v škatle vrtiljaka
        const k = easeInOut(clamp01((t - tDis - c.dd) / P.disFly));
        const x = c.tx + (c.bx - c.tx) * k, y = c.ty + (c.by - c.ty) * k;
        const z = Math.sin(k * Math.PI) * c.arc;
        const alpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        drawCube(x, y, z, size * (1 - 0.45 * k), c.sp * k, -c.sp * k * 0.7, c.sp * k * 0.4, c, alpha, k < 0.15 ? 0.3 * (1 - k / 0.15) : 0);
      }
    }

    // Delci
    if (sparks.length) {
      ctx.globalCompositeOperation = glowMode;
      const dt = 1 / 60;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= 16.7;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.97; s.vy = s.vy * 0.97 + 4;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = Math.min(1, s.life / 400);
        ctx.fillStyle = s.c;
        ctx.fillRect(s.x - s.s / 2, s.y - s.s / 2, s.s, s.s);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;

    // Škatle se pokažejo, ko vanje prileti večina kockic.
    if (disReady && car) for (let j = 0; j < revealAt.length; j++) if (!revealed[j] && t - tDis >= revealAt[j]) { revealed[j] = true; car.reveal(rects[j].i); }

    if (t >= tEnd + 80) return finish();
    raf = requestAnimationFrame(frame);
  }

  function finish() {
    if (done) return; done = true;
    cancelAnimationFrame(raf);
    removeEventListener('pointerdown', skip, true);
    removeEventListener('keydown', skip, true);
    removeEventListener('keydown', gateKey, true);
    document.removeEventListener('rx:theme', onTheme);
    canvas.remove();
    if (gate) { gate.remove(); root.classList.remove('rx-gate'); }
    if (goOrder) setTimeout(() => document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' }), 120);
    if (car) { car.revealAll(); car.hold(false); if (mode !== 'fade') car.spin(); }
    if (root.classList.contains('rx-intro')) {
      root.classList.remove('rx-intro');
      root.classList.add('rx-intro-out');
      setTimeout(() => root.classList.remove('rx-intro-out'), 400);
    }
    root.style.removeProperty('--intro-bg');
    current = null;
    resolveP();
  }
  function skip(e) { if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; finish(); }

  // Preskok s klikom ali tipko (pri ponovitvi šele po kratkem času, da ga ne sproži isti klik).
  if (gate) addEventListener('keydown', gateKey, true);
  else setTimeout(() => { if (!done) { addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true); } }, mode === 'intro' ? 0 : 150);
  raf = requestAnimationFrame(frame);
  return promise;
}

/** Intro ob vsakem nalaganju strani (razred .rx-intro doda skript v <head>, razen pri »zmanjšaj gibanje«). */
export async function runIntro() {
  const root = document.documentElement;
  if (!root.classList.contains('rx-intro')) return;
  local.set(KEYS.introSeen, true);
  return play(root.classList.contains('rx-gate') ? 'gate' : 'intro');
}

/** Klik na logotip RX: škatle → kockice → RX → blisk → škatle. Pri »zmanjšaj gibanje« samo fade-in znaka. */
export function replayIntro() {
  if (current) return true;
  requestAnimationFrame(() => play(reduce.matches ? 'fade' : 'replay'));
  return true;
}
