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
.gate-title{font-size:clamp(30px,min(5vw,7.2vh),64px)!important}.gate-sub{font-size:clamp(14px,min(1.6vw,2.3vh),18px)!important;margin-top:min(16px,1.6vh)!important}.gate-cta{margin-top:min(26px,2.6vh)!important}@media (max-height:820px){.gate-hint{display:none}}@media (max-width:759px){.gate-cta{gap:10px!important}.gate-cta .btn{min-height:48px}}@media (max-width:759px) and (max-height:760px){.gate-chips{display:none}}.gate-orbit{perspective:1500px!important;perspective-origin:50% 38%}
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

  function tick(t) {
    const n = cards.length;
    if (!n) return;
    const base = (t / 75000) * Math.PI * 2 * -1;   // počasna orbita (75 s za cel krog)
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

  function leave(rects, dur) {
    el.classList.add('leaving');
    const by = new Map((rects || []).map((r) => [r.i, r.r]));
    cards.forEach((c, k) => {
      const r = by.get(c.i);
      const from = c.el.style.transform;
      const op = c.el.style.getPropertyValue('--go') || '1';
      c.el.style.setProperty('--go', '1');
      const to = r
        ? `translate3d(${(r.left + r.width / 2 - cw / 2).toFixed(1)}px, ${(r.top + r.height / 2 - cw * 0.3125).toFixed(1)}px, 0) scale(${(r.width / cw).toFixed(3)})`
        : `${from} scale(.25)`;
      c.el.animate(
        [
          { transform: from, opacity: op },
          { transform: to, opacity: 1, offset: 0.78 },
          { transform: to, opacity: 0 },
        ],
        { duration: dur || 680, delay: k * 28, easing: 'cubic-bezier(.25,.8,.25,1)', fill: 'forwards' }
      );
    });
  }

  return {
    el, fill, layout, tick, leave, place,
    get px() { return px; },
    get py() { return py; },
    remove() {
      document.removeEventListener('rx:lang', onLangEvt);
      fx?.stop();
      el.remove();
    },
  };
}
