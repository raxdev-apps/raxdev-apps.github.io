/* RX Portal za vse igre. To je samo vhod: okno je ISTO kot na raxdevlab.com (p/portal2.js). Kar se spremeni tam, se spremeni povsod.
   Uporablja ga rx-cloud.js: RXPortal.open({ lang, app, signIn, signOut, statusText, sync, deleteAccount, onClose }). */
(function () {
  'use strict';
  if (window.RXPortal) return;
  var me = document.currentScript && document.currentScript.src, B = me ? new URL('../../', me).href : 'https://raxdevlab.com/', V = '75204f96d';
  var O = {}, P = null, host = null, sh = null, hub = !!window.raxP2Live, TK = 'rx_portal_theme';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* zasebno okno */ } }
  function root() {
    if (sh) return sh;
    host = document.createElement('div'); host.id = 'rx-portal-okno'; host.style.cssText = 'all:initial;position:absolute;left:0;top:0;width:0;height:0';
    sh = host.attachShadow({ mode: 'open' });
    // tipke in dotiki v oknu ne smejo premikati igre pod njim
    ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'mousemove', 'click', 'dblclick', 'touchstart', 'touchmove', 'touchend', 'wheel', 'contextmenu'].forEach(function (n) {
      host.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true });
    });
    // »Igraj« za igro, v kateri si že: samo zapremo okno, da se ne odpre drugič
    sh.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (a.pathname.length > 1 && a.origin === location.origin && !a.hash && !a.dataset.a && location.pathname.indexOf(a.pathname) === 0) { e.preventDefault(); e.stopPropagation(); window.RXPortal.close(); }
    }, true);
    document.body.appendChild(host); return sh;
  }
  function load() {
    if (window.raxPortal2) return Promise.resolve();
    if (P) return P;
    if (!hub) {
      window.raxP2Live = true;
      window.raxP2X = {
        base: B, root: root, app: function () { return O.app || ''; },
        lang: function () { return O.lang === 'en' ? 'en' : 'sl'; }, setLang: function (l) { O.lang = l; X_lang = l; set('raxdev_lang', l); },
        theme: function () { var t = get(TK); return t === 'light' || t === 'orange' ? t : 'dark'; }, setTheme: function (t) { set(TK, t); },
        status: function () { return typeof O.statusText === 'function' && O.sync ? O.statusText() : ''; }, sync: function () { return O.sync && O.sync(); }
      };
      if (!window.raxCloud) window.raxCloud = function () { return Promise.resolve(window.RXCloud); };
      if (!document.querySelector('link[data-rxp-font]')) { var f = document.createElement('link'); f.rel = 'stylesheet'; f.setAttribute('data-rxp-font', '1'); f.href = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap'; document.head.appendChild(f); }
    }
    return P = new Promise(function (ok, no) {
      var s = document.createElement('script'), t = setTimeout(no, 15000);
      s.src = B + 'p/portal2.js?v=' + V; s.onload = function () { clearTimeout(t); window.raxPortal2 ? ok() : no(); };
      s.onerror = function () { clearTimeout(t); s.remove(); no(); }; document.head.appendChild(s);
    }).then(function () {
      if (!hub && window.RXCloud && window.RXCloud.onChange) window.RXCloud.onChange(function () { window.raxPortal2.sync(); });
    }).catch(function (e) { P = null; throw e || new Error('portal2'); });
  }
  var X_lang = '';
  window.RXPortal = {
    open: function (o) {
      O = o || {}; if (X_lang) O.lang = X_lang;
      return load().then(function () { window.raxPortal2.open(O.tab || 'dom', { close: function () { if (O.onClose) O.onClose(); } }); window.raxPortal2.sync(); });
    },
    close: function () { if (window.raxPortal2) window.raxPortal2.close(); },
    isOpen: function () { return !!(window.raxPortal2 && window.raxPortal2.on); },
    warm: function () { load().then(function () { window.raxPortal2.warm(); }).catch(function () {}); }
  };
})();
