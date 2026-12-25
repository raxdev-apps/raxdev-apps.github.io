/*!
 * RAXDEV · rx-offer.js — prijazna ponudba prijave gostu, enaka v vseh igrah.
 * Pokliče jo rx-cloud.js (in RXHQ) ob pravem trenutku: ko gost dobi 💎 ali ima za sabo 10 minut igranja.
 * Nikoli ne prekrije igre in se ne vsiljuje: največ 4-krat na napravo, z vsaj enim dnem (💎) oziroma tremi dnevi (čas) premora.
 */
(function () {
  'use strict';
  if (window.RXOffer) return;
  var KEY = 'rx_save_offer', DAY = 864e5, MAX = 4, el = null, timer = 0;
  var T = {
    sl: { gem: 'Dobil si 💎! Shrani ga.', time: 'Shrani svoj napredek', text: 'Zdaj je samo na tej napravi. S prijavo je na varnem povsod, za prvo prijavo pa dobiš še 10&nbsp;💎.', yes: 'Prijava z Google', no: 'Pozneje', label: 'Shrani napredek' },
    en: { gem: 'You got a 💎! Save it.', time: 'Save your progress', text: 'Right now it’s only on this device. Sign in to keep it safe everywhere, and get 10&nbsp;💎 for your first sign-in.', yes: 'Sign in with Google', no: 'Later', label: 'Save progress' }
  };
  var CSS = ':host{all:initial}*{box-sizing:border-box}section{position:fixed;z-index:2147482990;left:50%;top:max(12px,env(safe-area-inset-top));width:min(420px,calc(100vw - 20px));transform:translateX(-50%);padding:14px 16px;border-radius:20px;border:2px solid #15803d;background:#16201b;color:#f3f7f4;font:500 15px/1.4 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.5)}' +
    '@media(prefers-reduced-motion:no-preference){section{animation:i .3s cubic-bezier(.2,.9,.3,1)}@keyframes i{from{opacity:0;transform:translate(-50%,-24px)}}}' +
    'h2{margin:0 0 4px;font-size:17px;line-height:1.25;font-weight:700}p{margin:0;color:#c4cfc8}div{display:grid;grid-template-columns:1.6fr 1fr;gap:8px;margin-top:12px}' +
    'button{min-height:46px;padding:6px 10px;border:0;border-radius:14px;font:700 15px/1.2 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.y{background:#fff;color:#1d2420}.n{background:#2a3831;color:#e6ede8}button:focus-visible{outline:3px solid #4ade80;outline-offset:2px}';
  /* Znaki mRX, RX in 💎 so v rx-znaki.js. Dokler se ne naložijo, ostane besedilo. */
  function Z(s) { return window.RXZnaki ? window.RXZnaki.html(s) : s; }
  (function () { if (window.RXZnaki || document.querySelector('script[src*="rx-znaki.js"]')) return; var z = document.createElement('script'); z.src = 'https://raxdev-apps.github.io/assets/rx-cloud/rx-znaki.js'; z.async = true; document.head.appendChild(z); })();
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function hide() { clearTimeout(timer); if (el) { el.remove(); el = null; } }
  function busy() {   // odprto je okno: počakamo na naslednjo priložnost
    var s = document.getElementById('rx-shop-host'), d = s && s.shadowRoot && s.shadowRoot.querySelector('dialog');
    return !!(document.getElementById('rx-portal-host') || (d && d.open) || document.querySelector('dialog[open]'));
  }
  function show(o) {
    var s = read(), n = s.n || 0, gap = o.reason === 'gem' ? DAY : 3 * DAY;
    if (el || n >= MAX || (s.t && Date.now() - s.t < gap) || busy() || document.visibilityState !== 'visible') return false;
    try { localStorage.setItem(KEY, JSON.stringify({ n: n + 1, t: Date.now() })); } catch (e) { return false; }   // brez shrambe bi se ponavljala
    var t = T[o.lang === 'sl' ? 'sl' : 'en'];
    el = document.createElement('div'); el.id = 'rx-offer-host';
    var r = el.attachShadow({ mode: 'open' });
    r.innerHTML = Z('<style>' + CSS + '</style><section role="region" aria-label="' + t.label + '"><h2>' + (o.reason === 'gem' ? t.gem : t.time) + '</h2><p>' + t.text + '</p><div><button type="button" class="y">' + t.yes + '</button><button type="button" class="n">' + t.no + '</button></div></section>');
    r.querySelector('.y').onclick = function () { hide(); o.signIn(); };
    r.querySelector('.n').onclick = hide;
    ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown'].forEach(function (k) { el.addEventListener(k, function (e) { e.stopPropagation(); }); });
    document.body.appendChild(el);
    timer = setTimeout(hide, 20000);
    return true;
  }
  window.RXOffer = { show: show, hide: hide };
})();
