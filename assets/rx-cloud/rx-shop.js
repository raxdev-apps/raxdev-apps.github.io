/*!
 * RAXDEV · rx-shop.js — ENA trgovina, menjalnica in poraba 💎 za vse igre in aplikacije.
 * Igra poda samo: ključ za shranjevanje, jezik in seznam ponudb. Tečaji, okna, varovalke in besedila so tukaj.
 *
 *   var SHOP = RXShop.init({
 *     app: 'avtoplac', key: 'avtoplac_rx1', lang: function () { return 'sl'; },
 *     theme: { acc: '#1fa971' }, onChange: draw, sound: function (vrsta) {},
 *     items: [{ id, gem: 5, icon: '<svg…>', once: true, days: 7, toggle: true,
 *               t: { sl: ['Ime', 'Opis'], en: […], hr: […] },
 *               wait: { sl: 'jutri', … },            // za enkratne pospeške namesto days
 *               ready: function () { return true },   // ali besedilo, zakaj zdaj še ne
 *               give: function () {} }]
 *   });
 *   SHOP.earn(40)  SHOP.has('id')  SHOP.open('id' | 'exchange')  SHOP.big('dosezek')  SHOP.state()
 */
(function () {
  'use strict';
  if (window.RXShop) return;
  var MPR = 1000, RX_DAY = 15, MRX_HOUR = 3000, FORGE = [[10, 1], [45, 5], [85, 10]], WALLET = 'https://raxdev-apps.github.io/assets/rx-cloud/rx-wallet.js', ORDER = 'https://raxdev-apps.github.io/#kontakt';
  var T = {
    sl: { shop: 'Trgovina', ex: 'Menjalnica', close: 'Zapri', how: 'Kako deluje?', wait: 'Počakaj', use: 'Uporabi {n} 💎', free: 'brezplačno čez {d} igranja', mine: 'Tvoje', on: 'Vklopljeno', off: 'Izklopljeno',
      intro: 'Vse dobiš tudi brez diamantov. Z njimi je samo hitreje.', load: 'Denarnica se nalaga. Igra med tem deluje normalno.',
      askT: 'Uporabim {n} 💎?', left: 'Ostane ti {n} 💎.', yes: 'Da, uporabi {n} 💎', no: 'Ne, počakam', fewT: 'Premalo diamantov', few: 'Potrebuješ {n} 💎, imaš jih {h}.',
      buy: 'Kupi diamante', buyS: 'Nakup po naročilu, odgovorimo v 24 urah', toEx: 'Zamenjaj RX za 💎', x1: 'mRX v RX', x1s: '1.000 mRX = 1 RX', x2: 'RX v 💎', x2s: 'Menjava nazaj ni mogoča.',
      next: 'Do naslednjega RX še {n} mRX', today: 'Danes lahko zamenjaš še {n} RX', all: 'Vse ({n})', got: 'Zamenjano: +{n}', done: 'Tvoje je!', fail: 'Ni uspelo. Nič ti nismo odšteli.', big: 'Velik dosežek: +1 💎!', test: 'Testna denarnica', testS: 'Samo za ta preizkus. Tvoji pravi RX in 💎 se ne spremenijo.' },
    hr: { shop: 'Trgovina', ex: 'Mjenjačnica', close: 'Zatvori', how: 'Kako radi?', wait: 'Pričekaj', use: 'Iskoristi {n} 💎', free: 'besplatno za {d} igranja', mine: 'Tvoje', on: 'Uključeno', off: 'Isključeno',
      intro: 'Sve dobivaš i bez dijamanata. S njima je samo brže.', load: 'Novčanik se učitava. Igra u međuvremenu radi normalno.',
      askT: 'Iskoristiti {n} 💎?', left: 'Ostaje ti {n} 💎.', yes: 'Da, iskoristi {n} 💎', no: 'Ne, pričekat ću', fewT: 'Premalo dijamanata', few: 'Trebaš {n} 💎, imaš ih {h}.',
      buy: 'Kupi dijamante', buyS: 'Kupnja po narudžbi, odgovaramo u 24 sata', toEx: 'Zamijeni RX za 💎', x1: 'mRX u RX', x1s: '1.000 mRX = 1 RX', x2: 'RX u 💎', x2s: 'Zamjena natrag nije moguća.',
      next: 'Do sljedećeg RX još {n} mRX', today: 'Danas možeš zamijeniti još {n} RX', all: 'Sve ({n})', got: 'Zamijenjeno: +{n}', done: 'Tvoje je!', fail: 'Nije uspjelo. Ništa ti nismo oduzeli.', big: 'Veliko postignuće: +1 💎!', test: 'Testni novčanik', testS: 'Samo za ovaj test. Tvoji pravi RX i 💎 se ne mijenjaju.' },
    en: { shop: 'Shop', ex: 'Exchange', close: 'Close', how: 'How does it work?', wait: 'Wait', use: 'Use {n} 💎', free: 'free after {d} of play', mine: 'Yours', on: 'On', off: 'Off',
      intro: 'You can get everything without diamonds. They only make it faster.', load: 'The wallet is loading. The game works normally meanwhile.',
      askT: 'Use {n} 💎?', left: 'You’ll have {n} 💎 left.', yes: 'Yes, use {n} 💎', no: 'No, I’ll wait', fewT: 'Not enough diamonds', few: 'You need {n} 💎 and have {h}.',
      buy: 'Buy diamonds', buyS: 'Purchase by order, we reply within 24 hours', toEx: 'Exchange RX for 💎', x1: 'mRX to RX', x1s: '1,000 mRX = 1 RX', x2: 'RX to 💎', x2s: 'You can’t exchange back.',
      next: '{n} mRX to your next RX', today: 'You can exchange {n} more RX today', all: 'All ({n})', got: 'Exchanged: +{n}', done: 'It’s yours!', fail: 'That didn’t work. Nothing was taken.', big: 'Big achievement: +1 💎!', test: 'Test wallet', testS: 'Only for this trial. Your real RX and 💎 don’t change.' }
  };
  var CSS = ':host{all:initial}*{box-sizing:border-box;min-width:0}' +
    'dialog{width:min(480px,100vw);max-width:none;max-height:min(720px,92dvh);margin:auto;padding:0;border:0;border-radius:26px;background:var(--bg);color:var(--ink);font:600 16px/1.35 var(--font);box-shadow:0 24px 70px #0007;overflow:hidden}' +
    'dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#0008}' +
    '@media(max-width:560px){dialog{margin:auto auto 0;border-radius:26px 26px 0 0}}' +
    '@media(prefers-reduced-motion:no-preference){dialog[open]{animation:u .26s cubic-bezier(.2,.9,.3,1)}@keyframes u{from{transform:translateY(40px);opacity:0}}}' +
    'button,a{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button{border:0;background:none;padding:0}' +
    ':focus-visible{outline:3px solid var(--acc);outline-offset:2px}' +
    'header{padding:14px 14px 12px;background:var(--head);display:grid;gap:10px}.top{display:flex;align-items:center;gap:8px}' +
    '.w{flex:1;display:flex;gap:6px;font-weight:800;font-variant-numeric:tabular-nums}.w span{padding:7px 10px;border-radius:14px;background:var(--card);white-space:nowrap;font-size:15px}' +
    '.r{flex:none;width:44px;height:44px;border-radius:22px;background:var(--card);font-size:20px;font-weight:800;line-height:1}' +
    '.tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px}.tabs button{min-height:44px;border-radius:15px;font-weight:800;background:var(--dim)}.tabs .on{background:var(--ink);color:var(--card)}' +
    'main{padding:14px 14px calc(18px + env(safe-area-inset-bottom));overflow-y:auto;overscroll-behavior:contain;display:grid;gap:10px;align-content:start}' +
    'p{margin:0}h2,h3{margin:0;line-height:1.15;font-weight:800}h2{font-size:24px}h3{font-size:18px}.s{color:var(--soft);font-size:15px}' +
    '.c{display:grid;grid-template-columns:64px 1fr;gap:4px 12px;align-items:center;padding:12px;border-radius:20px;background:var(--card)}.i{width:64px;height:64px;border-radius:18px;background:var(--dim);display:grid;place-items:center;overflow:hidden}.i svg{width:54px;height:54px;display:block}' +
    '.two{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}' +
    '.b{display:grid;place-items:center;align-content:center;text-align:center;min-height:50px;padding:6px 10px;border-radius:16px;font-weight:800;line-height:1.15;background:var(--dim);text-decoration:none;width:100%}.b small{display:block;font-size:13px;font-weight:700;color:var(--soft)}' +
    '.b.a{background:var(--acc);color:var(--acci);box-shadow:0 4px 0 var(--accd)}.b.a:active{transform:translateY(3px);box-shadow:0 1px 0 var(--accd)}.b.a small{color:inherit}.b[disabled]{opacity:.45;pointer-events:none}' +
    '.k{grid-column:1/-1;margin-top:6px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-weight:800;color:var(--ok);min-height:44px}.k .b{width:auto;min-height:44px;color:var(--ink)}' +
    '.bar{height:12px;border-radius:6px;background:var(--dim);overflow:hidden}.bar i{display:block;height:100%;border-radius:6px;background:var(--acc)}' +
    '.x{padding:14px;border-radius:20px;background:var(--card);display:grid;gap:9px}.three{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.hd{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}' +
    '.big{display:grid;justify-items:center;text-align:center;gap:8px;padding:10px 0}.big .i{width:112px;height:112px;border-radius:30px;background:var(--card)}.big .i svg{width:94px;height:94px}' +
    '.m{padding:10px 14px;border-radius:15px;background:var(--ink);color:var(--card);font-weight:800;text-align:center}' +
    'details{border:2px dashed var(--soft);border-radius:18px;padding:0 12px}summary{min-height:46px;display:flex;align-items:center;font-weight:800;cursor:pointer}details[open]{padding-bottom:12px}.g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}';
  var TH = { bg: '#ffe9da', head: '#ffcfae', card: '#fffdfb', dim: '#f7e2d5', ink: '#40263f', soft: '#80647b', acc: '#1fa971', acci: '#fff', accd: '#137a50', ok: '#137a50', font: 'system-ui,sans-serif' };

  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* Dve napravi, en račun: kupljenega z 💎 in dni igranja nikoli ne izgubimo, ne glede na to, katero stanje igralec obdrži. */
  var live = {};
  function join(a, c) {
    if (!c || typeof c !== 'object') return a;
    Object.keys(c.own || {}).forEach(function (k) { if (c.own[k]) a.own[k] = 1; });
    Object.keys(c.big || {}).forEach(function (k) { a.big[k] = Math.max(a.big[k] || 0, +c.big[k] || 0); });
    a.days = Math.max(a.days || 0, +c.days || 0); return a;
  }
  function parse(j) { try { var c = JSON.parse(j); return c && typeof c === 'object' ? c : null; } catch (e) { return null; } }
  /* Za RXCloud.init: v isEmpty pokliči cloudSeen(key, snap), kot unpack uporabi cloudJoin(key, cloud, local). */
  function cloudSeen(key, snap) { var j = snap && snap[key], c, h; try { h = localStorage.getItem(key); } catch (e) { return; } if (!j || j === h || !(c = parse(j))) return; if (live[key]) live[key](c); }
  function cloudJoin(key, cloud, local) {
    var c = parse(cloud[key]), l = parse(local[key]); if (!l) return cloud;
    var n = c || { mrx: 0 }; n.own = n.own || {}; n.big = n.big || {}; var out = Object.assign({}, cloud); out[key] = JSON.stringify(join(n, l)); return out;
  }

  function init(o) {
    var st = { mrx: 0, own: {}, off: {}, days: 0, day: '', rxD: '', rxN: 0, hr: 0, hrT: 0, big: {} };
    var items = {}, host = null, root, dlg, view = null, msg = '', busy = false, unsub = null, asked = false, was = '';
    (o.items || []).forEach(function (i) { items[i.id] = i; });
    try { var old = JSON.parse(localStorage.getItem(o.key)); if (old && typeof old === 'object') Object.keys(st).forEach(function (k) { if (typeof old[k] === typeof st[k]) st[k] = old[k]; }); } catch (e) { /* začnemo na novo */ }

    function save() { try { localStorage.setItem(o.key, JSON.stringify(st)); return true; } catch (e) { return false; } }
    function lang() { var l = o.lang ? o.lang() : 'sl'; return T[l] ? l : 'en'; }
    function t(k, v) { var s = T[lang()][k]; Object.keys(v || {}).forEach(function (q) { s = s.split('{' + q + '}').join(v[q]); }); return s; }
    function tx(i, n) { var a = i.t[lang()] || i.t.en || i.t.sl; return a[n]; }
    function num(n) { return Math.floor(n).toLocaleString(lang() === 'en' ? 'en-GB' : 'sl-SI', { useGrouping: 'always' }); }
    function dni(n) {
      var h = n % 100, l = lang();
      if (l === 'en') return n + (n === 1 ? ' day' : ' days');
      if (l === 'hr') return n + (n % 10 === 1 && h !== 11 ? ' dan' : ' dana');
      return n + (h === 1 ? ' dan' : h === 2 ? ' dneva' : ' dni');
    }
    function sound(k) { try { if (o.sound) o.sound(k); } catch (e) { /* brez zvoka */ } }
    function changed() { save(); try { if (o.onChange) o.onChange(); } catch (e) { /* igra teče naprej */ } if (dlg && dlg.open) paint(); }
    function tick() { if (st.day !== today()) { st.day = today(); st.days++; save(); } }

    /* ---------- skupna denarnica ---------- */
    function wallet() { var b = window.RAXDEV_BRIDGE; return b && b.getState && b.addDelta ? b : null; }
    function bal() { var b = wallet(), s = b ? b.getState() : {}; return { ok: !!b, rx: Math.floor(+s.rxCoins || 0), gem: Math.floor(+s.raxDiamonds || 0) }; }
    function watch() {
      var b = wallet(); if (!b || unsub) return !!b;
      unsub = b.subscribe ? b.subscribe(function () { var n = bal(), k = n.rx + '/' + n.gem; if (k !== was) { was = k; changed(); } }) || true : true;
      payBig(); return true;
    }
    function load() {   // denarnica se naloži šele, ko jo igralec potrebuje, da je zagon igre hiter
      if (watch()) return;
      if (!asked) { asked = true; var s = document.createElement('script'); s.src = o.walletSrc || WALLET; s.async = true; s.onerror = function () { s.remove(); asked = false; }; document.head.appendChild(s); }
      var n = 0; (function w() { if (watch()) return paint(); if (n++ < 200) setTimeout(w, 300); })();
    }
    function rxLeft() {   // strežnik (prijavljeni) in števec na napravi: velja manjša meja
      var b = wallet(), l = b && b.getWalletLimits ? b.getWalletLimits() : null, here = st.rxD === today() ? Math.max(0, RX_DAY - st.rxN) : RX_DAY;
      return l && l.rxLeftToday != null ? Math.min(here, l.rxLeftToday) : here;
    }

    /* ---------- zaslužek ---------- */
    function earn(n) {
      tick(); var now = Date.now(); if (now - st.hrT > 36e5 || now < st.hrT) { st.hrT = now; st.hr = 0; }
      n = Math.max(0, Math.min(Math.round(n), MRX_HOUR - st.hr)); if (!n) return 0;
      st.hr += n; st.mrx += n; save(); return n;
    }
    function big(id) { if (st.big[id]) return; st.big[id] = 1; save(); payBig(); }   // 1 = čaka na denarnico, 2 = izplačano
    function payBig() {
      var b = wallet(); if (!b) return;
      Object.keys(st.big).forEach(function (k) { if (st.big[k] === 1) { st.big[k] = 2; if (save()) { b.addDelta({ raxDiamonds: 1 }); if (o.toast) o.toast(t('big')); } else st.big[k] = 1; } });
    }

    /* ---------- ponudbe ---------- */
    function has(id) { var i = items[id]; return !!(st.own[id] || (i && i.once && i.days && st.days >= i.days)); }
    function active(id) { return has(id) && !st.off[id]; }
    function lock(f) { if (busy) return; busy = true; try { f(); } finally { setTimeout(function () { busy = false; }, 500); } }
    function pay(i) {   // ena pot za vsak nakup: preveri, odštej, podeli, shrani; ob napaki vrni
      var b = wallet(), h = bal(); if (!b) return;
      if (i.once && has(i.id)) return go('shop');
      if (i.ready && i.ready() !== true) return go('shop');
      if (h.gem < i.gem) return go('few', i);
      b.addDelta({ raxDiamonds: -i.gem });
      if (bal().gem !== h.gem - i.gem) { msg = t('fail'); return go('shop', null, 1); }
      try { if (i.once) st.own[i.id] = 1; if (i.give) i.give(); if (!save()) throw 0; }
      catch (e) { delete st.own[i.id]; b.addDelta({ raxDiamonds: i.gem }); msg = t('fail'); return go('shop', null, 1); }
      sound('win'); msg = t('done'); go('done', i, 1); changed();
    }
    function toRx(n) {
      var b = wallet(); n = Math.floor(n); if (!b || n < 1 || st.mrx < n * MPR || n > rxLeft()) return;
      st.mrx -= n * MPR; if (st.rxD !== today()) { st.rxD = today(); st.rxN = 0; } st.rxN += n;
      if (!save()) { st.mrx += n * MPR; st.rxN -= n; msg = t('fail'); return paint(); }
      b.addDelta({ rxCoins: n }); msg = t('got', { n: n + ' RX' }); sound('coin'); changed();
    }
    function toGem(k) { var b = wallet(), f = FORGE[k]; if (!b || !b.recordForge || bal().rx < f[0]) return; b.recordForge(f[0], f[1]); msg = t('got', { n: f[1] + ' 💎' }); sound('win'); changed(); }

    /* ---------- okno ---------- */
    function card(i) {
      var own = i.once && has(i.id), r = i.ready ? i.ready() : true, ok = bal().ok, foot;
      if (own) foot = '<div class="k"><span>✓ ' + t('mine') + '</span>' + (i.toggle ? '<button class="b" data-x="tog:' + i.id + '" aria-pressed="' + !st.off[i.id] + '">' + t(st.off[i.id] ? 'off' : 'on') + '</button>' : '') + '</div>';
      else foot = '<div class="two"><button class="b" data-x="close">' + t('wait') + '<small>' + esc(i.days ? t('free', { d: dni(Math.max(1, i.days - st.days)) }) : (i.wait[lang()] || i.wait.en)) + '</small></button>' +
        '<button class="b a" data-x="ask:' + i.id + '" ' + (ok && r === true ? '' : 'disabled') + '>' + t('use', { n: i.gem }) + '</button></div>' + (r !== true ? '<p class="s" style="grid-column:1/-1">' + esc(r) + '</p>' : '');
      return '<div class="c"><div class="i">' + i.icon + '</div><div><h3>' + esc(tx(i, 0)) + '</h3><p class="s">' + esc(tx(i, 1)) + '</p></div>' + foot + '</div>';
    }
    function body() {
      var k = view.k, i = view.i, h = bal(), m = msg ? '<div class="m" role="status">' + esc(msg) + '</div>' : '', L = h.ok ? '' : '<p class="s">' + t('load') + '</p>';
      if (k === 'ask') return '<div class="big"><div class="i">' + i.icon + '</div><h2>' + t('askT', { n: i.gem }) + '</h2><p><b>' + esc(tx(i, 0)) + '</b>. ' + esc(tx(i, 1)) + '</p><p class="s">' + t('left', { n: Math.max(0, h.gem - i.gem) }) + '</p></div><button class="b a" data-x="pay">' + t('yes', { n: i.gem }) + '</button><button class="b" data-x="shop">' + t('no') + '</button>';
      if (k === 'few') return '<div class="big"><div class="i">' + i.icon + '</div><h2>' + t('fewT') + '</h2><p>' + t('few', { n: i.gem, h: h.gem }) + '</p></div><button class="b a" data-x="exchange">' + t('ex') + '<small>mRX → RX → 💎</small></button><a class="b" href="' + ORDER + '" target="_blank" rel="noopener">' + t('buy') + '<small>' + t('buyS') + '</small></a><button class="b" data-x="shop">' + t('wait') + '</button>';
      if (k === 'done') return '<div class="big"><div class="i">' + i.icon + '</div><h2>' + t('done') + '</h2><p>' + esc(tx(i, 0)) + '</p></div><button class="b a" data-x="close">OK</button>';
      if (k === 'exchange') {
        var max = Math.min(Math.floor(st.mrx / MPR), rxLeft()), dis = function (n) { return h.ok && n >= 1 && n <= max ? '' : 'disabled'; }, rest = st.mrx % MPR;
        return m + L + '<div class="x"><div class="hd"><h3>' + t('x1') + '</h3><span class="s">' + t('x1s') + '</span></div><div class="bar"><i style="width:' + rest / MPR * 100 + '%"></i></div><p class="s">' + t('next', { n: num(MPR - rest) }) + '. ' + t('today', { n: rxLeft() }) + '.</p><div class="three">' +
          [1, 5].map(function (n) { return '<button class="b a" data-x="rx:' + n + '" ' + dis(n) + '>+' + n + ' RX</button>'; }).join('') + '<button class="b a" data-x="rx:' + max + '" ' + dis(max) + '>' + t('all', { n: max }) + '</button></div></div>' +
          '<div class="x"><div class="hd"><h3>' + t('x2') + '</h3><span class="s">' + t('x2s') + '</span></div><div class="three">' + FORGE.map(function (f, n) { return '<button class="b a" data-x="gem:' + n + '" ' + (h.ok && h.rx >= f[0] ? '' : 'disabled') + '>+' + f[1] + ' 💎<small>' + f[0] + ' RX</small></button>'; }).join('') + '</div></div>' +
          '<a class="b" style="background:var(--card)" href="' + ORDER + '" target="_blank" rel="noopener">' + t('buy') + '<small>' + t('buyS') + '</small></a>' + tests();
      }
      return m + L + '<p class="s">' + t('intro') + '</p>' + (o.items || []).map(card).join('') + tests();
    }
    function tests() { return o.test ? '<details ' + (view.dt ? 'open' : '') + '><summary>' + t('test') + '</summary><p class="s">' + t('testS') + '</p><div class="g">' + o.test.map(function (x, n) { return '<button class="b" data-x="test:' + n + '">' + esc(x.t[lang()] || x.t.en) + '</button>'; }).join('') + '</div></details>' : ''; }
    function paint() {
      if (!dlg || !dlg.open || !view) return;
      var h = bal(), k = view.k, mn = root.querySelector('main'), y = mn ? mn.scrollTop : 0, d = root.querySelector('details'), f = root.activeElement && root.activeElement.dataset.x; if (d) view.dt = d.open;
      dlg.setAttribute('aria-label', t(k === 'exchange' ? 'ex' : 'shop'));
      dlg.innerHTML = '<header><div class="top"><div class="w"><span>' + num(st.mrx) + ' mRX</span><span>' + (h.ok ? num(h.rx) : '–') + ' RX</span><span>' + (h.ok ? num(h.gem) : '–') + ' 💎</span></div>' + (window.RXEconomy || (window.RXCloud && window.RXCloud.economy) ? '<button class="r" data-x="how" aria-label="' + t('how') + '">?</button>' : '') + '<button class="r" data-x="close" aria-label="' + t('close') + '">×</button></div>' +
        '<div class="tabs"><button data-x="shop" class="' + (k === 'exchange' ? '' : 'on') + '">' + t('shop') + '</button><button data-x="exchange" class="' + (k === 'exchange' ? 'on' : '') + '">' + t('ex') + '</button></div></header><main tabindex="-1">' + body() + '</main>';
      if (view.y) root.querySelector('main').scrollTop = y; view.y = 1;
      if (f) { var e = root.querySelector('[data-x="' + f + '"]:not([disabled])'); if (e) e.focus({ preventScroll: true }); }
    }
    function go(k, i, keep) { if (!keep) msg = ''; view = { k: k, i: i || null, dt: view && view.dt }; paint(); }
    function act(e) {
      if (e.target === dlg) return close();
      var b = e.composedPath().filter(function (n) { return n.dataset && n.dataset.x; })[0]; if (!b || b.disabled) return;
      var a = b.dataset.x.split(':'), k = a[0], v = a[1];
      if (k === 'close') close();
      else if (k === 'shop' || k === 'exchange') { sound('tap'); go(k); }
      else if (k === 'ask') { sound('tap'); go(bal().gem < items[v].gem ? 'few' : 'ask', items[v]); }
      else if (k === 'pay') lock(function () { pay(view.i); });
      else if (k === 'rx') lock(function () { toRx(+v); });
      else if (k === 'gem') lock(function () { toGem(+v); });
      else if (k === 'tog') { st.off[v] = !st.off[v]; sound('tap'); changed(); }
      else if (k === 'how') { var p = { lang: lang() === 'sl' ? 'sl' : 'en' }; if (window.RXEconomy) window.RXEconomy.open(p); else window.RXCloud.economy(p); }
      else if (k === 'test') { msg = ''; o.test[+v].run(api); changed(); }
    }
    function close() { if (dlg && dlg.open) dlg.close(); }
    function open(k) {
      if (!host) {
        host = document.createElement('div'); host.id = 'rx-shop-host'; root = host.attachShadow({ mode: 'open' });
        var th = Object.assign({}, TH, o.theme), s = Object.keys(th).map(function (q) { return '--' + q + ':' + th[q]; }).join(';');
        root.innerHTML = '<style>' + CSS + ':host{' + s + '}</style><dialog></dialog>'; dlg = root.querySelector('dialog');
        dlg.addEventListener('click', act); dlg.addEventListener('close', function () { view = null; msg = ''; if (o.onClose) o.onClose(); });
        document.body.appendChild(host);
      }
      load(); if (!dlg.open) dlg.showModal(); dlg.style.outline = 'none';
      var i = items[k]; if (i && !(i.once && has(k)) && (!i.ready || i.ready() === true) && bal().ok) go(bal().gem < i.gem ? 'few' : 'ask', i); else go(k === 'exchange' ? k : 'shop');
    }
    if (wallet()) watch(); else if (o.preload !== false) setTimeout(load, 4000);   // po zagonu igre, da je ta hiter
    live[o.key] = function (c) { join(st, c); save(); };
    var api = { open: open, close: close, earn: earn, has: has, active: active, big: big, balance: bal, state: function () { return JSON.parse(JSON.stringify(st)); }, _test: function (d) { Object.keys(d).forEach(function (k) { st[k] = d[k]; }); save(); } };
    return api;
  }
  window.RXShop = { init: init, cloudSeen: cloudSeen, cloudJoin: cloudJoin, version: '1.0' };
})();
