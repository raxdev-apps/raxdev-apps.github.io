/*!
 * RAXDEV Cloud · rx-cloud.js
 * Ena Google prijava + shranjevanje v oblak za vse aplikacije na raxdevlab.com.
 *
 * Uporaba v aplikaciji (2 koraka):
 *   1) <script src="/assets/rx-cloud/rx-cloud.js"></script>
 *   2) RXCloud.init({ app: 'casino-tycoon', keys: ['ct_save'], mount: '#menu' });
 *
 * keys:  seznam ključev localStorage, ki jih aplikacija uporablja (ali RegExp / funkcija).
 * mount: element ali CSS selektor (ali več), kamor se vstavi gumb »Prijava z Google«.
 *        Namesto tega lahko v HTML dodaš <div data-rx-login></div>.
 * Neobvezno: lang ('sl'|'en'), theme ('dark'|'light'|'auto'), describe(snapshot) → kratek opis
 *            napredka (izbira ob sporu in seznam »Moje aplikacije«), onRestore() → kaj storiti po
 *            prenosu iz oblaka (privzeto reload).
 * slot:  CSS selektor praznega mesta v glavi (za aplikacije, ki glavo pogosto na novo izrišejo): en sam gumb
 *        se sam prestavi v prvo vidno mesto, odprt meni ostane odprt.
 * every: najmanj toliko sekund med dvema sprotnima pošiljanjema v oblak (igre, ki shranjujejo nenehno).
   pack / unpack: (keys, localKeys) - zasebna polja, ki nikoli ne zapustijo naprave
 * theme: tudi 'bg' – svetla/temna tema po barvi ozadja strani.
 * Okence računa pokaže vse aplikacije s shranjenim napredkom (čas uporabe, zadnja uporaba, opis)
 * in ostale aplikacije iz /catalog.json. Podatki drugega računa na isti napravi se nikoli ne
 * prenesejo v nov račun (shranijo se v rx_backup_<app>).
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
      hint: 'Prijavite se in napredek se shrani v oblak – na voljo na vseh napravah.',
      bot: 'RXDEV1 · pokliči pomoč', botS: 'Vedno tukaj, ko ga potrebuješ', hi: 'Živjo', hi2: 'Kako ti lahko pomagam?', apps: 'Moje aplikacije', more: 'Odkrij še', here: 'Tukaj si', isNew: 'Novo', today: 'danes', yest: 'včeraj', loading: 'Nalagam …', noApps: 'Ko boste uporabljali RAXDEV aplikacije, se prikažejo tukaj.',
      eco: 'Kako deluje ekonomija?', priv: 'Zasebnost', del: 'Izbriši račun', delT: 'Izbrišem račun?', delP: 'Izbrisana bosta vaš RAXDEV račun in ves napredek, shranjen v oblaku za vse aplikacije. Tega ni mogoče razveljaviti.', delYes: 'Izbriši za vedno', no: 'Prekliči', deleted: 'Račun in podatki so izbrisani.', delFail: 'Izbris ni uspel. Poskusite znova.' },
    en: { login: 'Sign in with Google', account: 'Account', logout: 'Sign out', syncNow: 'Sync now',
      saved: 'Saved to cloud', saving: 'Saving …', offline: 'Offline – saved on this device',
      never: 'Not saved to cloud yet', ago: '', justNow: 'just now', min: 'min ago', h: 'h ago',
      welcome: 'Welcome', failed: 'Sign-in failed', restored: 'Progress restored from the cloud',
      conflictT: 'Which progress should I keep?', conflictP: 'This device and the cloud have different progress saved.',
      device: 'This device', cloud: 'Cloud', keep: 'Keep', cancel: 'Decide later',
      hint: 'Sign in and your progress is saved to the cloud – available on all devices.',
      bot: 'RXDEV1 · call for help', botS: 'Always here when you need him', hi: 'Hi', hi2: 'How can I help?', apps: 'My apps', more: 'Discover', here: 'You are here', isNew: 'New', today: 'today', yest: 'yesterday', loading: 'Loading …', noApps: 'RAXDEV apps you use will appear here.',
      eco: 'How does the economy work?', priv: 'Privacy', del: 'Delete account', delT: 'Delete your account?', delP: 'Your RAXDEV account and all progress saved in the cloud for every app will be deleted. This cannot be undone.', delYes: 'Delete forever', no: 'Cancel', deleted: 'Your account and data have been deleted.', delFail: 'Deletion failed. Please try again.' }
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
  var ready = false, base = {}, hubHtml = '', hubAt = 0, CAT = null;
  var lastError = '', log = [], status = { state: 'idle', at: 0 }, listeners = [], lastHash = null, conflictOpen = false, lastUp = 0;

  /* ---------- helpers ---------- */
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hash(str) { var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + ':' + str.length; }
  function metaKey() { return 'rx_sync_' + opt.app; }
  function meta(m) { if (m) ls(metaKey(), JSON.stringify(m)); else { try { return JSON.parse(ls(metaKey()) || '{}'); } catch (e) { return {}; } } }
  function note(m) { log.push(new Date().toTimeString().slice(0, 8) + ' ' + m); if (log.length > 20) log.shift(); }
  function fail(where) { return function (e) { lastError = where + ': ' + ((e && (e.message || e.error_description || e.code)) || String(e)); note('ERR ' + lastError); status = { state: 'offline', at: status.at }; emit(); }; }
  function emit() { listeners.forEach(function (f) { try { f({ user: user, status: status }); } catch (e) {} }); render(); }

  function statKey() { return 'rx_stat_' + opt.app; }
  function usage(p) {
    if (p) { ls(statKey(), JSON.stringify(p)); return p; }
    try { return JSON.parse(ls(statKey())) || { d: 0, s: 0 }; } catch (e) { return { d: 0, s: 0 }; }
  }
  function tick() { if (document.visibilityState !== 'visible') return; var p = usage(); p.d = (p.d || 0) + 15; usage(p); }
  function statsFor(p) {
    var now = new Date().toISOString();
    return { secs: Math.round((base.secs || 0) + (p.d || 0)), sessions: (base.sessions || 0) + (p.s || 0), first: base.first || now, last: now };
  }

  function matchKey(k) {
    var K = opt.keys;
    if (!k || k.indexOf('sb-') === 0 || /^rx_(sync|stat|backup|cloud)_/.test(k)) return false;
    if (Array.isArray(K)) return K.indexOf(k) > -1;
    if (K instanceof RegExp) return K.test(k);
    if (typeof K === 'function') return !!K(k);
    return false;
  }
  // pack: kaj sme zapustiti napravo (zasebna polja odstranimo); unpack: ob prenosu jih vrnemo iz naprave.
  function snapshot() {
    var out = rawSnapshot();
    return typeof opt.pack === 'function' && Object.keys(out).length ? opt.pack(out) : out;
  }
  function rawSnapshot() {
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
    if (opt.hubOnly || !user || isEmpty(snap)) return Promise.resolve();
    var body = stable(snap), h = hash(body);
    lastUp = Date.now();
    status = { state: 'saving', at: status.at }; emit();
    var p = usage(), st = statsFor(p);
    var sum = typeof opt.describe === 'function' ? String(safe(opt.describe, snap) || '').slice(0, 140) : '';
    return sb().then(function (c) {
      var now = new Date().toISOString(), m0 = meta() || {}; m0.sent = now; m0.sentUid = user.id; meta(m0);   // telefon lahko stran zamrzne, preden pride odgovor
      return c.from(TABLE).upsert({ user_id: user.id, app: opt.app, data: { v: 1, keys: snap, stats: st, summary: sum }, updated_at: now }, { onConflict: 'user_id,app' })
        .then(function (r) {
          if (r.error) throw r.error;
          base = st; var q = usage(); usage({ d: Math.max(0, (q.d || 0) - (p.d || 0)), s: Math.max(0, (q.s || 0) - (p.s || 0)) });
          meta({ hash: h, cloudAt: now, uid: user.id }); lastHash = h; hubAt = 0;
          status = { state: 'saved', at: Date.now() }; emit();
        });
    }).catch(fail('upload'));
  }

  /** Prva uskladitev po prijavi / ob nalaganju. */
  function reconcile() {
    if (opt.hubOnly || !user || syncing) return Promise.resolve();
    syncing = true;
    return sb().then(fetchCloud).then(function (row) {
      var local = snapshot(), localStr = stable(local), localH = hash(localStr), m = meta();
      var cloud = row && row.data && row.data.keys ? row.data.keys : null;
      var sameUser = m.uid === user.id;
      note('reconcile local=' + Object.keys(local).length + ' cloud=' + (cloud ? Object.keys(cloud).length : 0));
      lastHash = localH; ready = true;
      base = (row && row.data && row.data.stats) || {};
      if (m.uid && m.uid !== user.id && !isEmpty(local)) {
        note('data of another account on this device -> backup, not uploaded');
        ls('rx_backup_' + opt.app, JSON.stringify({ uid: m.uid, at: new Date().toISOString(), keys: local }));
        return restore(cloud && !isEmpty(cloud) ? cloud : {}, row ? row.updated_at : null, true);
      }
      if (!cloud || isEmpty(cloud)) { if (!isEmpty(local)) return upload(local); status = { state: 'idle', at: 0 }; return emit(); }
      var cloudH = hash(stable(cloud));
      if (cloudH === localH) { meta({ hash: localH, cloudAt: row.updated_at, uid: user.id }); status = { state: 'saved', at: Date.parse(row.updated_at) }; return emit(); }
      var localUnchanged = sameUser && m.hash === localH;
      var cloudUnchanged = (sameUser && m.cloudAt && Date.parse(m.cloudAt) >= Date.parse(row.updated_at)) ||
        (m.sentUid === user.id && m.sent && Date.parse(m.sent) === Date.parse(row.updated_at));   // zadnje stanje v oblaku je poslala ta naprava
      if (isEmpty(local) || localUnchanged) return restore(cloud, row.updated_at);
      if (cloudUnchanged) return upload(local);
      return askConflict(local, cloud, row.updated_at);
    }).catch(fail('reconcile'))
      .finally(function () { syncing = false; hqSeen(); });
  }
  function restore(cloud, at, quiet) {
    // quiet = drug račun na tej napravi: tujih zasebnih polj ne prenašamo vanj
    var full = !quiet && typeof opt.unpack === 'function' ? opt.unpack(cloud, rawSnapshot()) : cloud;
    var removed = Object.keys(snapshot()).filter(function (k) { return !(k in cloud); });
    applySnapshot(full);
    var h = hash(stable(cloud));
    meta({ hash: h, cloudAt: at, uid: user.id }); lastHash = h;
    if (!quiet) ls('rx_cloud_restored', '1');
    if (typeof opt.onRestore === 'function') { opt.onRestore(full); if (!quiet) toast(L.restored); status = { state: at ? 'saved' : 'idle', at: at ? Date.parse(at) : 0 }; emit(); }
    else {
      try { sessionStorage.setItem('rx_cloud_pending', JSON.stringify({ set: full, remove: removed })); } catch (e) {}
      // Igra ob zapiranju strani lahko še enkrat shrani staro stanje: to ne sme priti v oblak.
      ready = false; clearTimeout(timer);
      location.reload();
    }
  }

  /* ---------- RXHQ: mRX, zamenjani v RX Portalu ----------
     Menjava v portalu odšteje mRX v shranjeni igri (rx-shop.js, mrxToRx). Igra, ki je medtem odprta, ima v pomnilniku še staro stanje:
     ustavimo njeno shranjevanje (__stop) in jo osvežimo. Zamenjano na drugi napravi najdemo v wallet_ledger (ref mrx:…). */
  var hqAt = Date.now(), hqStop = false;
  function hqDebit(ref, n) {
    var K = 'rxhq_igra_v1', o; try { o = JSON.parse(ls(K)); } catch (e) { return false; }
    var p = o && o.player; if (!p || !(n > 0) || (p.exchangeHistory || []).some(function (x) { return x && x.id === ref; })) return false;
    p.coins = Math.max(0, (+p.coins || 0) - n * 1000); p.totalRxMinted = (+p.totalRxMinted || 0) + n;
    p.exchangeHistory = [{ id: ref, timestamp: Date.now(), kind: 'mrx_to_rx', mRxSpent: n * 1000, rxMinted: n }].concat(p.exchangeHistory || []).slice(0, 20);
    ls(K, JSON.stringify(o)); return true;
  }
  function hqReload() { window.__stop = true; hqStop = true; ready = false; clearTimeout(timer); if (document.visibilityState === 'visible') location.reload(); }
  function hqOut() {
    if (opt.app !== 'rxhq') return; if (hqStop) return hqReload();
    var o; try { o = JSON.parse(ls('rx_mrx_out')); } catch (e) { return; }
    if (!o || !(o.at > hqAt) || (user && o.uid !== user.id)) return; hqAt = o.at; hqDebit(o.ref, o.n); hqReload();
  }
  function hqSeen() {
    if (opt.app !== 'rxhq' || !user || hqStop || conflictOpen || !ready) return;
    var id = user.id;
    sb().then(function (c) { return c.from('wallet_ledger').select('ref,rx_delta,created_at').eq('user_id', id).like('ref', 'mrx:%').order('created_at', { ascending: false }).limit(10); }).then(function (r) {
      if (r.error || !r.data || hqStop || !user || user.id !== id) return;
      var s = null, hit = false; try { s = JSON.parse(ls('rx_mrx_seen')); } catch (e) {}
      if (s && s.uid === id) r.data.forEach(function (x) { if (!s.t || Date.parse(x.created_at) > Date.parse(s.t)) hit = hqDebit(x.ref, x.rx_delta) || hit; });
      ls('rx_mrx_seen', JSON.stringify({ uid: id, t: r.data[0] ? r.data[0].created_at : '' })); if (hit) hqReload();
    }).catch(function () { /* naslednjič */ });
  }

  /* ---------- spremljanje sprememb ---------- */
  function schedule() { clearTimeout(timer); timer = setTimeout(check, DEBOUNCE); }
  function check() {
    if (opt.hubOnly || !user || !ready || syncing || conflictOpen) return;
    var snap = snapshot(), h = hash(stable(snap));
    if (opt.every && Date.now() - lastUp < opt.every * 1000) return;
    if (h !== lastHash || (usage().d || 0) >= 300) upload(snap);
  }
  function flush() { clearTimeout(timer); if (opt.hubOnly || !user || !ready || syncing || conflictOpen) return Promise.resolve(); var s = snapshot(), h = hash(stable(s)); return h !== lastHash || (usage().d || 0) >= 30 ? upload(s) : Promise.resolve(); }
  function watch() {
    try {
      var orig = Storage.prototype.setItem, origRm = Storage.prototype.removeItem;
      Storage.prototype.setItem = function (k) { var r = orig.apply(this, arguments); if (this === window.localStorage && matchKey(k)) schedule(); return r; };
      Storage.prototype.removeItem = function (k) { var r = origRm.apply(this, arguments); if (this === window.localStorage && matchKey(k)) schedule(); return r; };
    } catch (e) {}
    setInterval(check, 30000); setInterval(tick, 15000); activity();
    window.addEventListener('storage', function (e) { if (e.key === 'rx_mrx_out') hqOut(); });
    document.addEventListener('visibilitychange', hqOut, true); window.addEventListener('pageshow', hqOut);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); else if (user) reconcile(); });
    window.addEventListener('pagehide', flush);
    window.addEventListener('online', function () { if (user) reconcile(); });
  }

  /* Aktivne minute za dnevno nagrado robotkov v RXHQ: ena na minuto, samo če se je igralec strani res dotaknil ali je igra izvedla njegov izgovorjen ukaz (RXCloud.active()).
     Minute šteje strežnik po svoji uri (rx_activity_beat), za cel račun skupaj. Prvi dve uri brez preverjanja, potem šteje samo ob
     napredku (RXCloud.progress(), pri igrah z RXShop.earn samodejno), na pol ure pa vpraša »Si še tu?«. */
  var progress = false, here = false, asking = null, acted = false;
  function activity() {
    var off = 0;
    ['pointerdown', 'keydown', 'wheel'].forEach(function (k) { window.addEventListener(k, function (e) { if (e.isTrusted) acted = true; }, { capture: true, passive: true }); });
    setInterval(function () {
      if (!acted || !user || off > 2 || asking || document.visibilityState !== 'visible') return;
      acted = false; beat().then(function (bad) { off = bad ? off + 1 : 0; }, function () { /* brez povezave: ta minuta ne šteje */ });
    }, 60000);
  }
  function beat() {
    var p = progress, h = here; progress = here = false;
    return sb().then(function (c) { return c.rpc('rx_activity_beat', { p_app: opt.app, p_progress: p, p_here: h }); }).then(function (r) {
      if (r && r.data && r.data.status === 'ask') ask();
      if (r && r.data && r.data.status === 'counted') inviteMinute();
      return !!(r && r.error);
    }, function (e) { progress = progress || p; here = here || h; throw e; });
  }
  function ask() {   // majhna kartica, vsakič drugje; igre ne ustavi in je ne prekrije
    if (asking) return; var sl = L === T.sl, box = document.createElement('div'), r = box.attachShadow({ mode: 'open' }); asking = box;
    r.innerHTML = '<style>section{position:fixed;z-index:2147482980;box-sizing:border-box;width:220px;padding:13px 15px 15px;border-radius:16px;background:#111820;color:#f4f8f6;box-shadow:0 0 0 2px #35d07f,0 10px 30px rgba(0,0,0,.5);font:500 14px/1.4 "Plus Jakarta Sans",Inter,system-ui,sans-serif}b{display:block;font-size:17px}p{margin:3px 0 10px;color:#b9c6c4}button{width:100%;min-height:46px;border:0;border-radius:12px;background:#35d07f;color:#06130d;font:700 15px Inter,system-ui,sans-serif;cursor:pointer}button:focus-visible{outline:3px solid #fff}</style>' +
      '<section role="status"><b>' + (sl ? 'Si še tu?' : 'Still there?') + '</b><p>' + (sl ? 'Potrdi, da se ti minute igranja štejejo naprej.' : 'Confirm so your play minutes keep counting.') + '</p><button type="button">' + (sl ? 'Tukaj sem' : 'I’m here') + '</button></section>';
    var c = r.querySelector('section'); c.style.left = Math.round(10 + Math.random() * Math.max(0, innerWidth - 240)) + 'px'; c.style.top = Math.round(80 + Math.random() * Math.max(0, innerHeight - 300)) + 'px';
    r.querySelector('button').onclick = function (e) { if (!e.isTrusted) return; box.remove(); asking = null; here = progress = true; beat().catch(function () { /* poskusi ob naslednji minuti */ }); };
    ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'click', 'keydown'].forEach(function (k) { box.addEventListener(k, function (e) { e.stopPropagation(); }); });
    document.body.appendChild(box);
  }

  /* ---------- Povabi prijatelja ----------
     Povezava https://raxdevlab.com/[igra]/?ime (ali starejša ?p=KODA) velja v vsaki igri: kodo shranimo za 30 dni (prva povezava velja), ob prvi prijavi jo sprejme strežnik.
     Diamante izplača samo strežnik (rx_povabi_*). Okna so v p/portal2.js. */
  var VK = 'rx_vabilo', guestInfo = null, inviteMsg = '', slug = '', NO_NAME = /^(test|debug|dev|reset|admin|apps?|lang|theme|tema|jezik|code|error|state|ref|gate|prehod|anim|wow|demo|new|novo|portal|raxdev|raxdevlab|install|source|utm|info|login|prijava|mute|live|beta|sandbox|preview|embed|full|start|play)$/i;
  function cleanSlug() { if (!slug) return; try { var u = new URL(location.href); u.searchParams.delete(slug); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) { /* naslov ostane */ } slug = ''; }
  function invite() { try { var o = JSON.parse(ls(VK)); return o && o.k && Date.now() - o.at < 2592e6 ? o : null; } catch (e) { return null; } }
  (function () {
    try {
      var u = new URL(location.href), k = (u.searchParams.get('p') || '').toUpperCase();
      if (/^[2-9A-HJKMNP-Z]{7}$/.test(k)) { u.searchParams.delete('p'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
      else {   // ?ime brez vrednosti; iz naslova ga umaknemo šele, ko strežnik potrdi, da je to povabilo
        var q = /^\?([a-z][a-z0-9]{2,23})(?:=?(?:&|$))/i.exec(u.search); if (!q || NO_NAME.test(q[1])) return;
        k = '@' + q[1].toLowerCase(); slug = q[1];
      }
      var o = invite(); if (!o) o = { k: k, at: Date.now() }; if (o.k === k) o.show = 1; ls(VK, JSON.stringify(o));
    } catch (e) { /* brez shrambe */ }
  })();
  function deviceId() { var d = ls('rx_naprava'); if (!d) { d = window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 14) + Math.random().toString(36).slice(2, 10); ls('rx_naprava', d); } return d; }
  function greet() {   // pozdrav povabljenega gosta: samo enkrat, ko odpre povezavo
    var o = invite(); if (!o || !o.show || user || ls(TOKEN_KEY) || NO_OFFER[opt.app]) return; delete o.show; ls(VK, JSON.stringify(o));
    fetch(SB_URL + '/rest/v1/rpc/rx_povabi_kdo', { method: 'POST', headers: { apikey: SB_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ p_koda: o.k }) }).then(function (r) { if (!r.ok) throw new Error('kdo ' + r.status); return r.json(); }).then(function (d) {
      if (!d) { ls(VK, null); return; }
      cleanSlug(); guestInfo = d; if (window.raxP2) window.raxP2('vabi'); else openPortal(null, null, 'vabi');
    }).catch(function (e) { o.show = 1; ls(VK, JSON.stringify(o)); note('vabilo ' + ((e && e.message) || e)); });
  }
  function acceptInvite() {
    var o = invite(); if (!user || !o) return; var id = user.id, sl = L === T.sl;
    sb().then(function (c) { return c.rpc('rx_povabi_sprejmi', { p_koda: o.k, p_naprava: deviceId() }); }).then(function (r) {
      if (r.error) throw r.error; var d = r.data || {}; ls(VK, null); note('vabilo ' + d.status); if (d.status !== 'neznana') cleanSlug(); if (!user || user.id !== id) return;
      if (d.status === 'sprejeto') ls('rx_vabilo_min', id);
      inviteMsg = d.status === 'sprejeto' ? (sl ? (d.ime ? 'Zdaj si v ekipi: ' + d.ime : 'Zdaj si v ekipi svojega prijatelja') : (d.ime ? 'You’re now in ' + d.ime + '’s team' : 'You’re now in your friend’s team'))
        : d.status === 'star' ? (sl ? 'Ta račun že imaš. Povabilo velja za nove igralce.' : 'You already have this account. Invites are for new players.')
        : d.status === 'naprava' ? (sl ? 'Na tej napravi je že igral drug račun, zato povabilo ne šteje.' : 'Another account already played on this device, so the invite doesn’t count.') : '';
      if (!inviteMsg) return; toast(inviteMsg); if (window.raxPortal2 && window.raxPortal2.invited) window.raxPortal2.invited();   // odprto okno portala je nad obvestilom, zato ga pokaže tudi samo
    }).catch(function (e) { note('ERR vabilo ' + ((e && e.message) || e)); });   // poskusi ob naslednjem nalaganju
  }
  /* Testerji: seznam in nagrade ureja lastnik v razvojnem pogledu, izplača jih strežnik (rx_tester). Ob vsaki nagradi igralec vidi zahvalo; dokler je ne zapre, ostane označena.
     Navaden igralec preveri enkrat na dan, tester ob vsakem obisku in na dve minuti. */
  var giftBox = null, giftNext = null, giftAt = 0;
  function testerGift(force, returning) {
    if (!user || giftBox) return; var id = user.id, k = id + '|' + new Date().toDateString(), T1 = ls('rx_tester') === id;
    if (!force && (T1 ? Date.now() - giftAt < 60000 : ls('rx_tester_dan') === k)) return; giftAt = Date.now();
    sb().then(function (c) { return c.rpc('rx_tester'); }).then(function (r) {
      if (r.error) throw r.error; var d = r.data || {}, N = d.nagrade || []; ls('rx_tester_dan', k); ls('rx_tester', d.status === 'ni' ? null : id);
      if (!N.length || !user || user.id !== id) return; if (window.RXShop && window.RXShop.tester) window.RXShop.tester();
      var n = 0; (function wait() { var p = window.raxPortal2; if (returning && window.raxP2 && !(p && p.on) && n++ < 24) return setTimeout(wait, 250); setTimeout(function () { giftCard(N, id); }, returning ? 700 : 0); })();   // po prijavi na raxdevlab se najprej odpre portal
    }).catch(function (e) { note('ERR tester ' + ((e && e.message) || e)); });
  }
  function gemWord(n) { var m = n % 100; return L === T.sl ? (m === 1 ? 'diamant' : m === 2 ? 'diamanta' : m === 3 || m === 4 ? 'diamanti' : 'diamantov') : (n === 1 ? 'diamond' : 'diamonds'); }
  /* Okno za prejeto nagrado, enako v vseh igrah: naslov, razlaga, diamanti, dodatek in gumb. Nagrada je označena kot videna šele, ko ga igralec zapre. */
  function rewardCard(o) {
    var sl = L === T.sl, U = 'https://raxdevlab.com/', host = giftBox = document.createElement('div'), r = host.attachShadow({ mode: 'open' });
    r.innerHTML = '<style>dialog{box-sizing:border-box;width:min(370px,calc(100vw - 32px));max-height:calc(100dvh - 24px);margin:auto;padding:22px 22px 24px;border:0;border-radius:24px;overflow:auto;text-align:center;color:#edf6ef;background:linear-gradient(118deg,rgba(255,255,255,.10),rgba(255,255,255,.03) 27%,transparent 27.6%),radial-gradient(130% 100% at 40% 10%,rgba(0,0,0,.28),rgba(0,0,0,.62)),url(' + U + 'img/u/s4-t.webp) center/78px auto #141816;box-shadow:inset 0 0 0 1.5px rgba(74,212,134,.75),inset 0 0 0 3px rgba(0,0,0,.55),0 18px 50px rgba(0,0,0,.75);font:500 16px/1.45 Inter,system-ui,sans-serif}dialog::backdrop{background:rgba(2,6,4,.72)}dialog:focus{outline:none}i{display:block;width:92px;height:153px;margin:0 auto 6px;background:url(' + U + 'img/u/ek-r.webp) 0 0/600% 100%}h2{margin:0 0 4px;font:700 25px/1.2 "Space Grotesk",Inter,sans-serif}p{margin:0;color:#d3ded8;text-wrap:balance}.g{display:flex;align-items:center;justify-content:center;gap:14px;margin:16px 0;padding:8px 20px 8px 10px;border-radius:20px;background:rgba(0,0,0,.42);box-shadow:inset 0 0 0 1px rgba(108,203,255,.4)}.g img{box-sizing:border-box;width:84px;height:84px;padding:14px;object-fit:contain;background:url(' + U + 'img/u/s4-v.webp) center/100%}.g b{font:700 34px/1 "Space Grotesk",Inter,sans-serif}.g span{font-weight:650;color:#a9e2ff}ul{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:7px;text-align:left}li{display:flex;align-items:center;gap:12px;padding:9px 14px;border-radius:14px;background:rgba(0,0,0,.42)}li span{flex:1;min-width:0;overflow-wrap:anywhere}li b{white-space:nowrap;color:#a9e2ff}q{display:block;margin:0 0 12px;padding:11px 14px;border-radius:14px;background:rgba(255,255,255,.08);color:#fff;quotes:none;overflow-wrap:anywhere}button{width:100%;min-height:52px;padding:0;border:24px solid transparent;border-width:0 24px;border-image:url(' + U + 'img/u/s4-pg.webp) 1 56 fill/0 24px stretch;background:none;color:#fff;font:700 17px Inter,system-ui,sans-serif;text-shadow:0 1px 2px rgba(0,25,10,.75);border-radius:99px;box-shadow:0 6px 14px -4px rgba(0,0,0,.7);cursor:pointer;transition:transform .35s cubic-bezier(.2,1.3,.4,1),filter .2s}button:hover{filter:brightness(1.12)}button:active{transform:scale(.965)}button:focus-visible{outline:3px solid #fff;outline-offset:2px}@media(max-height:560px){i{width:54px;height:90px}}</style>' +
      '<dialog aria-labelledby="h" tabindex="-1" autofocus><i></i><h2 id="h">' + esc(o.h) + '</h2><p>' + esc(o.p) + '</p><div class="g"><img src="' + U + 'assets/rx-cloud/znaki/diamant-512.webp" alt=""><b>+' + o.gems + '</b><span>' + gemWord(o.gems) + '</span></div>' + (o.more || '') + '<button type="button">' + (sl ? 'Super!' : 'Great!') + '</button></dialog>';
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'keydown', 'keyup', 'wheel'].forEach(function (n) { host.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
    document.body.appendChild(host); var D = r.querySelector('dialog'); r.querySelector('button').onclick = function () { D.close(); };
    D.addEventListener('close', function () { host.remove(); giftBox = null; sb().then(function (c) { return c.rpc(o.rpc, { p_videno: o.top }); }).catch(function () { /* okno se pokaže še enkrat */ }); var q = giftNext; giftNext = null; if (q) setTimeout(q, 350); });
    D.showModal(); D.focus();
  }
  function maxId(N) { return Math.max.apply(null, N.map(function (x) { return x.id; })); }
  function sumGems(N) { return N.reduce(function (a, x) { return a + x.gems; }, 0); }
  function giftCard(N, id) {
    if (!user || user.id !== id) return; if (giftBox) { giftNext = function () { giftCard(N, id); }; return; }
    var sl = L === T.sl, neu = N.some(function (x) { return x.vrsta === 'dobrodoslica'; });
    rewardCard({ rpc: 'rx_tester', top: maxId(N), gems: sumGems(N), h: sl ? 'Hvala za testiranje!' : 'Thank you for testing!',
      p: neu ? (sl ? 'Zdaj si med testerji RAXDEVLAB. Tole je zate:' : 'You’re now a RAXDEVLAB tester. This is for you:') : (sl ? 'Zelo nam pomagaš. Tvoja nagrada:' : 'You’re a great help. Your reward:'),
      more: N.filter(function (x) { return x.sporocilo; }).map(function (x) { return '<q>' + esc(x.sporocilo) + '</q>'; }).join('') });
  }
  /* Nagrada za povabilo: kdor je povabil, izve, kdaj je prijatelj odigral 5 minut (5 diamantov) in še 10 minut (15 diamantov).
     Kdor ima svojo povezavo, preveri ob vsakem obisku in na dve minuti, drugi enkrat na dan. */
  var bonusAt = 0;
  function inviteBonus(force, returning) {
    if (!user || opt.app === 'skitriglave') return;   // SkiTriglave pokaže svoje okno, ker doda še 3 življenja
    var id = user.id, k = id + '|' + new Date().toDateString(), V = ls('rx_vabim') === id;
    if (!force && (V ? Date.now() - bonusAt < 60000 : ls('rx_vabim_dan') === k)) return; bonusAt = Date.now();
    sb().then(function (c) { return c.rpc('rx_povabi_nagrade'); }).then(function (r) {
      if (r.error) throw r.error; var d = r.data || {}, N = d.nagrade || []; ls('rx_vabim_dan', k); ls('rx_vabim', d.status === 'ok' ? id : null);
      if (!N.length || !user || user.id !== id) return; if (window.RXShop && window.RXShop.invites) window.RXShop.invites(deviceId());
      var n = 0; (function wait() { var p = window.raxPortal2; if (returning && window.raxP2 && !(p && p.on) && n++ < 24) return setTimeout(wait, 250); setTimeout(function () { bonusCard(N, id); }, returning ? 700 : 0); })();
    }).catch(function (e) { note('ERR nagrada za povabilo ' + ((e && e.message) || e)); });
  }
  function bonusCard(N, id) {
    if (!user || user.id !== id) return; if (giftBox) { giftNext = function () { bonusCard(N, id); }; return; }
    var sl = L === T.sl, o = N[0], one = N.length === 1, f = o.ime ? (sl ? 'Tvoj prijatelj ' : 'Your friend ') + o.ime : (sl ? 'Tvoj prijatelj' : 'Your friend'), g = o.gems + ' ' + gemWord(o.gems);
    var li = function (x) { var i = x.ime || (sl ? 'Prijatelj' : 'Friend'); return '<li><span>' + esc(i) + ', ' + (x.kaj === 'minute' ? (sl ? '15 minut igranja' : '15 minutes played') : (sl ? '5 minut igranja' : '5 minutes played')) + '</span><b>+' + x.gems + '</b></li>'; };
    rewardCard({ rpc: 'rx_povabi_nagrade', top: maxId(N), gems: sumGems(N), h: sl ? 'Nagrada za povabilo!' : 'Invite reward!',
      p: !one ? (sl ? 'Tvoji prijatelji igrajo, zato prejmeš:' : 'Your friends are playing, so you get:')
        : o.kaj === 'minute' ? (sl ? f + ' je odigral še 10 minut, zato prejmeš dodatnih ' + g + '.' : f + ' played another 10 minutes, so you get ' + g + ' more.')
          : (sl ? f + ' je odigral prvih 5 minut, zato prejmeš ' + g + '. Ko odigra še 10 minut, dobiš še 15.' : f + ' played the first 5 minutes, so you get ' + g + '. After another 10 minutes you get 15 more.'),
      more: one ? '' : '<ul>' + N.slice(0, 4).map(li).join('') + (N.length > 4 ? '<li><span>' + (sl ? 'in še ' : 'and ') + (N.length - 4) + (sl ? '' : ' more') + '</span><b>+' + sumGems(N.slice(4)) + '</b></li>' : '') + '</ul>' });
  }
  /* Povabljeni prvih 15 minut: po vsaki šteti minuti strežnik preveri, ali prijatelj že dobi drugi del. */
  function inviteMinute() {
    if (!user || ls('rx_vabilo_min') !== user.id) return;
    sb().then(function (c) { return c.rpc('rx_povabi_preveri'); }).then(function (r) { if (!r.error && r.data && r.data.status !== 'caka') ls('rx_vabilo_min', null); }).catch(function () { /* naslednjo minuto */ });
  }

  /* ---------- UI ---------- */
  var G = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  var CSS = '' +
    '.rxc{--g-bg:#131314;--g-line:#8E918F;--g-tx:#E3E3E3;--g-hover:#1f1f20;--p-bg:#18181a;--p-line:#2e2e31;--p-tx:#ececec;--p-tx2:#a6a6ab;--acc:#2FBF5B;font:500 14px/1.2 Inter,Roboto,system-ui,-apple-system,"Segoe UI",sans-serif;position:relative;display:inline-block}' +
    '.rxc[data-theme=light]{--g-bg:#fff;--g-line:#747775;--g-tx:#1F1F1F;--g-hover:#F8F9FA;--p-bg:#fff;--p-line:#e3e3e3;--p-tx:#1f1f1f;--p-tx2:#5f6368}' +
    '.rxc button{font:inherit;cursor:pointer}.rxc [aria-busy=true]{opacity:.6;cursor:progress}' +
    '.rxc-g{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:44px;padding:0 18px 0 14px;background:var(--g-bg);color:var(--g-tx);border:1px solid var(--g-line);border-radius:999px;white-space:nowrap;transition:background .2s,box-shadow .2s}' +
    '.rxc-g:hover{background:var(--g-hover);box-shadow:0 4px 14px rgba(0,0,0,.25)}' +
    '.rxc-g:focus-visible,.rxc-a:focus-visible{outline:2px solid var(--acc);outline-offset:3px}' +
    '.rxc-a{display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:0 14px 0 6px;border-radius:999px;border:1px solid var(--g-line);background:var(--g-bg);color:var(--g-tx);white-space:nowrap}' +
    '.rxc-av{width:32px;height:32px;border-radius:50%;object-fit:cover;flex:none;box-shadow:0 0 0 2px color-mix(in srgb,var(--acc) 60%,transparent);display:inline-flex;align-items:center;justify-content:center;background:var(--acc);color:#04120a;font-weight:700}' +
    '.rxc-rx{position:relative;width:32px;height:32px;flex:none;display:block}.rxc-rx img{position:absolute;inset:0;width:100%;height:100%;transition:opacity .18s}.rxc[data-compact] .rxc-a .rxc-rx{width:100%;height:100%}' +
    '.rxc-eco{display:flex;width:100%;align-items:center;justify-content:center;gap:8px;min-height:42px;margin-top:10px}.rxc-eco i{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#4ade80;color:#06210f;font:700 12px/1 system-ui,sans-serif}' +
    '.rxc-dot{width:8px;height:8px;border-radius:50%;background:#8E918F;flex:none}.rxc-dot[data-s=saved]{background:#34A853}.rxc-dot[data-s=saving]{background:#FBBC05}.rxc-dot[data-s=offline]{background:#EA4335}' +
    '[data-rx-slot]{display:inline-flex;align-items:center;justify-content:center;flex:none;min-width:var(--rxc-s,40px);min-height:var(--rxc-s,40px)}.rxc-holder{display:inline-flex}' +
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
    '.rxc-bot{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;margin:14px 0 2px;padding:12px 10px 10px;border-radius:16px;border:1px solid color-mix(in srgb,#4ade80 35%,var(--p-line));background:radial-gradient(120% 90% at 50% 100%,rgba(74,222,128,.16),transparent 70%);color:var(--p-tx);cursor:pointer;font:inherit;transition:border-color .2s,transform .2s,box-shadow .2s}' +
    '.rxc-bot:hover{border-color:#4ade80;box-shadow:0 10px 26px rgba(74,222,128,.18)}' +
    '.rxc-bot{position:relative}.rxc-botv{display:block;width:96px;height:112px;margin:-6px 0 -8px}' +
    '.rxc-botv svg{width:58px;height:64px;margin:24px 19px;filter:drop-shadow(0 4px 10px rgba(74,222,128,.35));animation:rxcBob 2.8s ease-in-out infinite}' +
    '.rxc-hi{position:absolute;left:50%;top:6px;transform:translate(14px,6px) scale(.9);opacity:0;pointer-events:none;padding:6px 10px;border-radius:12px 12px 12px 3px;background:#4ade80;color:#06210f;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 6px 16px rgba(74,222,128,.3);transition:opacity .2s,transform .25s cubic-bezier(.3,1.4,.5,1)}' +
    '.rxc-bot:hover .rxc-hi,.rxc-bot:focus-visible .rxc-hi,.rxc-bot.hi .rxc-hi{opacity:1;transform:translate(14px,0) scale(1)}' +
    '.rxc-bot b{font-size:13px;font-weight:600}.rxc-bot small{font-size:11.5px;color:var(--p-tx2);margin:0}' +
    '@keyframes rxcBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}' +
    '@media (prefers-reduced-motion:reduce){.rxc-bot svg{animation:none}}' +
    '.rxc-pop{width:340px}.rxc-hub:empty{display:none}.rxc-pop{max-height:calc(100vh - 150px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}' +
    '.rxc-hh{margin:16px 0 8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--p-tx2);font-weight:600}' +
    '.rxc-hl{margin-top:14px;font-size:13px;color:var(--p-tx2);font-weight:400}' +
    '.rxc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
    '.rxc-pop .rxc-app{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 6px 9px;border-radius:14px;border:1px solid var(--p-line);color:var(--p-tx);text-decoration:none;text-align:center;min-width:0;transition:border-color .2s,transform .2s,background .2s}' +
    '.rxc-pop a.rxc-app:hover{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 10%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--acc) 40%,transparent),0 6px 18px color-mix(in srgb,var(--acc) 18%,transparent)}' +
    '.rxc-pop .rxc-app.here{border-color:color-mix(in srgb,var(--acc) 70%,transparent);background:color-mix(in srgb,var(--acc) 9%,transparent)}' +
    '.rxc-pop .rxc-app b{font-size:12.5px;margin:2px 0 0;line-height:1.2;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.rxc-pop .rxc-app small{font-size:11px;line-height:1.25;word-break:normal;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.rxc-pop .rxc-app .rxc-sum{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;color:var(--p-tx)}' +
    '.rxc-ic2{position:relative;width:48px;height:48px;border-radius:13px;overflow:hidden;flex:none;display:grid;place-items:center;background:linear-gradient(135deg,hsl(var(--h) 62% 44%),hsl(calc(var(--h) + 40) 58% 26%));box-shadow:0 4px 14px rgba(0,0,0,.3)}' +
    '.rxc-ic2 em{font-style:normal;font-weight:800;color:#fff;font-size:16px;letter-spacing:.02em}' +
    '.rxc-ic2 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:var(--p-bg)}' +
    '.rxc-tx{display:flex;flex-direction:column;align-items:inherit;min-width:0;max-width:100%;gap:2px}' +
    '.rxc-list{display:grid;gap:8px}.rxc-pop .rxc-list .rxc-app{flex-direction:row;align-items:center;text-align:left;gap:12px;padding:10px 26px 10px 10px}' +
    '.rxc-list .rxc-tx{align-items:flex-start}.rxc-pop .rxc-list .rxc-app b{font-size:14px;margin:0}.rxc-pop .rxc-list .rxc-app small{font-size:12px}' +
    '.rxc-pop .rxc-list a.rxc-app:hover{transform:none}' +
    '.rxc-here{top:50%!important;right:12px!important;margin-top:-4px}' +
    '.rxc-grid.sm .rxc-ic2{width:40px;height:40px;border-radius:11px}' +
    '.rxc-new{position:absolute;top:5px;right:5px;padding:3px 6px;border-radius:99px;background:#F2A65A;color:#2a1604;font:800 9px/1 Inter,Roboto,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase}' +
    '.rxc-list .rxc-new{top:8px;right:8px}' +
    '.rxc-here{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 25%,transparent)}' +
    '@media (max-width:520px){.rxc:not(.rxc-modal)>.rxc-pop{position:fixed!important;top:64px!important;left:10px!important;right:10px!important;width:auto!important;min-width:0!important;max-width:none!important;max-height:calc(100dvh - 160px);overflow-y:auto;overscroll-behavior:contain}}' +
    '.rxc-foot{display:flex;justify-content:space-between;align-items:center;margin-top:14px}.rxc-foot a{color:var(--p-tx2);font-size:12px;text-decoration:underline;text-underline-offset:3px}' +
    '.rxc-del{padding:4px 0;background:none;border:0;color:var(--p-tx2);font-size:12px!important;text-decoration:underline;text-underline-offset:3px}.rxc-del:hover{color:#EA4335}' +
    '.rxc-btn.dng{background:#D93025;border-color:#D93025;color:#fff;font-weight:600}.rxc-btn:disabled{opacity:.6;cursor:wait}' +
    '.rxc-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483002;padding:12px 18px;border-radius:999px;background:#131314;color:#e3e3e3;border:1px solid #3c3c3f;font:500 14px/1.2 Inter,Roboto,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4)}';

  function theme() {
    var t = typeof opt.theme === 'function' ? safeCall(opt.theme) || 'dark' : (opt.theme || 'auto');
    if (t === 'bg') {
      t = 'dark';
      [document.body, document.documentElement].some(function (el) {
        var c = el && getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
        if (!c || (c.length > 3 && +c[3] === 0)) return false;
        if (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] > 140) t = 'light';
        return true;
      });
    }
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

  /* ---------- moje aplikacije ---------- */
  var SKRITO = { seapalace: 1, alpinewood: 1 };   // v izdelavi: dosegljivo samo z neposredno povezavo, v meniju nikoli
  var ICON = { cutreceipt: 'icon.svg', chefdice: 'img/icon-192.png', 'cleanscan-studio': 'icon-192.png', welcomi360: 'icons/logo.svg' };   // drugje: icons/icon-192.png
  function catalog() {
    if (!CAT) CAT = fetch('/catalog.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (c) { return (c && c.projects) || []; }).catch(function () { CAT = null; return []; });
    return CAT;
  }
  function dur(s) {
    var m = Math.round((s || 0) / 60); if (!s) return '';
    if (m < 1) return '< 1 min'; if (m < 60) return m + ' min';
    return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
  }
  function when(iso) {
    var d = new Date(iso); if (isNaN(d)) return '';
    var a = new Date(); a.setHours(0, 0, 0, 0); var b = new Date(d); b.setHours(0, 0, 0, 0);
    var n = Math.round((a - b) / 864e5);
    return n <= 0 ? L.today : n === 1 ? L.yest : d.toLocaleDateString(L === T.en ? 'en-GB' : 'sl-SI', { day: 'numeric', month: 'numeric' });
  }
  function iconHtml(p) {
    var id = String(p.id || ''), hue = 0;
    for (var i = 0; i < id.length; i++) hue = (hue * 31 + id.charCodeAt(i)) % 360;
    var ini = p.initials || id.replace(/[^a-z0-9]/gi, ' ').trim().split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    /* prava ikona aplikacije: catalog.json → icon (kopija v /assets/icons/apps/), sicer ikona iz mape aplikacije */
    var src = p.icon ? '/' + String(p.icon).replace(/^\//, '') : p.path ? p.path + (ICON[id] || 'icons/icon-192.png') : '';
    return '<span class="rxc-ic2" style="--h:' + hue + '" aria-hidden="true"><em>' + esc(ini) + '</em>' + (src ? '<img src="' + esc(src) + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '</span>';
  }
  function tile(p, r) {
    var here = p.id === opt.app, st = (r && r.stats) || {};
    var url = p.path || ('/' + p.id + '/');
    var info = r ? [dur(st.secs), when(r.updated_at)].filter(Boolean).join(' · ') : '';
    var inner = iconHtml(p) + '<span class="rxc-tx"><b>' + esc(p.name || p.id) + '</b>' + (info ? '<small>' + esc(info) + '</small>' : '') +
      (r && r.summary ? '<small class="rxc-sum">' + esc(r.summary) + '</small>' : '') + '</span>' + (here ? '<i class="rxc-here" title="' + esc(L.here) + '"></i>' : '') +
      (p.new === true ? '<i class="rxc-new">' + esc(L.isNew) + '</i>' : '');   // catalog.json: "new": true
    return here ? '<div class="rxc-app here" aria-current="page">' + inner + '</div>' : '<a class="rxc-app" href="' + esc(url) + '">' + inner + '</a>';
  }
  function hubView(rows, projects) {
    var byId = {}, has = {};
    projects.forEach(function (p) { byId[p.id] = p; });
    projects = projects.filter(function (p) { return !SKRITO[p.id]; });
    rows = rows.filter(function (r) { return !SKRITO[r.app] && (r.app !== 'rx-cloud-test' || r.app === opt.app); });
    rows.forEach(function (r) { has[r.app] = 1; });
    var mine = rows.map(function (r) { return tile(byId[r.app] || { id: r.app, name: r.app }, r); }).join('');
    var more = projects.filter(function (p) { return p.status === 'live' && !has[p.id]; })
      .sort(function (a, b) { return (b.new === true) - (a.new === true); }).map(function (p) { return tile(p, null); }).join('');
    return '<div class="rxc-hh">' + esc(L.apps) + '</div>' + (mine ? '<div class="rxc-list">' + mine + '</div>' : '<div class="rxc-hl">' + esc(L.noApps) + '</div>') +
      (more ? '<div class="rxc-hh">' + esc(L.more) + '</div><div class="rxc-grid sm">' + more + '</div>' : '');
  }
  // Mali zeleni RXDEV1 (kockice) – vedno v Google oknu, klik ga pokliče na pomoč v katerikoli aplikaciji.
  var BOT_SVG = (function () {
    var px = [
      '...WGW...', '.WWWWWWW.', 'WWDDDDDWW', 'WDGDDDGDW', 'WDDDDDDDW', 'WWDDDDDWW', '.WWWWWWW.',
      '..WGGGW..', 'W.WGWGW.W', '..WWGWW..', '..WW.WW..'
    ];
    var col = { G: '#4ade80', W: '#f3f1ea', D: '#0d1a13' }, out = '';
    px.forEach(function (row, y) { row.split('').forEach(function (c, x) { if (col[c]) out += '<rect x="' + (x * 6 + 1) + '" y="' + (y * 6 + 1) + '" width="5.2" height="5.2" rx="1.2" fill="' + col[c] + '"/>'; }); });
    return '<svg viewBox="0 0 56 86" aria-hidden="true">' + out + '<ellipse cx="28" cy="80" rx="20" ry="4" fill="none" stroke="#4ade80" stroke-width="2" opacity=".8"/><ellipse cx="28" cy="80" rx="12" ry="2.2" fill="#4ade80" opacity=".35"/></svg>';
  })();
  function callBot() {
    loadPocket(function () { setTimeout(function () { try { window.RAXDEV_POCKET_OS.open('chat'); } catch (e) { /* prezri */ } }, 150); });
  }
  function botHtml(p) {
    var hi = L.hi + (p && p.first ? ', ' + p.first : '') + '! \uD83D\uDC4B';
    return '<button type="button" class="rxc-bot" data-a="bot"><span class="rxc-hi">' + esc(hi) + '</span><span class="rxc-botv">' + BOT_SVG + '</span><b>' + esc(L.bot) + '</b><small>' + esc(L.botS) + '</small></button>';
  }
  // Isti 3D RXDEV1 iz rxdev-pocket-os.js, samo pomanjšan; brez 3D ostane mala slika.
  function loadPocket(cb) {
    if (window.RAXDEV_POCKET_OS) return cb();
    var s = document.querySelector('script[data-rx-pocket]') || document.querySelector('script[src*="rxdev-pocket-os.js"]');
    if (!s) {
      s = document.createElement('script');
      s.src = 'https://raxdevlab.com/rxdev-pocket-os.js?v=25'; s.defer = true; s.setAttribute('data-rx-pocket', '1');
      document.head.appendChild(s);
    }
    var t0 = Date.now();
    (function wait() { if (window.RAXDEV_POCKET_OS) cb(); else if (Date.now() - t0 < 30000) setTimeout(wait, 150); })();
  }
  function mountMini(box) {
    var v = q(box, '.rxc-botv'); if (!v) return;
    loadPocket(function () {
      try { if (window.RAXDEV_POCKET_OS.mountMini) window.RAXDEV_POCKET_OS.mountMini(v); } catch (e) { /* ostane slika */ }
    });
    var b = q(box, '.rxc-bot');
    if (b) b.addEventListener('touchstart', function () { b.classList.add('hi'); try { window.RAXDEV_POCKET_OS && window.RAXDEV_POCKET_OS.waveMini(); } catch (e) { /* prezri */ } setTimeout(function () { b.classList.remove('hi'); }, 2200); }, { passive: true });
  }
  function paintHub() { mounts.forEach(function (b) { var h = q(b, '.rxc-hub'); if (h && h.__html !== hubHtml) { h.__html = hubHtml; h.innerHTML = hubHtml; } }); }
  function loadHub() {
    if (!user || (hubAt && Date.now() - hubAt < 60000)) return;
    hubAt = Date.now();
    if (!hubHtml) { hubHtml = '<div class="rxc-hl">' + esc(L.loading) + '</div>'; paintHub(); }
    var uid = user.id;
    Promise.all([
      sb().then(function (c) { return c.from(TABLE).select('app,updated_at,stats:data->stats,summary:data->summary').eq('user_id', uid).order('updated_at', { ascending: false }); }),
      catalog()
    ]).then(function (r) {
      if (r[0].error) throw r[0].error;
      if (!user || user.id !== uid) return;
      hubHtml = hubView(r[0].data || [], r[1]); paintHub();
    }).catch(function (e) { hubAt = 0; note('hub ' + ((e && e.message) || e)); hubHtml = ''; paintHub(); });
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
  // Okno se konča vsaj 88 px nad dnom zaslona (spodnje ikone aplikacij ostanejo vidne) in drsi samo znotraj sebe.
  function q(box, sel) { return box.querySelector(sel) || (box.__wrap ? box.__wrap.querySelector(sel) : null); }
  // Okno »plava« nad celo stranjo (v <body>), zato ga glava ali vsebina aplikacije ne more prekriti.
  function floatPop(box) {
    if (box.classList.contains('rxc-modal')) return;
    var pop = box.querySelector('.rxc-pop'); if (!pop) return;
    var w = box.__wrap;
    if (!w || !w.isConnected) {
      w = document.createElement('div'); w.className = 'rxc rxc-wrap';
      // ovoj je velik 0×0 px v spodnjem desnem kotu gumba (brez pointer-events:none, ker iPhone potem ne drsi okna)
      w.style.cssText = 'position:fixed;z-index:2147483000;margin:0;padding:0;border:0;background:none;display:block;width:0;height:0;overflow:visible';
      document.body.appendChild(w); box.__wrap = w;
    }
    w.dataset.theme = box.dataset.theme || '';
    if (box.dataset.compact) w.dataset.compact = '1'; else delete w.dataset.compact;
    w.replaceChildren(pop);
    placeWrap(box);
  }
  function placeWrap(box) {
    var w = box.__wrap; if (!w) return;
    var r = box.getBoundingClientRect();
    w.style.left = r.right + 'px'; w.style.top = r.bottom + 'px';
    w.style.visibility = r.width || r.height ? '' : 'hidden';
  }
  function reflow() { mounts.forEach(function (b) { var p = q(b, '.rxc-pop'); if (p && !p.hidden) { placeWrap(b); fitPop(p); } }); }
  window.addEventListener('scroll', reflow, { passive: true, capture: true });
  function fitPop(pop) {
    try {
      pop.style.maxHeight = '';
      var r = pop.getBoundingClientRect();
      var vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
      var room = Math.round(vh - Math.max(0, r.top) - 88);
      pop.style.maxHeight = Math.max(240, room) + 'px';
    } catch (e) { /* prezri */ }
  }
  window.addEventListener('resize', reflow);
  // Enoten okrogel RX gumb (Ekonomija 3.0): prijavljen igralec ima vedno zelen znak, enako kot na raxdevlab.com. Google »G« je samo na gumbu za prijavo.
  var RXB = '<span class="rxc-rx"><img src="https://raxdevlab.com/assets/rx-cloud/rx-button-on.svg" alt=""></span>';
  /* ---------- skupno okno RX Portal (rx-portal.js): isto okno kot v RXHQ, v vseh aplikacijah ----------
     Naloži se ob prvem kliku (vnaprej se samo shrani v predpomnilnik). Če ga ni mogoče naložiti, velja rezerva. */
  var PORTAL_JS = 'https://raxdevlab.com/assets/rx-cloud/rx-portal.js', portalP = null, portalBusy = false;
  function loadPortal() {
    if (window.RXPortal) return Promise.resolve();
    if (!portalP) portalP = new Promise(function (ok, no) {
      var s = document.createElement('script'), t = setTimeout(no, 12000);
      s.src = PORTAL_JS; s.onload = function () { clearTimeout(t); window.RXPortal ? ok() : no(); };
      s.onerror = function () { clearTimeout(t); s.remove(); no(); };
      document.head.appendChild(s);
    }).catch(function (e) { portalP = null; throw e || new Error('rx-portal'); });
    return portalP;
  }
  function openPortal(btn, fallback, tab) {
    if (portalBusy) return; portalBusy = true;
    if (btn) btn.setAttribute('aria-busy', 'true');
    loadPortal().then(function () {
      if (btn) btn.setAttribute('aria-expanded', 'true');
      return window.RXPortal.open({
        lang: L === T.sl ? 'sl' : 'en', app: opt.app, tab: tab, signIn: signIn, signOut: signOut,
        user: function () { if (!user) return null; var p = profile(); return { id: user.id, email: p.email, username: p.name, avatarUrl: p.avatar || undefined }; },
        statusText: opt.hubOnly ? null : statusText,
        statusState: function () { return status.state; },
        sync: opt.hubOnly ? null : function () { hubAt = 0; return flush().then(reconcile); },
        deleteAccount: askDelete,
        onClose: function () { mounts.forEach(function (b) { var x = b.querySelector('.rxc-a'); if (x) x.setAttribute('aria-expanded', 'false'); }); }
      });
    }).catch(function (e) { note('portal ' + ((e && e.message) || e)); if (fallback) fallback(); })
      .finally(function () { portalBusy = false; if (btn) btn.removeAttribute('aria-busy'); });
  }
  /* ---------- gost: ponudba prijave ob pravem trenutku (rx-offer.js) ----------
     Ko dobi 💎 ali ima 10 minut igranja in shranjen napredek. Otroška aplikacija je ne pokaže nikoli, Breath samo ob 💎. */
  var OFFER_JS = 'https://raxdevlab.com/assets/rx-cloud/rx-offer.js', NO_OFFER = { 'mavricni-prijatelji': 1 }, GEM_ONLY = { breath: 1 };
  function guestGems() { try { var s = JSON.parse(localStorage.getItem('raxdev_ecosystem_v1')); return s && s.raxDiamonds >= 0 ? +s.raxDiamonds : null; } catch (e) { return null; } }
  function offer(reason, shown) {
    var go = function () { if (window.RXOffer.show({ lang: L === T.sl ? 'sl' : 'en', reason: reason, signIn: signIn }) && shown) shown(); };
    if (window.RXOffer) return go();
    if (document.querySelector('script[data-rx-offer]')) return;
    var s = document.createElement('script'); s.src = OFFER_JS; s.setAttribute('data-rx-offer', '1'); s.onload = go; s.onerror = function () { s.remove(); }; document.head.appendChild(s);
  }
  function watchGuest() {
    if (opt.hubOnly || NO_OFFER[opt.app]) return;
    var last = guestGems(), due = false; if (last === null) last = 2;   // nov gost začne z 2 💎, zapis nastane šele ob prvi spremembi
    setInterval(function () {
      if (user || ls(TOKEN_KEY)) { if (window.RXOffer) window.RXOffer.hide(); last = null; due = false; return; }
      var g = guestGems(); if (last !== null && g > last) due = true; if (g !== null) last = g;
      if (document.visibilityState !== 'visible') return;
      if (due) offer('gem', function () { due = false; });
      else if (!GEM_ONLY[opt.app] && (usage().d || 0) >= 600 && !isEmpty(snapshot())) offer('time');
    }, 5000);
  }
  /* Vrnitev s prve prijave: denarnica preveri, ali računu pripada 1 💎 dobrodošlice. */
  function welcomeGem() {
    if (window.RAXDEV_BRIDGE || document.querySelector('script[src*="rx-wallet.js"]')) return;
    var s = document.createElement('script'); s.src = 'https://raxdevlab.com/assets/rx-cloud/rx-wallet.js'; s.async = true; document.head.appendChild(s);
  }
  function warmPortal() {
    setTimeout(function () { if (window.RXPortal || portalP) return; var l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = PORTAL_JS; document.head.appendChild(l); }, 5000);
  }

  function render() {
    var p = user ? profile() : null;
    mounts.forEach(function (box) {
      box.dataset.theme = theme();
      if (opt.compact) box.dataset.compact = '1';
      if (opt.size) box.style.setProperty('--rxc-s', opt.size + 'px');
      var oldPop = q(box, '.rxc-pop');
      var open = oldPop && !oldPop.hidden;
      var keepY = oldPop ? oldPop.scrollTop : 0;
      if (!user) {
        box.__key = '';
        if (box.__wrap) box.__wrap.replaceChildren();
        box.innerHTML = opt.compact
          ? '<button type="button" class="rxc-g rxc-ic" aria-label="' + esc(L.login) + '" title="' + esc(L.login + ' – ' + L.hint) + '">' + G + '</button>'
          : '<button type="button" class="rxc-g" title="' + esc(L.hint) + '">' + G + '<span>' + esc(L.login) + '</span></button>';
        box.firstChild.onclick = function (e) { e.stopPropagation(); openPortal(box.firstChild, signIn); };
        return;
      }
      var key = [user.id, p.name, p.email, p.avatar, L.login, box.dataset.theme, opt.compact ? 1 : 0, opt.hubOnly ? 1 : 0].join('|');
      if (box.__key === key && oldPop && box.querySelector('.rxc-a')) {
        [].forEach.call(box.querySelectorAll('.rxc-dot'), function (d) { d.dataset.s = status.state; });
        [].forEach.call(oldPop.querySelectorAll('.rxc-dot'), function (d) { d.dataset.s = status.state; });
        var stx = oldPop.querySelector('.rxc-st'); if (stx && stx.lastChild && stx.lastChild.nodeType === 3) stx.lastChild.nodeValue = statusText();
        return;
      }
      box.__key = key;
      box.innerHTML = '<button type="button" class="rxc-a" aria-haspopup="true" aria-label="' + esc(L.account + ': ' + p.email) + '">' + RXB +
        (opt.compact ? '' : '<span>' + esc(p.first) + '</span>') + '<i class="rxc-dot" data-s="' + status.state + '"></i></button>' +
        '<div class="rxc-pop"' + (open ? '' : ' hidden') + '><b>' + esc(p.name) + '</b><small>' + esc(p.email) + '</small>' +
        (opt.hubOnly ? '' : '<div class="rxc-st"><i class="rxc-dot" data-s="' + status.state + '"></i>' + esc(statusText()) + '</div>') +
        '<div class="rxc-row">' + (opt.hubOnly ? '' : '<button type="button" class="rxc-btn" data-a="sync">' + esc(L.syncNow) + '</button>') + '<button type="button" class="rxc-btn" data-a="out">' + esc(L.logout) + '</button></div>' + botHtml(p) + '<button type="button" class="rxc-btn rxc-eco" data-rx-economy><i aria-hidden="true">?</i>' + esc(L.eco) + '</button><div class="rxc-hub">' + hubHtml + '</div><div class="rxc-foot"><a href="/zasebnost.html">' + esc(L.priv) + '</a><button type="button" class="rxc-del" data-a="del">' + esc(L.del) + '</button></div></div>';
      floatPop(box);
      var pop = q(box, '.rxc-pop'), rxBtn = box.querySelector('.rxc-a');
      var markOpen = function () { rxBtn.setAttribute('aria-expanded', pop.hidden ? 'false' : 'true'); };
      markOpen();
      if (window.MutationObserver) new MutationObserver(markOpen).observe(pop, { attributes: true, attributeFilter: ['hidden'] });
      // med drsenjem mini robotek ne riše (gladko drsenje tudi na šibkih telefonih)
      pop.addEventListener('scroll', function () { window.__rxcScrollAt = performance.now(); }, { passive: true });
      var oldWindow = function () { pop.hidden = !pop.hidden; if (!pop.hidden) { placeWrap(box); fitPop(pop); pop.scrollTop = 0; loadHub(); mountMini(box); } };
      rxBtn.onclick = function (e) { e.stopPropagation(); if (!pop.hidden) { pop.hidden = true; return; } openPortal(rxBtn, oldWindow); };
      if (!pop.hidden) { placeWrap(box); fitPop(pop); pop.scrollTop = keepY; mountMini(box); }
      pop.onclick = function (e) {
        e.stopPropagation();
        var a = e.target.closest('[data-a]'); if (!a) return;
        if (a.dataset.a === 'sync') { hubAt = 0; flush().then(reconcile).then(loadHub); }
        if (a.dataset.a === 'out') signOut();
        if (a.dataset.a === 'bot') { pop.hidden = true; callBot(); }
        if (a.dataset.a === 'del') askDelete();
      };
    });
  }
  document.addEventListener('click', function () { mounts.forEach(function (b) { var p = q(b, '.rxc-pop'); if (p) p.hidden = true; }); });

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
  /* ---------- izbris računa (funkcija public.delete_my_account v bazi) ---------- */
  function askDelete() {
    mounts.forEach(function (b) { var p = q(b, '.rxc-pop'); if (p) p.hidden = true; });
    var wrap = document.createElement('div'); wrap.className = 'rxc rxc-modal'; wrap.dataset.theme = theme();
    wrap.innerHTML = '<div class="rxc-pop" role="dialog" aria-modal="true"><b>' + esc(L.delT) + '</b><small style="word-break:normal">' + esc(L.delP) + '</small>' +
      '<div class="rxc-row" style="margin-top:16px"><button type="button" class="rxc-btn" data-k="no">' + esc(L.no) + '</button><button type="button" class="rxc-btn dng" data-k="yes">' + esc(L.delYes) + '</button></div></div>';
    document.body.appendChild(wrap);
    wrap.onclick = function (e) {
      var b = e.target.closest('[data-k]');
      if (!b) { if (e.target === wrap) wrap.remove(); return; }
      if (b.dataset.k === 'no') return wrap.remove();
      [].forEach.call(wrap.querySelectorAll('button'), function (x) { x.disabled = true; });
      deleteAccount().catch(function (err) { wrap.remove(); toast(L.delFail); fail('delete')(err); });
    };
  }
  function deleteAccount() {
    return sb().then(function (c) {
      return c.rpc('delete_my_account').then(function (r) { if (r.error) throw r.error; return c; });
    }).then(function (c) {
      clearTimeout(timer); user = null;
      Object.keys(snapshot()).forEach(function (k) { ls(k, null); });
      ls(metaKey(), null); ls(statKey(), null); ls('rx_backup_' + opt.app, null);
      ls('rx_cloud_deleted', '1');
      return c.auth.signOut({ scope: 'local' }).catch(function () {});
    }).then(function () { ls(TOKEN_KEY, null); location.reload(); });
  }

  function safe(f, x) { try { return f(x); } catch (e) { return ''; } }

  function setLang() {
    var l = typeof opt.lang === 'function' ? safeCall(opt.lang) : opt.lang;
    L = T[l] || T[(document.documentElement.lang || navigator.language || 'sl').slice(0, 2).toLowerCase()] || T.en;
  }

  /* ---------- init ---------- */
  function slots() {
    var holder = document.createElement('span'); holder.className = 'rxc-holder';
    var queued = false, popY = 0;
    // igra lahko svojo glavo med tekom izriše na novo: gumb in odprt meni takoj (pred izrisom) vrnemo nazaj
    holder.addEventListener('scroll', function (e) { popY = e.target.scrollTop; }, true);
    function place() {
      queued = false;
      var all = document.querySelectorAll(opt.slot), to = null;
      // prednost ima mesto, ki je res na vrhu (ne skrito za začetnim zaslonom); sicer ostane, kjer je
      var shown = [].filter.call(all, function (el) { return el.getClientRects().length; });
      for (var i = 0; i < shown.length && !to; i++) {
        var r = shown[i].getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (hit && shown[i].contains(hit)) to = shown[i];
      }
      if (!to && shown.indexOf(holder.parentNode) < 0) to = shown[0] || null;
      if (to && holder.parentNode !== to) {
        var pop = holder.firstChild ? q(holder.firstChild, '.rxc-pop') : null, y = pop ? pop.scrollTop : 0;
        to.appendChild(holder); if (pop) { pop.scrollTop = y; if (holder.firstChild) placeWrap(holder.firstChild); }
      }
      if (holder.firstChild && holder.firstChild.dataset.theme !== theme()) render();
    }
    function later() { if (!queued) { queued = true; setTimeout(place, 30); } }
    mount(holder);
    new MutationObserver(function () { if (holder.isConnected) later(); else place(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    window.addEventListener('resize', later);
    setInterval(place, 1000);
    place();
  }
  function init(o) {
    opt = o || {};
    if (!opt.app || String(opt.app).length > 40) throw new Error('RXCloud.init: app is required (max 40 chars)');
    setLang();
    if (!opt.hubOnly) { var p0 = usage(); p0.s = (p0.s || 0) + 1; usage(p0); }
    // Jezik in tema sledita strani (html lang / data-*), če ju aplikacija spremeni.
    var lastLT = '';
    try { new MutationObserver(function () { setLang(); var k = (document.documentElement.lang || '') + '|' + theme(); if (k !== lastLT) { lastLT = k; render(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class', 'data-mode', 'data-theme'] }); } catch (e) {}
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var ready = function () { mount(opt.mount); if (opt.slot) slots(); warmPortal(); watchGuest(); setTimeout(greet, window.raxP2 ? 300 : 1500); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
    if (!opt.hubOnly) watch();

    var params = new URLSearchParams(location.search);
    var returning = params.has('code');
    var err = params.get('error_description') || params.get('error');
    if (err) { toast(L.failed + ': ' + err); history.replaceState(null, '', returnUrl() + location.hash); }
    if (ls('rx_cloud_deleted')) { ls('rx_cloud_deleted', null); setTimeout(function () { toast(L.deleted); }, 600); }
    if (ls('rx_cloud_restored')) { ls('rx_cloud_restored', null); setTimeout(function () { toast(L.restored); }, 600); }
    // Prijava v drugem zavihku ali na drugi RAXDEV strani → zaznaj jo tudi tukaj.
    window.addEventListener('storage', function (e) { if (e.key === TOKEN_KEY && e.newValue && !started) start(false); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && !started && ls(TOKEN_KEY)) start(false); });
    window.addEventListener('pageshow', function (e) { if (e.persisted && user) reconcile(); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { testerGift(); inviteBonus(); } });
    setInterval(function () { if (document.visibilityState !== 'visible' || !user) return; if (ls('rx_tester') === user.id) testerGift(); if (ls('rx_vabim') === user.id) inviteBonus(); }, 120000);
    if (!returning && !ls(TOKEN_KEY)) return Promise.resolve(null); // ni prijave → knjižnice ne nalagamo
    return start(returning);
  }

  var started = false;
  function start(returning) {
    started = true;
    return sb().then(function (c) {
      c.auth.onAuthStateChange(function (ev, session) {
        var was = user && user.id; user = session ? session.user : null;
        if (!user || user.id !== was) { hubHtml = ''; hubAt = 0; }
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
      if (user && returning) ls('rx_welcome_due', '1');
      if (user) { setTimeout(acceptInvite, returning ? 200 : 600); setTimeout(function () { testerGift(returning, returning); }, returning ? 400 : 2500); setTimeout(function () { inviteBonus(returning, returning); }, returning ? 900 : 3000); }
      if (user) return reconcile().then(function () { if (ls('rx_welcome_due')) { ls('rx_welcome_due', null); setTimeout(welcomeGem, 3000); } return user; });
      return null;
    }).catch(function (e) { started = false; fail('init')(e); return null; });
  }

  // Skupna razlaga ekonomije: naloži se šele ob prvem odprtju. Deluje na vsakem gumbu z data-rx-economy.
  var ecoLoading = null;
  function economy(o) {
    if (window.RXEconomy) return window.RXEconomy.open(o);
    if (!ecoLoading) ecoLoading = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = 'https://raxdevlab.com/assets/rx-cloud/rx-economy.js?v=2'; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
    ecoLoading.then(function () { window.RXEconomy.open(o); }, function () { ecoLoading = null; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-rx-economy]') : null;
    if (b) { e.preventDefault(); e.stopPropagation(); economy({ lang: L === T.sl ? 'sl' : 'en' }); }
  }, true);

  window.RXCloud = {
    open: function () { openPortal(null, null); },   // odpre okno RX Portal
    economy: economy,
    progress: function () { progress = true; },   // pokliči ob nadgradnji, naročilu, končani stopnji (ne ob navadnem dotiku)
    active: function () { acted = true; },   // igra z glasom: pokliči, ko igra izvede izgovorjen ukaz (ne ob samem govoru)
    init: init,
    signIn: signIn,
    signOut: signOut,
    deleteAccount: askDelete,
    sync: function () { return flush().then(reconcile); },
    user: function () { return user; },
    status: function () { return status; },
    onChange: function (f) { listeners.push(f); },
    mount: mount,
    invite: { guest: function () { return guestInfo; }, message: function () { return inviteMsg; }, device: deviceId },
    debug: function () { return { user: user && user.email, status: status, lastError: lastError, log: log.slice(), ua: navigator.userAgent }; }
  };
})();
