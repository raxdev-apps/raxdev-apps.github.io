// RAXDEV · Ozadje »AI arhitektura«: tiskano vezje z vozlišči in svetlobnimi impulzi.
// Pokriva celo stran razen vrha (hero ima svoj mozaik). Sledi miški in dotiku:
// rahel paralaksni zamik, vozlišča blizu kazalca zažarijo in se z njim povežejo.

const GRID = 46;          // korak mreže (px)
const PAD = 60;           // rezerva za paralakso
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export function initCircuit({ hero, colors = [] } = {}) {
  const cv = document.createElement('canvas');
  cv.className = 'rx-circuit';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  const base = document.createElement('canvas');   // statične sledi (narisane enkrat)
  const bctx = base.getContext('2d');

  let W = 0, H = 0, dpr = 1, paths = [], nodes = [], pulses = [];
  let pal = { line: '255,255,255', a: 0.07, acc: '#F2A65A', hues: colors };
  const ptr = { x: -9999, y: -9999, tx: 0, ty: 0, ox: 0, oy: 0, active: false };
  let raf = 0, last = 0, running = false;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    const light = document.documentElement.dataset.theme === 'light';
    pal = {
      line: light ? '40,30,20' : '255,255,255',
      a: light ? 0.11 : 0.085,
      acc: cs.getPropertyValue('--acc').trim() || '#F2A65A',
      hues: [cs.getPropertyValue('--acc').trim() || '#F2A65A', ...colors]
    };
  }

  // Sledi: naključni sprehodi po mreži z zavoji pod 45°, na koncih blazinice (vozlišča).
  function generate() {
    paths = []; nodes = [];
    const cols = Math.ceil((W + PAD * 2) / GRID), rows = Math.ceil((H + PAD * 2) / GRID);
    const used = new Set();
    const key = (c, r) => c + ',' + r;
    const count = Math.round((cols * rows) / 9);
    const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    for (let n = 0; n < count; n++) {
      let c = (Math.random() * cols) | 0, r = (Math.random() * rows) | 0;
      if (used.has(key(c, r))) continue;
      let d = (Math.random() * 8) | 0;
      const pts = [[c, r]]; used.add(key(c, r));
      const len = 3 + ((Math.random() * 9) | 0);
      for (let s = 0; s < len; s++) {
        if (Math.random() < 0.3) d = (d + (Math.random() < 0.5 ? 1 : 7)) % 8;
        const nc = c + dirs[d][0], nr = r + dirs[d][1];
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || used.has(key(nc, nr))) break;
        c = nc; r = nr; used.add(key(c, r)); pts.push([c, r]);
      }
      if (pts.length < 3) continue;
      const P = pts.map(([x, y]) => ({ x: x * GRID - PAD + GRID / 2, y: y * GRID - PAD + GRID / 2 }));
      // dolžina za impulze
      let L = 0; const seg = [0];
      for (let i = 1; i < P.length; i++) { L += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); seg.push(L); }
      paths.push({ P, L, seg });
      const hi = (Math.random() * 4) | 0;  // barva vozlišča (indeks v paleti), enaka za oba konca sledi
      nodes.push({ x: P[0].x, y: P[0].y, big: Math.random() < 0.25, hi, ph: Math.random() }, { x: P[P.length - 1].x, y: P[P.length - 1].y, big: false, hi: (hi + 1) % 4, ph: Math.random() });
    }
  }

  function drawBase() {
    base.width = (W + PAD * 2) * dpr; base.height = (H + PAD * 2) * dpr;
    bctx.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
    bctx.clearRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2);
    bctx.lineWidth = 1; bctx.lineJoin = 'round'; bctx.lineCap = 'round';
    bctx.strokeStyle = `rgba(${pal.line},${pal.a})`;
    for (const p of paths) {
      bctx.beginPath(); bctx.moveTo(p.P[0].x, p.P[0].y);
      for (let i = 1; i < p.P.length; i++) bctx.lineTo(p.P[i].x, p.P[i].y);
      bctx.stroke();
    }
    for (const n of nodes) {
      bctx.beginPath(); bctx.arc(n.x, n.y, n.big ? 3.2 : 2, 0, Math.PI * 2);
      bctx.fillStyle = `rgba(${pal.line},${pal.a * 1.8})`; bctx.fill();
      if (n.big) { bctx.beginPath(); bctx.arc(n.x, n.y, 6.5, 0, Math.PI * 2); bctx.strokeStyle = `rgba(${pal.line},${pal.a * 1.2})`; bctx.stroke(); bctx.strokeStyle = `rgba(${pal.line},${pal.a})`; }
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    readPalette(); generate(); drawBase();
    pulses = [];
    if (!running) frame(performance.now());
  }

  function spawn() {
    if (!paths.length) return;
    const p = pick(paths);
    pulses.push({ p, t: 0, v: rnd(70, 150), c: pick(pal.hues), dir: Math.random() < 0.5 ? 1 : -1 });
  }

  function at(p, d) {
    let i = 1; while (i < p.seg.length - 1 && p.seg[i] < d) i++;
    const a = p.P[i - 1], b = p.P[i], k = (d - p.seg[i - 1]) / ((p.seg[i] - p.seg[i - 1]) || 1);
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }

  // Del zaslona, ki ga pokriva vrh strani: tam ozadja ne rišemo (mehak prehod).
  function heroCut() {
    if (!hero) return 0;
    const b = hero.getBoundingClientRect().bottom;
    return Math.max(0, b);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const cut = heroCut();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (cut < H) {
      // paralaksa (počasno sledenje kazalcu)
      if (!reduce.matches) { ptr.ox += (ptr.tx - ptr.ox) * 0.06; ptr.oy += (ptr.ty - ptr.oy) * 0.06; }
      const ox = ptr.ox, oy = ptr.oy;
      ctx.drawImage(base, 0, 0, base.width, base.height, -PAD + ox, -PAD + oy, W + PAD * 2, H + PAD * 2);

      if (!reduce.matches) {
        // impulzi po sledeh
        if (pulses.length < Math.min(26, paths.length / 3) && Math.random() < 0.18) spawn();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = pulses.length - 1; i >= 0; i--) {
          const q = pulses[i]; q.t += q.v * dt;
          if (q.t > q.p.L) { pulses.splice(i, 1); continue; }
          const d = q.dir > 0 ? q.t : q.p.L - q.t;
          const tail = 46;
          ctx.lineWidth = 1.6; ctx.strokeStyle = q.c; ctx.beginPath();
          for (let s = 0; s <= 8; s++) {
            const dd = Math.min(q.p.L, Math.max(0, d - q.dir * (tail * s / 8)));
            const pt = at(q.p, dd);
            s ? ctx.lineTo(pt.x + ox, pt.y + oy) : ctx.moveTo(pt.x + ox, pt.y + oy);
          }
          ctx.globalAlpha = 0.55; ctx.stroke();
          const h0 = at(q.p, d);
          ctx.globalAlpha = 0.9; ctx.fillStyle = q.c; ctx.shadowColor = q.c; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(h0.x + ox, h0.y + oy, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.globalAlpha = 1;

        // kazalec: bližnja vozlišča zažarijo in se povežejo s kazalcem
        if (ptr.active) {
          const R = 230, near = [];
          for (const n of nodes) {
            const dx = n.x + ox - ptr.x, dy = n.y + oy - ptr.y, dd = dx * dx + dy * dy;
            if (dd < R * R) near.push([dd, n]);
          }
          near.sort((a, b) => a[0] - b[0]);
          // Vsako vozlišče ima svojo barvo; po povezavi do kazalca tečejo podatki v tej barvi.
          near.slice(0, 7).forEach(([dd, n], i) => {
            const k = 1 - Math.sqrt(dd) / R;
            const col = pal.hues[n.hi % pal.hues.length] || pal.acc;
            const nx = n.x + ox, ny = n.y + oy;
            if (i < 5) {
              const lg = ctx.createLinearGradient(ptr.x, ptr.y, nx, ny);
              lg.addColorStop(0, hexA(pal.acc, 0.05)); lg.addColorStop(1, hexA(col, 0.75 * k + 0.1));
              ctx.strokeStyle = lg; ctx.globalAlpha = 1; ctx.lineWidth = 1.1;
              ctx.beginPath(); ctx.moveTo(ptr.x, ptr.y); ctx.lineTo(nx, ny); ctx.stroke();
              // paketi podatkov: dva na povezavo, izmenično proti kazalcu in od njega
              for (let j = 0; j < 2; j++) {
                let f = (now / 1000 * 0.9 + n.ph + j * 0.5) % 1; if ((i + j) % 2) f = 1 - f;
                const px = ptr.x + (nx - ptr.x) * f, py = ptr.y + (ny - ptr.y) * f;
                ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.globalAlpha = 0.35 + k * 0.6;
                ctx.beginPath(); ctx.arc(px, py, 1.8, 0, Math.PI * 2); ctx.fill();
              }
            }
            ctx.globalAlpha = 0.3 + k * 0.7; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 16 * k;
            ctx.beginPath(); ctx.arc(nx, ny, 2 + k * 2.6, 0, Math.PI * 2); ctx.fill();
            if (k > 0.55) { ctx.globalAlpha = (k - 0.55) * 1.6; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(nx, ny, 7 + (now / 120 + n.ph * 10) % 8, 0, Math.PI * 2); ctx.stroke(); }
          });
          ctx.shadowBlur = 0; ctx.globalAlpha = 1;
          const g = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, R);
          g.addColorStop(0, hexA(pal.acc, 0.16)); g.addColorStop(1, hexA(pal.acc, 0));
          ctx.fillStyle = g; ctx.fillRect(ptr.x - R, ptr.y - R, R * 2, R * 2);
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      // izbriši območje vrha z mehkim robom
      if (cut > 0) {
        ctx.globalCompositeOperation = 'destination-out';
        const f = 140, g = ctx.createLinearGradient(0, cut, 0, cut + f);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, cut);
        ctx.fillStyle = g; ctx.fillRect(0, cut, W, f);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    running = !reduce.matches && !document.hidden;
    raf = running ? requestAnimationFrame(frame) : 0;
  }

  function hexA(c, a) {
    const m = c.match(/^#([0-9a-f]{6})$/i);
    if (!m) return `rgba(242,166,90,${a})`;
    const n = parseInt(m[1], 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }

  function move(x, y) {
    ptr.x = x; ptr.y = y; ptr.active = true;
    ptr.tx = (x / W - 0.5) * -26; ptr.ty = (y / H - 0.5) * -20;
  }
  addEventListener('pointermove', (e) => move(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', (e) => move(e.clientX, e.clientY), { passive: true });
  document.addEventListener('pointerleave', () => { ptr.active = false; });
  addEventListener('touchend', () => setTimeout(() => { ptr.active = false; }, 900), { passive: true });
  addEventListener('scroll', () => { if (!running) frame(performance.now()); }, { passive: true });
  addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) { last = 0; frame(performance.now()); } });
  new MutationObserver(() => { readPalette(); drawBase(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  reduce.addEventListener?.('change', () => { if (!raf) frame(performance.now()); });

  resize();
}
