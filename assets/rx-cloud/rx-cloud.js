/*!
 * RAXDEV Cloud · rx-cloud.js
 * Ena Google prijava + shranjevanje v oblak za vse aplikacije na raxdev-apps.github.io.
 *
 * Uporaba v aplikaciji (2 koraka):
 *   1) <script src="/assets/rx-cloud/rx-cloud.js"></script>
 *   2) RXCloud.init({ app: 'casino-tycoon', keys: ['ct_save'], mount: '#menu' });
 *
 * keys:  seznam ključev localStorage, ki jih aplikacija uporablja (ali RegExp / funkcija).
 * mount: element ali CSS selektor (ali več), kamor se vstavi gumb »Prijava z Google«.
 *        Namesto tega lahko v HTML dodaš <div data-rx-login></div>.
 * Neobvezno: lang ('sl'|'en'), theme ('dark'|'light'|'auto'), describe(snapshot) → kratek opis
 *            napredka za izbiro ob sporu, onRestore() → kaj storiti po prenosu iz oblaka (privzeto reload).
 */
(function () {
  'use strict';
  if (window.RXCloud) return;

  var SB_URL = 'https://aruqrtbptaypfivhpoxe.supabase.co';
  var SB_KEY = 'sb_publishable_QbsHqY8PkpiXXwkLOk9oWg_0AsbT1Gp';
  var SB_LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
  var TOKEN_KEY = 'sb-aruqrtbptaypfivhpoxe-auth-token';
  var TABLE = 'app_saves';
  var DEBOUNCE = 3000;

  var T = {
    sl: { login: 'Prijava z Google', account: 'Račun', logout: 'Odjava', syncNow: 'Sinhroniziraj zdaj',
      saved: 'Shranjeno v oblak', saving: 'Shranjujem …', offline: 'Ni povezave – shranjeno na napravi',
      never: 'Še ni shranjeno v oblak', ago: 'pred', justNow: 'pravkar', min: 'min', h: 'h',
      welcome: 'Dobrodošli', failed: 'Prijava ni uspela', restored: 'Napredek je prenesen iz oblaka',
      conflictT: 'Kateri napredek obdržim?', conflictP: 'Na tej napravi in v oblaku je shranjen različen napredek.',
      device: 'Ta naprava', cloud: 'Oblak', keep: 'Obdrži', cancel: 'Odloči kasneje',
      hint: 'Prijavite se in napredek se shrani v oblak – na voljo na vseh napravah.' },
    en: { login: 'Sign in with Google', account: 'Account', logout: 'Sign out', syncNow: 'Sync now',
      saved: 'Saved to cloud', saving: 'Saving …', offline: 'Offline – saved on this device',
      never: 'Not saved to cloud yet', ago: '', justNow: 'just now', min: 'min ago', h: 'h ago',
      welcome: 'Welcome', failed: 'Sign-in failed', restored: 'Progress restored from the cloud',
      conflictT: 'Which progress should I keep?', conflictP: 'This device and the cloud have different progress saved.',
      device: 'This device', cloud: 'Cloud', keep: 'Keep', cancel: 'Decide later',
      hint: 'Sign in and your progress is saved to the cloud – available on all devices.' }
  };

  /* Prenos iz oblaka še enkrat zapišemo ob naslednjem nalaganju, PREDEN se igra zažene
     (če je igra ob zapiranju strani prepisala localStorage s starim stanjem). */
  try {
    var pend = sessionStorage.getItem('rx_cloud_pending');
    if (pend) {
      sessionStorage.removeItem('rx_cloud_pending');
      pend = JSON.parse(pend);
      (pend.remove || []).forEach(function (k) { localStorage.removeItem(k); });
      Object.keys(pend.set || {}).forEach(function (k) { localStorage.setItem(k, pend.set[k]); });
    }
  } catch (e) {}

  var opt = {}, L = T.sl, sbPromise = null, user = null, syncing = false, timer = 0;
  var lastError = '', log = [], status = { state: 'idle', at: 0 }, listeners = [], lastHash = null, conflictOpen = false;

  /* ---------- helpers ---------- */
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hash(str) { var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + ':' + str.length; }
  function metaKey() { return 'rx_sync_' + opt.app; }
  function meta(m) { if (m) ls(metaKey(), JSON.stringify(m)); else { try { return JSON.parse(ls(metaKey()) || '{}'); } catch (e) { return {}; } } }
  function note(m) { log.push(new Date().toTimeString().slice(0, 8) + ' ' + m); if (log.length > 20) log.shift(); }
  function fail(where) { return function (e) { lastError = where + ': ' + ((e && (e.message || e.error_description || e.code)) || String(e)); note('ERR ' + lastError); status = { state: 'offline', at: status.at }; emit(); }; }
  function emit() { listeners.forEach(function (f) { try { f({ user: user, status: status }); } catch (e) {} }); render(); }

  function matchKey(k) {
    var K = opt.keys;
    if (!k || k.indexOf('sb-') === 0 || k.indexOf('rx_sync_') === 0) return false;
    if (Array.isArray(K)) return K.indexOf(k) > -1;
    if (K instanceof RegExp) return K.test(k);
    if (typeof K === 'function') return !!K(k);
    return false;
  }
  function snapshot() {
    var out = {};
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (matchKey(k)) out[k] = localStorage.getItem(k); } } catch (e) {}
    return out;
  }
  function stable(o) { return JSON.stringify(Object.keys(o).sort().reduce(function (a, k) { a[k] = o[k]; return a; }, {})); }
  function isEmpty(o) { if (!o || !Object.keys(o).length) return true; return typeof opt.isEmpty === 'function' ? !!safeCall(opt.isEmpty, o) : false; }
  function safeCall(f, x) { try { return f(x); } catch (e) { return false; } }
  function applySnapshot(data) {
    try {
      Object.keys(snapshot()).forEach(function (k) { if (!(k in data)) localStorage.removeItem(k); });
      Object.keys(data).forEach(function (k) { if (matchKey(k)) localStorage.setItem(k, data[k]); });
    } catch (e) {}
  }

  /* ---------- Supabase ---------- */
  function sb() {
    if (!sbPromise) sbPromise = import(SB_LIB).then(function (m) {
      return m.createClient(SB_URL, SB_KEY, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } });
    });
    return sbPromise;
  }
  function returnUrl() { return location.origin + location.pathname; }

  function signIn() {
    return sb().then(function (c) {
      return c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: returnUrl(), queryParams: { prompt: 'select_account' } } });
    }).then(function (r) { if (r && r.error) throw r.error; }).catch(function (e) { toast(L.failed + (e && e.message ? ': ' + e.message : '')); });
  }
  function signOut() {
    flush().finally(function () {
      sb().then(function (c) { return c.auth.signOut(); }).finally(function () { location.reload(); });
    });
  }

  function fetchCloud(c) {
    return c.from(TABLE).select('data, updated_at').eq('user_id', user.id).eq('app', opt.app).maybeSingle()
      .then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function upload(snap) {
    // Praznega stanja nikoli ne pošljemo: izbrisani podatki na napravi ne smejo pobrisati oblaka.
    if (!user || isEmpty(snap)) return Promise.resolve();
    var body = stable(snap), h = hash(body);
    status = { state: 'saving', at: status.at }; emit();
    return sb().then(function (c) {
      var now = new Date().toISOString();
      return c.from(TABLE).upsert({ user_id: user.id, app: opt.app, data: { v: 1, keys: snap }, updated_at: now }, { onConflict: 'user_id,app' })
        .then(function (r) {
          if (r.error) throw r.error;
          meta({ hash: h, cloudAt: now, uid: user.id }); lastHash = h;
          status = { state: 'saved', at: Date.now() }; emit();
        });
    }).catch(fail('upload'));
  }

  /** Prva uskladitev po prijavi / ob nalaganju. */
  function reconcile() {
    if (!user || syncing) return Promise.resolve();
    syncing = true;
    return sb().then(fetchCloud).then(function (row) {
      var local = snapshot(), localStr = stable(local), localH = hash(localStr), m = meta();
      var cloud = row && row.data && row.data.keys ? row.data.keys : null;
      var sameUser = m.uid === user.id;
      note('reconcile local=' + Object.keys(local).length + ' cloud=' + (cloud ? Object.keys(cloud).length : 0));
      lastHash = localH;
      if (!cloud || isEmpty(cloud)) { if (!isEmpty(local)) return upload(local); status = { state: 'idle', at: 0 }; return emit(); }
      var cloudH = hash(stable(cloud));
      if (cloudH === localH) { meta({ hash: localH, cloudAt: row.updated_at, uid: user.id }); status = { state: 'saved', at: Date.parse(row.updated_at) }; return emit(); }
      var localUnchanged = sameUser && m.hash === localH;
      var cloudUnchanged = sameUser && m.cloudAt && Date.parse(m.cloudAt) >= Date.parse(row.updated_at);
      if (isEmpty(local) || localUnchanged) return restore(cloud, row.updated_at);
      if (cloudUnchanged) return upload(local);
      return askConflict(local, cloud, row.updated_at);
    }).catch(fail('reconcile'))
      .finally(function () { syncing = false; });
  }
  function restore(cloud, at) {
    var removed = Object.keys(snapshot()).filter(function (k) { return !(k in cloud); });
    applySnapshot(cloud);
    var h = hash(stable(cloud));
    meta({ hash: h, cloudAt: at, uid: user.id }); lastHash = h;
    ls('rx_cloud_restored', '1');
    if (typeof opt.onRestore === 'function') { opt.onRestore(cloud); toast(L.restored); status = { state: 'saved', at: Date.parse(at) }; emit(); }
    else {
      try { sessionStorage.setItem('rx_cloud_pending', JSON.stringify({ set: cloud, remove: removed })); } catch (e) {}
      location.reload();
    }
  }

  /* ---------- spremljanje sprememb ---------- */
  function schedule() { clearTimeout(timer); timer = setTimeout(check, DEBOUNCE); }
  function check() {
    if (!user || syncing || conflictOpen) return;
    var snap = snapshot(), h = hash(stable(snap));
    if (h !== lastHash) upload(snap);
  }
  function flush() { clearTimeout(timer); if (!user || syncing || conflictOpen) return Promise.resolve(); var s = snapshot(), h = hash(stable(s)); return h !== lastHash ? upload(s) : Promise.resolve(); }
  function watch() {
    try {
      var orig = Storage.prototype.setItem, origRm = Storage.prototype.removeItem;
      Storage.prototype.setItem = function (k) { var r = orig.apply(this, arguments); if (this === window.localStorage && matchKey(k)) schedule(); return r; };
      Storage.prototype.removeItem = function (k) { var r = origRm.apply(this, arguments); if (this === window.localStorage && matchKey(k)) schedule(); return r; };
    } catch (e) {}
    setInterval(check, 30000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); else if (user) reconcile(); });
    window.addEventListener('pagehide', flush);
    window.addEventListener('online', function () { if (user) reconcile(); });
  }

  /* ---------- UI ---------- */
  var G = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  var CSS = '' +
    '.rxc{--g-bg:#131314;--g-line:#8E918F;--g-tx:#E3E3E3;--g-hover:#1f1f20;--p-bg:#18181a;--p-line:#2e2e31;--p-tx:#ececec;--p-tx2:#a6a6ab;--acc:#2FBF5B;font:500 14px/1.2 Inter,Roboto,system-ui,-apple-system,"Segoe UI",sans-serif;position:relative;display:inline-block}' +
    '.rxc[data-theme=light]{--g-bg:#fff;--g-line:#747775;--g-tx:#1F1F1F;--g-hover:#F8F9FA;--p-bg:#fff;--p-line:#e3e3e3;--p-tx:#1f1f1f;--p-tx2:#5f6368}' +
    '.rxc button{font:inherit;cursor:pointer}' +
    '.rxc-g{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:44px;padding:0 18px 0 14px;background:var(--g-bg);color:var(--g-tx);border:1px solid var(--g-line);border-radius:999px;white-space:nowrap;transition:background .2s,box-shadow .2s}' +
    '.rxc-g:hover{background:var(--g-hover);box-shadow:0 4px 14px rgba(0,0,0,.25)}' +
    '.rxc-g:focus-visible,.rxc-a:focus-visible{outline:2px solid var(--acc);outline-offset:3px}' +
    '.rxc-a{display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:0 14px 0 6px;border-radius:999px;border:1px solid var(--g-line);background:var(--g-bg);color:var(--g-tx);white-space:nowrap}' +
    '.rxc-av{width:32px;height:32px;border-radius:50%;object-fit:cover;flex:none;box-shadow:0 0 0 2px color-mix(in srgb,var(--acc) 60%,transparent);display:inline-flex;align-items:center;justify-content:center;background:var(--acc);color:#04120a;font-weight:700}' +
    '.rxc-dot{width:8px;height:8px;border-radius:50%;background:#8E918F;flex:none}.rxc-dot[data-s=saved]{background:#34A853}.rxc-dot[data-s=saving]{background:#FBBC05}.rxc-dot[data-s=offline]{background:#EA4335}' +
    '.rxc-pop{position:absolute;z-index:2147483000;top:calc(100% + 8px);right:0;min-width:290px;max-width:92vw;padding:16px;border-radius:16px;background:var(--p-bg);color:var(--p-tx);border:1px solid var(--p-line);box-shadow:0 18px 50px rgba(0,0,0,.45);text-align:left}' +
    '.rxc-pop[hidden]{display:none}.rxc-pop b{display:block;font-size:15px;margin-bottom:2px}.rxc-pop small{display:block;color:var(--p-tx2);font-size:13px;font-weight:400;word-break:break-all}' +
    '.rxc-st{display:flex;align-items:center;gap:8px;margin:12px 0;font-size:13px;color:var(--p-tx2);font-weight:400}' +
    '.rxc-row{display:flex;gap:8px;flex-wrap:wrap}.rxc-btn{flex:1;min-height:38px;padding:0 12px;white-space:nowrap;border-radius:999px;border:1px solid var(--p-line);background:transparent;color:var(--p-tx)}.rxc-btn:hover{border-color:var(--g-line)}' +
    '.rxc-btn.pri{background:var(--acc);border-color:var(--acc);color:#04120a;font-weight:600}' +
    '.rxc-modal{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.6)}' +
    '.rxc-modal .rxc-pop{position:static;max-width:420px;width:100%}' +
    '.rxc-ch{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}.rxc-ch button{padding:12px;border-radius:12px;border:1px solid var(--p-line);background:transparent;color:var(--p-tx);text-align:left}.rxc-ch button:hover{border-color:var(--acc)}' +
    '.rxc-ch span{display:block;font-size:12px;color:var(--p-tx2);font-weight:400;margin-top:4px}' +
    '.rxc[data-compact] .rxc-ic{width:var(--rxc-s,40px);height:var(--rxc-s,40px);min-height:0;padding:0;gap:0}' +
    '.rxc[data-compact] .rxc-a{position:relative;width:var(--rxc-s,40px);height:var(--rxc-s,40px);min-height:0;padding:0;justify-content:center;gap:0}' +
    '.rxc[data-compact] .rxc-a .rxc-av{width:calc(var(--rxc-s,40px) - 8px);height:calc(var(--rxc-s,40px) - 8px)}' +
    '.rxc[data-compact] .rxc-a .rxc-dot{position:absolute;right:0;bottom:0;width:10px;height:10px;box-shadow:0 0 0 2px var(--g-bg)}' +
    '.rxc-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483002;padding:12px 18px;border-radius:999px;background:#131314;color:#e3e3e3;border:1px solid #3c3c3f;font:500 14px/1.2 Inter,Roboto,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4)}';

  function theme() {
    var t = typeof opt.theme === 'function' ? safeCall(opt.theme) || 'dark' : (opt.theme || 'auto');
    if (t === 'auto') t = window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    return t;
  }
  function toast(msg) {
    var el = document.createElement('div'); el.className = 'rxc-toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 3200);
  }
  function profile() {
    var m = (user && user.user_metadata) || {}, name = m.full_name || m.name || ((user && user.email) || '').split('@')[0];
    return { name: name, first: String(name).split(' ')[0], email: (user && user.email) || '', avatar: m.avatar_url || m.picture || '' };
  }
  function avatar(p) {
    var i = esc((p.first || '?').charAt(0).toUpperCase());
    return p.avatar ? '<img class="rxc-av" src="' + esc(p.avatar) + '" alt="" referrerpolicy="no-referrer" onerror="this.outerHTML=\'<span class=rxc-av>' + i + '</span>\'">' : '<span class="rxc-av">' + i + '</span>';
  }
  function statusText() {
    if (status.state === 'saving') return L.saving;
    if (status.state === 'offline') return L.offline;
    if (!status.at) return L.never;
    var s = (Date.now() - status.at) / 1000, when = s < 60 ? L.justNow : s < 3600 ? (L.ago + ' ' + Math.round(s / 60) + ' ' + L.min) : (L.ago + ' ' + Math.round(s / 3600) + ' ' + L.h);
    return L.saved + ' · ' + when.trim();
  }

  var mounts = [];
  function mount(target) {
    var els = [];
    (Array.isArray(target) ? target : [target]).forEach(function (t) {
      if (!t) return;
      if (typeof t === 'string') els = els.concat([].slice.call(document.querySelectorAll(t)));
      else els.push(t);
    });
    els = els.concat([].slice.call(document.querySelectorAll('[data-rx-login]')));
    els.forEach(function (el) {
      if (el.__rxc) return;
      var box = document.createElement('div'); box.className = 'rxc'; el.__rxc = box; el.appendChild(box); mounts.push(box);
    });
    render();
  }
  function render() {
    var p = user ? profile() : null;
    mounts.forEach(function (box) {
      box.dataset.theme = theme();
      if (opt.compact) box.dataset.compact = '1';
      if (opt.size) box.style.setProperty('--rxc-s', opt.size + 'px');
      var open = box.querySelector('.rxc-pop') && !box.querySelector('.rxc-pop').hidden;
      if (!user) {
        box.innerHTML = opt.compact
          ? '<button type="button" class="rxc-g rxc-ic" aria-label="' + esc(L.login) + '" title="' + esc(L.login + ' – ' + L.hint) + '">' + G + '</button>'
          : '<button type="button" class="rxc-g" title="' + esc(L.hint) + '">' + G + '<span>' + esc(L.login) + '</span></button>';
        box.firstChild.onclick = signIn;
        return;
      }
      box.innerHTML = '<button type="button" class="rxc-a" aria-haspopup="true" aria-label="' + esc(L.account + ': ' + p.email) + '">' + avatar(p) +
        (opt.compact ? '' : '<span>' + esc(p.first) + '</span>') + '<i class="rxc-dot" data-s="' + status.state + '"></i></button>' +
        '<div class="rxc-pop"' + (open ? '' : ' hidden') + '><b>' + esc(p.name) + '</b><small>' + esc(p.email) + '</small>' +
        '<div class="rxc-st"><i class="rxc-dot" data-s="' + status.state + '"></i>' + esc(statusText()) + '</div>' +
        '<div class="rxc-row"><button type="button" class="rxc-btn" data-a="sync">' + esc(L.syncNow) + '</button><button type="button" class="rxc-btn" data-a="out">' + esc(L.logout) + '</button></div></div>';
      var pop = box.querySelector('.rxc-pop');
      box.querySelector('.rxc-a').onclick = function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; };
      pop.onclick = function (e) {
        e.stopPropagation();
        var a = e.target.closest('[data-a]'); if (!a) return;
        if (a.dataset.a === 'sync') flush().then(reconcile);
        if (a.dataset.a === 'out') signOut();
      };
    });
  }
  document.addEventListener('click', function () { mounts.forEach(function (b) { var p = b.querySelector('.rxc-pop'); if (p) p.hidden = true; }); });

  function askConflict(local, cloud, cloudAt) {
    conflictOpen = true;
    var d = typeof opt.describe === 'function' ? opt.describe : function () { return ''; };
    var wrap = document.createElement('div'); wrap.className = 'rxc rxc-modal'; wrap.dataset.theme = theme();
    wrap.innerHTML = '<div class="rxc-pop" role="dialog" aria-modal="true"><b>' + esc(L.conflictT) + '</b><small>' + esc(L.conflictP) + '</small>' +
      '<div class="rxc-ch"><button type="button" data-k="device">' + esc(L.keep) + ': ' + esc(L.device) + '<span>' + esc(safe(d, local)) + '</span></button>' +
      '<button type="button" data-k="cloud">' + esc(L.keep) + ': ' + esc(L.cloud) + '<span>' + esc(safe(d, cloud) || new Date(cloudAt).toLocaleString()) + '</span></button></div>' +
      '<div class="rxc-row"><button type="button" class="rxc-btn" data-k="later">' + esc(L.cancel) + '</button></div></div>';
    document.body.appendChild(wrap);
    return new Promise(function (resolve) {
      wrap.onclick = function (e) {
        var b = e.target.closest('[data-k]'); if (!b) return;
        wrap.remove(); conflictOpen = false;
        if (b.dataset.k === 'device') resolve(upload(local));
        else if (b.dataset.k === 'cloud') resolve(restore(cloud, cloudAt));
        else { status = { state: 'idle', at: 0 }; emit(); resolve(); }
      };
    });
  }
  function safe(f, x) { try { return f(x); } catch (e) { return ''; } }

  function setLang() {
    var l = typeof opt.lang === 'function' ? safeCall(opt.lang) : opt.lang;
    L = T[l] || T[(document.documentElement.lang || navigator.language || 'sl').slice(0, 2).toLowerCase()] || T.en;
  }

  /* ---------- init ---------- */
  function init(o) {
    opt = o || {};
    if (!opt.app || String(opt.app).length > 40) throw new Error('RXCloud.init: app is required (max 40 chars)');
    setLang();
    // Jezik in tema sledita strani (html lang / data-*), če ju aplikacija spremeni.
    try { new MutationObserver(function () { setLang(); render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class', 'data-mode', 'data-theme'] }); } catch (e) {}
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var ready = function () { mount(opt.mount); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
    watch();

    var params = new URLSearchParams(location.search);
    var returning = params.has('code');
    var err = params.get('error_description') || params.get('error');
    if (err) { toast(L.failed + ': ' + err); history.replaceState(null, '', returnUrl() + location.hash); }
    if (ls('rx_cloud_restored')) { ls('rx_cloud_restored', null); setTimeout(function () { toast(L.restored); }, 600); }
    // Prijava v drugem zavihku ali na drugi RAXDEV strani → zaznaj jo tudi tukaj.
    window.addEventListener('storage', function (e) { if (e.key === TOKEN_KEY && e.newValue && !started) start(false); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && !started && ls(TOKEN_KEY)) start(false); });
    window.addEventListener('pageshow', function (e) { if (e.persisted && user) reconcile(); });
    if (!returning && !ls(TOKEN_KEY)) return Promise.resolve(null); // ni prijave → knjižnice ne nalagamo
    return start(returning);
  }

  var started = false;
  function start(returning) {
    started = true;
    return sb().then(function (c) {
      c.auth.onAuthStateChange(function (ev, session) {
        var was = user && user.id; user = session ? session.user : null;
        note('auth ' + ev);
        if (user && user.id !== was) setTimeout(reconcile, 0);
        emit();
      });
      return c.auth.getSession();
    }).then(function (r) {
      if (r && r.error) fail('session')(r.error);
      user = r && r.data && r.data.session ? r.data.session.user : null;
      note('start returning=' + returning + ' user=' + (user ? 'yes' : 'no'));
      if (returning) { history.replaceState(null, '', returnUrl() + location.hash); toast(user ? L.welcome + ', ' + profile().first + '!' : L.failed); }
      emit();
      if (user) return reconcile().then(function () { return user; });
      return null;
    }).catch(function (e) { started = false; fail('init')(e); return null; });
  }

  window.RXCloud = {
    init: init,
    signIn: signIn,
    signOut: signOut,
    sync: function () { return flush().then(reconcile); },
    user: function () { return user; },
    status: function () { return status; },
    onChange: function (f) { listeners.push(f); },
    mount: mount,
    debug: function () { return { user: user && user.email, status: status, lastError: lastError, log: log.slice(), ua: navigator.userAgent }; }
  };
})();
