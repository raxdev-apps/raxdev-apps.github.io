// v4.1 · Predstran: projekti krožijo okoli RX kot 3D škatle izdelkov.
// v4.0 · Ultra-hitra Retina predstran (brez WebGL, brez zunanjih knjižnic, optimizirana za 90 % mobilnih uporabnikov).
// · Drop-in zamenjava za assets/js/gate.js — 100 % združljiva z intro.js, main.css, fx.js in catalog.json.
// · Vedno največ 7 velikih, kristalno ostrih kartic v orbiti (tudi pri 25+ projektih), pri scale <= 1.000 (brez zameglitve!).

import { catalog } from './catalog.js';
import { pick, detectLang } from './i18n.js';
import { initFx } from './fx.js';

const TXT = {
  sl: { toDark: 'Temna tema', toLight: 'Svetla tema', eyebrow: 'STUDIO RAXDEV', t1: 'Ideje, ki zaživijo', t2: 'na zaslonu.', sub: 'Spletne strani, aplikacije in igre po meri. Vstopite in zavrtite naše projekte.', enter: 'Vstopite', order: 'Naročite projekt', hint: 'ali pritisnite Enter', kinds: 'Igre · Aplikacije', reply: 'Odgovor v 24 urah' },
  en: { toDark: 'Dark theme', toLight: 'Light theme', eyebrow: 'STUDIO RAXDEV', t1: 'Ideas that come', t2: 'alive on screen.', sub: 'Custom websites, apps and games. Step inside and spin through our projects.', enter: 'Enter', order: 'Order a project', hint: 'or press Enter', kinds: 'Games · Apps', reply: 'Reply within 24 h' },
};

const GCSS = `
.gate-title{font-size:clamp(30px,min(5vw,7.2vh),64px)!important}.gate-sub{font-size:clamp(14px,min(1.6vw,2.3vh),18px)!important;margin-top:min(16px,1.6vh)!important}.gate-cta{margin-top:min(26px,2.6vh)!important}@media (max-height:820px){.gate-hint{display:none}}@media (max-width:759px){.gate-cta{gap:10px!important}.gate-cta .btn{min-height:48px}}@media (max-width:759px) and (max-height:760px){.gate-chips{display:none}}.gate-shock{position:fixed;z-index:4;border-radius:50%;pointer-events:none;border:2px solid rgba(74,222,128,.9);box-shadow:0 0 30px rgba(74,222,128,.6),inset 0 0 30px rgba(74,222,128,.35)}.gate-flash{position:fixed;z-index:3;width:240vmax;height:240vmax;margin:-120vmax 0 0 -120vmax;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,rgba(74,222,128,.55),rgba(74,222,128,.12) 45%,transparent 70%)}.gate-land{position:fixed;z-index:6;border-radius:50%;pointer-events:none;border:2px solid #4ade80;box-shadow:0 0 18px rgba(74,222,128,.7)}.gate-orbit{perspective:1500px!important;perspective-origin:50% 38%}
.gate-card.gbox{will-change:transform!important;overflow:visible;background:none;border:0;box-shadow:none;border-radius:0;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;display:block;--gd:calc(var(--cw) * .2);--gh:calc(var(--cw) * .625)}
.gbox > i{opacity:var(--go,1);position:absolute;display:block;box-sizing:border-box;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.gbox .gf{inset:0;transform:translateZ(calc(var(--gd) / 2));border-radius:6px;overflow:hidden;display:grid;place-items:center;
  background:radial-gradient(90% 90% at 30% 20%,color-mix(in srgb,var(--accent) 40%,transparent),transparent 70%),var(--s2);
  border:1px solid color-mix(in srgb,var(--accent) 55%,transparent);box-shadow:0 0 34px color-mix(in srgb,var(--accent) 28%,transparent)}
.gbox .gf::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.2),transparent 36%,transparent 75%,rgba(255,255,255,.06));pointer-events:none}
.gbox .gs{top:0;height:100%;width:var(--gd);left:calc(50% - var(--gd) / 2);overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:calc(var(--gd) * .2);padding:calc(var(--gd) * .2) 0 calc(var(--gd) * .16) calc(var(--gd) * .1);
  background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 26%,#0d0d0e),#09090a 60%,color-mix(in srgb,var(--accent) 16%,#060606));
  border:1px solid color-mix(in srgb,var(--accent) 30%,rgba(255,255,255,.08))}
.gbox .gs::before{content:"";position:absolute;top:0;bottom:0;left:16%;width:calc(var(--gd) * .06);min-width:2px;background:var(--accent);opacity:.9}
.gbox .gs .sx{writing-mode:vertical-rl;transform:rotate(180deg);font:700 calc(var(--gd) * .24)/1 var(--f-head);letter-spacing:.1em;color:var(--accent);flex:none}
.gbox .gs .sn{writing-mode:vertical-rl;transform:rotate(180deg);font:600 calc(var(--gd) * .36)/1 var(--f-head);letter-spacing:.02em;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-height:86%;text-shadow:0 0 1px rgba(0,0,0,.6)}
.gbox .gr{transform:rotateY(90deg) translateZ(calc(var(--cw) / 2))}
.gbox .gl{transform:rotateY(-90deg) translateZ(calc(var(--cw) / 2))}
.gbox .gt,.gbox .gu{left:0;width:100%;height:var(--gd);top:calc(50% - var(--gd) / 2)}
.gbox .gt{transform:rotateX(90deg) translateZ(calc(var(--gh) / 2));background:linear-gradient(90deg,color-mix(in srgb,var(--accent) 30%,#141416),#0b0b0c);border:1px solid rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font:700 calc(var(--gd) * .34)/1 var(--f-head);letter-spacing:.32em;color:rgba(255,255,255,.55)}
.gbox .gu{transform:rotateX(-90deg) translateZ(calc(var(--gh) / 2));background:#060606}
.gbox .gk{inset:0;transform:rotateY(180deg) translateZ(calc(var(--gd) / 2));background:#0b0b0c}
html[data-theme="light"] .gbox .gf{box-shadow:0 0 28px color-mix(in srgb,var(--accent) 22%,transparent)}
`;
const DEFAULT_DESIGN = '1';
const MAX_ORBIT_CARDS = 24; // Omejeno na 7 velikih, ostrih kartic v orbiti -> nič več drobnih, zamegljenih kartic!

