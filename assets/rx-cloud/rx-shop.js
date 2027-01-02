/*!
 * RAXDEV · rx-shop.js — ENA trgovina, menjalnica in poraba 💎 za vse igre in aplikacije.
 * Igra poda samo: ključ za shranjevanje, jezik in seznam ponudb. Tečaji, okna, varovalke in besedila so tukaj.
 *
 *   var SHOP = RXShop.init({
 *     app: 'avtoplac', key: 'avtoplac_rx1', lang: function () { return 'sl'; },
 *     theme: { acc: '#1fa971' }, onChange: draw, sound: function (vrsta) {},
 *     items: [{ id, gem: 50,   // 💎 ali RX: velja seznam CENE spodaj oziroma tabela na strežniku
 *                icon: '<svg…>', once: true, days: 7, toggle: true,
 *               t: { sl: ['Ime', 'Opis'], en: […], hr: […] },
 *               wait: { sl: 'jutri', … },            // za enkratne pospeške namesto days
 *               ready: function () { return true },   // ali besedilo, zakaj zdaj še ne
 *               give: function () {} }]
 *   });
 * Ponudba z once je trajna: kupljena se strogo shrani v Google račun in ostane za vedno. Zato mora imeti vrstico v tabeli
 * rx_shop_items (app, item = id, gems = gem) v projektu raxdev. Ponudba brez once je enkratna poraba: tudi ta potrebuje vrstico,
 * s spend = true. Strežnik jo odšteje v enem koraku (rx_spend); če povezava pade, se isti nakup nikoli ne plača dvakrat.
 * give() mora stanje igre takoj shraniti.
 * mrx: function () { return … } za igro, kjer mRX vodi strežnik (izvoz, rx_wagon): menjalnica jih samo pokaže.
 * noBuy: true skrije gumb »Kupi diamante« (aplikacije za mladoletne), menjalnica ostane.
 *   SHOP.earn(40)  SHOP.has('id')  SHOP.open('id' | 'exchange')  SHOP.big('dosezek')  SHOP.state()
 */
