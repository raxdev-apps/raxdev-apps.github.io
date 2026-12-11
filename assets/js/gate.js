// v2.5 · Predstran: znak RX iz kockic v sredini, okoli njega krožijo naslovne slike projektov (3D orbita),
// spodaj vabilo in gumb »Vstopite«. Ob vstopu kartice odletijo na svoja mesta v vrtiljaku, kockice se razpršijo v škatle.
// Motor kockic je v intro.js; ta modul skrbi za postavitev, orbito kartic in besedilo.
import { catalog } from './catalog.js';
import { pick, detectLang } from './i18n.js';
import { initFx } from './fx.js';

const TXT = {
  sl: { toDark: 'Temna tema', toLight: 'Svetla tema', eyebrow: 'STUDIO RAXDEV', t1: 'Ideje, ki zaživijo', t2: 'na zaslonu.', sub: 'Spletne strani, aplikacije in igre po meri. Vstopite in zavrtite naše projekte.', enter: 'Vstopite', order: 'Naročite projekt', hint: 'ali pritisnite Enter', kinds: 'Igre · Aplikacije', reply: 'Odgovor v 24 urah' },
  en: { toDark: 'Dark theme', toLight: 'Light theme', eyebrow: 'STUDIO RAXDEV', t1: 'Ideas that come', t2: 'alive on screen.', sub: 'Custom websites, apps and games. Step inside and spin through our projects.', enter: 'Enter', order: 'Order a project', hint: 'or press Enter', kinds: 'Games · Apps', reply: 'Reply within 24 h' }
};
// v2.7 · Dizajn predstrani: 1 = Orbita, 2 = Stena, 3 = Kino. v3.0: izbrana Orbita; za ogled drugega ?gate=2.
const DEFAULT_DESIGN = '1';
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
    <div class="gate-orbit" aria-hidden="true"></div>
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
    document.querySelector(`.lang [data-lang="${lang}"]`)?.click();     // jezik celotne strani
    text();
    setTimeout(fill, 350);
  }));
  $('.gate-enter').addEventListener('click', () => onEnter());
  // v4.5 · preklop svetla ↔ temna (enako kot krogi v zgornji vrstici strani; izbira velja do zaprtja zavihka)
  $('.gate-theme').addEventListener('click', () => {
    const want = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.querySelector(`[data-theme-set="${want}"]`)?.click();
    text();
  });
  $('.gate-order').addEventListener('click', () => onOrder());
  document.addEventListener('rx:lang', (e) => { lang = e.detail.lang; text(); fill(); });

  /* ---------- Orbita kartic ---------- */
  let cards = [];
  function fill() {
    const c = catalog();
    if (!c) return;
    cards = c.projects.map((p, i) => {
      const src = p.cover ? pick(p.cover) : p.page && p.page.keyart ? pick(p.page.keyart) : null;
      const card = document.createElement('div');
      card.className = 'gate-card';
      card.dataset.i = i;
      card.style.setProperty('--accent', p.ownAccent || p.accent || '#E0A35B');
      if (src) { const im = new Image(); im.decoding = 'async'; im.alt = ''; im.src = src; card.append(im); }
      else { const s = document.createElement('span'); s.textContent = p.initials || p.name.slice(0, 2); card.append(s); }
      const nm = document.createElement('b'); nm.textContent = p.name; card.append(nm);
      return card;
    });
    orbit.replaceChildren(...cards);
    text();
  }

  /** Kje stoji znak RX (središče in širina) v izbranem dizajnu. */
  function place(W, H, small) {
    if (design === '2' && !small) return { x: W * 0.7, y: H * 0.46, w: Math.min(W * 0.34, H * 0.5, 480) };
    if (design === '3') return { x: W / 2, y: H * (small ? 0.25 : 0.27), w: Math.min(W * (small ? 0.66 : 0.36), H * (small ? 0.5 : 0.4), 500) };
    return { x: W / 2, y: H * (small ? 0.27 : 0.29), w: Math.min(W * (small ? 0.62 : 0.3), H * (small ? 0.5 : 0.42), 440) };
  }

  // Orbita je elipsa okoli znaka RX: spredaj gre pod znakom, zadaj nad njim, ob straneh mimo njega.
  let cx = 0, cy = 0, rx = 0, ry = 0, cw = 160, gBottom = 0, gH = 0;
  function layout({ x, y, gw, gh }) {
    cx = x; cy = y; gH = gh;
    if (!fx) fx = initFx(el.querySelector('.gate-bg'), undefined, { focus: () => ({ x: cx, y: cy, r: gw / 2 }), ptrHost: el });
    const W = innerWidth, H = innerHeight, small = W < 760;
    if (design === '2') {
      cw = small ? Math.max(96, W * 0.27) : Math.min(210, W * 0.14);
      gBottom = cy + gh / 2;
      el.style.setProperty('--cw', cw.toFixed(0) + 'px');
      el.style.setProperty('--gy', (small ? cy + gh / 2 + 40 : H * 0.5).toFixed(0) + 'px');
      return;
    }
    if (design === '3') {
      cw = small ? Math.max(104, W * 0.3) : Math.min(190, W * 0.13);
      gBottom = cy + gh / 2;
      el.style.setProperty('--cw', cw.toFixed(0) + 'px');
      el.style.setProperty('--gy', (cy + gh / 2 + (small ? 30 : 40)).toFixed(0) + 'px');
      return;
    }
    cw = small ? Math.max(78, Math.min(96, W * 0.22)) : Math.min(156, W * 0.11);
    const ch = cw * 0.625;
    rx = Math.max(Math.min(W * (small ? 0.5 : 0.38), 600), gw / 2 + cw * 0.6);
    ry = Math.max(rx * 0.2, gh / 2 + ch * 0.62);
    gBottom = cy + gh / 2;
    el.style.setProperty('--cw', cw.toFixed(0) + 'px');
    el.style.setProperty('--gy', (cy + ry + ch * 0.5 + (small ? 26 : 34)).toFixed(0) + 'px');
  }

  let px = 0, py = 0;           // kazalec (−0,5 … 0,5) za paralakso
  el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });

  /* Stena (2): tri stolpci kartic na nagnjeni 3D steni za znakom, ki počasi drsijo navzgor (sodi stolpci navzdol). */
  function tickWall(t) {
    const n = cards.length, W = innerWidth, H = innerHeight, small = W < 760;
    const cols = 3, ch = cw * 0.625, gap = 18, rowH = ch + gap;
    const perCol = Math.ceil(n / cols), colH = Math.max(perCol * rowH, H + rowH);
    const wallX = small ? W / 2 : cx, colW = cw + gap;
    for (let i = 0; i < n; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      const dir = col % 2 ? 1 : -1, speed = 14 + col * 4;
      let y = (row * (colH / perCol) + dir * t / 1000 * speed) % colH;
      if (y < 0) y += colH;
      y = y - rowH;
      const x = wallX + (col - 1) * colW - cw / 2 - px * 18;
      const c = cards[i];
      c.style.transform = `translate3d(${x.toFixed(1)}px,${(y - py * 12).toFixed(1)}px,0) rotateY(-16deg) rotateX(6deg) scale(.96)`;
      c.style.zIndex = '1';
      const edge = Math.min(1, Math.min(y + rowH, H - y) / (H * 0.25));
      c.style.opacity = (0.55 * Math.max(0, edge)).toFixed(2);
    }
  }
  /* Kino (3): filmski trak spodaj, zamegljena slika projekta v ozadju se zamenja vsakih 3,5 s. */
  let ambI = -1;
  function tickFilm(t) {
    const n = cards.length, W = innerWidth, H = innerHeight;
    const gap = 16, step = cw + gap, total = Math.max(n * step, W + step), ch = cw * 0.625;
    const y = H - ch - (W < 760 ? 26 : 40);
    for (let i = 0; i < n; i++) {
      let x = (i * step - t / 1000 * 28) % total;
      if (x < -step) x += total;
      const c = cards[i];
      const mid = 1 - Math.min(1, Math.abs(x + cw / 2 - W / 2) / (W * 0.55));
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(0.9 + 0.12 * mid).toFixed(3)})`;
      c.style.zIndex = '4';
      c.style.opacity = (0.45 + 0.55 * mid).toFixed(2);
    }
    const k = Math.floor(t / 3500) % n;
    if (k !== ambI) {
      ambI = k;
      const imgs = el.querySelectorAll('.gate-amb img'), src = cards[k].querySelector('img')?.src;
      if (src) { const a = imgs[k % 2], b = imgs[(k + 1) % 2]; a.src = src; a.classList.add('on'); b.classList.remove('on'); }
    }
  }

  function tick(t) {
    const n = cards.length; if (!n) return;
    if (design === '2') return tickWall(t);
    if (design === '3') return tickFilm(t);
    const base = t / 30000 * Math.PI * 2 * -1;              // v2.6: en obhod v 30 s (mirno, ne »helikopter«)
    for (let i = 0; i < n; i++) {
      const a = base + (i / n) * Math.PI * 2;
      const d = Math.sin(a);                                 // −1 zadaj … 1 spredaj
      const s = 0.62 + 0.38 * (d + 1) / 2;
      const x = cx + Math.cos(a) * rx - cw / 2 - px * 24 * s;
      const y = cy + d * ry - (cw * 0.625) / 2 - py * 16 * s;
      const c = cards[i];
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(3)}) rotateY(${(-Math.cos(a) * 22).toFixed(1)}deg)`;
      // Nad znakom RX samo, ko je kartica spredaj in v celoti pod njim (znak ni nikoli prekrit).
      c.style.zIndex = d > 0 && y + (cw * 0.625) * (1 - s) / 2 > gBottom ? '4' : '1';
      c.style.opacity = (0.35 + 0.65 * (d + 1) / 2).toFixed(2);
    }
  }

  /** Ob vstopu: kartice odletijo na mesta škatel v vrtiljaku (rects iz vrtiljaka, ključ i = indeks projekta). */
  function leave(rects, dur) {
    el.classList.add('leaving');
    const by = new Map((rects || []).map((r) => [r.i, r.r]));
    cards.forEach((c, i) => {
      const r = by.get(i);
      const cur = c.style.transform;
      c.style.zIndex = '6';
      const to = r
        ? `translate3d(${(r.left + r.width / 2 - cw / 2).toFixed(1)}px,${(r.top + r.height / 2 - cw * 0.3125).toFixed(1)}px,0) scale(${(r.width / cw).toFixed(3)})`
        : `${cur} scale(.2)`;
      c.animate([{ transform: cur, opacity: c.style.opacity }, { transform: to, opacity: 1, offset: 0.8 }, { transform: to, opacity: 0 }],
        { duration: dur, delay: i * 30, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'forwards' });
    });
  }

  return {
    el, fill, layout, tick, leave, place,
    get px() { return px; }, get py() { return py; },
    remove() { fx?.stop(); el.remove(); }
  };
}
