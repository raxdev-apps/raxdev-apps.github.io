// v4.1 · 3D vrtiljak projektov: vsak izdelek je zapakiran v 3D škatlo (kot škatla tablice ali telefona iz trgovine).
// · Drop-in zamenjava za assets/js/carousel.js — potrebni slogi se vstavijo sami (main.css in index.html ostaneta enaka).
// · Velikost se prilagodi zaslonu: na računalniku je celoten naslovni del (besedilo + vrtiljak + opis) v enem zaslonu,
//   stranske škatle nikoli ne segajo čez naslov in besedilo. Na telefonu je vrtiljak z opisom v enem zaslonu.
// · Virtualizirano okno: vedno največ 7 vidnih škatel, ne glede na število projektov.

import { t, pick } from './i18n.js';
import { catalog, typeOf, badges, desc } from './catalog.js';
import { h, pageUrl } from './render.js';
import { faceHTML, ensureBoxCss, preloadBoxes } from './boxfaces.js';
// 3D pregled škatle se naloži šele ob prvem kliku (stran ostane hitra).
const openBox = (p, o) => import('./boxview.js').then((m) => m.openBox(p, o));
// 3D pregled se pripravi vnaprej (v mirovanju), da se ob kliku odpre takoj.
(window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => { import('./boxview.js').catch(() => {}); }, { timeout: 4000 });
import { local, KEYS } from './store.js';

