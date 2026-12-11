// v2.2 · 3D vrtiljak projektov v naslovnem delu (namesto treh lebdečih naprav).
// · Vsi projekti iz catalog.json kot »škatle« v krogu (CSS 3D, perspective). Nov projekt se pojavi sam.
// · Počasno samodejno vrtenje 360°, premor ob dotiku ali miški nad njim.
// · Vlečenje (miška in prst) z vztrajnostjo in snapom na najbližjo škatlo, tipkovnica ←/→, kolesce miške.
// · Sprednja škatla se poveča in zasveti v barvi projekta, ozadje naslovnega dela se mehko obarva.
// · Pri »zmanjšaj gibanje«: brez vrtenja, navaden pomik levo/desno.
// Ena zanka rAF; vsako sličico se spremeni samo transform obroča in spremenljivka --d (globina) na škatlah.
import { t, pick } from './i18n.js';
import { catalog, typeOf, badges, desc } from './catalog.js';
import { h, pageUrl } from './render.js';
import { zoomImage } from './zoom.js';
import { local, KEYS } from './store.js';

const finePtr = matchMedia('(hover: hover) and (pointer: fine)');

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const AUTO = 7;          // °/s samodejno vrtenje
const IDLE = 3500;       // ms premora po zadnjem dotiku
const TILT = -4;         // ° nagib obroča (pogled rahlo od zgoraj)

