// v1.1 · 3D pregled škatle izdelka (klik na + v vrtiljaku).
// Velika škatla z vgraviranimi napisi na vseh šestih stranicah: sama se počasi vrti, z miško ali prstom jo obračaš.
// Zraven sta opis izdelka in gumb na predstavitveno podstran. Vse je CSS 3D (en element, samo transform),
// animacija teče samo, ko je okno odprto, zato stran ostane hitra.
import { pick, getLang } from './i18n.js';
import { typeOf, badges } from './catalog.js';
import { pageUrl } from './render.js';
import { faceHTML, shadeFaces, ensureBoxCss, esc, verOf } from './boxfaces.js';

const TX = {
  sl: { page: 'Predstavitev', open: 'Odpri', play: 'Igraj zdaj', drag: 'Povleci za vrtenje · dvoklik za samodejno', close: 'Zapri', auto: 'Samodejno', feats: 'Kaj ponuja', devices: 'Brskalnik · telefon · računalnik', made: 'Izdelano v RAXDEV studiu', front: 'Spredaj', back: 'Zadaj', side: 'Stran', top: 'Zgoraj' },
  en: { page: 'Product page', open: 'Open', play: 'Play now', drag: 'Drag to rotate · double-click for auto', close: 'Close', auto: 'Auto', feats: 'What it offers', devices: 'Browser · phone · computer', made: 'Made by RAXDEV studio', front: 'Front', back: 'Back', side: 'Side', top: 'Top' },
};
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const CSS = `
.bxv{position:fixed;inset:0;z-index:400;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(300px,.75fr);align-items:center;gap:clamp(16px,3vw,48px);padding:clamp(56px,6vh,80px) clamp(16px,5vw,72px) clamp(20px,4vh,48px);
  background:radial-gradient(70% 70% at 32% 50%,color-mix(in srgb,var(--bxa) 22%,transparent),transparent 70%),rgba(6,7,7,.86);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
  opacity:0;transition:opacity .28s ease;color:#f3f1ea;font-family:var(--f-body,Inter,system-ui,sans-serif)}
.bxv.on{opacity:1}
.bxv[hidden]{display:none}
.bxv-x{position:absolute;top:16px;right:18px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;display:grid;place-items:center;cursor:pointer;z-index:3}
.bxv-x:hover{background:rgba(255,255,255,.14)}
.bxv-stage{position:relative;height:min(78vh,640px);perspective:1700px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
.bxv-stage:active{cursor:grabbing}
.bxv-floor{position:absolute;left:50%;top:50%;width:calc(var(--bw) * 1.5);height:calc(var(--bd) * 2.6);transform:translate(-50%,calc(var(--bh) * .62));border-radius:50%;
  background:radial-gradient(closest-side,color-mix(in srgb,var(--bxa) 45%,transparent),transparent);filter:blur(10px);opacity:.75;pointer-events:none}
.bxv-box{position:absolute;left:50%;top:50%;width:var(--bw);height:var(--bh);margin:calc(var(--bh) / -2) 0 0 calc(var(--bw) / -2);transform-style:preserve-3d;will-change:transform}
.bxv-box>i{position:absolute;display:block;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bxv-f,.bxv-k{inset:0}
.bxv-f{transform:translateZ(calc(var(--bd) / 2))}
.bxv-k{transform:rotateY(180deg) translateZ(calc(var(--bd) / 2))}
.bxv-l,.bxv-r{top:-1px;left:50%;width:calc(var(--bd) + 2px);height:calc(100% + 2px);margin-left:calc((var(--bd) + 2px) / -2)}
.bxv-l{transform:rotateY(-90deg) translateZ(calc(var(--bw) / 2))}
.bxv-r{transform:rotateY(90deg) translateZ(calc(var(--bw) / 2))}
.bxv-t,.bxv-u{left:-1px;top:50%;width:calc(100% + 2px);height:calc(var(--bd) + 2px);margin-top:calc((var(--bd) + 2px) / -2)}
.bxv-t{transform:rotateX(90deg) translateZ(calc(var(--bh) / 2))}
.bxv-u{transform:rotateX(-90deg) translateZ(calc(var(--bh) / 2))}
/* Plošča z opisom */
.bxv-info{max-width:460px;opacity:0;transform:translateY(14px);transition:opacity .4s ease .12s,transform .5s cubic-bezier(.2,.8,.2,1) .12s}
.bxv.on .bxv-info{opacity:1;transform:none}
.bxv-kind{display:flex;align-items:center;gap:10px;font:500 12px/1 var(--f-mono,monospace);letter-spacing:.2em;text-transform:uppercase;color:var(--bxa)}
.bxv-kind .badge{letter-spacing:.06em}
.bxv-info h2{margin:14px 0 6px;font:700 clamp(30px,3.4vw,48px)/1.02 var(--f-head,sans-serif);letter-spacing:-.025em}
.bxv-tag{margin:0 0 12px;font-size:clamp(15px,1.3vw,18px);color:var(--bxa)}
.bxv-desc{margin:0 0 16px;font-size:15px;line-height:1.6;color:rgba(243,241,234,.78)}
.bxv-fl{list-style:none;margin:0 0 20px;padding:0;display:grid;gap:8px}
.bxv-fl li{position:relative;padding-left:22px;font-size:14px;line-height:1.45;color:rgba(243,241,234,.86)}
.bxv-fl li::before{content:"";position:absolute;left:2px;top:.45em;width:9px;height:9px;border-radius:3px;background:var(--bxa);box-shadow:0 0 10px var(--bxa)}
.bxv-act{display:flex;flex-wrap:wrap;gap:10px}
.bxv-act .btn{min-height:46px}
.bxv-hint{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);font:12px var(--f-mono,monospace);letter-spacing:.08em;color:rgba(243,241,234,.45);white-space:nowrap;pointer-events:none}
.bxv-views{position:absolute;left:50%;top:6px;transform:translateX(-50%);display:flex;gap:4px;padding:4px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.35);z-index:2}
.bxv-views button{border:0;background:none;color:rgba(243,241,234,.7);font:600 12px/1 var(--f-body,sans-serif);padding:8px 12px;border-radius:999px;cursor:pointer}
.bxv-views button:hover{color:#fff}
.bxv-views button[aria-pressed="true"]{background:#f3f1ea;color:#0d0c0b}
@media (max-width:860px){
  .bxv{grid-template-columns:1fr;grid-template-rows:auto 1fr;align-items:start;overflow-y:auto;padding:58px 16px 24px}
  .bxv-stage{height:min(52vh,420px)}
  .bxv-info{max-width:none}
  .bxv-hint{font-size:11px}
}
html.bxv-on{overflow:hidden}
.bxv-nav{position:absolute;top:50%;z-index:2;width:52px;height:52px;margin-top:-26px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.4);color:#fff;display:grid;place-items:center;cursor:pointer;transition:background .2s,transform .2s,border-color .2s}
.bxv-nav:hover{background:color-mix(in srgb,var(--bxa) 30%,rgba(0,0,0,.4));border-color:var(--bxa);transform:scale(1.06)}
.bxv-nav.pv{left:4px}.bxv-nav.nx{right:4px}
.bxv-nav[hidden]{display:none}
.bxv-cnt{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);font:600 12px var(--f-mono,monospace);letter-spacing:.12em;color:rgba(243,241,234,.55)}
.bxv-box.sw{transition:opacity .16s ease}.bxv-box.sw.out{opacity:0}
.bxv-box.wait{opacity:0}
@media (max-width:860px){.bxv-nav{width:44px;height:44px;margin-top:-22px}}
`;

