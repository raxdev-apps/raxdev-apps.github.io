// v1.0 · Skupna škatla izdelka RAXDEV: ISTA vsebina ploskev v vrtiljaku, na predstavitveni strani in v 3D pregledu.
// Velikosti so vezane na --bw (širina), --bh (višina) in --bd (globina) škatle, zato je videz pri vsaki velikosti enak.
import { pick, getLang } from './i18n.js';
import { typeOf } from './catalog.js';

const T = {
  sl: { devices: 'Brskalnik · telefon · računalnik', made: 'Izdelano v RAXDEV studiu' },
  en: { devices: 'Browser · phone · computer', made: 'Made by RAXDEV studio' },
};

export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const BOX_CSS = `
.rxbox{--bxa:var(--accent,#46C98B)}
.rxbox>.rb-face{background:linear-gradient(160deg,#1b1d1c,#0d0e0e 60%,#121413)!important;border:1px solid rgba(255,255,255,.08)!important;overflow:hidden;font-style:normal}
.rxbox>.rb-face::before{content:"";position:absolute;inset:0;width:auto;height:auto;opacity:1;pointer-events:none;z-index:1;background:repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px)}
.rxbox>.rb-face>.rb-shade{position:absolute;inset:0;pointer-events:none;z-index:6;background:#000;opacity:var(--rbsh,0)}
.rxbox .eg{color:color-mix(in srgb,var(--bxa) 78%,#ffffff);text-shadow:0 -1px 0 rgba(0,0,0,.85),0 1px 0 rgba(255,255,255,.16),0 0 14px color-mix(in srgb,var(--bxa) 22%,transparent)}
.rxbox .ew{color:#ecebe6;text-shadow:0 -1px 0 rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.14)}
.rxbox .em{color:rgba(236,235,230,.62);text-shadow:0 -1px 0 rgba(0,0,0,.85),0 1px 0 rgba(255,255,255,.08)}
/* spredaj */
.rxbox .rb-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;-webkit-user-drag:none;z-index:0}
.rxbox .rb-gl{position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,.16),transparent 32%,transparent 62%,rgba(255,255,255,.06))}
.rxbox .rb-ft{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;align-items:flex-end;justify-content:space-between;gap:8px;padding:calc(var(--bw) * .05) calc(var(--bw) * .04) calc(var(--bw) * .03);background:linear-gradient(transparent,rgba(0,0,0,.78))}
.rxbox .rb-nm{font:700 calc(var(--bw) * .056)/1 var(--f-head,"Space Grotesk",sans-serif);letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.rxbox .rb-vr{flex:none;font:600 calc(var(--bw) * .024)/1 var(--f-mono,"JetBrains Mono",monospace);padding:.45em .8em;border-radius:999px;border:1px solid color-mix(in srgb,var(--bxa) 60%,transparent);background:rgba(0,0,0,.45);letter-spacing:.06em;white-space:nowrap}
.rxbox .rb-rx{position:absolute;z-index:3;top:calc(var(--bw) * .03);right:calc(var(--bw) * .03);font:700 calc(var(--bw) * .026)/1 var(--f-mono,monospace);letter-spacing:.3em;padding:.5em .7em;border-radius:6px;background:rgba(0,0,0,.42);border:1px solid rgba(255,255,255,.12)}
.rxbox .rb-ini{position:absolute;inset:0;display:grid;place-items:center;font:700 calc(var(--bw) * .27)/1 var(--f-head,sans-serif);color:var(--bxa)}
/* zadaj */
.rxbox .rb-in{position:absolute;inset:0;z-index:2;display:grid;grid-template-rows:auto auto 1fr auto;gap:calc(var(--bw) * .018);padding:calc(var(--bw) * .045)}
.rxbox .rb-hd{display:flex;align-items:center;gap:calc(var(--bw) * .02)}
.rxbox .rb-ic{width:calc(var(--bw) * .085);height:calc(var(--bw) * .085);border-radius:22%;object-fit:cover}
.rxbox .rb-bn{display:block;font:700 calc(var(--bw) * .05)/1 var(--f-head,sans-serif)}
.rxbox .rb-tg{font:500 calc(var(--bw) * .024)/1.35 var(--f-body,sans-serif)}
.rxbox .rb-ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--bw) * .012) calc(var(--bw) * .03);align-content:start}
.rxbox .rb-ul li{font:500 calc(var(--bw) * .02)/1.3 var(--f-body,sans-serif);padding-left:1.3em;position:relative}
.rxbox .rb-ul li::before{content:"";position:absolute;left:0;top:.35em;width:.55em;height:.55em;border-radius:2px;background:var(--bxa);box-shadow:0 0 8px var(--bxa)}
.rxbox .rb-ul li b{display:block;font-weight:700}
.rxbox .rb-bt{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;border-top:1px solid rgba(255,255,255,.1);padding-top:calc(var(--bw) * .016)}
.rxbox .rb-mt{font:500 calc(var(--bw) * .018)/1.5 var(--f-mono,monospace);letter-spacing:.04em}
.rxbox .rb-bc{height:calc(var(--bw) * .06);display:flex;align-items:stretch;padding:4px 6px;background:#efece4;border-radius:3px}
.rxbox .rb-bc span{background:#111;display:block}
.rxbox .rb-back{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:2}
/* robova: RX zgoraj, ime na sredini (velikost glede na dolžino imena, vedno v celoti vidno) */
.rxbox .rb-sp{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;padding:calc(var(--bd) * .2) 0 calc(var(--bd) * .14)}
.rxbox .rb-sp::before,.rxbox .rb-sp::after{content:"";position:absolute;top:0;bottom:0;width:2px;background:linear-gradient(var(--bxa),color-mix(in srgb,var(--bxa) 40%,transparent))}
.rxbox .rb-sp::before{left:calc(var(--bd) * .08)}
.rxbox .rb-sp::after{right:calc(var(--bd) * .08);opacity:.35}
.rxbox .rb-sx{flex:none;font:800 calc(var(--bd) * .2)/1 var(--f-head,sans-serif);letter-spacing:.06em;padding:.32em .28em;border-radius:5px;border:1px solid color-mix(in srgb,var(--bxa) 55%,transparent);background:rgba(0,0,0,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),inset 0 -1px 0 rgba(0,0,0,.6)}
.rxbox .rb-sn{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
.rxbox .rb-sn b{max-height:none;overflow:visible;color:#ecebe6;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;letter-spacing:.01em;
  font:700 min(calc(var(--bd) * .42), calc((var(--bh) - var(--bd) * 1.05) / var(--sl, 10) * 1.5))/1 var(--f-head,"Space Grotesk",sans-serif)}
/* zgoraj / spodaj */
.rxbox .rb-tp{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 calc(var(--bw) * .04);border-top:3px solid var(--bxa)}
.rxbox .rb-u .rb-tp,.rxbox .rb-tp.dn{border-top:0;border-bottom:3px solid var(--bxa)}
.rxbox .rb-lg{font:700 calc(var(--bd) * .3)/1 var(--f-mono,monospace);letter-spacing:.42em}
.rxbox .rb-tn{font:600 calc(var(--bd) * .24)/1 var(--f-head,sans-serif);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rxbox .rb-tm{font:500 calc(var(--bd) * .18)/1 var(--f-mono,monospace);letter-spacing:.08em;white-space:nowrap}

/* svetla tema škatle (p.box.theme): lastno ozadje robov, zgoraj in spodaj ter temno besedilo */
.rxbox .rb-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.rxbox .lt .ew{color:var(--lt-fg,#2b2016);text-shadow:0 1px 0 rgba(255,255,255,.6)}
.rxbox .lt .eg{color:var(--lt-ac,#F57C00);text-shadow:0 1px 0 rgba(255,255,255,.6)}
.rxbox .lt .em{color:var(--lt-mu,#7a644c);text-shadow:none}
.rxbox .lt.rb-sp::before,.rxbox .lt.rb-sp::after{display:none}
.rxbox .lt .rb-sx{background:rgba(255,255,255,.75);border-color:var(--lt-ac,#F57C00);box-shadow:0 2px 6px rgba(120,70,10,.18)}
.rxbox .lt.rb-tp{border-color:transparent}
`;