const mod = (a, n) => ((a % n) + n) % n;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function initCarousel(root, hero) {
  root.classList.add('car');
  root.removeAttribute('aria-hidden');
  const wash = hero.querySelector('.car-wash');

  const ring = h('div', { class: 'car-ring' });
  const stage = h('div', { class: 'car-stage', tabindex: '0', role: 'group' }, h('div', { class: 'car-floor', 'aria-hidden': 'true' }), ring);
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
  const info = h('div', { class: 'car-info', 'aria-live': 'polite' },
    h('div', { class: 'car-meta' }, kind, badgeBox),
    name, text,
    h('div', { class: 'car-act' }, prev, open, next),
    count
  );
  // v2.6 · Preklop Računalnik / Telefon: v telefonskem pogledu se vrtijo telefoni (slog S25 Ultra) z mobilnimi posnetki.
  const modeBtn = (id, icon) => {
    const b = h('button', { type: 'button', 'data-carmode': id });
    b.innerHTML = icon;
    b.append(h('span', { 'data-l': id }));
    b.addEventListener('click', () => setMode(id));
    return b;
  };
  const modes = h('div', { class: 'car-modes', role: 'group' },
    modeBtn('desktop', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>'),
    modeBtn('mobile', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>'));
  // v2.6 · Podrobnosti ob prehodu z miško (samo računalnik): kartica pod povečano škatlo.
  const pop = h('div', { class: 'car-pop', hidden: true });
  root.replaceChildren(modes, stage, info, pop);
  const phone = () => document.documentElement.dataset.view === 'mobile';

  let list = [], boxes = [], N = 0, step = 360;
  let angle = 0, vel = 0, target = null, front = -1;
  let R = 300, bw = 180;
  let dragging = false, held = false, hover = false, lastTouch = -1e9;
  let raf = 0, last = 0, visible = true;
  let spin = null;         // v2.3: zasuk 360° po animaciji RX { from, to, t0, dur }
  const flat = () => reduce.matches;

  /* ---------- Izris škatel ---------- */
  const accentOf = (p) => p.ownAccent || p.accent || typeOf(p).accent;
  const tintOf = (p) => p.ownTint || p.tint || typeOf(p).tint;
  const coverOf = (p) => (p.cover ? pick(p.cover) : p.page && p.page.keyart ? pick(p.page.keyart) : null);
  const imgOf = (p) => (phone() ? (p.screens && p.screens.mobile) || null : coverOf(p));

  function phoneBox(p, i) {
    const src = imgOf(p);
    const scr = h('span', { class: 'pscr' });
    if (src) scr.append(h('img', { src, alt: '', decoding: 'async', draggable: 'false', loading: i < 4 ? 'eager' : 'lazy' }));
    else scr.append(h('span', { class: 'ini', text: p.initials || '' }));
    const cam = h('span', { class: 'pcam', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('b'));
    return h('a', {
      class: 'cbox phone', href: pageUrl(p), tabindex: '-1', 'data-i': i, 'aria-label': p.name, draggable: 'false',
      style: { '--accent': accentOf(p), '--tint': tintOf(p), '--a': `${(i * step).toFixed(3)}deg` }
    },
    h('span', { class: 'cf front' }, scr, h('span', { class: 'punch', 'aria-hidden': 'true' }), h('span', { class: 'cshade', 'aria-hidden': 'true' })),
    h('span', { class: 'cf back', 'aria-hidden': 'true' }, cam, h('span', { class: 'plogo', text: 'RAXDEV' })),
    h('span', { class: 'cf side sl', 'aria-hidden': 'true' }),
    h('span', { class: 'cf side sr', 'aria-hidden': 'true' }),
    h('span', { class: 'cf top', 'aria-hidden': 'true' }));
  }

  function box(p, i) {
    if (phone()) return phoneBox(p, i);
    const ini = () => h('span', { class: 'ini', 'aria-hidden': 'true', text: p.initials || p.name.slice(0, 2) });
    const face = h('span', { class: 'cf front' });
    const src = imgOf(p);
    if (src) {
      const im = h('img', { src, alt: '', decoding: 'async', draggable: 'false', loading: i < 4 ? 'eager' : 'lazy' });
      im.addEventListener('error', () => { im.replaceWith(ini()); face.classList.add('noimg'); }, { once: true });
      face.append(im);
    } else { face.classList.add('noimg'); face.append(ini()); }
    const b = badges(p)[0];
    const zi = h('span', { class: 'czoom', 'aria-hidden': 'true' });
    zi.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M11 8v6M8 11h6"/></svg>';
    if (src) face.append(zi);
    face.append(
      h('span', { class: 'cbar' }, h('b', { text: p.name }), b ? h('i', { class: b.cls, text: b.text }) : null),
      h('span', { class: 'cshade', 'aria-hidden': 'true' })
    );
    const el = h('a', {
      class: 'cbox', href: pageUrl(p), tabindex: '-1', 'data-i': i, 'aria-label': p.name, draggable: 'false',
      style: { '--accent': accentOf(p), '--tint': tintOf(p), '--a': `${(i * step).toFixed(3)}deg` }
    },
    face,
    h('span', { class: 'cf back', 'aria-hidden': 'true' }, h('span', { class: 'ini', text: p.initials || '' })),
    h('span', { class: 'cf side sl', 'aria-hidden': 'true' }),
    h('span', { class: 'cf side sr', 'aria-hidden': 'true' }),
    h('span', { class: 'cf top', 'aria-hidden': 'true' }));
    return el;
  }

  function render() {
    const keepId = list[front] && list[front].id;
    list = catalog().projects.slice();
    N = list.length;
    step = N ? 360 / N : 360;
    boxes = list.map(box);
    ring.replaceChildren(...boxes);
    stage.setAttribute('aria-roledescription', t('carousel.roledesc'));
    stage.setAttribute('aria-label', `${t('carousel.label')} · ${t('carousel.hint')}`);
    prev.setAttribute('aria-label', t('carousel.prev'));
    modes.setAttribute('aria-label', t('carousel.mode'));
    modes.querySelectorAll('[data-l]').forEach((s2) => (s2.textContent = t(`view.${s2.dataset.l}`)));
    modes.querySelectorAll('[data-carmode]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.carmode === 'mobile') === phone())));
    stage.classList.toggle('car-phone', phone());
    hidePop(true);
    next.setAttribute('aria-label', t('carousel.next'));
    // Ob zamenjavi jezika ostane izbran isti projekt.
    const ki = keepId ? list.findIndex((p) => p.id === keepId) : 0;
    angle = -Math.max(0, ki) * step; target = null; vel = 0; front = -1;
    layout();
    apply(true);
  }

  /* ---------- Velikost ---------- */
  function layout() {
    const w = stage.clientWidth || root.clientWidth || 360;
    const mobile = innerWidth < 960;
    const tan = Math.tan(Math.PI / Math.max(N, 3));
    const ph = phone();
    bw = ph ? (mobile ? clamp(w * 0.25, 84, 116) : clamp(w * 0.2, 112, 150))
      : (mobile ? clamp(w * 0.44, 128, 190) : clamp(w * 0.42, 180, 250));
    R = (bw / 2 / tan) * (ph ? 1.6 : mobile ? 1.04 : 1.1);
    const maxR = mobile ? w * 1.05 : w * 0.82;      // telefon: manjši radij
    if (R > maxR) { R = maxR; bw = Math.max(ph ? 70 : 110, 2 * R * tan / (ph ? 1.6 : 1.08)); }
    const bh = ph ? bw * 2.12 : bw * 0.625;
    stage.style.setProperty('--bw', bw.toFixed(1) + 'px');
    stage.style.setProperty('--bh', bh.toFixed(1) + 'px');
    stage.style.setProperty('--bd', Math.round(bw * (ph ? 0.075 : 0.09)) + 'px');
    stage.style.setProperty('--R', R.toFixed(1) + 'px');
    stage.style.setProperty('--sh', Math.round(ph ? bh * 1.3 + (mobile ? 40 : 56) : bh * 1.55 + (mobile ? 46 : 70)) + 'px');
    stage.style.setProperty('--persp', Math.round(R * (mobile ? 3.1 : 3.4)) + 'px');
    stage.classList.toggle('car-flat', flat());
  }

  /* ---------- Stanje ---------- */
  const frontOf = (a) => mod(Math.round(-a / step), N);

  function apply(force = false) {
    if (!N) return;
    if (flat()) {
      ring.style.transform = '';
    } else {
      ring.style.transform = `translateZ(${(-R).toFixed(1)}px) rotateX(${TILT}deg) rotateY(${angle.toFixed(3)}deg)`;
      // Globina: 1 spredaj, 0 ob straneh in zadaj (za senčenje škatel).
      for (let i = 0; i < N; i++) {
        const c = Math.cos(((i * step + angle) * Math.PI) / 180);
        const d = Math.max(0, c).toFixed(2);
        const el = boxes[i];
        if (force || el._d !== d) { el._d = d; el.style.setProperty('--d', d); }
      }
    }
    const f = frontOf(angle);
    if (f !== front || force) setFront(f, force);
  }

  function setFront(f, force) {
    const had = front !== -1;
    if (boxes[front]) boxes[front].classList.remove('on');
    front = f;
    const el = boxes[f], p = list[f];
    if (!el || !p) return;
    el.classList.add('on');
    if (flat()) {
      boxes.forEach((b, i) => {
        let off = mod(i - f, N); if (off > N / 2) off -= N;
        const far = Math.abs(off) > 2;
        b.style.setProperty('--x', (off * bw * 0.86).toFixed(1) + 'px');
        b.style.setProperty('--s', off === 0 ? '1.06' : '0.78');
        b.style.setProperty('--d', off === 0 ? '1' : '0.35');
        b.style.visibility = far ? 'hidden' : '';
        b.style.zIndex = String(10 - Math.abs(off));
      });
    }
    // Barve sprednjega projekta: sij, ozadje in gumb.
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
    if (had && !force && !flat() && !spin) info.animate?.([{ opacity: 0.25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
  }

  function arrow() {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('width', '16'); s.setAttribute('height', '16'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  }

  /* ---------- Gibanje ---------- */
  const snap = (a) => Math.round(a / step) * step;
  function touch() { lastTouch = performance.now(); start(); }

  function go(d) {
    if (!N) return;
    touch(); vel = 0;
    target = snap(target ?? angle) - d * step;
    if (flat()) { angle = target; target = null; apply(); }
  }

  function goTo(i) {
    let diff = mod(i - frontOf(target ?? angle), N);
    if (diff > N / 2) diff -= N;
    if (diff) go(diff);
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    raf = 0;
    if (spin && !held) {
      const k = Math.min(1, (now - spin.t0) / spin.dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      angle = spin.from + (spin.to - spin.from) * e;
      if (k >= 1) { angle = spin.to; spin = null; lastTouch = now; }
    } else if (!dragging && !held && N) {
      if (target !== null) {
        angle += (target - angle) * Math.min(1, dt * 7);
        if (Math.abs(target - angle) < 0.03) { angle = target; target = null; }
      } else if (Math.abs(vel) > 0.5) {
        angle += vel * dt;
        vel *= Math.pow(0.03, dt);                       // trenje
        if (Math.abs(vel) < 30) { vel = 0; target = snap(angle); }
      } else if (!flat() && !hover && hovI < 0 && now - lastTouch > IDLE) {
        angle -= AUTO * dt;                              // samodejno vrtenje
      }
    }
    apply();
    if (visible && !document.hidden && !flat()) raf = requestAnimationFrame(tick);
    else if (target !== null || Math.abs(vel) > 0.5) raf = requestAnimationFrame(tick);
  }

  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  /* ---------- Vnos: vlečenje (miška in prst) ---------- */
  let px0 = 0, py0 = 0, a0 = 0, moved = false, pid = null, lastX = 0, lastT = 0, axisLocked = false;
  const degPerPx = () => (flat() ? 0 : (180 / (Math.PI * R)) * 1.05);

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || held) return;
    if (spin) { spin = null; angle = snap(angle); }
    pid = e.pointerId; px0 = lastX = e.clientX; py0 = e.clientY; lastT = performance.now();
    a0 = angle; moved = false; axisLocked = false; vel = 0; target = null;
    dragging = true; touch();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pid) return;
    const dx = e.clientX - px0, dy = e.clientY - py0;
    if (!moved) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      // Na telefonu navpični poteg ostane pomikanje strani.
      if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) { dragging = false; target = snap(angle); return; }
      moved = true; axisLocked = true;
      try { stage.setPointerCapture(pid); } catch { /* prezri */ }
      stage.classList.add('drag');
    }
    const now = performance.now();
    if (!flat()) {
      angle = a0 + dx * degPerPx();
      const v = ((e.clientX - lastX) * degPerPx()) / Math.max(0.008, (now - lastT) / 1000);
      vel = vel * 0.6 + v * 0.4;
      apply();
    }
    lastX = e.clientX; lastT = now;
  });
  function release(e) {
    if (!dragging || (e && e.pointerId !== pid)) return;
    dragging = false; stage.classList.remove('drag');
    if (moved) {
      if (flat()) { const dx = lastX - px0; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }
      else { vel = clamp(vel, -480, 480); if (Math.abs(vel) < 30) { vel = 0; target = snap(angle); } }
    }
    touch();
  }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('lostpointercapture', release);

  // Klik: sprednja škatla poveča naslovno sliko (v2.5), druga se zavrti naprej. »Odpri« vodi na podstran.
  ring.addEventListener('click', (e) => {
    const el = e.target.closest('.cbox');
    if (!el) return;
    if (moved || held) { e.preventDefault(); moved = false; return; }
    const i = +el.dataset.i;
    if (i !== front || target !== null) { if (!(finePtr.matches && el.classList.contains('hov'))) { e.preventDefault(); goTo(i); return; } }
    if (!finePtr.matches) return;                    // telefon in tablica: dotik sprednje škatle odpre predstavitveno stran
    const src = imgOf(list[i]);
    if (src) {
      e.preventDefault();
      zoomImage({ src, name: list[i].name, href: pageUrl(list[i]), accent: accentOf(list[i]), origin: el.querySelector('.front img') || el });
    }
  });
  stage.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---------- v2.6 · Lebdenje z miško: ustavi, poveča, pokaže podrobnosti ---------- */
  let hovI = -1, popT = 0, popRaf = 0;
  ring.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || !finePtr.matches || dragging || held) return;
    const el = e.target.closest('.cbox');
    if (!el || +el.dataset.i === hovI) return;
    // samo škatle, ki so obrnjene k nam
    const i = +el.dataset.i;
    if (!flat() && Math.cos(((i * step + angle) * Math.PI) / 180) < 0.35) return;
    showPop(i);
  });
  ring.addEventListener('pointerout', (e) => {
    if (e.pointerType !== 'mouse') return;
    const to = e.relatedTarget;
    if (to && (to.closest?.('.cbox')?.dataset.i == hovI || to.closest?.('.car-pop'))) return;
    hidePop();
  });
  pop.addEventListener('pointerenter', () => clearTimeout(popT));
  pop.addEventListener('pointerleave', (e) => { if (!e.relatedTarget?.closest?.('.cbox')) hidePop(); });

  function showPop(i) {
    clearTimeout(popT);
    if (boxes[hovI]) boxes[hovI].classList.remove('hov');
    hovI = i;
    const p = list[i], el = boxes[i];
    el.classList.add('hov');
    hover = true;
    const pg = p.page || {};
    const feats = (pg.features || []).slice(0, 3).map((f) => h('li', { text: pick(f.t) }));
    const zoomBtn = h('button', { type: 'button', class: 'btn btn-outline car-pz' }, h('span', { text: t('carousel.zoomBtn') }));
    zoomBtn.addEventListener('click', () => { const src = imgOf(p); if (src) zoomImage({ src, name: p.name, href: pageUrl(p), accent: accentOf(p), origin: el.querySelector('.front img') || el }); });
    pop.style.setProperty('--ca', accentOf(p));
    pop.replaceChildren(
      h('div', { class: 'car-meta' }, h('span', { class: 'car-kind', text: pick(typeOf(p).label) }), h('span', { class: 'badges' }, badges(p).map((b) => h('span', { class: `badge ${b.cls}`, text: b.text })))),
      h('p', { class: 'car-pop-name', text: p.name }),
      pg.tagline ? h('p', { class: 'car-pop-tag', text: pick(pg.tagline) }) : null,
      h('p', { class: 'car-pop-desc', text: pick(p.long || p.desc) }),
      feats.length ? h('ul', { class: 'car-pop-feat' }, feats) : null,
      h('div', { class: 'car-pop-act' }, h('a', { class: 'btn car-open', href: pageUrl(p) }, h('span', { text: t('carousel.open') }), arrow()), imgOf(p) ? zoomBtn : null)
    );
    pop.hidden = false;
    root.classList.add('pop-on');
    requestAnimationFrame(() => pop.classList.add('on'));
    cancelAnimationFrame(popRaf);
    const place = () => {
      if (hovI < 0) return;
      const fr = boxes[hovI]?.querySelector('.front'); if (!fr) return;
      const r = fr.getBoundingClientRect(), o = root.getBoundingClientRect();
      const pw = pop.offsetWidth;
      const x = clamp(r.left + r.width / 2 - o.left - pw / 2, 0, Math.max(0, o.width - pw));
      // pod škatlo; če bi segla čez naslovni del (ta reže vsebino), se dvigne čez spodnji del škatle
      const y = Math.max(0, Math.min(r.bottom - o.top + 12, o.height + 60 - pop.offsetHeight));
      pop.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
      popRaf = requestAnimationFrame(place);
    };
    place();
  }
  function hidePop(now = false) {
    clearTimeout(popT);
    const go = () => {
      cancelAnimationFrame(popRaf);
      if (boxes[hovI]) boxes[hovI].classList.remove('hov');
      hovI = -1;
      pop.classList.remove('on');
      root.classList.remove('pop-on');
      setTimeout(() => { if (hovI < 0) pop.hidden = true; }, 200);
    };
    if (now) go(); else popT = setTimeout(go, 240);
  }

  /** Preklop Računalnik / Telefon (zapomni se kot pogled posnetkov, velja tudi za kategorije). */
  function setMode(id) {
    const want = id === 'mobile' ? 'mobile' : 'desktop';
    if (document.documentElement.dataset.view === want) return;
    if (!flat()) stage.classList.add('car-swap');
    document.documentElement.dataset.view = want;
    local.set(KEYS.view, want);
    document.dispatchEvent(new CustomEvent('rx:view', { detail: want }));
    if (flat()) { render(); return; }
    setTimeout(() => {
      render();
      requestAnimationFrame(() => { stage.classList.remove('car-swap'); api.spin(1, 1500); });
    }, 230);
  }

  /* Kolesce miške: en zasuk na »potezo«. */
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

  /* Tipkovnica */
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Enter' && list[front]) { location.href = pageUrl(list[front]); }
  });
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  // Premor, ko je miška nad vrtiljakom ali je v fokusu.
  stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  stage.addEventListener('pointerleave', () => { hover = false; touch(); });
  info.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  info.addEventListener('pointerleave', () => { hover = false; touch(); });
  stage.addEventListener('focus', () => { hover = true; });
  stage.addEventListener('blur', () => { hover = false; });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(stage);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  let rt = 0;
  addEventListener('resize', () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { layout(); apply(true); }); }, { passive: true });
  reduce.addEventListener?.('change', () => { layout(); target = null; vel = 0; angle = snap(angle); apply(true); start(); });

  // Intro: škatle so skrite, dokler jih kockice ne »izluščijo« iz znaka RX.
  if (document.documentElement.classList.contains('rx-intro')) stage.classList.add('car-build');

  document.addEventListener('rx:view', () => { if (stage.classList.contains('car-phone') !== phone() && !stage.classList.contains('car-swap')) render(); });
  render();
  start();

  /* ---------- Vmesnik za animacijo RX (intro.js) ---------- */
  const api = {
    render,
    stage,
    /** Pravokotniki sprednjih ploskev (zaslonske koordinate), urejeni od spredaj nazaj. */
    rects() {
      return boxes.map((el, i) => {
        const r = el.querySelector('.front').getBoundingClientRect();
        const c = flat() ? (i === front ? 1 : 0.5) : Math.cos(((i * step + angle) * Math.PI) / 180);
        return { i, r, c, color: accentOf(list[i]), hidden: el.style.visibility === 'hidden' };
      }).filter((o) => !o.hidden && o.r.width > 2 && o.r.height > 2)
        .sort((a, b) => b.c - a.c);
    },
    stageRect: () => stage.getBoundingClientRect(),
    shown: () => !stage.classList.contains('car-build'),
    /** Ustavi vrtenje in vnos med animacijo. Pri ustavitvi se obroč poravna na najbližjo škatlo. */
    hold(on) {
      held = on;
      if (on) { dragging = false; vel = 0; target = null; angle = snap(angle); apply(true); }
      else touch();
    },
    /** Vse škatle se enkrat zavrtijo okoli osi in se ustavijo na istem projektu. */
    spin(turns = 1, dur = 1700) {
      if (flat() || !N) return;
      const from = snap(angle);
      spin = { from, to: from - 360 * turns, t0: performance.now(), dur };
      start();
    },
    hideAll() { boxes.forEach((b) => b.classList.remove('car-in')); stage.classList.add('car-build'); },
    reveal(i) { boxes[i]?.classList.add('car-in'); },
    revealAll() {
      if (!stage.classList.contains('car-build')) return;
      boxes.forEach((b) => b.classList.add('car-in'));
      setTimeout(() => { stage.classList.remove('car-build'); boxes.forEach((b) => b.classList.remove('car-in')); }, 420);
    }
  };
  return api;
}