let list = [], idx = 0, opts = {};
let cssIn = false;
function injectCss() {
  if (cssIn) return; cssIn = true;
  ensureBoxCss();
  const st = document.createElement('style'); st.id = 'rx-boxview-css'; st.textContent = CSS + INLINE_CSS; document.head.append(st);
}
const INLINE_CSS = `
.bxi{position:relative;width:100%;aspect-ratio:16/11;perspective:1600px;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.bxi:active{cursor:grabbing}
.bxi .bxv-box{transition:opacity .4s ease}
.bxi .bxv-floor{opacity:.8}
.bxi-hint{position:absolute;left:50%;bottom:0;transform:translateX(-50%);display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.45);color:rgba(243,241,234,.8);font:600 12px/1 var(--f-body,sans-serif);cursor:pointer;white-space:nowrap}
.bxi-hint:hover{border-color:var(--bxa);color:#fff}
`;
let root, stage, box, faces = {}, info, raf = 0, last = 0, lastFocus = null;
let yaw = -28, pitch = -12, vyaw = 0, vpitch = 0, auto = true, dragging = false, idleAt = 0, target = null;

const clampV = (v, m) => Math.max(-m, Math.min(m, v));
// Počaka, da so slike na ploskvah dekodirane (največ ms), da se škatla pokaže cela naenkrat.
function ready(node, ms = 450) {
  const ims = [...node.querySelectorAll('img')];
  const all = Promise.all(ims.map((im) => (im.decode ? im.decode() : Promise.resolve()).catch(() => {})));
  return Promise.race([all, new Promise((r) => setTimeout(r, ms))]);
}
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