(function () {
  'use strict';
  if (window.RXShop) return;
  var MPR = 1000, RX_DAY = 2500, MRX_HOUR = 3000, MRX_DAY = 20000, FORGE = [[100, 1], [500, 5], [1000, 10]], WALLET = 'https://raxdevlab.com/assets/rx-cloud/rx-wallet.js', ORDER = 'https://raxdevlab.com/#kontakt';
  /* CENE vseh iger: pozitivno število = 💎, negativno = RX. Enake morajo biti v tabeli rx_shop_items; ob odprtju trgovine jih potrdi še strežnik.
     Cena tukaj velja pred poljem gem v igri. Nov izdelek: vrstica tukaj in v tabeli. */
  var CENE = {
    'alpinewood': { dolga_noc: -300, faza: -100, gozd_zlat: 300, izmena: -200, izmena_16: 150, krmil_3: 50, orel: 300, praznik: 30, tema_oreh: 20, vlak_les: 30, zaga_zlata: 50 },
    'adriaticskipper': { albatros: 90, aurora: 40, barka: -300, blisk: 30, delfin: 80, gumenjak: -100, kalipso: -600, kamen: -500, korzar: 110, kraljica: 150, lastovka: -200, levanda: 25, neptun: 60, netopir: 60, nevera: -600, odisej: -800, orka: -400, ostro: 30, perla: 90, ribic: -150, severnica: 120, sirena: -400, strela: -300, tramontana: 20, trizob: 110, volk: 70 },
    'avtoplac': { dirka: -100, drazba: -200, garaza: -300, kameleon: 60, kupec: -200, merilnik: 100, mesto: 150, oglasi: -100, pregled: -100, tabla: 50 },
    'breath': { aur: 100, dih: 150, grow: -100, gull: 50, p1: 30, p2: 30, p3: 30, p4: 30, p5: 30 },
    'cubeinfinity': { kristal: 30, neon: -300, orodja: -100, resi: -100, smaragd: -200, zlato: 50 },
    'botevolve': { karbon: 30, nacrti: -100, neon: -300, turbo: -100, zlato: 50 },
    'skizvon': { hitro: -100, prsic: -100, termos: 30, oprema: 50, ekipa: 100, karte_3: 1, karte_10: 3, karte_40: 10, karte_100: 20 },
    'vaultok': { letno_porocilo: -200, sklopi: 50, trezor2: 80, vrata_oreh: 15, vrata_polnoc: 30, vrata_zlata: 100 },
    'chefdice': { velika_kuhinja: 40, resi_niz: -100, zlata_kuhinja: 50, zlate_kocke: 30 },
    'kolaps': { burek: 40, najdba: -100, preskok: -100, retro: 30, tabla: 50, vijaki: -100, zlat: 80 },
    'life-path': { toplice: -100, zlat_metuljcek: 30, zlata_krona: 50 },
    'looloot': { diamantna_krona: 60, dvojni_kovanci: -100, neon_obroba: 40 },
    'game11v1': { pomocnik: -100, zametna_miza: 40, zlat_okvir: 30, zlat_prah: 50, zlata_kaca: 30, zlate_karte: 40, zvezdna_miza: 50 },
    'puzzlestudio': { pomocnik: -100, zametna_miza: 40, zlat_okvir: 30, zlat_prah: 50 },
    'rakagame': { kljuc: 1, resi_niz: -100, trije_kljuci: 3 },
    'ratescape': { kronica: 40, zlata_miza: 50, zlate_kocke: 30 },
    'ratescape-academy': { ocala: 30, resi_niz: -100, smaragdna_tema: 40 },
    'rxhq': { badge_ceo_month: 250, badge_chain_master: -700, badge_hq_builder: -300, badge_rax_visionary: 120, booster_full_energy: -300, booster_rx_2x_30m: -200, perm_mult_x2: 180, perm_mult_x5: 450, prompts_auto_pack: -1800, prompts_dev_pack: -400, prompts_growth_pack: -900, save_slot_2: -600, save_slot_3: -1500, skin_cyber_neon: -1000, skin_diamond_apex: 350, skin_gold_founder: 150, skin_obsidian_stealth: -1600, theme_cyber_cobalt: -1200, theme_emerald_matrix: -800, theme_oled_black: -400 },
    'seapalace': { barka: 100, barve: -500, baterija: 30, mesto: 50, vrvica: 30 },
    'skitriglave': { gamsja_celada: 150, nova_zivljenja: 3, smuci_led: 20, smuci_prsic: 20 },
    'sproxi': { golden_can: 80, instant_harvest: -100, plot4: 40, plot5: 60, royal_aurora: 120, weather_studio: 50, mala_kosarica: -100, piknik_kosara: -200, kresnicka: 1, tri_kresnicke: 3 }
  };
  var T = {
    sl: { owed: 'Plačano je. Dobiš takoj, ko bo v igri mogoče.', signU: 'RX in diamanti so shranjeni v tvojem Google računu. Prijavi se, da jih lahko uporabiš.', signT: 'Najprej se prijavi', sign: 'Nakup se shrani v tvoj Google račun in ostane tvoj za vedno, na vseh napravah.', signB: 'Prijava z Google', saving: 'Shranjujem v tvoj račun …', keep: 'Shrani se v tvoj Google račun, za vedno.', later: 'Denarnica se še usklajuje. Poskusi čez trenutek.', unsure: 'Nakup ni potrjen. Preveri povezavo in poskusi znova, dvakrat ne plačaš nikoli.', shop: 'Trgovina', ex: 'Menjalnica', close: 'Zapri', how: 'Kako deluje?', wait: 'Počakaj', use: 'Uporabi {n} 💎', free: 'brezplačno čez {d} igranja', mine: 'Tvoje', on: 'Vklopljeno', off: 'Izklopljeno',
      intro: 'Vse dobiš tudi brez diamantov. Z njimi je samo hitreje.', load: 'Denarnica se nalaga. Igra med tem deluje normalno.',
      askT: 'Uporabim {n} 💎?', left: 'Ostane ti {n} 💎.', yes: 'Da, uporabi {n} 💎', no: 'Ne, počakam', fewR: 'Premalo RX', fewT: 'Premalo diamantov', few: 'Potrebuješ {n} 💎, imaš jih {h}.',
      buy: 'Kupi diamante', buyS: 'Nakup po naročilu, odgovorimo v 24 urah', toEx: 'Zamenjaj RX za diamante', x1: 'mRX v RX', x1s: '1.000 mRX = 1 RX', x2: 'RX v diamante', x2s: 'Nazaj jih zamenjaš v RX Portalu.',
      next: 'Do naslednjega RX še {n} mRX', today: 'Danes lahko zamenjaš še {n} RX', all: 'Vse ({n})', got: 'Zamenjano: +{n}', done: 'Tvoje je!', fail: 'Ni uspelo. Nič ti nismo odšteli.', auto: 'V tej igri se 1.000 mRX samo spremeni v 1 RX.', big: 'Velik dosežek: +10 💎!', test: 'Testna denarnica', testS: 'Samo za ta preizkus. Tvoji pravi RX in 💎 se ne spremenijo.' },
    hr: { owed: 'Plaćeno je. Dobivaš čim bude moguće u igri.', signU: 'RX i dijamanti su spremljeni u tvom Google računu. Prijavi se da ih možeš koristiti.', signT: 'Prvo se prijavi', sign: 'Kupnja se sprema u tvoj Google račun i ostaje tvoja zauvijek, na svim uređajima.', signB: 'Prijava s Googleom', saving: 'Spremam u tvoj račun …', keep: 'Sprema se u tvoj Google račun, zauvijek.', later: 'Novčanik se još usklađuje. Pokušaj za trenutak.', unsure: 'Kupnja nije potvrđena. Provjeri vezu i pokušaj ponovno, dvaput ne plaćaš nikad.', shop: 'Trgovina', ex: 'Mjenjačnica', close: 'Zatvori', how: 'Kako radi?', wait: 'Pričekaj', use: 'Iskoristi {n} 💎', free: 'besplatno za {d} igranja', mine: 'Tvoje', on: 'Uključeno', off: 'Isključeno',
      intro: 'Sve dobivaš i bez dijamanata. S njima je samo brže.', load: 'Novčanik se učitava. Igra u međuvremenu radi normalno.',
      askT: 'Iskoristiti {n} 💎?', left: 'Ostaje ti {n} 💎.', yes: 'Da, iskoristi {n} 💎', no: 'Ne, pričekat ću', fewR: 'Premalo RX', fewT: 'Premalo dijamanata', few: 'Trebaš {n} 💎, imaš ih {h}.',
      buy: 'Kupi dijamante', buyS: 'Kupnja po narudžbi, odgovaramo u 24 sata', toEx: 'Zamijeni RX za 💎', x1: 'mRX u RX', x1s: '1.000 mRX = 1 RX', x2: 'RX u 💎', x2s: 'Natrag ih mijenjaš u RX Portalu.',
      next: 'Do sljedećeg RX još {n} mRX', today: 'Danas možeš zamijeniti još {n} RX', all: 'Sve ({n})', got: 'Zamijenjeno: +{n}', done: 'Tvoje je!', fail: 'Nije uspjelo. Ništa ti nismo oduzeli.', auto: 'U ovoj igri se 1.000 mRX samo pretvori u 1 RX.', big: 'Veliko postignuće: +10 💎!', test: 'Testni novčanik', testS: 'Samo za ovaj test. Tvoji pravi RX i 💎 se ne mijenjaju.' },
    en: { owed: 'It’s paid. You’ll get it as soon as the game allows.', signU: 'RX and diamonds are kept in your Google account. Sign in to use them.', signT: 'Sign in first', sign: 'The purchase is saved to your Google account and stays yours for good, on every device.', signB: 'Sign in with Google', saving: 'Saving to your account …', keep: 'Saved to your Google account, for good.', later: 'The wallet is still syncing. Try again in a moment.', unsure: 'The purchase isn’t confirmed. Check the connection and try again, you never pay twice.', shop: 'Shop', ex: 'Exchange', close: 'Close', how: 'How does it work?', wait: 'Wait', use: 'Use {n} 💎', free: 'free after {d} of play', mine: 'Yours', on: 'On', off: 'Off',
      intro: 'You can get everything without diamonds. They only make it faster.', load: 'The wallet is loading. The game works normally meanwhile.',
      askT: 'Use {n} 💎?', left: 'You’ll have {n} 💎 left.', yes: 'Yes, use {n} 💎', no: 'No, I’ll wait', fewR: 'Not enough RX', fewT: 'Not enough diamonds', few: 'You need {n} 💎 and have {h}.',
      buy: 'Buy diamonds', buyS: 'Purchase by order, we reply within 24 hours', toEx: 'Exchange RX for diamonds', x1: 'mRX to RX', x1s: '1,000 mRX = 1 RX', x2: 'RX to diamonds', x2s: 'You can exchange them back in RX Portal.',
      next: '{n} mRX to your next RX', today: 'You can exchange {n} more RX today', all: 'All ({n})', got: 'Exchanged: +{n}', done: 'It’s yours!', fail: 'That didn’t work. Nothing was taken.', auto: 'In this game 1,000 mRX turn into 1 RX by themselves.', big: 'Big achievement: +10 💎!', test: 'Test wallet', testS: 'Only for this trial. Your real RX and 💎 don’t change.' }
  };
  var CSS = ':host{all:initial}*{box-sizing:border-box;min-width:0}' +
    'dialog{width:min(480px,100vw);max-width:none;max-height:min(720px,92dvh);margin:auto;padding:0;border:0;border-radius:26px;background:var(--bg);color:var(--ink);font:600 16px/1.35 var(--font);box-shadow:0 24px 70px #0007;overflow:hidden}' +
    'dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#0008}' +
    '@media(max-width:560px){dialog{margin:auto auto 0;border-radius:26px 26px 0 0}}' +
    '@media(prefers-reduced-motion:no-preference){dialog[open]{animation:u .26s cubic-bezier(.2,.9,.3,1)}@keyframes u{from{transform:translateY(40px);opacity:0}}}' +
    'button,a{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button{border:0;background:none;padding:0}' +
    ':focus-visible{outline:3px solid var(--acc);outline-offset:2px}' +
    'header{padding:14px 14px 12px;background:var(--head);display:grid;gap:10px}.top{display:flex;align-items:center;gap:8px}' +
    '.w{flex:1;display:flex;gap:6px;font-weight:800;font-variant-numeric:tabular-nums}.w>span{padding:7px 10px;border-radius:14px;background:var(--card);white-space:nowrap;font-size:15px}' +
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

  /* Znaki mRX, RX in 💎 so v rx-znaki.js. Dokler se ne naložijo, ostane besedilo. */
  function Z(s) { return window.RXZnaki ? window.RXZnaki.html(s) : s; }
  (function () { if (window.RXZnaki || document.querySelector('script[src*="rx-znaki.js"]')) return; var z = document.createElement('script'); z.src = 'https://raxdevlab.com/assets/rx-cloud/rx-znaki.js'; z.async = true; document.head.appendChild(z); })();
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
    var st = { mrx: 0, own: {}, off: {}, days: 0, day: '', rxD: '', rxN: 0, hr: 0, hrT: 0, dy: '', dyN: 0, big: {} };
    var items = {}, host = null, root, dlg, view = null, msg = '', busy = false, unsub = null, asked = false, was = '';
    (o.items || []).forEach(function (i) { items[i.id] = i; });
    var srv = !o.walletSrc && !o.test && o.app ? window.RXShop.app(o.app) : null;   // preizkusna denarnica nikoli ne kliče strežnika
    if (srv) srv.onChange(function () { changed(); payBig(); });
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
    /* cena: { n, rx } po strežniku, sicer po seznamu CENE, sicer po polju gem v igri */
    var srvP = null, tab = CENE[o.app] || {};
    function cost(i) { var p = srvP && srvP[i.id], c = tab[i.id]; if (p) return p.rx > 0 ? { n: p.rx, rx: true } : { n: p.gems, rx: false }; return c ? { n: Math.abs(c), rx: c < 0 } : { n: i.gem, rx: false }; }
    function enough(i) { var c = cost(i), h = bal(); return (c.rx ? h.rx : h.gem) >= c.n; }
    function tc(k, i, h) { var c = cost(i), have = c.rx ? h.rx : h.gem, s = t(k, { n: num(k === 'left' ? Math.max(0, have - c.n) : c.n), h: num(have) }); return c.rx ? s.split('💎').join('RX') : s; }
    function freshPrices() { if (srv && !srvP) srv.prices().then(function (p) { srvP = p; if (dlg && dlg.open) paint(); }, function () { /* velja seznam */ }); }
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
      if (st.dy !== today()) { st.dy = today(); st.dyN = 0; }
      if (n > 0 && window.RXCloud && window.RXCloud.progress) window.RXCloud.progress();   // pravi napredek: minute štejejo tudi po dveh urah
      n = Math.max(0, Math.min(Math.round(n), MRX_HOUR - st.hr, MRX_DAY - st.dyN)); if (!n) return 0;
      st.hr += n; st.dyN += n; st.mrx += n; save(); return n;
    }
    function big(id) { if (st.big[id]) return; st.big[id] = 1; save(); payBig(); }   // 1 = čaka na denarnico, 2 = izplačano
    var paying = false;
    function payBig() {   // znesek določi strežnik (rx_reward), vsak dosežek se izplača enkrat na račun; gost ga dobi ob prijavi
      var k = Object.keys(st.big).filter(function (x) { return st.big[x] === 1; })[0]; if (!k || paying) return;
      if (!srv) { var b = wallet(); if (b) { st.big[k] = 2; save(); b.addDelta({ raxDiamonds: 10 }); if (o.toast) o.toast(t('big')); } return; }
      if (!window.RXShop.signedIn()) return;
      paying = true; srv.reward(k).then(function (r) {
        paying = false; if (r !== 'given' && r !== 'already') return;
        st.big[k] = 2; save(); if (r === 'given' && o.toast) o.toast(t('big')); changed(); payBig();
      });
    }

    /* ---------- ponudbe ---------- */
    function has(id) { var i = items[id]; return !!(st.own[id] || (srv && srv.owned(id)) || (i && i.once && i.days && st.days >= i.days)); }
    function active(id) { return has(id) && !st.off[id]; }
    function lock(f) { if (busy) return; busy = true; try { f(); } finally { setTimeout(function () { busy = false; }, 500); } }
    function pay(i) {   // ena pot za vsak nakup: preveri, odštej, podeli, shrani; ob napaki vrni
      var b = wallet(), h = bal(); if (!b) return;
      if (i.once && has(i.id)) return go('shop');
      if (i.ready && i.ready() !== true) return go('shop');
      if (srv) return i.once ? buy(i) : use(i);   // spodnja pot je samo za preizkusno denarnico
      var c = cost(i), d = c.rx ? { rxCoins: -c.n } : { raxDiamonds: -c.n }, u = c.rx ? { rxCoins: c.n } : { raxDiamonds: c.n };
      if (!enough(i)) return go('few', i);
      b.addDelta(d);
      if ((c.rx ? bal().rx : bal().gem) !== (c.rx ? h.rx : h.gem) - c.n) { msg = t('fail'); return go('shop', null, 1); }
      try { if (i.once) st.own[i.id] = 1; if (i.give) i.give(); if (!save()) throw 0; }
      catch (e) { delete st.own[i.id]; b.addDelta(u); msg = t('fail'); return go('shop', null, 1); }
      sound('win'); msg = t('done'); go('done', i, 1); changed();
    }
    function won(i) { try { if (i.give) i.give(); } catch (e) { /* lastništvo je že zapisano, igra ga prebere ob naslednjem zagonu */ } sound('win'); msg = t('done'); go('done', i, 1); changed(); }
    function buy(i) {   // trajni nakup: plačilo in lastništvo zapiše strežnik v enem koraku
      if (!window.RXShop.signedIn()) return go('sign', i);
      go('wait', i); srv.buy(i.id).then(function (r) {
        if (r === 'bought' || r === 'owned') return won(i);
        if (r === 'insufficient') return go('few', i); if (r === 'signin') return go('sign', i);
        msg = t(r === 'busy' ? 'later' : r === 'error' ? 'unsure' : 'fail'); go('shop', null, 1); if (r === 'unknown') console.warn('RXShop: v rx_shop_items ni izdelka', o.app, i.id);
      });
    }
    /* Enkratna poraba. Oznaka nakupa ostane na napravi, dokler igralec stvari ne dobi: po prekinitvi zato vemo, ali je plačano. */
    var USE = o.key + '_use';
    function owed() { var p = parse(localStorage.getItem(USE)), u = window.RXShop.uid(); return p && u && p.uid === u && items[p.id] ? p : null; }
    function owe(p) { try { if (p) localStorage.setItem(USE, JSON.stringify(p)); else localStorage.removeItem(USE); return true; } catch (e) { return false; } }
    function hand(i) {   // plačano: podeli in šele nato pozabi oznako
      try { if (i.ready && i.ready() !== true) throw 0; if (i.give) i.give(); } catch (e) { msg = t('owed'); return go('shop', null, 1); }
      owe(null); sound('win'); msg = t('done'); go('done', i, 1); changed();
    }
    function use(i) {
      if (!window.RXShop.signedIn()) return go('sign', i);
      var p = owed(); if (p && p.id !== i.id) return settle();
      p = p || { id: i.id, ref: window.RXShop.ref(), uid: window.RXShop.uid() };
      if (!owe(p)) { msg = t('fail'); return go('shop', null, 1); }
      go('wait', i); srv.spend(i.id, p.ref).then(function (r) {
        if (r === 'spent') return hand(i);
        if (r !== 'error') owe(null);   // strežnik je zavrnil ali zahteva ni bila poslana
        if (r === 'insufficient') return go('few', i); if (r === 'signin') return go('sign', i);
        msg = t(r === 'busy' ? 'later' : r === 'error' ? 'unsure' : 'fail'); go('shop', null, 1); if (r === 'unknown') console.warn('RXShop: v rx_shop_items ni izdelka (spend)', o.app, i.id);
      });
    }
    function settle() {   // prekinjen nakup: strežnik samo pove, ali je bil plačan
      var p = srv && owed(); if (!p) return; var i = items[p.id]; if (i.ready && i.ready() !== true) return;
      go('wait', i); srv.spend(p.id, p.ref, true).then(function (r) {
        if (r === 'spent') return hand(i);
        if (r === 'none') owe(null); else msg = t('later'); go('shop', null, 1);
      });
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
        '<button class="b a" data-x="ask:' + i.id + '" ' + (ok && r === true ? '' : 'disabled') + '>' + tc('use', i, bal()) + '</button></div>' + (r !== true ? '<p class="s" style="grid-column:1/-1">' + esc(r) + '</p>' : '');
      return '<div class="c"><div class="i">' + i.icon + '</div><div><h3>' + esc(tx(i, 0)) + '</h3><p class="s">' + esc(tx(i, 1)) + '</p></div>' + foot + '</div>';
    }
    function body() {
      var k = view.k, i = view.i, h = bal(), m = msg ? '<div class="m" role="status">' + esc(msg) + '</div>' : '', L = h.ok ? '' : '<p class="s">' + t('load') + '</p>';
      if (k === 'ask') return '<div class="big"><div class="i">' + i.icon + '</div><h2>' + tc('askT', i, h) + '</h2><p><b>' + esc(tx(i, 0)) + '</b>. ' + esc(tx(i, 1)) + '</p><p class="s">' + tc('left', i, h) + (srv && i.once ? ' ' + t('keep') : '') + '</p></div><button class="b a" data-x="pay">' + tc('yes', i, h) + '</button><button class="b" data-x="shop">' + t('no') + '</button>';
      if (k === 'few') return '<div class="big"><div class="i">' + i.icon + '</div><h2>' + t(cost(i).rx ? 'fewR' : 'fewT') + '</h2><p>' + tc('few', i, h) + '</p></div><button class="b a" data-x="exchange">' + t('ex') + '<small>mRX → RX → 💎</small></button>' + (o.noBuy ? '' : '<a class="b" href="' + ORDER + '" target="_blank" rel="noopener">' + t('buy') + '<small>' + t('buyS') + '</small></a>') + '<button class="b" data-x="shop">' + t('wait') + '</button>';
      if (k === 'sign') return '<div class="big"><div class="i">' + i.icon + '</div><h2>' + t('signT') + '</h2><p>' + t(i.once ? 'sign' : 'signU') + '</p></div><button class="b a" data-x="sign">' + t('signB') + '</button><button class="b" data-x="shop">' + t('wait') + '</button>';
      if (k === 'wait') return '<div class="big"><div class="i">' + i.icon + '</div><h2 role="status">' + t('saving') + '</h2></div>';
      if (k === 'done') return '<div class="big"><div class="i">' + i.icon + '</div><h2>' + t('done') + '</h2><p>' + esc(tx(i, 0)) + '</p></div><button class="b a" data-x="close">OK</button>';
      if (k === 'exchange') {
        var max = Math.min(Math.floor(st.mrx / MPR), rxLeft()), dis = function (n) { return h.ok && n >= 1 && n <= max ? '' : 'disabled'; }, rest = st.mrx % MPR;
        if (o.mrx) { rest = Math.max(0, o.mrx() || 0) % MPR; dis = function () { return 'disabled'; }; }   // mRX vodi strežnik in jih v RX spremeni sam
        return m + L + '<div class="x"><div class="hd"><h3>' + t('x1') + '</h3><span class="s">' + t('x1s') + '</span></div><div class="bar"><i style="width:' + rest / MPR * 100 + '%"></i></div><p class="s">' + t('next', { n: num(MPR - rest) }) + '. ' + (rxLeft() < 100 ? t('today', { n: rxLeft() }) + '.' : '') + '</p>' + (o.mrx ? '<p>' + t('auto') + '</p>' : '') + '<div class="three"' + (o.mrx ? ' hidden style="display:none"' : '') + '>' +
          [1, 10].map(function (n) { return '<button class="b a" data-x="rx:' + n + '" ' + dis(n) + '>+' + num(n) + ' RX</button>'; }).join('') + '<button class="b a" data-x="rx:' + max + '" ' + dis(max) + '>' + t('all', { n: num(max) }) + '</button></div></div>' +
          '<div class="x"><div class="hd"><h3>' + t('x2') + '</h3><span class="s">' + t('x2s') + '</span></div><div class="three">' + FORGE.map(function (f, n) { return '<button class="b a" data-x="gem:' + n + '" ' + (h.ok && h.rx >= f[0] ? '' : 'disabled') + '>+' + f[1] + ' 💎<small>' + num(f[0]) + ' RX</small></button>'; }).join('') + '</div></div>' +
          (o.noBuy ? '' : '<a class="b" style="background:var(--card)" href="' + ORDER + '" target="_blank" rel="noopener">' + t('buy') + '<small>' + t('buyS') + '</small></a>') + tests();
      }
      return m + L + '<p class="s">' + t('intro') + '</p>' + (o.items || []).map(card).join('') + tests();
    }
    function tests() { return o.test ? '<details ' + (view.dt ? 'open' : '') + '><summary>' + t('test') + '</summary><p class="s">' + t('testS') + '</p><div class="g">' + o.test.map(function (x, n) { return '<button class="b" data-x="test:' + n + '">' + esc(x.t[lang()] || x.t.en) + '</button>'; }).join('') + '</div></details>' : ''; }
    function paint() {
      if (!dlg || !dlg.open || !view) return;
      var h = bal(), k = view.k, mn = root.querySelector('main'), y = mn ? mn.scrollTop : 0, d = root.querySelector('details'), f = root.activeElement && root.activeElement.dataset.x; if (d) view.dt = d.open;
      dlg.setAttribute('aria-label', t(k === 'exchange' ? 'ex' : 'shop'));
      dlg.innerHTML = Z('<header><div class="top"><div class="w"><span>' + num(st.mrx) + ' mRX</span><span>' + (h.ok ? num(h.rx) : '–') + ' RX</span><span>' + (h.ok ? num(h.gem) : '–') + ' 💎</span></div>' + (window.RXEconomy || (window.RXCloud && window.RXCloud.economy) ? '<button class="r" data-x="how" aria-label="' + t('how') + '">?</button>' : '') + '<button class="r" data-x="close" aria-label="' + t('close') + '">×</button></div>' +
        '<div class="tabs"><button data-x="shop" class="' + (k === 'exchange' ? '' : 'on') + '">' + t('shop') + '</button><button data-x="exchange" class="' + (k === 'exchange' ? 'on' : '') + '">' + t('ex') + '</button></div></header><main tabindex="-1">' + body() + '</main>');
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
      else if (k === 'ask') { sound('tap'); go(!enough(items[v]) ? 'few' : 'ask', items[v]); }
      else if (k === 'sign') { if (window.RXCloud) window.RXCloud.signIn(); }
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
        dlg.addEventListener('click', act); window.addEventListener('rx-znaki', paint); dlg.addEventListener('close', function () { view = null; msg = ''; if (o.onClose) o.onClose(); });
        document.body.appendChild(host);
      }
      load(); freshPrices(); if (!dlg.open) dlg.showModal(); dlg.style.outline = 'none';
      var i = items[k]; if (i && !(i.once && has(k)) && (!i.ready || i.ready() === true) && bal().ok) go(!enough(i) ? 'few' : 'ask', i); else go(k === 'exchange' ? k : 'shop');
      settle();
    }
    if (wallet()) watch(); else if (o.preload !== false) setTimeout(load, 4000);   // po zagonu igre, da je ta hiter
    live[o.key] = function (c) { join(st, c); save(); };
    again[o.key] = function () { var c = parse(localStorage.getItem(o.key)); if (!c) return; Object.keys(st).forEach(function (k) { if (typeof c[k] === typeof st[k]) st[k] = c[k]; }); changed(); };
    var api = { open: open, close: close, earn: earn, has: has, active: active, big: big, balance: bal, state: function () { return JSON.parse(JSON.stringify(st)); }, _test: function (d) { Object.keys(d).forEach(function (k) { st[k] = d[k]; }); save(); } };
    window.RX_PORTAL = { mrx: function () { return o.mrx ? o.mrx() : st.mrx; }, exchange: function () { open('exchange'); }, shop: function () { open('shop'); }, rxLeft: function () { return wallet() ? rxLeft() : null; },
      toRx: function (n) { var a = st.mrx; toRx(n); return st.mrx < a; }, toGems: function (n) { var b = wallet(); if (!b || !b.recordForge || n < 1 || bal().rx < n * FORGE[0][0]) return false; b.recordForge(n * FORGE[0][0], n); changed(); return true; } };   // okno RX Portal pokaže mRX te igre
    return api;
  }
  /* Igra, ki po prenosu iz oblaka ne osveži strani (svoj onRestore), pokliče reread, da stanje v pomnilniku ne povozi prenesenega. */
  var again = {};
  window.RXShop = { init: init, cloudSeen: cloudSeen, cloudJoin: cloudJoin, reread: function (key) { if (again[key]) again[key](); }, version: '2.0' };
})();

