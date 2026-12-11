// v2.8 · Efekti ozadja za predstran in naslovni del (barva sledi --acc izbrane palete):
//   'none'   – brez dodatnega efekta
//   'neural' – nevronska mreža: vozlišča počasi plujejo, bližnja se povežejo, po povezavah tečejo impulzi, ob kazalcu zažarijo
//   'plan'   – AI načrt (blueprint): mreža, šestilni krogi, merilne črte z oznakami, radarski žarek
// Za ogled drugega: ?fx=neural ali ?fx=none. Ena zanka rAF na platno, ustavi se izven zaslona.
const DEFAULT_FX = 'plan';   // v3.0: izbran »AI načrt«
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export function fxKind() {
  try {
    const v = new URLSearchParams(location.search).get('fx') || '';
    return ['none', 'neural', 'plan'].includes(v) ? v : DEFAULT_FX;
  } catch { return DEFAULT_FX; }
}

const hexRgb = (c) => {
  const x = document.createElement('canvas').getContext('2d');
  x.fillStyle = c; const s = x.fillStyle;
  return s[0] === '#' ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) : (s.match(/[\d.]+/g) || [200, 160, 90]).slice(0, 3).map(Number);
};

/** Doda platno z efektom v host (absolutno, čez celoten host). Vrne { stop }. */
export function initFx(host, kind = fxKind(), { focus = null, ptrHost = null } = {}) {
  if (!host || kind === 'none' || reduce.matches) return { stop() {} };
  const cv = document.createElement('canvas');
  cv.className = 'rx-fx fx-' + kind;
  cv.setAttribute('aria-hidden', 'true');
  host.append(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, raf = 0, visible = true, alive = true;
  let acc = [224, 163, 91], tx = [243, 238, 231], light = false;
  const ptr = { x: -9999, y: -9999 };

  function colors() {
    const cs = getComputedStyle(document.documentElement);
    acc = hexRgb(cs.getPropertyValue('--acc').trim() || '#E0A35B');
    tx = hexRgb(cs.getPropertyValue('--tx').trim() || '#F3EEE7');
    light = document.documentElement.dataset.theme === 'light';
  }
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  function size() {
    const r = host.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    if (kind === 'neural') seed();
  }

  /* ---------- Nevronska mreža ---------- */
  let nodes = [], pulses = [];
  function seed() {
    const n = Math.round(Math.min(90, Math.max(34, (W * H) / 16000)));
    nodes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.5) * 9, r: 1 + Math.random() * 1.6 }));
    pulses = [];
  }
  function neural(dt, t) {
    const D = Math.min(170, Math.max(110, W / 9)), D2 = D * D;
    for (const p of nodes) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
    }
    ctx.lineWidth = 1;
    const edges = [];
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 > D2) continue;
        const k = 1 - Math.sqrt(d2) / D;
        const near = Math.max(0, 1 - Math.hypot((a.x + b.x) / 2 - ptr.x, (a.y + b.y) / 2 - ptr.y) / 220);
        ctx.strokeStyle = rgba(acc, (light ? 0.24 : 0.22) * k + near * 0.4 * k);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (k > 0.35) edges.push([a, b]);
      }
    }
    // impulzi po povezavah
    if (edges.length && pulses.length < 14 && Math.random() < dt * 6) { const [a, b] = edges[(Math.random() * edges.length) | 0]; pulses.push({ a, b, k: 0, v: 0.6 + Math.random() * 0.9 }); }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const P = pulses[i]; P.k += P.v * dt;
      if (P.k >= 1) { pulses.splice(i, 1); continue; }
      const x = P.a.x + (P.b.x - P.a.x) * P.k, y = P.a.y + (P.b.y - P.a.y) * P.k;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
      g.addColorStop(0, rgba(acc, 0.95)); g.addColorStop(1, rgba(acc, 0));
      ctx.fillStyle = g; ctx.fillRect(x - 9, y - 9, 18, 18);
    }
    for (const p of nodes) {
      const near = Math.max(0, 1 - Math.hypot(p.x - ptr.x, p.y - ptr.y) / 180);
      ctx.fillStyle = rgba(near > 0.05 ? acc : tx, 0.35 + near * 0.6);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + near * 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  /* ---------- AI načrt (blueprint) ---------- */
  function plan(dt, t) {
    const f = focus ? focus() : { x: W / 2, y: H * 0.32, r: Math.min(W, H) * 0.22 };
    const cx = f.x, cy = f.y, R = f.r;
    // v3.2 · načrt je črn (temnejše črte na temnem ozadju, brez »megle«); oznake v sivi barvi besedila
    const acc = light ? [20, 18, 16] : [0, 0, 0], ink = tx;
    // v4.5 · premikajoči se deli (radar, črtkani loki, vozlišča) so v temni temi zeleni in rahlo vidni
    const mv = light ? acc : [47, 191, 91];
    // mreža: drobna + glavna
    ctx.lineWidth = 1;
    for (const [step, a] of [[24, light ? 0.08 : 0.32], [120, light ? 0.18 : 0.6]]) {
      ctx.strokeStyle = rgba(acc, a);
      ctx.beginPath();
      for (let x = (cx % step); x < W; x += step) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
      for (let y = (cy % step); y < H; y += step) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
      ctx.stroke();
    }
    // šestilni krogi z vrtečimi se črtkanimi loki
    const s = t / 1000;
    ctx.strokeStyle = rgba(acc, light ? 0.35 : 0.75);
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([4, 8]); ctx.lineDashOffset = -s * 20;
    ctx.strokeStyle = rgba(mv, light ? 0.45 : 0.38);
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.55, s * 0.2, s * 0.2 + Math.PI * 1.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, -s * 0.12, -s * 0.12 + Math.PI * 0.9); ctx.stroke();
    ctx.setLineDash([]);
    // križ
    ctx.strokeStyle = rgba(acc, light ? 0.3 : 0.7);
    ctx.beginPath(); ctx.moveTo(cx - R * 2.3, cy); ctx.lineTo(cx + R * 2.3, cy); ctx.moveTo(cx, cy - R * 1.7); ctx.lineTo(cx, cy + R * 1.7); ctx.stroke();
    // radarski žarek
    const a = s * 0.9;
    const g = ctx.createConicGradient ? ctx.createConicGradient(a - 0.6, cx, cy) : null;
    if (g) {
      g.addColorStop(0, rgba(mv, 0)); g.addColorStop(0.09, rgba(mv, light ? 0.1 : 0.17)); g.addColorStop(0.1, rgba(mv, 0)); g.addColorStop(1, rgba(mv, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, 0, Math.PI * 2); ctx.fill();
    }
    // merilne črte z oznakami
    ctx.font = `500 ${Math.max(9, Math.min(11, W / 120))}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.fillStyle = rgba(ink, 0.45);
    ctx.strokeStyle = rgba(light ? acc : ink, light ? 0.45 : 0.3);
    const dim = (x1, y1, x2, y2, label) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const ang = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(ang) * 5, ny = Math.cos(ang) * 5;
      ctx.beginPath(); ctx.moveTo(x1 - nx, y1 - ny); ctx.lineTo(x1 + nx, y1 + ny); ctx.moveTo(x2 - nx, y2 - ny); ctx.lineTo(x2 + nx, y2 + ny); ctx.stroke();
      ctx.save(); ctx.translate((x1 + x2) / 2, (y1 + y2) / 2); ctx.rotate(Math.abs(ang) > Math.PI / 2 ? ang + Math.PI : ang);
      ctx.textAlign = 'center'; ctx.fillText(label, 0, -6); ctx.restore();
    };
    dim(cx - R * 1.25, cy + R * 1.45, cx + R * 1.25, cy + R * 1.45, `Ø ${Math.round(R * 2.5)} px`);
    dim(cx + R * 2.05, cy - R * 0.9, cx + R * 2.05, cy + R * 0.9, 'RX · 01');
    ctx.textAlign = 'left';
    ctx.fillText('AI ARHITEKT · RAXDEV', 18, H - 18);
    ctx.textAlign = 'right';
    ctx.fillText(`SCAN ${String(Math.floor((a * 57.3) % 360)).padStart(3, '0')}°`, W - 18, H - 18);
    ctx.textAlign = 'left';
    // vozlišča na krogu
    for (let i = 0; i < 6; i++) {
      const q = s * 0.2 + (i / 6) * Math.PI * 2, x = cx + Math.cos(q) * R * 1.55, y = cy + Math.sin(q) * R * 1.55;
      ctx.fillStyle = light ? rgba(ink, 0.5) : rgba(mv, 0.6); ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
    }
    // zbledi proti robovom: načrt ostane okoli znaka oz. vrtiljaka
    ctx.globalCompositeOperation = 'destination-in';
    const m = ctx.createRadialGradient(cx, cy, R * 1.2, cx, cy, R * 3.4);
    m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = m; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }

  let last = 0;
  function frame(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (kind === 'neural') neural(dt, now); else plan(dt, now);
    raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
  }
  const start = () => { if (!raf && alive && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };

  const ph = ptrHost || host;
  ph.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; }, { passive: true });
  ph.addEventListener('pointerleave', () => { ptr.x = ptr.y = -9999; });
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : (cancelAnimationFrame(raf), raf = 0); });
  io.observe(host);
  document.addEventListener('visibilitychange', start);
  document.addEventListener('rx:theme', colors);
  const ro = new ResizeObserver(size); ro.observe(host);
  colors(); size(); start();
  return { stop() { alive = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); cv.remove(); } };
}
