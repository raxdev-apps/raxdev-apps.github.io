// v1.8 · Mozaik iz kock v ozadju naslovnega dela, iz istih kock kot intro RX.
// · Premik miške: mreža kock rahlo zasveti okoli kazalca (»odsev«).
// · Klik ali dotik: kocke se valovito zgradijo od točke navzven, za trenutek zasvetijo in se nato podrejo.
// Ena zanka rAF, riše samo aktivne kocke, ustavi se izven zaslona in pri skritem zavihku.
// Pri »zmanjšaj gibanje« je izklopljeno.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

const CELL = 18;          // velikost polja mreže (px)
const GAP = 4;            // razmik med kockami
const HOVER_R = 150;      // polmer odseva okoli kazalca
const BURST_R = 230;      // polmer izgradnje ob kliku
const BUILD = 520;        // ms: val izgradnje od središča do roba
const HOLD = 260;         // ms: kocke stojijo
const FALL = 900;         // ms: podiranje

/** v2.2 · Barve kock po izbrani temi (skupne za mozaik in animacijo RX »po kockicah«). */
export function cubePalette() {
  const root = document.documentElement;
  const cs = getComputedStyle(root);
  const v = (n, f) => cs.getPropertyValue(n).trim() || f;
  return {
    a: v('--logo-a', '#F7F4EF'), b: v('--logo-b', '#B3ADA6'), c: v('--logo-c', '#E9E3DC'),
    acc: v('--acc', '#E0A35B'), bg: v('--bg', '#14110F'),
    light: root.dataset.theme === 'light'
  };
}