function build() {
  injectCss();
  root = el('div', 'bxv'); root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
  root.innerHTML = '<button type="button" class="bxv-x"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
    '<div class="bxv-stage"><div class="bxv-views"></div>' +
    '<button type="button" class="bxv-nav pv"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>' +
    '<button type="button" class="bxv-nav nx"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button><div class="bxv-cnt"></div><div class="bxv-floor"></div><div class="bxv-box"></div><div class="bxv-hint"></div></div><div class="bxv-info"></div>';
  document.body.append(root);
  stage = root.querySelector('.bxv-stage'); box = root.querySelector('.bxv-box'); info = root.querySelector('.bxv-info');
  box.classList.add('rxbox');
  for (const k of ['f', 'k', 'l', 'r', 't', 'u']) { faces[k] = el('i', 'bxv-' + k + ' rb-face'); box.append(faces[k]); }

  root.querySelector('.bxv-x').addEventListener('click', close);
  root.addEventListener('click', (e) => { if (e.target === root) close(); });
  document.addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });

  // Vrtenje z miško/prstom (z vztrajnostjo), dvoklik vklopi samodejno vrtenje.
  let px = 0, py = 0, lt = 0;
  root.querySelector('.bxv-nav.pv').addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
  root.querySelector('.bxv-nav.nx').addEventListener('click', (e) => { e.stopPropagation(); step(1); });
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.bxv-views,.bxv-nav')) return;
    dragging = true; auto = false; target = null; px = e.clientX; py = e.clientY; lt = performance.now(); vyaw = vpitch = 0;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now(), dt = Math.max(1, now - lt);
    const dx = e.clientX - px, dy = e.clientY - py;
    yaw += dx * 0.4; pitch = Math.max(-70, Math.min(70, pitch - dy * 0.3));
    // glajena hitrost (stopinj na 16 ms), omejena, da hiter zamah ne vrže škatle naokoli
    const k = Math.min(1, dt / 40);
    vyaw = clampV(vyaw * (1 - k) + ((dx * 0.4) / Math.max(dt, 8)) * 16 * k, 6);
    vpitch = clampV(vpitch * (1 - k) + ((-dy * 0.3) / Math.max(dt, 8)) * 16 * k, 4);
    px = e.clientX; py = e.clientY; lt = now;
  });
  const up = () => {
    if (!dragging) return; dragging = false; idleAt = performance.now();
    if (performance.now() - lt > 90) { vyaw = vpitch = 0; } // spust po mirovanju: brez sunka
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('dblclick', () => { auto = true; target = null; });
}

function shade() { shadeFaces(faces, yaw, pitch); }

function frame(now) {
  raf = 0;
  if (root.hidden) return;
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
  if (!dragging) {
    if (target) {
      const d = ((((target[0] - yaw) % 360) + 540) % 360) - 180;
      yaw += d * Math.min(1, dt * 7); pitch += (target[1] - pitch) * Math.min(1, dt * 7);
      if (Math.abs(d) < 0.2 && Math.abs(target[1] - pitch) < 0.2) target = null;
    } else {
      const f = dt * 60; yaw += vyaw * f; pitch = Math.max(-70, Math.min(70, pitch + vpitch * f));
      vyaw *= Math.pow(0.04, dt); vpitch *= Math.pow(0.04, dt);
      if (!auto && now - idleAt > 4000 && Math.abs(vyaw) < 0.05) auto = true;   // po 4 s miru se spet vrti sama
      if (auto && !reduce.matches) { yaw += dt * 22; pitch += (-12 + Math.sin(now / 2600) * 6 - pitch) * Math.min(1, dt * 1.5); }
    }
  }
  box.style.transform = `rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`;
  shade();
  raf = requestAnimationFrame(frame);
}