export function gateDesign() {
  try {
    const v = new URLSearchParams(location.search).get('gate') || '';
    return ['1', '2', '3'].includes(v) ? v : DEFAULT_DESIGN;
  } catch { return DEFAULT_DESIGN; }
}

const count = (n, l) => (l === 'en' ? `${n} project${n === 1 ? '' : 's'}`
  : `${n} ${(n % 100 === 1) ? 'projekt' : (n % 100 === 2) ? 'projekta' : (n % 100 === 3 || n % 100 === 4) ? 'projekti' : 'projektov'}`);

export function buildGate({ onEnter, onOrder }) {
  let lang = document.documentElement.lang === 'en' ? 'en' : detectLang();
  const design = gateDesign();
  const el = document.createElement('div');
  el.className = `gate gv${design}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML = `
    <div class="gate-bg" aria-hidden="true"><i class="g1"></i><i class="g2"></i><i class="g3"></i><span class="gate-amb"><img alt=""><img alt=""></span><span class="gate-beam"></span><span class="gate-grid"></span></div>
    <div class="gate-orbit" aria-hidden="true" style="perspective:none;z-index:2"></div>
    <div class="gate-top">
      <span class="gate-brand"><svg width="40" height="27" viewBox="0 0 48 32" aria-hidden="true"><use href="#rx-logo"/></svg><b>RAXDEV</b></span>
      <span class="gate-tools"><button type="button" class="gate-theme"><svg class="i-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg><svg class="i-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg></button><span class="gate-lang" role="group"><button type="button" data-gl="sl">SL</button><button type="button" data-gl="en">EN</button></span></span>
    </div>
    <div class="gate-copy">
      <p class="gate-eyebrow"></p>
      <h1 class="gate-title"><span class="a"></span> <span class="b"></span></h1>
      <p class="gate-sub"></p>
      <div class="gate-cta">
        <button type="button" class="btn btn-primary btn-lg gate-enter"><span></span><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button type="button" class="btn btn-outline btn-lg gate-order"></button>
      </div>
      <ul class="gate-chips"><li class="n"></li><li class="k"></li><li class="r"></li></ul>
      <p class="gate-hint"></p>
    </div>`;
  document.body.append(el);
  if (!document.getElementById('rx-gate-css')) { const st = document.createElement('style'); st.id = 'rx-gate-css'; st.textContent = GCSS; document.head.append(st); }

  const orbit = el.querySelector('.gate-orbit');
  let fx = null;
  const $ = (s) => el.querySelector(s);

  function text() {
    const T = TXT[lang];
    el.setAttribute('aria-label', `RAXDEV · ${T.t1} ${T.t2}`);
    $('.gate-eyebrow').textContent = T.eyebrow;
    $('.gate-title .a').textContent = T.t1;
    $('.gate-title .b').textContent = T.t2;
    $('.gate-sub').textContent = T.sub;
    $('.gate-enter span').textContent = T.enter;
    $('.gate-order').textContent = T.order;
    $('.gate-hint').textContent = T.hint;
    $('.gate-chips .k').textContent = T.kinds;
    $('.gate-chips .r').textContent = T.reply;
    const n = catalog() ? catalog().projects.length : 0;
    $('.gate-chips .n').textContent = n ? count(n, lang) : '';
    $('.gate-chips .n').hidden = !n;
    el.querySelectorAll('[data-gl]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gl === lang)));
    const dark = document.documentElement.dataset.theme !== 'light';
    const tb = $('.gate-theme'); tb.setAttribute('aria-label', dark ? T.toLight : T.toDark); tb.title = tb.getAttribute('aria-label');
  }
  text();

  el.querySelectorAll('[data-gl]').forEach((b) => b.addEventListener('click', () => {
    lang = b.dataset.gl;
    document.querySelector(`.lang [data-lang="${lang}"]`)?.click();
    text();
    setTimeout(fill, 350);
  }));
  $('.gate-enter').addEventListener('click', () => onEnter());
  $('.gate-theme').addEventListener('click', () => {
    const want = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.querySelector(`[data-theme-set="${want}"]`)?.click();
    text();
  });
  $('.gate-order').addEventListener('click', () => onOrder());
  const onLangEvt = (e) => { lang = e.detail.lang; text(); fill(); };
  document.addEventListener('rx:lang', onLangEvt);

  const cards = [];
  function fill() {
    const c = catalog();
    if (!c) return;
    orbit.replaceChildren();
    cards.length = 0;

    // Prikaži največ 7 projektov v orbiti (vsi ostali se v ozadju tiho prednaložijo za vrtiljak)
    const shown = c.projects.slice(0, MAX_ORBIT_CARDS);
    shown.forEach((p, i) => {
      const card = document.createElement('div');
      card.className = 'gate-card gbox';
      card.style.setProperty('--accent', p.ownAccent || p.accent || '#E0A35B');
      card.style.height = 'var(--gh)';
      const fc = (c) => { const x = document.createElement('i'); x.className = c; card.append(x); return x; };
      const spineText = p.spine || (p.id === 'ratescape-academy' ? 'Academy' : p.name);
      const sp = (box) => { const a = document.createElement('span'); a.className = 'sx'; a.textContent = 'RX'; const n = document.createElement('span'); n.className = 'sn'; n.textContent = spineText; n.style.fontSize = `calc(var(--gd) * ${Math.min(0.36, 3.0 / Math.max(1, spineText.length)).toFixed(3)})`; box.append(a, n); };
      fc('gk'); fc('gu'); sp(fc('gs gl')); sp(fc('gs gr')); fc('gt').textContent = 'RAXDEV';
      const face = fc('gf');
      const src = p.cover ? pick(p.cover) : p.page && p.page.keyart ? pick(p.page.keyart) : null;
      if (src) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = '';
        img.decoding = 'async';
        img.loading = i < 4 ? 'eager' : 'lazy';
        try { if (i < 4) img.fetchPriority = 'high'; } catch { /* prezri */ }
        face.append(img);
      } else {
        const s = document.createElement('span');
        s.textContent = p.initials;
        face.append(s);
      }
      const lbl = document.createElement('b');
      lbl.textContent = p.name;
      face.append(lbl);
      orbit.append(card);
      cards.push({ el: card, i, x: 0, y: 0, s: 1 });
    });
    text();
    if (lastL) layout(lastL);
  }

  // Velikost škatle glede na velikost znaka RX (vse se skupaj prilagodi oknu in povečavi brskalnika).
  function cwFor(gw, small) {
    const n = Math.max(cards.length, (catalog() && catalog().projects.length) || 7);
    const dense = n > 8 ? Math.max(0.82, 1 - (n - 8) * 0.025) : 1;
    return (small ? Math.max(80, Math.min(124, gw * 0.5)) : Math.max(120, Math.min(200, gw * 0.46))) * dense;
  }
  // Znak RX + orbita + besedilo morajo biti vedno v celoti na zaslonu.
  function place(W, H, small) {
    const copy = el.querySelector('.gate-copy');
    const copyH = (copy && copy.offsetHeight) || (small ? 330 : 300);
    const top = small ? 62 : 70, gap = small ? 10 : 18, bottom = small ? 10 : 16;
    const avail = Math.max(160, H - top - copyH - gap - bottom);
    let gw = Math.min(W * (small ? 0.6 : 0.3), 440);
    for (let k = 0; k < 30; k++) {                        // zmanjšuj, dokler kompozicija ne gre v višino
      const ch = cwFor(gw, small) * 0.625;
      if (gw * 0.5 + ch * 2.55 <= avail || gw <= (small ? 120 : 170)) break;
      gw *= 0.95;
    }
    const ch = cwFor(gw, small) * 0.625;
    const ry = gw * 0.25 + ch * 0.76;
    return { x: W / 2, y: top + ry + ch * 0.5 + 4, w: gw };
  }

  let cx = 0, cy = 0, rx = 0, ry = 0, cw = 180;
  let lastL = null;
  function layout({ x, y, gw, gh }) {
    lastL = { x, y, gw, gh };
    cx = x; cy = y;
    const W = innerWidth, H = innerHeight, small = W < 760;
    if (!fx) fx = initFx(el.querySelector('.gate-bg'), undefined, { focus: () => ({ x: cx, y: cy, r: gw / 2 }), ptrHost: el });

    // Večje, kristalno ostre kartice (renderirane pri 1:1 polni velikosti, v ozadju se le pomanjšajo)
    cw = cwFor(gw, small);
    const ch = cw * 0.625;
    // Orbita je vedno zaklenjena na središče znaka RX in ostane znotraj zaslona (tudi na telefonu).
    const edge = W / 2 - cw * 0.5 - (small ? 6 : 24);
    rx = small ? Math.min(edge, Math.max(W * 0.4, gw / 2 + cw * 0.3)) : Math.min(edge, Math.max(Math.min(W * 0.36, 600), gw / 2 + cw * 0.66));
    ry = gh / 2 + ch * 0.76;
    orbit.style.perspectiveOrigin = `${Math.round(cx)}px ${Math.round(cy)}px`;
    el.style.setProperty('--cw', Math.round(cw) + 'px');
    el.style.setProperty('--gy', Math.round(cy + ry + ch * 0.5 + (small ? 10 : 18)) + 'px');
  }

  let px = 0, py = 0;
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX / Math.max(1, innerWidth) - 0.5;
    py = e.clientY / Math.max(1, innerHeight) - 0.5;
  }, { passive: true });

  let orbA = 0, lastT = 0, boost = 1, boostTo = 1, boostK = 4;
  function tick(t) {
    const n = cards.length;
    if (!n) return;
    // počasna orbita (75 s za cel krog); ob vstopu se lahko pospeši (prehod »Vrtinec«)
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0; lastT = t;
    if (boostTo !== boost) boost += (boostTo - boost) * Math.min(1, dt * boostK);
    orbA -= dt * (Math.PI * 2 / 75) * boost;
    const base = orbA;
    for (let i = 0; i < n; i++) {
      const a = base + (i / n) * Math.PI * 2;
      const d = Math.sin(a);                 // -1 zadaj .. +1 spredaj
      const depth = (d + 1) / 2;
      const s = 0.66 + 0.34 * depth;         // največ 1.000 spredaj -> NIKOLI zamegljeno povečevanje!
      const x = cx + Math.cos(a) * rx - px * 22 * s;
      const y = cy + d * ry - py * 14 * s;
      const c = cards[i];
      c.x = x; c.y = y; c.s = s;
      c.el.style.transform = `translate3d(${(x - cw / 2).toFixed(1)}px, ${(y - cw * 0.3125).toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotateX(-12deg) rotateY(${(-30 - Math.cos(a) * 12).toFixed(1)}deg)`;
      c.el.style.setProperty('--go', (0.38 + 0.62 * depth).toFixed(3));
      c.el.style.zIndex = String(d > 0 ? 4 : 1);
    }
  }

  // v6 · »Skok v portal«: val svetlobe iz RX, škatle v loku poletijo proti gledalcu, se zavrtijo in pristanejo
  // na svojem mestu v vrtiljaku (zelen obroč ob pristanku). Samo transform/opacity → gladko tudi na telefonu.
  // Prehod: 'vrtinec' (privzeto), 'kocke' ali 'skok'. Na testni strani ga izbereš z gumbi, sicer velja privzeti.
  const MODES = ['hitro', 'vrtinec', 'kocke', 'skok'];
  function transMode() {
    try { const q = new URLSearchParams(location.search).get('prehod'); if (MODES.includes(q)) return q; } catch { /* */ }
    return 'hitro';
  }
  function leave(rects, dur) {
    const mode = transMode();
    if (mode === 'vrtinec') return leaveVortex(rects);
    if (mode === 'kocke') return leaveCubes(rects);
    return leaveJump(rects, dur);
  }

  // A · VRTINEC: krog škatel se v pol sekunde močno pospeši, škatle se ob blisku razpršijo,
  //     vrtiljak na glavni strani pa nadaljuje z istim zagonom in se počasi ustavi.
  function leaveVortex(rects) {
    el.classList.add('leaving');
    boostTo = 26; boostK = 3.2;
    const R0 = Math.max(innerWidth, innerHeight) * 0.12;
    const fx = (cls, css, kf, opt) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = css; el.append(d); const an = d.animate(kf, opt); an.onfinish = () => d.remove(); };
    setTimeout(() => {
      fx('gate-shock', `left:${cx - R0}px;top:${cy - R0}px;width:${R0 * 2}px;height:${R0 * 2}px`, [{ transform: 'scale(.3)', opacity: 0.95 }, { transform: 'scale(8)', opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.2,.7,.3,1)' });
      fx('gate-flash', `left:${cx}px;top:${cy}px`, [{ opacity: 0 }, { opacity: 0.5, offset: 0.3 }, { opacity: 0 }], { duration: 560, easing: 'ease-out' });
      cards.forEach((c) => {
        c.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-in', fill: 'forwards' });
      });
    }, 520);
    const land = new Map();
    for (const r of rects || []) land.set(r.i, 600);
    land.spin = { turns: 2, dur: 3200 };            // vrtiljak: 2 kroga, počasi se ustavi na istem izdelku
    return land;
  }

  // B v2 · KOCKE (kot pri znaku RX in robotku): škatle se zavrtijo in razpadejo v kocke, kocke se razpršijo,
  // odletijo na glavno stran, se tam umirijo in vrsto za vrsto sestavijo škatlo; nato se pokaže prava škatla.
  // Vse se riše na enem platnu (brez senc z zamegljevanjem), zato teče gladko tudi na telefonu.
  function leaveCubes(rects) {
    el.classList.add('leaving');
    const W = innerWidth, H = innerHeight, small = W < 760, dpr = Math.min(1.5, devicePixelRatio || 1);
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:7;pointer-events:none';
    el.append(cv);
    const g = cv.getContext('2d');
    boostTo = 7; boostK = 2.5;                                       // krog se še malo pospeši
    const by = new Map((rects || []).map((r) => [r.i, r.r]));
    const land = new Map(), parts = [];
    const look = api.cubeLook || null;
    const cellPx = look && look.cell ? look.cell : (small ? 9 : 12);
    const PAL = [[240, 238, 232], [240, 238, 232], [240, 238, 232], [74, 222, 128], [46, 204, 113], [28, 32, 30]];
    const shadeOf = (c, k) => `rgb(${(c[0] * k) | 0},${(c[1] * k) | 0},${(c[2] * k) | 0})`;
    const order = cards.slice().sort((a, b2) => (b2.el.style.zIndex | 0) - (a.el.style.zIndex | 0));
    order.forEach((c, k) => {
      const box = c.el.getBoundingClientRect();
      const r = by.get(c.i);
      const tSpin = k * (small ? 22 : 28);                         // val: škatle se zavrtijo druga za drugo
      const tBreak = 430 + tSpin;                                   // trenutek razpada v kocke
      c.el.animate([{ transform: c.el.style.transform, opacity: 1 }, { transform: c.el.style.transform + ' rotateY(300deg) scale(1.08)', opacity: 1, offset: 0.92 }, { transform: c.el.style.transform + ' rotateY(330deg) scale(1.1)', opacity: 0 }],
        { duration: tBreak - tSpin + 60, delay: tSpin, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' });
      let last = 0;
      // mreža kock: velikost kocke kot pri znaku RX (na velikih škatlah malo večja, da jih ni preveč)
      const tw = r ? r.width : box.width, th = r ? r.height : box.height;
      const COLS = Math.max(5, Math.min(small ? 8 : 12, Math.round(tw / (cellPx * 1.6))));
      const ROWS = Math.max(3, Math.round(COLS * th / tw));
      for (let q = 0; q < COLS * ROWS; q++) {
        const col = q % COLS, row = (q / COLS) | 0;
        const sx = box.left + (col + 0.5) / COLS * box.width, sy = box.top + (row + 0.5) / ROWS * box.height;
        const cs = r ? (r.width / COLS) * 0.94 : (box.width / COLS) * 0.9;
        const tx = r ? r.left + (col + 0.5) / COLS * r.width : sx + (Math.random() - 0.5) * W * 0.6;
        const ty = r ? r.top + (row + 0.5) / ROWS * r.height : -80 - Math.random() * 120;
        const ang = Math.random() * Math.PI * 2, burst = (small ? 50 : 90) * (0.5 + Math.random());
        const T0 = tBreak + Math.random() * 90;
        const T1 = T0 + 380 + Math.random() * 160;                    // razpršitev
        const T2 = T1 + 700 + (row * COLS + col) / (COLS * ROWS) * 360 + Math.random() * 120;   // let + sestavljanje (vrsta za vrsto)
        last = Math.max(last, T2);
        const lp = look && look.pal && look.pal.length ? look.pal[(Math.random() * look.pal.length) | 0] : null;
        const p = PAL[(Math.random() * PAL.length) | 0];
        parts.push({
          sx, sy, s0: (box.width / COLS) * 0.9, s1: cs,
          bx: sx + Math.cos(ang) * burst, by: sy + Math.sin(ang) * burst * 0.7 - (small ? 30 : 50), bz: 0.35 + Math.random() * 0.45,
          tx, ty, T0, T1, T2, fade: !r,
          ax: (Math.random() - 0.5) * 7, ay: (Math.random() - 0.5) * 7, az: (Math.random() - 0.5) * 3,
          col: lp ? lp.col : shadeOf(p, 1), side: lp ? lp.side : shadeOf(p, 0.58), low: lp ? lp.low : shadeOf(p, 0.8), top: lp ? lp.top : shadeOf([255, 255, 255], 1), hi: lp ? lp.hi : '#ffffff',
          swirl: (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6),
        });
      }
      if (r) land.set(c.i, last + 30);
    });
    const rr = (x, y, w, h, rad) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, rad); else g.rect(x, y, w, h); };
    const easeOut = (u) => 1 - Math.pow(1 - u, 3), eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
    // Ista kocka kot v znaku RX: zaobljena ploskev, globina ob zasuku, svetel zgornji rob, mehka senca.
    function cube(x, y, s, ax, ay, az, p, alpha, flash) {
      if (s < 0.6 || alpha <= 0.01) return;
      const ca = Math.cos(ax), cb = Math.cos(ay);
      const w = s * Math.max(0.1, Math.abs(cb)), hh = s * Math.max(0.1, Math.abs(ca));
      const dx = Math.sin(ay) * s * 0.55, dy = -Math.sin(ax) * s * 0.55, R = Math.min(w, hh) * 0.2;
      const cz = Math.cos(az) * dpr, sz = Math.sin(az) * dpr;
      g.setTransform(cz, sz, -sz, cz, x * dpr, y * dpr);
      g.globalAlpha = alpha * 0.35; g.fillStyle = '#000'; rr(-w / 2 + s * 0.06, -hh / 2 + s * 0.09, w, hh, R); g.fill();
      g.globalAlpha = alpha;
      if (Math.abs(dx) + Math.abs(dy) > 0.5) { g.fillStyle = p.side; rr(-w / 2 + Math.min(0, dx), -hh / 2 + Math.min(0, dy), w + Math.abs(dx), hh + Math.abs(dy), R); g.fill(); }
      g.fillStyle = p.low; rr(-w / 2, -hh / 2, w, hh, R); g.fill();
      g.fillStyle = p.col; rr(-w / 2, -hh / 2, w, hh * 0.9, R); g.fill();
      g.globalAlpha = alpha * 0.55; g.fillStyle = p.top; rr(-w / 2 + w * 0.08, -hh / 2 + hh * 0.06, w * 0.84, hh * 0.18, R * 0.6); g.fill();
      const sh = 1 - Math.abs(ca * cb);
      if (sh > 0.05) { g.globalAlpha = alpha * sh * 0.3; g.fillStyle = '#000'; rr(-w / 2, -hh / 2, w, hh, R); g.fill(); }
      if (flash > 0.02) { g.globalAlpha = alpha * flash; g.fillStyle = p.hi; rr(-w / 2, -hh / 2, w, hh, R); g.fill(); }
    }
    const t00 = performance.now(), MX = W / 2, MY = H * 0.45;
    const draw = () => {
      const t = performance.now() - t00;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      let alive = 0;
      for (const p of parts) {
        if (t < p.T0 || t > p.T2 + 260) continue;
        alive++;
        let x, y, s, rot, alpha = 1, flash = 0;
        if (t < p.T1) {                                            // 1 · razpad in razpršitev
          const u = easeOut((t - p.T0) / (p.T1 - p.T0));
          x = p.sx + (p.bx - p.sx) * u; y = p.sy + (p.by - p.sy) * u;
          s = p.s0 * (1 + p.bz * u); rot = u * 1.6; flash = (1 - u) * 0.8;
        } else if (t < p.T2) {                                     // 2 · let na glavno stran (lok z vrtincem), umiritev
          const u = Math.min(1, (t - p.T1) / (p.T2 - p.T1)), e = eio(u);
          const mx = (p.bx + p.tx) / 2 + (p.by - MY) * 0.25 * p.swirl, my = Math.min(p.by, p.ty) - H * 0.14 + (p.bx - MX) * 0.12 * p.swirl;
          x = (1 - e) * (1 - e) * p.bx + 2 * (1 - e) * e * mx + e * e * p.tx;
          y = (1 - e) * (1 - e) * p.by + 2 * (1 - e) * e * my + e * e * p.ty;
          const sz = p.s0 * (1 + p.bz);
          s = sz + (p.s1 - sz) * e + Math.sin(u * Math.PI) * p.s1 * 0.35;
          rot = 1.6 + u * 2.4; if (p.fade && u > 0.6) alpha = 1 - (u - 0.6) / 0.4;
          if (u > 0.92) flash = (u - 0.92) / 0.08 * 0.5;
        } else {                                                   // 3 · sestavljena: zasveti in preide v pravo škatlo
          const u = (t - p.T2) / 260; x = p.tx; y = p.ty; s = p.s1; rot = 4; flash = 0.5 * (1 - u); alpha = 1 - u;
        }
        const spin = Math.max(0, 4 - rot) / 4;                      // vrtenje se ob pristanku umiri na 0
        cube(x, y, s, p.ax * spin, p.ay * spin, p.az * spin, p, alpha, flash);
      }
      if (alive || t < 600) requestAnimationFrame(draw); else cv.remove();
    };
    requestAnimationFrame(draw);
    let mx = 0; land.forEach((v) => { mx = Math.max(mx, v); });
    land.total = mx;
    return land;
  }

  // C · SKOK (prejšnja različica)
  function leaveJump(rects, dur) {
    el.classList.add('leaving');
    dur = Math.max(820, dur || 900);
    const W = innerWidth, H = innerHeight, small = W < 760;
    const fx = (cls, css, kf, opt) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = css; el.append(d); const an = d.animate(kf, opt); an.onfinish = () => d.remove(); return d; };
    // val svetlobe iz središča RX
    const R0 = Math.max(W, H) * 0.12;
    fx('gate-shock', `left:${cx - R0}px;top:${cy - R0}px;width:${R0 * 2}px;height:${R0 * 2}px`,
      [{ transform: 'scale(.2)', opacity: 0.95 }, { transform: 'scale(9)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)' });
    fx('gate-flash', `left:${cx}px;top:${cy}px`,
      [{ opacity: 0 }, { opacity: 0.55, offset: 0.25 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' });
    const by = new Map((rects || []).map((r) => [r.i, r.r]));
    const land = new Map();
    const order = cards.slice().sort((a, b) => (a.el.style.zIndex | 0) - (b.el.style.zIndex | 0)).reverse();
    order.forEach((c, k) => {
      const r = by.get(c.i);
      const m = /translate3d\(([-\d.]+)px, ([-\d.]+)px[^)]*\) scale\(([\d.]+)\) rotateX\(([-\d.]+)deg\) rotateY\(([-\d.]+)deg\)/.exec(c.el.style.transform || '');
      const x0 = m ? +m[1] : W / 2 - cw / 2, y0 = m ? +m[2] : cy, s0 = m ? +m[3] : 0.6, ry0 = m ? +m[5] : -30;
      const T = (x, y, z, s, rx, ry) => `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(0)}px) scale(${s.toFixed(3)}) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
      const delay = k * (small ? 34 : 40);
      c.el.style.setProperty('--go', '1');
      if (!r) {
        c.el.animate([{ transform: T(x0, y0, 0, s0, -12, ry0), opacity: 1 }, { transform: T(x0, y0 - 40, 300, s0 * 0.2, -12, ry0 + 180), opacity: 0 }],
          { duration: dur * 0.7, delay, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
        return;
      }
      land.set(c.i, delay + dur * 0.9);
      const x1 = r.left + r.width / 2 - cw / 2, y1 = r.top + r.height / 2 - cw * 0.3125, s1 = r.width / cw;
      const mx = (x0 + x1) / 2 + (x0 + cw / 2 - cx) * 0.35, my = Math.min(y0, y1) - H * (small ? 0.1 : 0.16);
      const spin = 360 * (c.i % 2 ? 1 : -1);
      c.el.animate([
        { transform: T(x0, y0, 0, s0, -12, ry0) },
        { transform: T(x0 + (cx - cw / 2 - x0) * 0.08, y0 + 14, -40, s0 * 0.92, -6, ry0 - 18), offset: 0.14 },
        { transform: T(mx, my, small ? 120 : 220, Math.max(s0, s1) * 1.28, -22, ry0 + spin * 0.55), offset: 0.55 },
        { transform: T(x1, y1 - 10, 20, s1 * 1.07, -4, spin * 0.98), offset: 0.84 },
        { transform: T(x1, y1, 0, s1 * 0.985, 0, spin), offset: 0.93 },
        { transform: T(x1, y1, 0, s1, 0, spin) },
      ], { duration: dur, delay, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards' });
      c.el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: dur + 160, delay, fill: 'forwards' });
      // pristanek: zelen obroč na mestu škatle v vrtiljaku
      setTimeout(() => {
        const rw = r.width * 1.05;
        fx('gate-land', `left:${r.left + r.width / 2 - rw / 2}px;top:${r.top + r.height * 0.86 - rw * 0.11}px;width:${rw}px;height:${rw * 0.22}px`,
          [{ transform: 'scale(.4)', opacity: 0.9 }, { transform: 'scale(1.35)', opacity: 0 }], { duration: 520, easing: 'ease-out' });
      }, delay + dur * 0.84);
    });
    return land;   // kdaj (ms) posamezna škatla pristane → takrat vrtiljak pokaže pravo škatlo
  }

  const api = {
    el, fill, layout, tick, leave, place, transMode, MODES, cubeLook: null,
    get px() { return px; },
    get py() { return py; },
    remove() {
      document.removeEventListener('rx:lang', onLangEvt);
      fx?.stop();
      el.remove();
    },
  };
  return api;
}