/* ==================== TRAJNI NAKUPI NA STREŽNIKU ====================
   Okno zgoraj jih za ponudbe z once uporabi samo. Igra s svojim oknom jih kliče neposredno:
   var A = RXShop.app('id-igre');  A.owned('izdelek')  await A.buy('izdelek')  await A.prices()  A.onChange(f)
   await RXShop.wallet()  RXShop.balance()  RXShop.earnRx(n)  RXShop.toGems(rx, gems)
   Enkratna poraba (spend = true v rx_shop_items):  if (await A.use('izdelek') === 'spent') { podeli(); shrani(); A.used('izdelek'); }
   use ob 'error' obdrži oznako: naslednji use istega izdelka je zastonj, če je bil prejšnji že plačan. used pokliči šele, ko je stvar podeljena.
   buy vrne: 'bought' | 'owned' | 'insufficient' | 'unknown' | 'signin' | 'busy' | 'error'; use tudi 'limit' (dnevna meja day_max).
   await RXShop.gemsToRx(n)  diamanti nazaj v RX, 1 💎 = 100 RX, vrne 'spent' ob uspehu.
   await RXShop.mrxInfo()    { have, max, left }: mRX iz RXHQ, koliko RX lahko dobiš in koliko dopušča dnevno varovalo.
   await RXShop.mrxToRx(n)   mRX v RX od kjerkoli, vrne 'spent' | 'insufficient' | 'limit' | 'signin' | 'busy' | 'error'.
   Strežnik (rx_buy) v enem koraku preveri ceno iz tabele rx_shop_items, odšteje RX ali 💎 in zapiše lastništvo k Google računu. */