function fill(p, o) {
  const T = TX[getLang()] || TX.sl;
  const pg = p.page || {};
  const acc = o.accent || p.ownAccent || p.accent || typeOf(p).accent || '#46C98B';
  const cover = o.cover || (p.cover ? pick(p.cover) : pg.keyart ? pick(pg.keyart) : '');
  const ver = verOf(p);
  const spine = p.spine || (p.id === 'ratescape-academy' ? 'Academy' : p.name);
  const feats = (pg.features || []).slice(0, 4);
  root.style.setProperty('--bxa', acc); root.style.setProperty('--accent', acc);
  root.setAttribute('aria-label', p.name);

  // Velikost škatle po zaslonu
  const sr = stage.getBoundingClientRect();
  const bw = Math.round(Math.min(sr.width * 0.72, sr.height * 1.05, 620));
  const bh = Math.round(bw * 0.625), bd = Math.round(bw * 0.17);
  root.style.setProperty('--bw', bw + 'px'); root.style.setProperty('--bh', bh + 'px'); root.style.setProperty('--bd', bd + 'px');

  const fh = faceHTML(p, { cover });
  box.classList.add('wait');
  for (const k in fh) faces[k].innerHTML = fh[k];
  ready(box).then(() => box.classList.remove('wait'));

  const kind = pick(typeOf(p).label);
  const live = p.status === 'live' && p.path;
  const appHref = live ? p.path : '';
  info.innerHTML = `<div class="bxv-kind"><span>${esc(kind)}</span><span class="badges">${badges(p).map((b) => `<span class="badge ${esc(b.cls)}">${esc(b.text)}</span>`).join('')}</span></div>
    <h2>${esc(p.name)}</h2>${pg.tagline ? `<p class="bxv-tag">${esc(pick(pg.tagline))}</p>` : ''}
    <p class="bxv-desc">${esc(pick(p.long || p.desc))}</p>
    ${feats.length ? `<ul class="bxv-fl">${feats.map((f) => `<li><b>${esc(pick(f.t))}</b> · ${esc(pick(f.d))}</li>`).join('')}</ul>` : ''}
    <div class="bxv-act"><a class="btn btn-primary btn-lg" href="${esc(pageUrl(p))}">${esc(T.page)} →</a>${appHref ? `<a class="btn btn-outline btn-lg" href="${esc(appHref)}" target="_blank" rel="noopener">${esc(p.type === 'game' ? T.play : T.open)}</a>` : ''}</div>`;

  root.querySelector('.bxv-hint').textContent = T.drag;
  root.querySelector('.bxv-x').setAttribute('aria-label', T.close);
  const views = root.querySelector('.bxv-views');
  views.innerHTML = '';
  [[T.auto, null], [T.front, [0, -8]], [T.back, [180, -8]], [T.side, [-90, -6]], [T.top, [0, -72]]].forEach(([lab, v], i) => {
    const b = el('button'); b.type = 'button'; b.textContent = lab; b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', () => {
      views.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (v) { auto = false; idleAt = performance.now() + 6000; target = v; vyaw = vpitch = 0; } else { auto = true; target = null; }
    });
    views.append(b);
  });
}

// Prejšnji / naslednji izdelek (škatla se na kratko zatemni, nato se pokaže nova v istem kotu).
function step(d) {
  if (list.length < 2) return;
  idx = (idx + d + list.length) % list.length;
  box.classList.add('sw', 'out');
  setTimeout(() => {
    fill(list[idx], opts.accentOf ? { accent: opts.accentOf(list[idx]), cover: opts.coverOf && opts.coverOf(list[idx]) } : {});
    syncNav(); box.classList.remove('out');
    warm(idx + d);
  }, 160);
}
// Vnaprej pripravi slike sosednjega izdelka, da je naslednja škatla takoj cela.
function warm(i) {
  if (list.length < 2) return;
  const q = list[(i + list.length) % list.length]; if (!q) return;
  const c = opts.coverOf ? opts.coverOf(q) : '';
  const b = q.box && q.box.back ? pick(q.box.back) : '';
  for (const src of [c, b]) if (src) { const im = new Image(); im.decoding = 'async'; im.src = src; }
}
function syncNav() {
  const many = list.length > 1;
  root.querySelectorAll('.bxv-nav').forEach((b) => { b.hidden = !many; });
  root.querySelector('.bxv-cnt').textContent = many ? `${idx + 1} / ${list.length}` : '';
}

/** Odpri 3D pregled škatle. p = projekt iz kataloga; o = { accent, cover, list, accentOf, coverOf }. */
export function openBox(p, o = {}) {
  if (!p) return;
  if (!root) build();
  opts = o; list = Array.isArray(o.list) && o.list.length ? o.list : [p];
  idx = Math.max(0, list.indexOf(p)); if (list[idx] !== p) { list = [p]; idx = 0; }
  lastFocus = document.activeElement;
  root.hidden = false;
  document.documentElement.classList.add('bxv-on');
  fill(p, o);
  syncNav();
  warm(idx + 1); warm(idx - 1);
  yaw = -34; pitch = -12; vyaw = 0; vpitch = 0; auto = true; target = null; idleAt = performance.now();
  requestAnimationFrame(() => root.classList.add('on'));
  root.querySelector('.bxv-x').focus({ preventScroll: true });
  last = performance.now();
  if (!raf) raf = requestAnimationFrame(frame);
}

