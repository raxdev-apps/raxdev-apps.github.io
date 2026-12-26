/*!
 * RAXDEV · rx-economy.js — ENA razlaga ekonomije (mRX · RX · 💎) za vse igre in aplikacije.
 * Tečaje, meje in besedila popravljaj SAMO tukaj.
 *
 * Odpiranje:  RXEconomy.open()  ali kateri koli gumb z atributom data-rx-economy (posreduje rx-cloud.js).
 * Vrstice za posamezno aplikacijo (neobvezno):
 *   window.RX_ECONOMY_APP = { sl: ['mRX zaslužiš s ...', '...'], en: ['...'] };
 */
(function () {
  'use strict';
  if (window.RXEconomy) return;
  var ORDER_URL = 'https://raxdev-apps.github.io/#kontakt';
  var T = {
    sl: {
      title: 'Kako deluje RAXDEV ekonomija', intro: 'Tri valute, ena denarnica za vse RAXDEV igre in aplikacije.', close: 'Zapri',
      cur: [
        ['mRX', 'Delovna valuta', 'Zaslužiš jo z igranjem in uporabo. Velja samo v tej aplikaciji, zanjo kupuješ vsakdanje nadgradnje.'],
        ['RX', 'Redek kovanec', '1.000 mRX = 1 RX. Velja v vseh RAXDEV aplikacijah. Kdor več igra, več zasluži.'],
        ['💎', 'Diamant', 'Najredkejša valuta, velja povsod. 100 RX = 1 💎, v obe smeri. Z njim odkleneš posebne stvari, ki ostanejo tvoje.']
      ],
      app: 'V tej aplikaciji',
      howT: 'Kako do diamantov?',
      how: ['Prva prijava z Google računom: +10 💎.', 'Z igranjem: za dosežke, ligo in Novo mesto v RXHQ.', 'V menjalnici iz RX. Zamenjaš jih lahko tudi nazaj v RX.', 'Z naročilom prek naročilnice RAXDEV.'],
      buyT: 'Moram kupovati?', buy: 'Ne. Osnovna uporaba je brezplačna. Diamanti prihranijo čas ali dodajo nekaj posebnega.',
      actT: 'Več igraš, več zaslužiš', act: 'Prijavljenim štejemo aktivne minute v vseh RAXDEV igrah skupaj. Nagrado vsak dan prevzameš v RXHQ: 10 min 20.000 mRX, 30 min 60.000, 1 h 120.000, 2 h 220.000. Vsaka naslednja ura, v kateri napreduješ, doda 50.000. Vsaka dodatna igra z vsaj 5 minutami doda 10.000 mRX, največ tri na dan.',
      saveT: 'Ali se stanje shrani?', save: 'Prijavi se z Google računom in RX, 💎 ter vse trajne nakupe imaš na vseh napravah. Brez prijave RX in 💎 ostanejo samo na tej napravi.', rules: 'Vsa pravila',
      order: 'Kupi diamante', orderS: 'Nakup po naročilu, odgovorimo v 24 urah.'
    },
    en: {
      title: 'How the RAXDEV economy works', intro: 'Three currencies, one wallet for every RAXDEV game and app.', close: 'Close',
      cur: [
        ['mRX', 'Working currency', 'You earn it by playing and using the app. It works only in this app and pays for everyday upgrades.'],
        ['RX', 'Rare coin', '1,000 mRX = 1 RX. It works in every RAXDEV app. The more you play, the more you earn.'],
        ['💎', 'Diamond', 'The rarest currency, valid everywhere. 100 RX = 1 💎, both ways. Use it to unlock special things that stay yours.']
      ],
      app: 'In this app',
      howT: 'How do I get diamonds?',
      how: ['Your first Google sign-in: +10 💎.', 'By playing: for achievements, the league and the New city in RXHQ.', 'In the exchange, from RX. You can also turn them back into RX.', 'By order, through the RAXDEV order form.'],
      buyT: 'Do I have to buy anything?', buy: 'No. The basics are free. Diamonds save time or add something special.',
      actT: 'Play more, earn more', act: 'When you’re signed in, we count active minutes across all RAXDEV games together. Claim your reward in RXHQ every day: 10 min 20,000 mRX, 30 min 60,000, 1 h 120,000, 2 h 220,000. Every further hour in which you make progress adds 50,000. Each extra game with at least 5 minutes adds 10,000 mRX, up to three a day.',
      saveT: 'Is my balance saved?', save: 'Sign in with Google and your RX, 💎 and permanent purchases are on every device. Without signing in, RX and 💎 stay on this device only.', rules: 'All the rules',
      order: 'Buy diamonds', orderS: 'Purchase by order, we reply within 24 hours.'
    }
  };
  var RATES = [[100, 1], [500, 5], [1000, 10]];
  var CSS = ':host{all:initial}*{box-sizing:border-box}' +
    'dialog{width:min(440px,calc(100vw - 24px));max-height:min(660px,calc(100dvh - 32px));margin:auto;padding:0;border:1px solid rgba(74,222,128,.32);border-radius:20px;background:#0e1310;color:#f3f1ea;font:400 14px/1.5 Inter,"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 28px 70px rgba(0,0,0,.65);overflow:hidden}' +
    'dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:rgba(0,0,0,.62)}' +
    'header{display:flex;align-items:flex-start;gap:12px;padding:16px 12px 12px 18px;border-bottom:1px solid rgba(255,255,255,.09)}' +
    'h2{flex:1;margin:0;font-size:17px;line-height:1.3;font-weight:700}h2 small{display:block;margin-top:3px;font-size:13px;font-weight:400;color:#b4bbb5}' +
    '.x{flex:none;width:44px;height:44px;margin:-6px 0 0;border:0;border-radius:12px;background:transparent;color:#d7dcd8;font-size:24px;line-height:1;cursor:pointer}.x:hover{background:rgba(255,255,255,.09)}' +
    'main{padding:14px 18px 18px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}' +
    '.c{display:grid;grid-template-columns:52px 1fr;gap:12px;align-items:start;padding:11px 12px;margin-bottom:8px;border:1px solid rgba(255,255,255,.09);border-radius:14px;background:rgba(255,255,255,.035)}' +
    '.c b{display:grid;place-items:center;height:40px;border-radius:11px;font-size:14px;background:rgba(74,222,128,.15);color:#6ee79a}.c:nth-of-type(2) b{background:rgba(245,185,81,.16);color:#f7c566}.c:nth-of-type(3) b{background:rgba(125,200,255,.15);font-size:19px}' +
    '.c strong{display:block;font-size:14px}.c p,main>p{margin:1px 0 0;color:#c9cfca}' +
    'h3{margin:16px 0 4px;font-size:14px;font-weight:700}ol,ul{margin:4px 0 0;padding-left:20px;color:#c9cfca}li{margin:2px 0}' +
    '.r{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:9px}.r span{padding:8px 4px;border-radius:11px;text-align:center;background:rgba(255,255,255,.05);font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.app{padding:2px 14px 12px;border:1px solid rgba(74,222,128,.28);border-radius:14px;background:rgba(74,222,128,.06)}.app h3{margin-top:10px}' +
    'a{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:18px;border-radius:12px;background:#4ade80;color:#06210f;font-weight:700;text-decoration:none}a:hover{background:#6ee79a}.n{text-align:center;font-size:12.5px}a.l,a.l:hover{min-height:44px;margin:0;background:none;color:#6ee79a;font-size:14px;text-decoration:underline}' +
    'button:focus-visible,a:focus-visible{outline:2px solid #4ade80;outline-offset:2px}';
  /* Znaki mRX, RX in 💎 so v rx-znaki.js. Dokler se ne naložijo, ostane besedilo. */
  function Z(s) { return window.RXZnaki ? window.RXZnaki.html(s) : s; }
  (function () { if (window.RXZnaki || document.querySelector('script[src*="rx-znaki.js"]')) return; var z = document.createElement('script'); z.src = 'https://raxdev-apps.github.io/assets/rx-cloud/rx-znaki.js'; z.async = true; document.head.appendChild(z); })();
  var host = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lang(l) {
    if (l === 'sl' || l === 'en') return l;
    var h = (document.documentElement.lang || '').toLowerCase();
    if (h) return h.indexOf('sl') === 0 ? 'sl' : 'en';
    try { if (localStorage.getItem('raxdev_lang') === 'en') return 'en'; } catch (e) { /* prezri */ }
    return 'sl';
  }
  function close() { if (host) { host.remove(); host = null; } }
  function open(o) {
    o = o || {};
    close();
    var l = lang(o.lang), t = T[l], src = o.app || window.RX_ECONOMY_APP || {}, lines = src[l] || src.sl || src.en || [];
    var li = function (a) { return a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); };
    host = document.createElement('div');
    host.id = 'rx-economy-host';
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML = Z('<style>' + CSS + '</style><dialog lang="' + l + '" aria-labelledby="t"><header><h2 id="t">' + esc(t.title) + '<small>' + esc(t.intro) + '</small></h2>' +
      '<button type="button" class="x" aria-label="' + esc(t.close) + '">×</button></header><main tabindex="-1">' +
      t.cur.map(function (c) { return '<div class="c"><b aria-hidden="true">' + (window.RXZnaki ? window.RXZnaki.slika(c[0] === '💎' ? 'dia' : c[0].toLowerCase(), 38) : c[0]) + '</b><div><strong>' + (c[0] === '💎' ? '' : c[0] + ' · ') + esc(c[1]) + '</strong><p>' + esc(c[2]) + '</p></div></div>'; }).join('') +
      (lines.length ? '<section class="app"><h3>' + esc(t.app) + '</h3><ul>' + li(lines.slice(0, 6)) + '</ul></section>' : '') +
      '<h3>' + esc(t.actT) + '</h3><p>' + esc(t.act) + '</p>' +
      '<h3>' + esc(t.howT) + '</h3><ol>' + li(t.how) + '</ol><div class="r">' + RATES.map(function (r) { return '<span>' + r[0].toLocaleString(l === 'sl' ? 'sl-SI' : 'en-US', { useGrouping: 'always' }) + ' RX = ' + r[1] + ' 💎</span>'; }).join('') + '</div>' +
      '<h3>' + esc(t.buyT) + '</h3><p>' + esc(t.buy) + '</p><h3>' + esc(t.saveT) + '</h3><p>' + esc(t.save) + '</p>' +
      '<a href="' + ORDER_URL + '" target="_blank" rel="noopener">' + esc(t.order) + '</a><p class="n">' + esc(t.orderS) + '</p><p class="n"><a class="l" href="https://raxdev-apps.github.io/pravice.html#ekonomija" target="_blank" rel="noopener">' + esc(t.rules) + '</a></p></main></dialog>');
    document.body.appendChild(host);
    var d = root.querySelector('dialog');
    // Igra pod oknom ne sme ujeti klikov in tipk (Esc zapre samo to okno).
    ['click', 'pointerdown', 'pointerup', 'mousedown', 'touchstart', 'wheel', 'keydown', 'keyup'].forEach(function (ev) {
      host.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    root.querySelector('.x').onclick = function () { d.close(); };
    d.addEventListener('close', close);
    d.showModal();
  }
  window.RXEconomy = { open: open, close: close };
})();