let cssDone = false;
export function ensureBoxCss() {
  if (cssDone) return;
  cssDone = true;
  const st = document.createElement('style');
  st.id = 'rx-boxfaces-css';
  st.textContent = BOX_CSS;
  document.head.append(st);
}

export function verOf(p) {
  return p.status === 'live' ? (p.beta ? 'BETA' : 'LIVE') + (p.version ? ' v' + p.version : '') : 'SOON';
}
export function spineOf(p) { return p.spine || (p.id === 'ratescape-academy' ? 'Academy' : p.name); }
export function coverOfP(p) {
  const pg = p.page || {};
  return p.cover ? pick(p.cover) : pg.keyart ? pick(pg.keyart) : '';
}

function barcode(id) {
  let h = 2166136261; for (const c of id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let out = '';
  for (let i = 0; i < 34; i++) { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; out += `<span style="width:${1 + (h % 3)}px;margin-right:${h & 4 ? 2 : 1}px"></span>`; }
  return out;
}

/** HTML vsebine vseh ploskev. o.cover = slika spredaj, o.front = false (vrtiljak v načinu telefona ima svojo sprednjo stran). */
export function faceHTML(p, o = {}) {
  const tx = T[getLang()] || T.sl;
  const pg = p.page || {};
  const ver = verOf(p);
  const spine = spineOf(p);
  const cover = o.cover != null ? o.cover : coverOfP(p);
  const feats = (pg.features || []).slice(0, 4);
  const shade = '<span class="rb-shade"></span>';
  const front = (cover
    ? `<img class="rb-img" src="${esc(cover)}" alt="" decoding="async" draggable="false">`
    : `<span class="rb-ini">${esc(p.initials || p.name.slice(0, 2))}</span>`) +
    `<span class="rb-rx ew">RX</span><span class="rb-gl"></span><span class="rb-ft"><span class="rb-nm ew">${esc(p.name)}</span><span class="rb-vr eg">${esc(ver)}</span></span>` + shade;
  const backImg = p.box && p.box.back ? pick(p.box.back) : '';
  const back = backImg
    ? `<img class="rb-back" src="${esc(backImg)}" alt="" decoding="async" draggable="false">` + shade
    : `<span class="rb-in">
        <span class="rb-hd">${p.icon ? `<img class="rb-ic" src="${esc(p.icon)}" alt="">` : ''}<span><span class="rb-bn ew">${esc(p.name)}</span><span class="rb-tg eg">${esc(pick(pg.tagline) || pick(typeOf(p).label))}</span></span></span>
        <span class="rb-tg em">${esc(pick(p.desc))}</span>
        <ul class="rb-ul">${feats.map((f) => `<li class="em"><b class="ew">${esc(pick(f.t))}</b>${esc(pick(f.d))}</li>`).join('')}</ul>
        <span class="rb-bt"><span class="rb-mt em">RAXDEV · raxdev-apps.github.io<br>${esc(tx.devices)} · ${esc(ver)}<br>© ${new Date().getFullYear()} RAXDEV</span><span class="rb-bc">${barcode(p.id)}</span></span>
      </span>` + shade;
  const th = (p.box && p.box.theme) || null;
  const lt = th ? ' lt' : '';
  const ltv = th ? ` style="--lt-fg:${esc(th.fg || '')};--lt-ac:${esc(th.ac || '')};--lt-mu:${esc(th.mu || '')}"` : '';
  const bgS = th && th.side ? `<span class="rb-bg" style="background:${esc(th.side)}"></span>` : '';
  const bgT = th && th.top ? `<span class="rb-bg" style="background:${esc(th.top)}"></span>` : '';
  const side = bgS + `<span class="rb-sp${lt}"${ltv}><span class="rb-sx eg">RX</span><span class="rb-sn"><b class="ew" style="--sl:${Math.max(4, spine.length)}">${esc(spine)}</b></span></span>` + shade;
  const top = bgT + `<span class="rb-tp${lt}"${ltv}><span class="rb-lg ew">RAXDEV</span><span class="rb-tn eg">${esc(p.name)}</span></span>` + shade;
  const bottom = bgT + `<span class="rb-tp dn${lt}"${ltv}><span class="rb-tm em">${esc(tx.made)}</span><span class="rb-tm em">${esc(ver)}</span></span>` + shade;
  return { f: front, k: back, l: side, r: side, t: top, u: bottom };
}

// Senčenje ploskev glede na zasuk (luč spredaj-zgoraj-levo): ploskev, obrnjena stran od luči, je temnejša.
const NORM = { f: [0, 0, 1], k: [0, 0, -1], l: [-1, 0, 0], r: [1, 0, 0], t: [0, 1, 0], u: [0, -1, 0] };
const LIGHT = [-0.35, 0.55, 0.76];
export function shadeFaces(faces, yawDeg, pitchDeg) {
  const a = (yawDeg * Math.PI) / 180, b = (pitchDeg * Math.PI) / 180;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  for (const k in NORM) {
    const f = faces[k]; if (!f) continue;
    const [x, y, z] = NORM[k];
    const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
    const y2 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;
    const d = x1 * LIGHT[0] + y2 * LIGHT[1] + z2 * LIGHT[2];
    f.style.setProperty('--rbsh', Math.max(0, Math.min(0.62, 0.42 - d * 0.5)).toFixed(3));
  }
}

// Vse slike škatel (spredaj in zadaj) se naložijo in dekodirajo vnaprej, da je škatla ob prikazu takoj cela.
const pre = new Map();
export function preloadBoxes(projects) {
  const jobs = [];
  for (const p of projects || []) {
    if (p.status !== 'live') continue;
    for (const src of [coverOfP(p), p.box && p.box.back ? pick(p.box.back) : '']) {
      if (!src || pre.has(src)) continue;
      const im = new Image(); im.decoding = 'async'; im.src = src;
      const pr = (im.decode ? im.decode() : Promise.resolve()).catch(() => {});
      pre.set(src, im); jobs.push(pr);
    }
  }
  return Promise.all(jobs);
}
