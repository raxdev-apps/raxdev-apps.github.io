/*!
 * RAXDEV · rx-znaki.js — ENI znaki denarja za vse igre in aplikacije: mRX, RX in diamant.
 * Slike popravljaj SAMO tukaj (večje so v mapi znaki/). Uporabljajo jo rx-shop.js, rx-economy.js, rx-offer.js in igre.
 *
 *   RXZnaki.html('Uporabi 50 💎')   vrne HTML, kjer pred številom stoji znak; oznak in njihovih lastnosti se ne dotakne
 *   RXZnaki.slika('rx', 24)          vrne <img> z vrtečim se znakom; velikost v pikah ali brez, da sledi pisavi
 *   RXZnaki.src.rx                   naslov slike, za React in platno
 *   RXZnaki.dom(koren)               znake zamenja in pazi na novosti; samo za igre brez Reacta
 */
(function () {
  'use strict';
  if (window.RXZnaki) return;
  /* Male slike se vrtijo same (WebP): kovanec 3,6 s miruje obrnjen naprej, nato se zavrti. Kdor ima izklopljene animacije, vidi mirne. */
  var B = 'https://raxdev-apps.github.io/assets/rx-cloud/znaki/', R = '?v=1', IM = { mrx: 'mrx', rx: 'rx', dia: 'diamant' };
  var MIR = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches), SRC = {}, VEL = {};
  Object.keys(IM).forEach(function (k) { SRC[k] = B + IM[k] + (MIR ? '-mir' : '') + '.webp' + R; VEL[k] = B + IM[k] + '-1024.webp' + R; });
  var IME = { mRX: 'mrx', RX: 'rx', '💎': 'dia' };
  var SKRIT = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  function dij() { return /^(sl|hr)/i.test(document.documentElement.lang || 'sl') ? 'diamanti' : 'diamonds'; }
  function slika(k, px, alt) {
    var v = px ? px + 'px' : k === 'dia' ? '1.6em' : '1.5em';
    return '<img src="' + SRC[k] + '" alt="' + (alt || '') + '" decoding="async" draggable="false" style="display:inline-block;width:' + v + ';height:' + v + ';max-width:none;object-fit:contain;vertical-align:-.32em;margin:-.25em .22em -.25em 0;padding:0;border:0;border-radius:0;box-shadow:none;background:none;float:none">';
  }
  // število z enoto; tri valute skupaj; samostojen diamant
  var N = '[+\\u2212-]?(?:\\d[\\d.,\\u00a0\\u202f]*\\d|\\d|\\{\\w+\\}|[\\u2013\\u2014\\u2026])';
  var RE = new RegExp('(' + N + ')(?:[ \\u00a0]|&nbsp;)?(mRX|RX(?![\\w-])|💎)|(mRX|RX)?(\\s*[·→]\\s*)?💎|mRX(?=\\s*[·→]\\s*RX)|RX(?=\\s*[·→]\\s*💎)|RX(?=\\s(?:v|u|za|in|i|ali|ili|and|or|to|for)\\s💎)|mRX(?=,\\sRX\\s(?:in|i|and)\\s💎)', 'g');
  var IMA = /💎|\bm?RX\b/;
  function besedilo(s) {
    if (!IMA.test(s)) return s;
    var n = 0, r = s.replace(RE, function (c, st, en, pred, vmes) {
      n++;
      if (st) return '<span style="white-space:nowrap">' + slika(IME[en]) + st + '<span style="' + SKRIT + '"> ' + (en === '💎' ? dij() : en) + '</span></span>';
      if (c === 'mRX' || c === 'RX') return slika(IME[c], 0, c);
      return (pred ? slika(IME[pred], 0, pred) : '') + (vmes || '') + slika('dia', 0, dij());
    });
    return n ? '<span data-rxz>' + r + '</span>' : s;
  }
  function html(s) {
    s = String(s); if (!IMA.test(s)) return s;
    var tiho = 0;
    return s.split(/(<[^>]*>)/).map(function (d) {
      if (d.charAt(0) === '<') { var m = /^<(\/?)(style|script|textarea|title|option|svg)\b/i.exec(d); if (m && !/\/>$/.test(d)) tiho += m[1] ? -1 : 1; return d; }
      return tiho > 0 ? d : besedilo(d);
    }).join('');
  }
  var NE = 'style,script,textarea,title,option,svg,input,noscript,[data-rxz],[data-rxz-ne],[contenteditable]';
  function vozlisce(t) {
    var p = t.parentElement, v = t.nodeValue;
    if (!p || !v || !IMA.test(v) || p.closest(NE)) return;
    if (p.hasAttribute('data-rxu')) { p.style.textDecoration = 'none'; p.innerHTML = slika(IME[v.trim()], 0, v.trim()); return; }   // enota brez števila
    var b = besedilo(v.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }));
    if (b.indexOf('<') < 0) return;
    var o = document.createElement('template'); o.innerHTML = b; t.replaceWith(o.content);
  }
  function obidi(k) {
    if (k.nodeType === 3) return vozlisce(k);
    if (k.nodeType !== 1 || (k.closest && k.closest(NE)) || !IMA.test(k.textContent)) return;
    var w = document.createTreeWalker(k, 4), l = [], t; while ((t = w.nextNode())) if (IMA.test(t.nodeValue)) l.push(t);
    l.forEach(vozlisce);
  }
  function dom(k) {
    k = k || document.body; obidi(k);
    new MutationObserver(function (l) { l.forEach(function (m) { if (m.type === 'characterData') vozlisce(m.target); else m.addedNodes.forEach(obidi); }); }).observe(k, { childList: true, subtree: true, characterData: true });
  }
  window.RXZnaki = { html: html, slika: slika, dom: dom, src: SRC, velik: VEL, vrti: { mrx: [B + 'mrx-vrt.webp' + R, 24], rx: [B + 'rx-vrt.webp' + R, 24], dia: [B + 'diamant-vrt.webp' + R, 12] } };
  try { window.dispatchEvent(new Event('rx-znaki')); } catch (e) { /* star brskalnik */ }
  var ja = document.currentScript; if (ja && ja.hasAttribute('data-dom')) { if (document.body) dom(); else document.addEventListener('DOMContentLoaded', function () { dom(); }); }
})();