(function () {
  'use strict';
  if (!window.RXShop || window.RXShop.app) return;
  var SB = 'https://aruqrtbptaypfivhpoxe.supabase.co/rest/v1/', KEY = 'sb_publishable_QbsHqY8PkpiXXwkLOk9oWg_0AsbT1Gp';
  var TOKEN = 'sb-aruqrtbptaypfivhpoxe-auth-token', WALLET = 'raxdev_ecosystem_v1', CORE = 'https://raxdevlab.com/assets/rx-cloud/rx-wallet.js';
  var bridge = null, loading = null, buying = false, who = null, apps = {}, subs = [];
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* zasebno okno */ } }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function emit() { subs.forEach(function (f) { try { f(); } catch (e) { /* prezri */ } }); }
  function session() { var t = read(TOKEN), s = t && (t.currentSession || t); return s && s.access_token && s.user ? { uid: s.user.id, at: s.access_token } : null; }

  async function call(path, body) {
    var s = session(), h = { apikey: KEY, 'content-type': 'application/json' }; if (s) h.authorization = 'Bearer ' + s.at;
    var r = await fetch(SB + path, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw new Error('RXShop ' + r.status); return r.json();
  }

  /* Skupna denarnica (RAXDEV_BRIDGE). Naloži se šele na zahtevo. */
  function wallet() {
    if (loading) return loading;
    loading = (async function () {
      if (!window.RAXDEV_BRIDGE) {
        await new Promise(function (ok, no) { var s = document.createElement('script'); s.src = CORE; s.onload = ok; s.onerror = function () { s.remove(); no(new Error('RXShop: script')); }; document.head.appendChild(s); });
        for (var i = 0; i < 40 && !window.RAXDEV_BRIDGE; i++) await wait(250);
      }
      if (!window.RAXDEV_BRIDGE) throw new Error('RXShop: wallet');
      bridge = window.RAXDEV_BRIDGE; bridge.subscribe(function () { if (!buying) emit(); }); await bridge.initAuth(); return bridge;
    })().catch(function (e) { loading = null; throw e; });
    return loading;
  }
  function ready() { return !!(bridge && session() && bridge.getUser() && bridge.getWalletLimits()); }
  function balance() { if (!ready()) return null; var s = bridge.getState(); return { rx: Math.floor(s.rxCoins), gems: Math.floor(s.raxDiamonds), rxLeftToday: bridge.getWalletLimits().rxLeftToday }; }
  /* Denarnica je čista, ko nič več ne čaka na pošiljanje strežniku. */
  function clean() { var s = bridge.getState(), b = s.walletBase, u = session(); return !!(b && u && b.uid === u.uid && !s.walletInflight && !(s.walletForge && s.walletForge.gems) && Math.trunc(s.rxCoins - b.rx) === 0 && s.raxDiamonds === b.gems); }

  /* Ena pot za nakup in porabo: počakaj na čisto denarnico, pokliči strežnik, prevzemi novo stanje. */
  async function trade(send, done) {
    if (!session()) return 'signin'; if (buying) return 'busy'; buying = true;
    try {
      await wallet(); for (var i = 0; i < 60 && !clean(); i++) await wait(200); if (!clean()) return 'busy';
      var job = async function () {
        if (!clean()) return 'busy';
        var uid = session().uid, d = await send().catch(function () { return wait(1200).then(send); });   // ponovitev je varna: že plačano ne stane nič
        if (!d || !d.status) return 'error';
        if (done) done(d, uid);
        /* Novo stanje predamo denarnici tako, kot ga dobi iz drugega zavihka: brez ponovnega odštevanja. */
        var s = bridge.getState(), b = s.walletBase, n = JSON.stringify(Object.assign({}, s, { rxCoins: +d.coins + (s.rxCoins - b.rx), raxDiamonds: +d.gems + (s.raxDiamonds - b.gems), walletBase: { uid: uid, rx: +d.coins, gems: +d.gems }, updatedAt: Date.now() }));
        try { localStorage.setItem(WALLET, n); } catch (e) { /* zasebno okno */ }
        window.dispatchEvent(new StorageEvent('storage', { key: WALLET, newValue: n })); return d.status;
      };
      /* Ista ključavnica kot v denarnici: nakup in njeno pošiljanje se nikoli ne prekrijeta. */
      return await (navigator.locks ? navigator.locks.request('raxdev-wallet', job) : job());
    } catch (e) { return 'error'; } finally { buying = false; emit(); }
  }
  async function buy(app, item) {
    var r = await trade(function () { return call('rpc/rx_buy', { p_app: app, p_item: item }); }, function (d, uid) { if (Array.isArray(d.owned)) write('rx_owned_' + app, { uid: uid, items: d.owned }); });
    return r === 'error' && (await refresh(app)) && owned(app, item) ? 'bought' : r;
  }
  /* Nagrada v 💎 za velik dosežek: vrstica v rx_rewards, enkrat na račun. Vrne 'given' | 'already' | 'early' | 'unknown' | 'signin' | 'busy' | 'error'. */
  function reward(app, key, round) { return trade(function () { return call('rpc/rx_reward', { p_app: app, p_key: key, p_round: round || null }); }); }
  /* Povabljeni prijatelji: stanje in v istem koraku nova denarnica, ko strežnik izplača diamante. */
  function invites(device, seen) { return trade(function () { return call('rpc/rx_povabi_stanje', { p_naprava: device || null }); }, seen); }
  /* Ime igralca za vse igre: prvič brezplačno, zamenjava stane cost diamantov. done dobi cel odgovor strežnika. */
  function name(value, cost, done) { return trade(function () { return call('rpc/rx_ime', { p_ime: value, p_cena: cost || null }); }, done); }
  /* Po dodatku za testerje denarnica prevzame stanje s strežnika. */
  function tester() { return trade(function () { return call('rpc/rx_tester', {}); }); }
  function spend(app, item, ref, check) { return trade(function () { return call('rpc/rx_spend', { p_app: app, p_item: item, p_ref: ref, p_check: !!check }); }); }
  /* Izvoz: poln vagon (tovor) odda igra, šteje in izplača ga samo strežnik (rx_wagon, meje v rx_export_rules). Ista oznaka ref šteje enkrat.
     Brez ref vrne samo stanje. seen(d) dobi odgovor: mrx, rx, hour, per_hour, day, per_day, wait. Vrne 'sent' | 'state' | 'hour' | 'day' | 'fast' | 'unknown' | 'signin' | 'busy' | 'error'. */
  function wagon(app, ref, seen) { return trade(function () { return call('rpc/rx_wagon', { p_app: app, p_ref: ref || null }); }, seen); }
  /* Oznaka nepotrjenega nakupa ostane na napravi, dokler igra ne pokliče used. */
  function marks(app) { return read('rx_use_' + app) || {}; }
  async function use(app, item) {
    var s = session(); if (!s) return 'signin'; if (buying) return 'busy';
    var m = marks(app), k = m[item] && m[item].uid === s.uid ? m[item] : (m[item] = { ref: window.RXShop.ref(), uid: s.uid });
    write('rx_use_' + app, m); if ((marks(app)[item] || {}).ref !== k.ref) return 'busy';   // brez shrambe ne plačujemo
    var r = await spend(app, item, k.ref); if (r !== 'spent' && r !== 'error') used(app, item); return r;
  }
  function used(app, item) { var m = marks(app); delete m[item]; write('rx_use_' + app, m); }
  /* Diamanti nazaj v RX (1 💎 = 100 RX, rx_gems_to_rx). Nepotrjena menjava ostane zapisana in se ponovi z isto oznako, zato se nikoli ne plača dvakrat. */
  async function gemsToRx(n) {
    var s = session(); n = Math.floor(n); if (!s) return 'signin'; if (buying) return 'busy'; if (!(n > 0)) return 'error';
    var m = read('rx_back'); if (!m || m.uid !== s.uid || m.n !== n) { m = { uid: s.uid, n: n, ref: window.RXShop.ref() }; write('rx_back', m); }
    return back(m);
  }
  async function back(m) {
    var r = await trade(function () { return call('rpc/rx_gems_to_rx', { p_gems: m.n, p_ref: m.ref }); });
    if (r !== 'error' && r !== 'busy') try { localStorage.removeItem('rx_back'); } catch (e) { /* zasebno okno */ } return r;
  }

  /* mRX v RX brez obiska RXHQ. mRX so del shranjene igre RXHQ (na napravi in v app_saves), zato jih odštejemo tam, RX pa pripiše
     strežnik (rx_wallet_sync). Vrstni red: najprej odštejemo, potem pripišemo. Oznaka ref je v shranjeni igri (exchangeHistory) in v
     wallet_ledger, zato se nič ne odšteje ali pripiše dvakrat. Prekinjeno menjavo dokonča naslednji klic (rx_mrx_job).
     Odprto igro RXHQ obvesti rx_mrx_out; prevzem novega stanja je v rx-cloud.js (hqOut, hqSeen). */
  var HQ = 'rxhq_igra_v1', JOB = 'rx_mrx_job', MPR = 1000, swapping = false;
  function raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function game(j) { try { var o = JSON.parse(j); return o && o.player ? o : null; } catch (e) { return null; } }
  function marked(o, ref) { return !!(o && (o.player.exchangeHistory || []).some(function (x) { return x && x.id === ref; })); }
  function debit(j, ref, n, plus) {
    var o = game(j); if (!o || marked(o, ref)) return j; var p = o.player;
    p.coins = Math.max(0, (+p.coins || 0) + (plus || 0) - n * MPR); p.totalRxMinted = (+p.totalRxMinted || 0) + n;
    p.exchangeHistory = [{ id: ref, timestamp: Date.now(), kind: 'mrx_to_rx', mRxSpent: n * MPR, rxMinted: n }].concat(p.exchangeHistory || []).slice(0, 20);
    return JSON.stringify(o);
  }
  async function saves(q, body) {
    var s = session(); if (!s) throw new Error('RXShop signin');
    var r = await fetch(SB + 'app_saves?app=eq.rxhq&user_id=eq.' + s.uid + q, { method: body ? 'PATCH' : 'GET', headers: { apikey: KEY, authorization: 'Bearer ' + s.at, 'content-type': 'application/json', prefer: 'return=representation' }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw new Error('RXShop ' + r.status); return r.json();
  }
  /* Katera shranjena igra velja: na tej napravi, če je zadnja pisala v oblak ona, sicer tista v oblaku. */
  async function base() {
    var s = session(), row = (await saves('&select=data,updated_at'))[0] || null, m = read('rx_sync_rxhq') || {}, L = game(raw(HQ)), K = row && row.data && row.data.keys, C = K ? game(K[HQ]) : null;
    var last = !!row && ((m.uid === s.uid && m.cloudAt && Date.parse(m.cloudAt) >= Date.parse(row.updated_at)) || (m.sentUid === s.uid && m.sent && Date.parse(m.sent) === Date.parse(row.updated_at)));
    var here = !!L && (!m.uid || m.uid === s.uid) && (!C || last), g = here ? L : C, pend = Math.max(0, Math.floor(bridge.getState().pendingExternalMrx || 0));
    return { row: row, C: C, L: L, here: here, meta: m, pend: pend, have: (g ? Math.max(0, Math.floor(+g.player.coins || 0)) : 0) + pend };
  }
  function left() { var l = bridge.getWalletLimits(); return l ? l.rxLeftToday : 0; }
  async function mrxInfo() {
    if (!session()) return null; await wallet(); await finish(); var b = await base(), l = left();
    return { have: b.have, left: l, max: ready() ? Math.max(0, Math.min(Math.floor(b.have / MPR), l)) : 0 };
  }
  function onDevice(J, plus, now) {
    var j = raw(HQ), k = debit(j, J.ref, J.n, plus); if (k === j) return;
    localStorage.setItem(HQ, k); if (now) { var m = read('rx_sync_rxhq') || {}; m.cloudAt = now; write('rx_sync_rxhq', m); }
    write('rx_mrx_out', { ref: J.ref, n: J.n, uid: J.uid, at: Date.now() });
  }
  async function credit(J) {
    var got = NaN, r = await trade(async function () { var d = await call('rpc/rx_wallet_sync', { p_ref: J.ref, p_rx: J.n, p_app: 'rxhq' }); if (!d || d.coins == null) return null; got = +d.rx_accepted; return { status: 'spent', coins: d.coins, gems: d.gems }; });
    if (r !== 'spent') return r;
    if (!(got >= J.n)) { try { var q = await call('wallet_ledger?select=rx_earned&user_id=eq.' + J.uid + '&ref=eq.' + encodeURIComponent(J.ref)); got = q[0] ? +q[0].rx_earned : 0; } catch (e) { return 'error'; } }
    if (got < J.n) bridge.addDelta({ mRxCoins: (J.n - got) * MPR }, { fromExternalApp: true });   // česar strežnik zaradi meje ni sprejel, se vrne v mRX
    localStorage.removeItem(JOB); return got > 0 ? 'spent' : 'limit';
  }
  /* Menjava, ki jo je prekinila povezava ali zaprta stran. */
  async function finish() {
    var J = read(JOB), s = session(); if (!J || !s || J.uid !== s.uid || swapping) return 'none'; if (!ready()) return 'busy';
    if (J.step !== 2) { var b = await base(); if (!marked(b.C, J.ref) && !marked(b.L, J.ref)) { localStorage.removeItem(JOB); return 'none'; } if (J.here) onDevice(J, J.plus, b.row && b.row.updated_at); if (J.plus) bridge.consumeExternalRewards(); J.step = 2; write(JOB, J); }
    return credit(J);
  }
  async function swap(n) {
    await wallet(); for (var i = 0; i < 40 && !ready(); i++) await wait(150); if (!ready()) return 'busy';
    var f = await finish(); if (f !== 'none' && f !== 'spent' && f !== 'limit') return f; swapping = true;
    for (var k = 0; k < 3; k++) {
      var s = session(), b = await base(), J = { uid: s.uid, ref: 'mrx:' + window.RXShop.ref(), n: n, step: 1, here: b.here, plus: b.pend }, now = null;
      if (b.have < n * MPR) return 'insufficient'; if (left() < n) return 'limit';
      write(JOB, J); if ((read(JOB) || {}).ref !== J.ref) return 'busy';   // brez shrambe ne menjamo
      if (b.C) {
        var d = Object.assign({}, b.row.data); d.keys = Object.assign({}, d.keys); d.keys[HQ] = debit(d.keys[HQ], J.ref, n, b.pend); now = new Date().toISOString();
        if (!(await saves('&select=updated_at&updated_at=eq.' + encodeURIComponent(b.row.updated_at), { data: d, updated_at: now })).length) { localStorage.removeItem(JOB); continue; }   // igra je medtem shranila novo stanje: preberemo še enkrat
      }
      if (b.here) onDevice(J, b.pend, now);
      if (b.pend) bridge.consumeExternalRewards();
      if (!b.C && !b.here && b.have > n * MPR) bridge.addDelta({ mRxCoins: b.have - n * MPR }, { fromExternalApp: true });
      bridge.updateWallet({ mRxCoins: b.have - n * MPR }); J.step = 2; write(JOB, J); return credit(J);
    }
    return 'busy';
  }
  async function mrxToRx(n) {
    n = Math.floor(n); if (!session()) return 'signin'; if (!(n > 0)) return 'error'; if (swapping || buying) return 'busy';
    var job = async function () { try { return await swap(n); } catch (e) { return 'error'; } finally { swapping = false; } };
    return navigator.locks ? navigator.locks.request('raxdev-mrx', job) : job();
  }
  function owned(app, item) { var c = read('rx_owned_' + app), s = session(); return !!(c && s && c.uid === s.uid && Array.isArray(c.items) && c.items.indexOf(item) > -1); }
  async function refresh(app) {
    var s = session(); if (!s) return false;
    try { var d = await call('rx_owned?select=item&app=eq.' + encodeURIComponent(app)); if (!Array.isArray(d)) return false; write('rx_owned_' + app, { uid: s.uid, items: d.map(function (x) { return x.item; }) }); emit(); return true; } catch (e) { return false; }
  }
  function app(id) {
    if (apps[id]) return apps[id];
    var a = apps[id] = {
      owned: function (i) { return owned(id, i); }, buy: function (i) { return buy(id, i); }, spend: function (i, ref, check) { return spend(id, i, ref, check); }, use: function (i) { return use(id, i); }, reward: function (k, n) { return reward(id, k, n); }, used: function (i) { used(id, i); }, wagon: function (ref, seen) { return wagon(id, ref, seen); }, refresh: function () { return refresh(id); }, onChange: function (f) { subs.push(f); },
      prices: async function () { var d = await call('rx_shop_items?select=item,rx,gems&app=eq.' + encodeURIComponent(id)), o = {}; d.forEach(function (x) { o[x.item] = { rx: x.rx, gems: x.gems }; }); return o; }
    };
    if (session()) refresh(id); return a;
  }
  /* Prijava, odjava ali drug račun: nakupi drugega računa se nikoli ne pokažejo. */
  function changed() { var s = session(), u = s && s.uid; if (u === who) return; who = u; if (u) Object.keys(apps).forEach(refresh); emit(); }
  who = (session() || {}).uid || null; if (window.RXCloud) window.RXCloud.onChange(changed);
  window.addEventListener('storage', function (e) { if (e.key === TOKEN) changed(); });

  Object.assign(window.RXShop, {
    invites: invites, tester: tester, name: name,
    gemsToRx: gemsToRx, mrxInfo: mrxInfo, mrxToRx: mrxToRx, app: app, wallet: wallet, ready: ready, balance: balance, signedIn: function () { return !!session(); }, uid: function () { return (session() || {}).uid || null; },
    ref: function () { return window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12); },
    earnRx: function (n) { if (ready() && n > 0) bridge.addDelta({ rxCoins: Math.floor(n) }); },
    toGems: function (rx, gems) { rx = gems * 100; if (!ready() || bridge.getState().rxCoins < rx) return false; bridge.recordForge(rx, gems); return true; }
  });
})();