export function initMosaic(hero) {
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'mosaic';
  canvas.setAttribute('aria-hidden', 'true');
  const bg = hero.querySelector('.hero-bg') || hero;
  bg.append(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let W = 0, H = 0, dpr = 1;
  let px = -9999, py = -9999, hoverA = 0, hoverOn = false;
  const bursts = [];
  let raf = 0, visible = true, cols = [];
  const shades = new Map();

  function readColors() {
    shades.clear();
    const p = cubePalette();
    cols = [p.a, p.b, p.c, p.acc];
  }

  function resize() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Deterministična »naključna« barva in zamik za vsako polje (brez utripanja med sličicami).
  const hash = (i, j) => { let h = (i * 374761393 + j * 668265263) ^ 0x5bd1e995; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };

  function local(e) { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    [px, py] = local(e); hoverOn = true; start();
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { hoverOn = false; });
  hero.addEventListener('pointerdown', (e) => {
    if (reduce.matches) return;
    if (e.target.closest?.('.car-stage, .car-info, a, button')) return;   // v2.2: vlečenje vrtiljaka ne sproži mozaika
    const [x, y] = local(e);
    bursts.push({ x, y, t0: performance.now() });
    if (bursts.length > 6) bursts.shift();
    start();
  }, { passive: true });

  // v2.0 · Kocke v slogu RAXDEV (kot znak RX in robotek): zaobljene, z globino, svetlim zgornjim robom in senco.
  function shadeSet(color) {
    let s = shades.get(color);
    if (s) return s;
    let r = 200, g = 200, b = 200;
    const h = String(color).trim();
    if (h[0] === '#') {
      const x = h.length === 4 ? h.slice(1).split('').map((q) => q + q).join('') : h.slice(1, 7);
      r = parseInt(x.slice(0, 2), 16); g = parseInt(x.slice(2, 4), 16); b = parseInt(x.slice(4, 6), 16);
    } else {
      const m = h.match(/\d+(\.\d+)?/g); if (m) [r, g, b] = m.slice(0, 3).map(Number);
    }
    const mix = (k, t) => `rgb(${Math.round(r + (t - r) * k)},${Math.round(g + (t - g) * k)},${Math.round(b + (t - b) * k)})`;
    s = { col: `rgb(${r},${g},${b})`, side: mix(0.42, 0), low: mix(0.22, 0), top: mix(0.35, 255) };
    shades.set(color, s);
    return s;
  }
  function rr(x, y, w, h, rad) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, rad); else ctx.rect(x, y, w, h); }
  function drawCell(cx, cy, size, color, alpha, rot) {
    if (alpha <= 0.01 || size <= 0.5) return;
    const c = shadeSet(color);
    const s = size, R = s * 0.2;
    const tilt = rot ? Math.sin(rot) : 0;
    const dx = tilt * s * 0.45, dy = s * 0.12 + Math.abs(tilt) * s * 0.2;   // globina kocke
    ctx.save();
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot * 0.6);
    ctx.globalAlpha = alpha * 0.35; ctx.fillStyle = '#000';
    rr(-s / 2 + s * 0.06, -s / 2 + s * 0.1, s, s, R); ctx.fill();          // mehka senca
    ctx.globalAlpha = alpha;
    ctx.fillStyle = c.side;
    rr(-s / 2 + Math.min(0, dx), -s / 2, s + Math.abs(dx), s + dy, R); ctx.fill();   // stranica (globina)
    ctx.fillStyle = c.low; rr(-s / 2, -s / 2, s, s, R); ctx.fill();                  // spodnji rob
    ctx.fillStyle = c.col; rr(-s / 2, -s / 2, s, s * 0.9, R); ctx.fill();            // lice kocke
    ctx.globalAlpha = alpha * 0.55; ctx.fillStyle = c.top;
    rr(-s / 2 + s * 0.08, -s / 2 + s * 0.06, s * 0.84, s * 0.18, R * 0.6); ctx.fill();   // svetel zgornji rob
    ctx.restore();
  }

  const ease = (t) => 1 - Math.pow(1 - t, 3);

  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    const S = CELL - GAP;

    // 1. Odsev okoli kazalca
    hoverA += ((hoverOn ? 1 : 0) - hoverA) * 0.08;
    if (hoverA > 0.01) {
      const i0 = Math.floor((px - HOVER_R) / CELL), i1 = Math.ceil((px + HOVER_R) / CELL);
      const j0 = Math.floor((py - HOVER_R) / CELL), j1 = Math.ceil((py + HOVER_R) / CELL);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const cx = i * CELL + CELL / 2, cy = j * CELL + CELL / 2;
        const d = Math.hypot(cx - px, cy - py);
        if (d > HOVER_R) continue;
        const k = 1 - d / HOVER_R;
        const n = hash(i, j);
        if (n > 0.55 + k * 0.4) continue;                 // redka mreža, gostejša ob kazalcu
        drawCell(cx, cy, S * (0.35 + k * 0.45), cols[n < 0.12 ? 3 : (n * 3) | 0], hoverA * k * k * 0.32, 0);
      }
    }

    // 2. Izgradnja in podiranje ob kliku
    for (let b = bursts.length - 1; b >= 0; b--) {
      const B = bursts[b];
      const t = now - B.t0;
      if (t > BUILD + HOLD + FALL + 200) { bursts.splice(b, 1); continue; }
      const i0 = Math.floor((B.x - BURST_R) / CELL), i1 = Math.ceil((B.x + BURST_R) / CELL);
      const j0 = Math.floor((B.y - BURST_R) / CELL), j1 = Math.ceil((B.y + BURST_R) / CELL);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const cx = i * CELL + CELL / 2, cy = j * CELL + CELL / 2;
        const d = Math.hypot(cx - B.x, cy - B.y);
        if (d > BURST_R) continue;
        const n = hash(i + 91, j + 37);
        const edge = d / BURST_R;
        if (n < edge * 0.75) continue;                    // rob mozaika je razgiban, ne krog
        const delay = edge * BUILD + n * 80;
        const lt = t - delay;
        if (lt < 0) continue;
        const color = cols[n < 0.15 ? 3 : (n * 3) | 0];
        if (lt < 220) {                                    // kocka prileti in zraste
          const k = ease(lt / 220);
          drawCell(cx, cy - (1 - k) * 10, S * k, color, 0.85 * k * (1 - edge * 0.5), 0);
        } else if (lt < 220 + HOLD + (1 - edge) * 120) {  // stoji, notranje kocke dlje
          drawCell(cx, cy, S, color, 0.85 * (1 - edge * 0.5), 0);
        } else {                                           // podre se: pade, se zasuka in zbledi
          const ft = Math.min(1, (lt - 220 - HOLD - (1 - edge) * 120) / FALL);
          const k = ft * ft;
          drawCell(cx + (n - 0.5) * 24 * k, cy + k * (40 + n * 60), S * (1 - ft * 0.6), color, 0.85 * (1 - edge * 0.5) * (1 - ft), (n - 0.5) * 3 * k);
        }
      }
    }
    ctx.globalAlpha = 1;

    if (hoverA > 0.01 || bursts.length) raf = requestAnimationFrame(frame);
    else { raf = 0; ctx.clearRect(0, 0, W, H); }
  }

  function start() {
    if (raf || !visible || document.hidden || reduce.matches) return;
    raf = requestAnimationFrame(frame);
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) { cancelAnimationFrame(raf); raf = 0; } }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('rx:theme', readColors);
  readColors(); resize();
}
