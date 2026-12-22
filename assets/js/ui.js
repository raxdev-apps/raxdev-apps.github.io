// Meni, okno za prijavo (demo), deljenje kode priporočila, obvestila.
import { CONFIG } from './config.js';
import { t } from './i18n.js';
import { signInWithGoogle, signOut, initAuth } from './auth.js';

let toastTimer = 0;
export function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

export function initMenu() {
  const btn = document.getElementById('menu-btn');
  const nav = document.getElementById('nav');
  if (!btn || !nav) return;
  const set = (open) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.dataset.i18nAttr = `aria-label:${open ? 'nav.close' : 'nav.menu'}`;
    btn.setAttribute('aria-label', t(open ? 'nav.close' : 'nav.menu'));
  };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
  window.matchMedia('(min-width: 960px)').addEventListener?.('change', (m) => { if (m.matches) set(false); });
}

let portalLoad = null;
async function openPortalWindow(signIn) {
  try {
    portalLoad ||= new Promise((ok, no) => {
      if (window.RXPortal) return ok();
      const s = document.createElement('script');
      s.src = '/assets/rx-cloud/rx-portal.js';
      s.onload = ok; s.onerror = no; setTimeout(no, 12000);
      document.head.append(s);
    });
    await portalLoad;
    window.RXPortal.open({ app: 'raxdev-home', lang: document.documentElement.lang === 'en' ? 'en' : 'sl', user: () => null, signIn });
    return true;
  } catch { portalLoad = null; return false; }
}

export function initActions() {
  const dialog = document.getElementById('login-dialog');

  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;

    if (action === 'login') {
      // Vsi gumbi za Google odprejo isto okno RX Portal; če se ne naloži, gre neposredno v prijavo.
      if (await openPortalWindow(() => signInWithGoogle().catch((err) => toast(err?.message || t('auth.failed'))))) return;
      try {
        const started = await signInWithGoogle();
        if (!started && dialog?.showModal) dialog.showModal();
      } catch (err) {
        toast(err?.message || t('auth.failed'));
      }
    }

    if (action === 'account' && dialog?.showModal) dialog.showModal();

    if (action === 'logout') {
      el.disabled = true;
      try { await signOut(); } finally { location.reload(); }
    }

    if (action === 'copy-ref') {
      const url = `${CONFIG.siteUrl}?ref=${encodeURIComponent(CONFIG.demoReferralCode)}#kontakt`;
      try { await navigator.clipboard.writeText(url); toast(t('ref.copied')); }
      catch { toast(url); }
    }

    if (action === 'demo') toast(t('toast.demo'));
  });

  initAuth({ onToast: toast });

  // Klik na ozadje zapre okno.
  dialog?.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
}