const finePtr = matchMedia('(hover: hover) and (pointer: fine)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const AUTO = 0.07;         // projektov / s samodejno vrtenje (~1 projekt na 14 s, mirno branje napisov)
const IDLE = 3500;         // ms premora po zadnjem dotiku
const VISIBLE_ARC = 7;     // vedno vidnih največ 7 kartic -> stalna velikost in ostrina ne glede na N

const CSS = `
.hero-in{gap:clamp(20px,3vw,48px)}
@media (min-width:960px){
  .hero-in{min-height:calc(100svh - var(--rx-head,64px));padding-top:clamp(16px,3vh,40px);padding-bottom:clamp(16px,3vh,40px);flex-wrap:nowrap}
  .hero-copy{flex:0 1 46%}
  .hero-visual.car{flex:1 1 54%}
  .hero-title{font-size:clamp(44px,4.6vw,68px)}
}
@media (min-width:960px) and (max-height:820px){.hero-title{font-size:clamp(40px,4vw,56px)}.hero-sub{margin-top:14px;font-size:17px}.hero-cta{margin-top:22px}.hero-copy .pill{margin-bottom:14px}}
@media (max-width:959px){
  .hero-in{padding-top:18px;padding-bottom:18px}
  .hero-title{font-size:clamp(32px,9vw,44px)}
  .hero-sub{margin-top:12px;font-size:16px}
  .hero-cta{margin-top:18px;gap:10px}
  .hero-cta .btn-lg{height:48px;padding:0 20px;font-size:15px}
  .hero-copy .pill{font-size:12.5px}
}
.hero-visual.car{overflow:visible}
.car-info{min-height:0}
.car-deck{perspective:var(--rx-persp,1300px);perspective-origin:50% 34%}
.car-hd-card{transform-style:preserve-3d;-webkit-transform-style:preserve-3d;background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important;border-radius:0!important;padding:0!important}
.bx{position:absolute;box-sizing:border-box;opacity:var(--fo,1);backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bx-f{inset:0;transform:translateZ(calc(var(--bd) / 2));border-radius:7px;overflow:hidden;
  background:radial-gradient(90% 90% at 30% 20%,color-mix(in srgb,var(--accent) 32%,transparent),transparent 70%),var(--tint);
  border:1px solid color-mix(in srgb,var(--accent) 45%,rgba(255,255,255,.14));transition:box-shadow .3s ease,border-color .3s ease}
.bx-f::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:4;border-radius:inherit;
  background:linear-gradient(115deg,rgba(255,255,255,.20) 0%,rgba(255,255,255,.05) 22%,transparent 38%,transparent 70%,rgba(255,255,255,.07) 86%,transparent 100%);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),inset 0 -30px 40px -30px rgba(0,0,0,.45)}
.bx-f .bx-brand{position:absolute;top:7px;left:8px;z-index:3;display:flex;align-items:center;gap:5px;padding:3px 7px 3px 5px;border-radius:99px;background:rgba(8,8,8,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff;font:700 calc(var(--bw) * .03)/1 var(--f-head);letter-spacing:.12em}
.bx-f .bx-brand svg{width:calc(var(--bw) * .055);height:auto;color:var(--accent)}
.bx-s{top:0;height:100%;width:var(--bd);left:calc(50% - var(--bd) / 2);overflow:hidden;
  background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 26%,#0d0d0e),#09090a 60%,color-mix(in srgb,var(--accent) 16%,#060606));
  border:1px solid color-mix(in srgb,var(--accent) 30%,rgba(255,255,255,.08));display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:10px;padding:10px 0}
.bx-r{transform:rotateY(90deg) translateZ(calc(var(--bw) / 2))}
.bx-l{transform:rotateY(-90deg) translateZ(calc(var(--bw) / 2))}
.bx-s::before{content:"";position:absolute;top:0;bottom:0;left:18%;width:3px;background:var(--accent);opacity:.9}
.bx-s b{writing-mode:vertical-rl;transform:rotate(180deg);font:600 calc(var(--bd) * .3)/1 var(--f-head);color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-height:82%;letter-spacing:.02em}
.bx-s i{font:700 calc(var(--bd) * .22)/1 var(--f-head);font-style:normal;color:var(--accent);letter-spacing:.1em;writing-mode:vertical-rl;transform:rotate(180deg)}
.bx-t,.bx-u{left:0;width:100%;height:var(--bd);top:calc(50% - var(--bd) / 2)}
.bx-t{transform:rotateX(90deg) translateZ(calc(var(--bh) / 2));
  background:linear-gradient(90deg,color-mix(in srgb,var(--accent) 30%,#151517),#0c0c0d 55%,color-mix(in srgb,var(--accent) 20%,#0a0a0a));
  border:1px solid rgba(255,255,255,.10);display:flex;align-items:center;justify-content:center;
  font:700 calc(var(--bd) * .34)/1 var(--f-head);letter-spacing:.32em;color:rgba(255,255,255,.55)}
.bx-u{transform:rotateX(-90deg) translateZ(calc(var(--bh) / 2));background:#060606}
.bx-k{inset:0;transform:rotateY(180deg) translateZ(calc(var(--bd) / 2));background:#0b0b0c;border-radius:7px}
.bx-g{left:-12%;width:124%;height:calc(var(--bd) * 2.4);top:calc(50% - var(--bd) * 1.2);pointer-events:none;backface-visibility:visible;
  transform:rotateX(90deg) translateZ(calc(var(--bh) / -2 - 2px));border-radius:50%;
  background:radial-gradient(closest-side,rgba(0,0,0,.55),rgba(0,0,0,.25) 55%,transparent);filter:blur(4px)}
html[data-theme="light"] .bx-g{background:radial-gradient(closest-side,rgba(60,40,20,.32),transparent)}
.car-hd-card.is-phone .bx-f{border-radius:calc(var(--bw) * .06);padding:calc(var(--bw) * .075) calc(var(--bw) * .1) calc(var(--bw) * .16);
  background:linear-gradient(160deg,color-mix(in srgb,var(--accent) 38%,#101012),#0a0a0b 58%,color-mix(in srgb,var(--accent) 22%,#070707))}
.car-hd-card.is-phone .bx-k{border-radius:calc(var(--bw) * .06)}
.bx-phone{position:relative;width:100%;height:100%;border-radius:calc(var(--bw) * .1);background:#050506;padding:3px;box-shadow:inset 0 0 0 2px #a3a8b0,inset 0 0 0 3.5px #30333a,0 10px 24px rgba(0,0,0,.55)}
.bx-phone > div{position:relative;width:100%;height:100%;border-radius:calc(var(--bw) * .085);overflow:hidden;background:#0a0908}
.bx-pname{position:absolute;left:0;right:0;bottom:calc(var(--bw) * .045);text-align:center;color:#fff;font:600 calc(var(--bw) * .075)/1.1 var(--f-head);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 8px;z-index:3}
.bx-pname small{display:block;margin-top:2px;font:600 calc(var(--bw) * .04)/1 var(--f-head);letter-spacing:.2em;color:var(--accent)}
.car-hd-card .ini{position:absolute;inset:0;display:grid;place-items:center;font:700 calc(var(--bw) * .27)/1 var(--f-head);color:var(--accent)}
@media (prefers-reduced-motion:reduce){.car-hd-card{transition:none}}
`;
function injectCss() {
  if (document.getElementById('rx-car-css')) return;
  const s = document.createElement('style');
  s.id = 'rx-car-css';
  s.textContent = CSS;
  document.head.append(s);
}
const RX_SVG = '<svg viewBox="0 0 48 32" aria-hidden="true"><use href="#rx-logo"/></svg>';

const mod = (a, n) => ((a % n) + n) % n;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function initCarousel(root, hero) {
  injectCss();
  root.classList.add('car');
  root.removeAttribute('aria-hidden');
  const wash = hero.querySelector('.car-wash');

  // Ploskev za kartice brez preserve-3d (vsaka kartica uporablja neposreden GPU translate3d + perspective + rotateY + scale <= 1)
  const deck = h('div', { class: 'car-deck' });
  deck.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1;overflow:visible;';

  const stage = h(
    'div',
    { class: 'car-stage', tabindex: '0', role: 'group' },
    h('div', { class: 'car-floor', 'aria-hidden': 'true' }),
    deck
  );
  stage.style.perspective = 'none';
  stage.style.touchAction = 'pan-y';

  const kind = h('span', { class: 'car-kind' });
  const badgeBox = h('span', { class: 'badges' });
  const name = h('p', { class: 'car-name' });
  const text = h('p', { class: 'car-desc' });
  const open = h('a', { class: 'btn car-open', href: '#' });
  const prev = h('button', { type: 'button', class: 'car-nav' });
  const next = h('button', { type: 'button', class: 'car-nav' });
  prev.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  next.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
  const count = h('span', { class: 'car-count' });
  const info = h(
    'div',
    { class: 'car-info', 'aria-live': 'polite' },
    h('div', { class: 'car-meta' }, kind, badgeBox),
    name,
    text,
    h('div', { class: 'car-act' }, prev, open, next),
    count
  );

  const modeBtn = (id, icon) => {
    const b = h('button', { type: 'button', 'data-carmode': id });
    b.innerHTML = icon;
    b.append(h('span', { 'data-l': id }));
    b.addEventListener('click', () => setMode(id));
    return b;
  };
  const modes = h(
    'div',
    { class: 'car-modes', role: 'group' },
    modeBtn('desktop', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>'),
    modeBtn('mobile', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>')
  );

  const pop = h('div', { class: 'car-pop', hidden: true });
  root.replaceChildren(modes, stage, info, pop);

  const phone = () => document.documentElement.dataset.view === 'mobile';
  const flat = () => reduce.matches;
  const accentOf = (p) => p.ownAccent || p.accent || typeOf(p).accent;
  const tintOf = (p) => p.ownTint || p.tint || typeOf(p).tint;
  const coverOf = (p) => (p.cover ? pick(p.cover) : p.page && p.page.keyart ? pick(p.page.keyart) : null);
  const imgOf = (p) => (phone() ? (p.screens && p.screens.mobile) || coverOf(p) : coverOf(p));

  let list = [], cards = [], N = 0;
  let pos = 0;                 // zvezni indeks aktivnega projekta
  let targetPos = null;
  let vel = 0;
  let front = -1;
  let bw = 320, bh = 200, bd = 40, R = 420, stageW = 540, stageH = 320;
  let dragging = false, held = false, hover = false, lastTouch = -1e9;
  let raf = 0, last = 0, visible = true;
  let spin = null;
  let buildHidden = document.documentElement.classList.contains('rx-intro');
  let revealedSet = new Set();
  let hovI = -1, popT = 0;

  function arrow() {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('width', '16'); s.setAttribute('height', '16'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  }

  function layout() {
    const w = stage.clientWidth || root.clientWidth || Math.min(innerWidth - 32, 640);
    const mobile = innerWidth < 960;
    const ph = phone();
    const head = (document.getElementById('topbar') || document.querySelector('header'))?.offsetHeight || 64;
    document.documentElement.style.setProperty('--rx-head', head + 'px');

    // Koliko višine ostane za škatle: zaslon − glava − gumbi (namizje/telefon) − opis spodaj − rob.
    const modesH = (modes.offsetHeight || 44) + 6;
    const infoH = Math.max(info.offsetHeight || 0, mobile ? 168 : 178);
    const pad = mobile ? 30 : 56;
    const availH = Math.max(200, innerHeight - head - modesH - infoH - pad);
    const ratio = ph ? 2.08 : 0.625;          // višina / širina škatle
    const depthK = ph ? 0.24 : 0.2;           // globina škatle glede na širino
    const hK = ph ? 1.16 : 1.3;               // višina odra glede na višino škatle

    // Širina sprednje škatle: največ toliko, kolikor dovoli širina stolpca in višina zaslona.
    const byW = ph
      ? (mobile ? clamp(w * 0.42, 120, 176) : clamp(w * 0.28, 140, 196))
      : (mobile ? clamp(w * 0.64, 200, 320) : clamp(w * 0.56, 240, 420));
    const byH = (availH - 30) / (ratio * hK + depthK * 0.6);
    bw = Math.max(ph ? 104 : 168, Math.min(byW, byH));
    bh = Math.round(bw * ratio);
    bd = Math.round(bw * depthK);

    // Polmer obroča: naravni (za 7 škatel), a nikoli tako velik, da bi stranske škatle segle čez rob stolpca (in čez besedilo).
    const effN = Math.min(Math.max(N, 5), VISIBLE_ARC);
    const Rnat = (bw / 2 / Math.tan(Math.PI / effN)) * (ph ? 1.4 : 1.02);
    const spread = ph ? 0.92 : 0.88;
    const Rfit = (w / 2 - bw * 0.46 - bd) / spread;
    R = Math.max(bw * 0.5, Math.min(Rnat, Rfit));
    const sh = Math.round(bh * hK + bd + (mobile ? 18 : 30));

    stage.style.setProperty('--bw', Math.round(bw) + 'px');
    stage.style.setProperty('--bh', bh + 'px');
    stage.style.setProperty('--bd', bd + 'px');
    stage.style.setProperty('--sh', sh + 'px');
    deck.style.setProperty('--rx-persp', Math.round(Math.max(900, bw * 4.2)) + 'px');
    stage.classList.toggle('car-flat', flat());

    stageW = w;
    stageH = sh;
  }

  function makeCard(p, i) {
    const acc = accentOf(p), tint = tintOf(p);
    const ph = phone();
    const src = imgOf(p);

    // Škatla: <a> je 3D telo, v njem so ploskve: spredaj (slika), zadaj, levo/desno (hrbet z imenom), zgoraj, spodaj in senca na tleh.
    const el = document.createElement('a');
    el.className = 'car-hd-card' + (ph ? ' is-phone' : '');
    el.href = pageUrl(p);
    el.draggable = false;
    el.dataset.i = String(i);
    el.style.cssText = [
      'position:absolute', 'left:50%', 'top:47%',
      'width:var(--bw)', 'height:var(--bh)',
      'margin-left:calc(var(--bw) / -2)', 'margin-top:calc(var(--bh) / -2)',
      'display:block', 'color:#fff', 'pointer-events:auto',
      'will-change:transform', 'transform-origin:50% 50%',
      `--accent:${acc}`, `--tint:${tint}`,
    ].join(';');

    const face = (cls) => { const d = document.createElement('div'); d.className = `bx ${cls}`; d.setAttribute('aria-hidden', cls === 'bx-f' ? 'false' : 'true'); return d; };
    const front = face('bx-f');
    const back = face('bx-k');
    const right = face('bx-s bx-r');
    const left = face('bx-s bx-l');
    const top = face('bx-t');
    const bottom = face('bx-u');
    const ground = face('bx-g');

    // Napis na hrbtu: lahko ga nastaviš v catalog.json kot "spine"; Ratescape Academy ima samo »Academy«.
    // Enaka škatla kot na predstavitveni strani in v 3D pregledu (skupne ploskve iz boxfaces.js).
    ensureBoxCss();
    el.classList.add('rxbox');
    el.style.setProperty('--bxa', acc);
    const fh = faceHTML(p, { cover: src || '', lazy: !(i < 3 || i === N - 1) });
    for (const [fc, k] of [[back, 'k'], [left, 'l'], [right, 'r'], [top, 't'], [bottom, 'u']]) { fc.classList.add('rb-face'); fc.innerHTML = fh[k]; }

    const pic = () => {
      if (!src) return h('span', { class: 'ini', text: p.initials });
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      img.loading = i < 3 || i === N - 1 ? 'eager' : 'lazy';
      try { if (i < 3) img.fetchPriority = 'high'; } catch { /* prezri */ }
      img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;-webkit-user-drag:none;';
      img.addEventListener('error', () => img.replaceWith(h('span', { class: 'ini', text: p.initials })), { once: true });
      return img;
    };

    const shade = document.createElement('span');
    shade.className = 'cshade';
    shade.setAttribute('aria-hidden', 'true');
    shade.style.zIndex = '5';

    let bar = null, zoom = null;
    if (ph) {
      // Škatla telefona: spredaj je telefon z zaslonom aplikacije, spodaj ime in RAXDEV.
      const scr = document.createElement('div');
      scr.append(pic());
      const cam = document.createElement('span');
      cam.setAttribute('aria-hidden', 'true');
      cam.style.cssText = 'position:absolute;top:5px;left:50%;transform:translateX(-50%);width:6px;height:6px;border-radius:50%;background:#060608;box-shadow:0 0 0 1px rgba(255,255,255,.14);z-index:3;pointer-events:none;';
      scr.append(cam);
      const phoneEl = h('div', { class: 'bx-phone' }, scr);
      const pn = h('span', { class: 'bx-pname', text: p.name });
      pn.append(h('small', { text: 'BY RAXDEV' }));
      front.append(phoneEl, pn, shade);
    } else {
      const b0 = badges(p)[0];
      bar = h('span', { class: 'cbar' }, h('b', { text: p.name }), b0 ? h('i', { class: b0.cls, text: b0.text }) : null);
      bar.style.zIndex = '3';
      zoom = finePtr.matches ? h('span', { class: 'czoom', 'aria-hidden': 'true' }) : null;
      if (zoom) {
        zoom.style.zIndex = '6';
        zoom.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M11 8v6M8 11h6"/></svg>';
      }
      front.classList.add('rb-face');
      front.innerHTML = fh.f;
      front.querySelector('.rb-shade')?.remove();
      front.append(shade);
      if (zoom) front.append(zoom);
      bar = null;
    }

    el.append(ground, back, bottom, left, right, top, front);

    el.addEventListener('click', (e) => {
      e.preventDefault();
      if (moved || held) return;
      if (i !== front_() || targetPos !== null) {
        goTo(i);
      } else {
        openBox(p, { accent: acc, cover: coverOf(p), list, accentOf, coverOf });
      }
    });

    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !finePtr.matches || dragging || held) return;
      if (el._cos >= 0.4) showPop(i, front);
    });
    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse' && hovI === i) hidePop();
    });

    return { el, face: front, shade, zoom, bar, p, i, acc, cos: 0, visible: false };
  }
  const front_ = () => front;

  function render() {
    const keepId = list[front] && list[front].id;
    list = catalog().projects.slice();
    N = list.length;
    preloadBoxes(list);
    cards = list.map((p, i) => makeCard(p, i));
    deck.replaceChildren(...cards.map((c) => c.el));

    stage.setAttribute('aria-roledescription', t('carousel.roledesc'));
    stage.setAttribute('aria-label', `${t('carousel.label')} · ${t('carousel.hint')}`);
    prev.setAttribute('aria-label', t('carousel.prev'));
    next.setAttribute('aria-label', t('carousel.next'));
    modes.setAttribute('aria-label', t('carousel.mode'));
    modes.querySelectorAll('[data-l]').forEach((s2) => (s2.textContent = t(`view.${s2.dataset.l}`)));
    modes.querySelectorAll('[data-carmode]').forEach((b) =>
      b.setAttribute('aria-pressed', String((b.dataset.carmode === 'mobile') === phone()))
    );
    stage.classList.toggle('car-phone', phone());
    hidePop(true);

    const ki = keepId ? list.findIndex((p) => p.id === keepId) : 0;
    pos = Math.max(0, ki);
    targetPos = null;
    vel = 0;
    front = -1;
    layout();
    paint(true);
  }

  function setFront(f, force) {
    const had = front !== -1;
    front = f;
    const p = list[f];
    if (!p) return;

    const acc = accentOf(p), tint = tintOf(p);
    root.style.setProperty('--ca', acc);
    if (wash) { wash.style.setProperty('--car-acc', acc); wash.style.setProperty('--car-tint', tint); }
    kind.textContent = pick(typeOf(p).label);
    badgeBox.replaceChildren(...badges(p).map((b) => h('span', { class: `badge ${b.cls}`, text: b.text })));
    name.textContent = p.name;
    text.textContent = desc(p);
    open.href = pageUrl(p);
    open.replaceChildren(h('span', { text: t('carousel.open') }), arrow());
    open.setAttribute('aria-label', `${t('carousel.open')}: ${p.name}`);
    count.textContent = t('carousel.item').replace('{n}', f + 1).replace('{t}', N);

    if (had && !force && !flat() && !spin) {
      info.animate?.([{ opacity: 0.25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' });
    }
  }

  function paint(forceFront = false) {
    if (!N) return;
    const curW = stage.clientWidth;
    if (curW > 40 && Math.abs(curW - stageW) > 2) layout();
    if (buildHidden && !document.documentElement.classList.contains('rx-intro')) {
      buildHidden = false;
      stage.classList.remove('car-build');
    }

    const ph = phone();
    const isFlat = flat();
    const light = document.documentElement.dataset.theme === 'light';
    const halfArc = Math.min(N / 2, 3.35);
    const arcStep = (Math.PI * 2) / Math.min(Math.max(N, 5), VISIBLE_ARC);
    const f = mod(Math.round(pos), N);
    const now = performance.now();

    for (let i = 0; i < N; i++) {
      const c = cards[i];
      let diff = mod(i - pos, N);
      if (diff > N / 2) diff -= N;
      const absD = Math.abs(diff);

      // Virtualizacija: skrij kartice zunaj vidnega loka (največ 7 aktivnih kartic hkrati!)
      if (absD > halfArc || (buildHidden && !revealedSet.has(i))) {
        if (c.visible || c.el.style.display !== 'none') {
          c.el.style.display = 'none';
          c.visible = false;
        }
        continue;
      }

      if (!c.visible) {
        c.el.style.display = 'block';
        c.visible = true;
      }

      const theta = diff * arcStep;
      const cos = Math.cos(theta);
      c.cos = cos;
      c.el._cos = cos;

      const isFront = i === f && absD < 0.35;
      const isHov = i === hovI;
      const edgeFade = clamp(1 - Math.max(0, absD - 2.35) / 1.0, 0, 1);

      let tx, ty, rotY, rotX, sc;
      if (isFlat) {
        tx = Math.round(diff * bw * 0.92);
        ty = 0;
        rotY = -24;
        rotX = -10;
        sc = isFront ? 1 : 0.78;
      } else {
        tx = Math.sin(theta) * R * (ph ? 0.92 : 0.88);
        ty = (1 - cos) * 12 - (isHov ? 8 : 0);
        // Škatle so vedno malo zasukane, da se vidita hrbet in vrh — sprednja se počasi ziba kot izdelek na polici.
        const sway = Math.sin(now / 1700) * 5;
        const tilt = isFront || isHov ? -26 + sway : -26;
        sc = isHov ? 1.0 : 0.72 + 0.28 * Math.pow(Math.max(0, cos), 0.7);
        rotY = tilt - theta * (180 / Math.PI) * 0.36;
        rotX = -11;
      }

      const zIdx = isHov ? 40 : Math.round(10 + cos * 20);
      c.el.style.zIndex = String(zIdx);
      c.el.style.setProperty('--fo', edgeFade.toFixed(3)); // prosojnost na ploskvah, da škatla ostane 3D
      c.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateX(${rotX}deg) rotateY(${rotY.toFixed(2)}deg) scale(${sc.toFixed(4)})`;

      // Obroba in sij aktivne škatle
      const fc = c.face;
      if (isFront || isHov) {
        fc.style.borderColor = c.acc;
        fc.style.boxShadow = light
          ? `0 0 0 1px ${c.acc}, 0 0 46px color-mix(in srgb, ${c.acc} 40%, transparent)`
          : `0 0 0 1px ${c.acc}, 0 0 60px color-mix(in srgb, ${c.acc} 48%, transparent)`;
      } else {
        fc.style.borderColor = '';
        fc.style.boxShadow = '';
      }

      const shadeVal = isFront || isHov ? 0 : clamp((1 - Math.max(0, cos)) * 0.82, 0, 0.72);
      c.shade.style.opacity = shadeVal.toFixed(3);
      if (c.zoom) {
        c.zoom.style.opacity = isFront || isHov ? '1' : '0';
        c.zoom.style.transform = isFront || isHov ? 'none' : 'scale(.75)';
      }
      c.el.style.cursor = isFront ? (finePtr.matches ? 'zoom-in' : 'pointer') : 'pointer';
    }

    if (f !== front || forceFront) setFront(f, forceFront);
  }

  /* ---------- Gibanje ---------- */
  const snap = (p) => Math.round(p);
  function touch() { lastTouch = performance.now(); start(); }

  function go(d) {
    if (!N) return;
    touch(); vel = 0;
    targetPos = snap(targetPos ?? pos) + d;
    if (flat()) { pos = targetPos; targetPos = null; paint(); }
  }

  function goTo(i) {
    let diff = mod(i - mod(Math.round(targetPos ?? pos), N), N);
    if (diff > N / 2) diff -= N;
    if (diff) go(diff);
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    raf = 0;

    if (spin && !held) {
      const k = Math.min(1, (now - spin.t0) / spin.dur);
      const e = spin.ease === 'out' ? 1 - Math.pow(1 - k, 4) : k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      pos = spin.from + (spin.to - spin.from) * e;
      if (k >= 1) { pos = spin.to; spin = null; lastTouch = now; }
    } else if (!dragging && !held && N) {
      if (targetPos !== null) {
        pos += (targetPos - pos) * Math.min(1, dt * 9.5);
        if (Math.abs(targetPos - pos) < 0.002) { pos = targetPos; targetPos = null; }
      } else if (Math.abs(vel) > 0.02) {
        pos += vel * dt;
        vel *= Math.pow(0.03, dt);
        if (Math.abs(vel) < 0.4) { vel = 0; targetPos = snap(pos); }
      } else if (!flat() && !hover && hovI < 0 && now - lastTouch > IDLE) {
        pos += AUTO * dt;
      }
    }

    paint();
    if (visible && !document.hidden && (!flat() || targetPos !== null || Math.abs(vel) > 0.02 || buildHidden)) {
      raf = requestAnimationFrame(tick);
    }
  }

  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  /* ---------- Vnos: vlečenje (prst / miška), kolesce, tipkovnica ---------- */
  let px0 = 0, py0 = 0, p0 = 0, moved = false, pid = null, lastX = 0, lastT = 0;
  const itemsPerPx = () => (flat() ? 0 : 1 / Math.max(150, bw * 0.72));

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || held) return;
    if (spin) { spin = null; pos = snap(pos); }
    pid = e.pointerId; px0 = lastX = e.clientX; py0 = e.clientY; lastT = performance.now();
    p0 = pos; moved = false; vel = 0; targetPos = null;
    dragging = true; touch();
  });

  stage.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pid) return;
    const dx = e.clientX - px0, dy = e.clientY - py0;
    if (!moved) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) { dragging = false; targetPos = snap(pos); return; }
      moved = true;
      try { stage.setPointerCapture(pid); } catch { /* prezri */ }
      stage.classList.add('drag');
      hidePop(true);
    }
    const now = performance.now();
    if (!flat()) {
      pos = p0 - dx * itemsPerPx();
      const v = -((e.clientX - lastX) * itemsPerPx()) / Math.max(0.008, (now - lastT) / 1000);
      vel = vel * 0.6 + v * 0.4;
      paint();
    }
    lastX = e.clientX; lastT = now;
  });

  function release(e) {
    if (!dragging || (e && e.pointerId !== pid)) return;
    dragging = false; stage.classList.remove('drag');
    if (moved) {
      if (flat()) { const dx = lastX - px0; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }
      else { vel = clamp(vel, -10, 10); if (Math.abs(vel) < 0.4) { vel = 0; targetPos = snap(pos); } }
      setTimeout(() => (moved = false), 0);
    }
    touch();
  }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  // Ko vlečenje začne na škatli, ta izgubi zajem (preda ga odru) — tega ne štejemo kot konec poteza.
  stage.addEventListener('lostpointercapture', (e) => { if (e.target === stage) release(e); });

  pop.addEventListener('pointerenter', () => clearTimeout(popT));
  pop.addEventListener('pointerleave', () => hidePop());

  function showPop(i, box) {
    clearTimeout(popT);
    hovI = i;
    hover = true;
    const p = list[i];
    if (!p) return;
    const pg = p.page || {};
    const feats = (pg.features || []).slice(0, 3).map((f) => h('li', { text: pick(f.t) }));
    const zoomBtn = h('button', { type: 'button', class: 'btn btn-outline car-pz' }, h('span', { text: t('carousel.zoomBtn') }));
    zoomBtn.addEventListener('click', () => {
      openBox(p, { accent: accentOf(p), cover: coverOf(p), list, accentOf, coverOf });
    });
    pop.style.setProperty('--ca', accentOf(p));
    pop.replaceChildren(
      h('div', { class: 'car-meta' }, h('span', { class: 'car-kind', text: pick(typeOf(p).label) }), h('span', { class: 'badges' }, badges(p).map((b) => h('span', { class: `badge ${b.cls}`, text: b.text })))),
      h('p', { class: 'car-pop-name', text: p.name }),
      pg.tagline ? h('p', { class: 'car-pop-tag', text: pick(pg.tagline) }) : null,
      h('p', { class: 'car-pop-desc', text: pick(p.long || p.desc) }),
      feats.length ? h('ul', { class: 'car-pop-feat' }, feats) : null,
      h('div', { class: 'car-pop-act' }, h('a', { class: 'btn car-open', href: pageUrl(p) }, h('span', { text: t('carousel.open') }), arrow()), zoomBtn)
    );
    pop.hidden = false;
    root.classList.add('pop-on');
    const br = box.getBoundingClientRect();
    const or = root.getBoundingClientRect();
    const pw = pop.offsetWidth;
    const x = clamp(br.left - or.left + br.width / 2 - pw / 2, 0, Math.max(0, or.width - pw));
    const y = Math.max(0, Math.min(br.bottom - or.top + 12, or.height + 60 - pop.offsetHeight));
    pop.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
    requestAnimationFrame(() => pop.classList.add('on'));
    paint();
  }

  function hidePop(now = false) {
    clearTimeout(popT);
    const goHide = () => {
      hovI = -1;
      pop.classList.remove('on');
      root.classList.remove('pop-on');
      setTimeout(() => { if (hovI < 0) pop.hidden = true; }, 200);
      paint();
    };
    if (now) goHide(); else popT = setTimeout(goHide, 220);
  }

  function setMode(id) {
    const want = id === 'mobile' ? 'mobile' : 'desktop';
    if (document.documentElement.dataset.view === want) return;
    document.documentElement.dataset.view = want;
    local.set(KEYS.view, want);
    document.dispatchEvent(new CustomEvent('rx:view', { detail: want }));
    if (flat()) { render(); return; }
    deck.style.transition = 'opacity .18s ease';
    deck.style.opacity = '0.08';
    setTimeout(() => {
      render();
      deck.style.opacity = '1';
      api.spin(1, 1300);
    }, 180);
  }

  let wAcc = 0, wLast = 0;
  stage.addEventListener('wheel', (e) => {
    if (held || !N) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    e.preventDefault();
    wAcc += d;
    const now = performance.now();
    if (Math.abs(wAcc) > 30 && now - wLast > 240) { go(wAcc > 0 ? 1 : -1); wAcc = 0; wLast = now; }
    clearTimeout(stage._wt); stage._wt = setTimeout(() => (wAcc = 0), 200);
  }, { passive: false });

  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Enter' && list[front]) { location.href = pageUrl(list[front]); }
  });
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  stage.addEventListener('pointerleave', () => { hover = false; hidePop(); touch(); });
  info.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  info.addEventListener('pointerleave', () => { hover = false; touch(); });
  stage.addEventListener('focus', () => { hover = true; });
  stage.addEventListener('blur', () => { hover = false; });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(stage);
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => { layout(); paint(true); }).observe(stage);
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  let rt = 0;
  addEventListener('resize', () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { layout(); paint(true); }); }, { passive: true });
  reduce.addEventListener?.('change', () => { layout(); targetPos = null; vel = 0; pos = snap(pos); paint(true); start(); });
  document.addEventListener('rx:theme', () => paint());
  document.addEventListener('rx:view', () => { if (stage.classList.contains('car-phone') !== phone()) render(); });

  if (buildHidden) stage.classList.add('car-build');
  render();
  start();

  /* ---------- Vmesnik za animacijo RX (intro.js) ---------- */
  const api = {
    render,
    stage,
    rects() {
      const prevHidden = buildHidden;
      buildHidden = false;
      paint();
      const out = cards
        .filter((c) => c.visible)
        .map((c) => ({ i: c.i, r: c.face.getBoundingClientRect(), c: c.cos, color: c.acc, hidden: false }))
        .filter((o) => o.r.width > 4 && o.r.height > 4)
        .sort((a, b) => b.c - a.c);
      buildHidden = prevHidden;
      if (prevHidden) paint();
      return out;
    },
    stageRect: () => stage.getBoundingClientRect(),
    shown: () => !buildHidden,
    hold(on) {
      held = on;
      if (on) { dragging = false; vel = 0; targetPos = null; pos = snap(pos); paint(true); }
      else touch();
    },
    spin(turns = 1, dur = 1550, ease = 'inout') {
      if (flat() || !N) return;
      const from = snap(pos);
      const stepCount = Math.round(N * turns);
      spin = { from, to: from + stepCount, t0: performance.now(), dur, ease };
      start();
    },
    hideAll() {
      buildHidden = true;
      revealedSet.clear();
      stage.classList.add('car-build');
      paint();
    },
    reveal(i) {
      revealedSet.add(i);
      paint();
      const c = cards[i];
      if (c && !flat()) {
        c.el.animate?.([{ opacity: 0, filter: 'brightness(1.8)' }, { opacity: 1, filter: 'none' }], { duration: 380, easing: 'ease-out' });
      }
    },
    revealAll() {
      buildHidden = false;
      revealedSet.clear();
      stage.classList.remove('car-build');
      paint();
    },
  };
  return api;
}
