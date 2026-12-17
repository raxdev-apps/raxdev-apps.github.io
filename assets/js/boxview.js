// v1.0 · 3D pregled škatle izdelka (klik na + v vrtiljaku).
// Velika škatla z vgraviranimi napisi na vseh šestih stranicah: sama se počasi vrti, z miško ali prstom jo obračaš.
// Zraven sta opis izdelka in gumb na predstavitveno podstran. Vse je CSS 3D (en element, samo transform),
// animacija teče samo, ko je okno odprto, zato stran ostane hitra.
import { pick, getLang } from './i18n.js';
import { typeOf, badges } from './catalog.js';
import { pageUrl } from './render.js';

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
.bxv-box>i{position:absolute;display:block;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;font-style:normal;
  background:linear-gradient(160deg,#1b1d1c,#0d0e0e 60%,#121413);border:1px solid rgba(255,255,255,.08)}
.bxv-box>i::after{content:"";position:absolute;inset:0;pointer-events:none;background:#000;opacity:var(--sh,0);transition:opacity .08s linear}
.bxv-box>i::before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px);mix-blend-mode:screen}
.bxv-f,.bxv-k{inset:0}
.bxv-f{transform:translateZ(calc(var(--bd) / 2));border-radius:8px}
.bxv-k{transform:rotateY(180deg) translateZ(calc(var(--bd) / 2));border-radius:8px}
.bxv-l,.bxv-r{top:0;left:50%;width:var(--bd);height:100%;margin-left:calc(var(--bd) / -2)}
.bxv-l{transform:rotateY(-90deg) translateZ(calc(var(--bw) / 2))}
.bxv-r{transform:rotateY(90deg) translateZ(calc(var(--bw) / 2))}
.bxv-t,.bxv-u{left:0;top:50%;width:100%;height:var(--bd);margin-top:calc(var(--bd) / -2)}
.bxv-t{transform:rotateX(90deg) translateZ(calc(var(--bh) / 2))}
.bxv-u{transform:rotateX(-90deg) translateZ(calc(var(--bh) / 2))}
/* Vgravirani napisi: temna zareza zgoraj, svetel rob spodaj */
.bxv .eg{color:color-mix(in srgb,var(--bxa) 78%,#ffffff);text-shadow:0 -1px 0 rgba(0,0,0,.85),0 1px 0 rgba(255,255,255,.16),0 0 14px color-mix(in srgb,var(--bxa) 22%,transparent)}
.bxv .ew{color:#ecebe6;text-shadow:0 -1px 0 rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.14)}
.bxv .em{color:rgba(236,235,230,.62);text-shadow:0 -1px 0 rgba(0,0,0,.85),0 1px 0 rgba(255,255,255,.08)}
/* Spredaj */
.bxv-f img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bxv-f .gl{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.16),transparent 32%,transparent 62%,rgba(255,255,255,.06));mix-blend-mode:screen;pointer-events:none}
.bxv-f .ft{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:calc(var(--bw) * .05) calc(var(--bw) * .04) calc(var(--bw) * .03);background:linear-gradient(transparent,rgba(0,0,0,.78))}
.bxv-f .nm{font:700 calc(var(--bw) * .056)/1 var(--f-head,"Space Grotesk",sans-serif);letter-spacing:-.01em}
.bxv-f .vr{font:600 calc(var(--bw) * .022)/1 var(--f-mono,"JetBrains Mono",monospace);padding:.45em .8em;border-radius:999px;border:1px solid color-mix(in srgb,var(--bxa) 60%,transparent);background:rgba(0,0,0,.45);letter-spacing:.06em;white-space:nowrap}
.bxv-f .rx{position:absolute;top:calc(var(--bw) * .03);right:calc(var(--bw) * .03);font:700 calc(var(--bw) * .026)/1 var(--f-mono,monospace);letter-spacing:.3em;padding:.5em .7em;border-radius:6px;background:rgba(0,0,0,.42);border:1px solid rgba(255,255,255,.12)}
/* Zadaj */
.bxv-k .in{position:absolute;inset:0;display:grid;grid-template-rows:auto auto 1fr auto;gap:calc(var(--bw) * .018);padding:calc(var(--bw) * .045)}
.bxv-k .hd{display:flex;align-items:center;gap:calc(var(--bw) * .02)}
.bxv-k .ic{width:calc(var(--bw) * .085);height:calc(var(--bw) * .085);border-radius:22%;object-fit:cover;box-shadow:0 2px 0 rgba(255,255,255,.08),0 -1px 0 rgba(0,0,0,.6) inset}
.bxv-k .nm{font:700 calc(var(--bw) * .05)/1 var(--f-head,sans-serif)}
.bxv-k .tg{font:500 calc(var(--bw) * .024)/1.35 var(--f-body,sans-serif)}
.bxv-k ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--bw) * .012) calc(var(--bw) * .03);align-content:start}
.bxv-k li{font:500 calc(var(--bw) * .02)/1.3 var(--f-body,sans-serif);padding-left:1.3em;position:relative}
.bxv-k li::before{content:"";position:absolute;left:0;top:.35em;width:.55em;height:.55em;border-radius:2px;background:var(--bxa);box-shadow:0 0 8px var(--bxa)}
.bxv-k li b{display:block;font-weight:700;color:#f3f1ea}
.bxv-k .bt{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;border-top:1px solid rgba(255,255,255,.1);padding-top:calc(var(--bw) * .016)}
.bxv-k .mt{font:500 calc(var(--bw) * .018)/1.5 var(--f-mono,monospace);letter-spacing:.04em}
.bxv-k .bc{height:calc(var(--bw) * .06);display:flex;gap:1px;align-items:stretch;padding:4px 6px;background:#efece4;border-radius:3px}
.bxv-k .bc span{background:#111;display:block}
/* Robovi */
.bxv-l .sp,.bxv-r .sp{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(var(--bd) * .2) 0}
.bxv-l .sp::before,.bxv-l .sp::after,.bxv-r .sp::before,.bxv-r .sp::after{content:"";position:absolute;top:0;bottom:0;width:2px;background:linear-gradient(var(--bxa),color-mix(in srgb,var(--bxa) 40%,transparent))}
.bxv-l .sp::before,.bxv-r .sp::before{left:calc(var(--bd) * .08)}
.bxv-l .sp::after,.bxv-r .sp::after{right:calc(var(--bd) * .08);opacity:.35}
.bxv .sx{font:800 calc(var(--bd) * .2)/1 var(--f-head,sans-serif);letter-spacing:.06em;padding:.32em .28em;border-radius:5px;border:1px solid color-mix(in srgb,var(--bxa) 55%,transparent);background:rgba(0,0,0,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),inset 0 -1px 0 rgba(0,0,0,.6);flex:none}
.bxv .sm{writing-mode:vertical-rl;transform:rotate(180deg);font:600 calc(var(--bd) * .15)/1 var(--f-mono,monospace);letter-spacing:.3em;flex:none}
.bxv .sn{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
.bxv .sn b{writing-mode:vertical-rl;transform:rotate(180deg);font:700 var(--sfs,calc(var(--bd) * .42))/1 var(--f-head,sans-serif);letter-spacing:.01em;white-space:nowrap}
.bxv .sv{writing-mode:vertical-rl;transform:rotate(180deg);font:600 calc(var(--bd) * .18)/1 var(--f-mono,monospace);letter-spacing:.14em}
.bxv-t .tp,.bxv-u .tp{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 calc(var(--bw) * .04);border-top:3px solid var(--bxa)}
.bxv-t .lg{font:700 calc(var(--bd) * .34)/1 var(--f-mono,monospace);letter-spacing:.42em}
.bxv-t .tn{font:600 calc(var(--bd) * .26)/1 var(--f-head,sans-serif)}
.bxv-u .tp{border-top:0;border-bottom:3px solid var(--bxa)}
.bxv-u .tn{font:500 calc(var(--bd) * .2)/1 var(--f-mono,monospace);letter-spacing:.1em}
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
@media (max-width:860px){.bxv-nav{width:44px;height:44px;margin-top:-22px}}
`;

let list = [], idx = 0, opts = {};
let root, stage, box, faces = {}, info, raf = 0, last = 0, lastFocus = null;
let yaw = -28, pitch = -12, vyaw = 0, vpitch = 0, auto = true, dragging = false, idleAt = 0, target = null;

function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function build() {
  const st = document.createElement('style'); st.id = 'rx-boxview-css'; st.textContent = CSS; document.head.append(st);
  root = el('div', 'bxv'); root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
  root.innerHTML = '<button type="button" class="bxv-x"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
    '<div class="bxv-stage"><div class="bxv-views"></div>' +
    '<button type="button" class="bxv-nav pv"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>' +
    '<button type="button" class="bxv-nav nx"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button><div class="bxv-cnt"></div><div class="bxv-floor"></div><div class="bxv-box"></div><div class="bxv-hint"></div></div><div class="bxv-info"></div>';
  document.body.append(root);
  stage = root.querySelector('.bxv-stage'); box = root.querySelector('.bxv-box'); info = root.querySelector('.bxv-info');
  for (const k of ['f', 'k', 'l', 'r', 't', 'u']) { faces[k] = el('i', 'bxv-' + k); box.append(faces[k]); }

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
    vyaw = (dx * 0.4) / dt * 16; vpitch = (-dy * 0.3) / dt * 16;
    px = e.clientX; py = e.clientY; lt = now;
  });
  const up = () => { if (!dragging) return; dragging = false; idleAt = performance.now(); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('dblclick', () => { auto = true; target = null; });
}

// Zvezde/robovi/stranice: koliko je ploskev obrnjena proti svetlobi (spredaj-zgoraj-levo) → temnejša ali svetlejša.
const NORM = { f: [0, 0, 1], k: [0, 0, -1], l: [-1, 0, 0], r: [1, 0, 0], t: [0, 1, 0], u: [0, -1, 0] };
function shade() {
  const a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const L = [-0.35, 0.55, 0.76];
  for (const k in NORM) {
    const [x, y, z] = NORM[k];
    // rotateX(pitch) nato rotateY(yaw) — enako kot v transform
    const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
    const y2 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;
    const d = x1 * L[0] + y2 * L[1] + z2 * L[2];
    faces[k].style.setProperty('--sh', Math.max(0, Math.min(0.62, 0.42 - d * 0.5)).toFixed(3));
  }
}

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
      yaw += vyaw; pitch = Math.max(-70, Math.min(70, pitch + vpitch));
      vyaw *= Math.pow(0.04, dt); vpitch *= Math.pow(0.04, dt);
      if (!auto && now - idleAt > 4000 && Math.abs(vyaw) < 0.05) auto = true;   // po 4 s miru se spet vrti sama
      if (auto && !reduce.matches) { yaw += dt * 22; pitch += (-12 + Math.sin(now / 2600) * 6 - pitch) * Math.min(1, dt * 1.5); }
    }
  }
  box.style.transform = `rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`;
  shade();
  raf = requestAnimationFrame(frame);
}

// Ime na robu: največja velikost, ki še gre v prostor med RX in RAXDEV (nič se ne odreže, vedno na sredini).
function fitSpines() {
  for (const k of ['l', 'r']) {
    const box = faces[k].querySelector('.sn'), b = box && box.firstElementChild;
    if (!b) continue;
    let fs = parseFloat(getComputedStyle(b).fontSize) || 30;
    const room = box.clientHeight * 0.92, wide = faces[k].clientWidth * 0.5;
    for (let i = 0; i < 14 && (b.offsetHeight > room || b.offsetWidth > wide); i++) { fs *= 0.92; b.style.fontSize = fs.toFixed(1) + 'px'; }
  }
}

function barcode(id) {
  let h = 2166136261; for (const c of id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let out = '';
  for (let i = 0; i < 34; i++) { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; out += `<span style="width:${1 + (h % 3)}px;margin-right:${h & 4 ? 2 : 1}px"></span>`; }
  return out;
}

function fill(p, o) {
  const T = TX[getLang()] || TX.sl;
  const pg = p.page || {};
  const acc = o.accent || p.accent || typeOf(p).accent || '#46C98B';
  const cover = o.cover || (p.cover ? pick(p.cover) : pg.keyart ? pick(pg.keyart) : '');
  const ver = p.status === 'live' ? (p.beta ? 'BETA' : 'LIVE') + (p.version ? ' v' + p.version : '') : 'SOON';
  const spine = p.spine || (p.id === 'ratescape-academy' ? 'Academy' : p.name);
  const feats = (pg.features || []).slice(0, 4);
  root.style.setProperty('--bxa', acc);
  root.setAttribute('aria-label', p.name);

  // Velikost škatle po zaslonu
  const sr = stage.getBoundingClientRect();
  const bw = Math.round(Math.min(sr.width * 0.72, sr.height * 1.05, 620));
  const bh = Math.round(bw * 0.625), bd = Math.round(bw * 0.17);
  root.style.setProperty('--bw', bw + 'px'); root.style.setProperty('--bh', bh + 'px'); root.style.setProperty('--bd', bd + 'px');
  root.style.setProperty('--sfs', (bd * 0.42).toFixed(1) + 'px');

  faces.f.innerHTML = (cover ? `<img src="${esc(cover)}" alt="" decoding="async">` : '') +
    `<span class="rx ew">RX</span><span class="gl"></span><span class="ft"><span class="nm ew">${esc(p.name)}</span><span class="vr eg">${esc(ver)}</span></span>`;
  const backImg = p.box && p.box.back ? pick(p.box.back) : '';
  if (backImg) faces.k.innerHTML = `<img src="${esc(backImg)}" alt="" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`;
  else faces.k.innerHTML = `<span class="in">
    <span class="hd">${p.icon ? `<img class="ic" src="${esc(p.icon)}" alt="">` : ''}<span><span class="nm ew" style="display:block">${esc(p.name)}</span><span class="tg eg">${esc(pick(pg.tagline) || pick(typeOf(p).label))}</span></span></span>
    <span class="tg em">${esc(pick(p.desc))}</span>
    <ul>${feats.map((f) => `<li class="em"><b class="ew">${esc(pick(f.t))}</b>${esc(pick(f.d))}</li>`).join('')}</ul>
    <span class="bt"><span class="mt em">RAXDEV · raxdev-apps.github.io<br>${esc(T.devices)} · ${esc(ver)}<br>© ${new Date().getFullYear()} RAXDEV</span><span class="bc">${barcode(p.id)}</span></span>
  </span>`;
  const side = `<span class="sp"><span class="sx eg">RX</span><span class="sn"><b class="ew">${esc(spine)}</b></span><span class="sm em">RAXDEV</span></span>`;
  faces.l.innerHTML = side; faces.r.innerHTML = side;
  requestAnimationFrame(fitSpines);
  faces.t.innerHTML = `<span class="tp"><span class="lg ew">RAXDEV</span><span class="tn eg">${esc(p.name)}</span></span>`;
  faces.u.innerHTML = `<span class="tp"><span class="tn em">${esc(T.made)}</span><span class="tn em">${esc(p.id.toUpperCase())} · ${esc(ver)}</span></span>`;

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
  }, 160);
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