export function close() {
  if (!root || root.hidden) return;
  root.classList.remove('on');
  document.documentElement.classList.remove('bxv-on');
  setTimeout(() => { root.hidden = true; if (raf) { cancelAnimationFrame(raf); raf = 0; } }, 260);
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}

/** Vgrajena škatla (predstavitvena stran): ista škatla kot v vrtiljaku in 3D pregledu.
 *  Sama se počasi vrti, z miško/prstom jo obračaš, klik odpre velik 3D pregled. */
export function mountInline(host, p, o = {}) {
  injectCss();
  const T = TX[getLang()] || TX.sl;
  const acc = o.accent || p.ownAccent || p.accent || typeOf(p).accent || '#46C98B';
  const wrap = el('div', 'bxi');
  wrap.style.setProperty('--bxa', acc); wrap.style.setProperty('--accent', acc);
  const floor = el('div', 'bxv-floor');
  const bx = el('div', 'bxv-box rxbox');
  const fc = {};
  const fh = faceHTML(p, { cover: o.cover });
  for (const k of ['f', 'k', 'l', 'r', 't', 'u']) { fc[k] = el('i', 'bxv-' + k + ' rb-face'); fc[k].innerHTML = fh[k]; bx.append(fc[k]); }
  bx.classList.add('wait'); ready(bx).then(() => bx.classList.remove('wait'));
  const hint = el('button', 'bxi-hint'); hint.type = 'button';
  hint.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>' + esc(getLang() === 'sl' ? 'Poglej škatlo 3D' : 'View 3D box');
  wrap.append(floor, bx, hint);
  host.replaceChildren(wrap);
  const size = () => {
    const r = wrap.getBoundingClientRect();
    const bw = Math.round(Math.min(r.width * 0.74, r.height * 1.02, 600));
    wrap.style.setProperty('--bw', bw + 'px'); wrap.style.setProperty('--bh', Math.round(bw * 0.625) + 'px'); wrap.style.setProperty('--bd', Math.round(bw * 0.17) + 'px');
  };
  size();
  let y = -30, pt = -12, vy = 0, drag = false, moved = false, sx = 0, sy = 0, idle = 0, raf2 = 0, last2 = 0, vis = true;
  const loop = (now) => {
    raf2 = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - last2) / 1000)); last2 = now;
    if (!drag) {
      y += vy * dt * 60; vy *= Math.pow(0.05, dt);
      if (now - idle > 3000 && !reduce.matches) { y += dt * 16; pt += (-12 + Math.sin(now / 2800) * 5 - pt) * Math.min(1, dt * 1.5); }
    }
    bx.style.transform = `rotateX(${pt.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`;
    shadeFaces(fc, y, pt);
    if (vis && !document.hidden) raf2 = requestAnimationFrame(loop);
  };
  const go = () => { if (!raf2) { last2 = performance.now(); raf2 = requestAnimationFrame(loop); } };
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) go(); }).observe(wrap);
  document.addEventListener('visibilitychange', go);
  addEventListener('resize', size);
  let px = 0, ppy = 0;
  wrap.addEventListener('pointerdown', (e) => { if (e.target.closest('.bxi-hint')) return; drag = true; moved = false; sx = px = e.clientX; sy = ppy = e.clientY; vy = 0; });
  wrap.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - px, dy = e.clientY - ppy;
    if (!moved) { if (Math.abs(e.clientX - sx) < 5 && Math.abs(e.clientY - sy) < 5) return; if (e.pointerType !== 'mouse' && Math.abs(e.clientY - sy) > Math.abs(e.clientX - sx)) { drag = false; return; } moved = true; try { wrap.setPointerCapture(e.pointerId); } catch { /* */ } }
    y += dx * 0.45; pt = Math.max(-60, Math.min(60, pt - dy * 0.3)); vy = clampV(vy * 0.6 + dx * 0.45 * 0.2, 8); px = e.clientX; ppy = e.clientY;
  });
  const up = (e) => { if (e && e.type === 'lostpointercapture' && e.target !== wrap) return; if (!drag) return; drag = false; idle = performance.now(); if (!moved) open(); };
  wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', () => { drag = false; idle = performance.now(); });
  const open = () => openBox(p, { accent: acc, cover: o.cover, list: o.list, accentOf: o.accentOf, coverOf: o.coverOf });
  hint.addEventListener('click', open);
  idle = performance.now() - 2500;
  go();
  return wrap;
}
