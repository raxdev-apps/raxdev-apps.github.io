// Prijava z Google prek Supabase Auth (ena prijava za vse strani na raxdev-apps.github.io).
import { CONFIG } from './config.js';
import { t } from './i18n.js';

const SB_REF = (() => { try { return new URL(CONFIG.supabase.url).hostname.split('.')[0]; } catch { return ''; } })();
const TOKEN_KEY = `sb-${SB_REF}-auth-token`;

let clientPromise = null;
let user = null;

export const currentUser = () => user;

export function getClient() {
  if (!CONFIG.supabase.url || !CONFIG.supabase.anonKey) return null;
  if (!clientPromise) {
    clientPromise = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
      .then(({ createClient }) => createClient(CONFIG.supabase.url, CONFIG.supabase.anonKey, {
        auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true }
      }));
  }
  return clientPromise;
}

/** Stran, na katero se vrnemo po prijavi (trenutna stran brez parametrov). */
const returnUrl = () => location.origin + location.pathname;

export async function signInWithGoogle() {
  const sb = await getClient();
  if (!sb) return false;
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: returnUrl(), queryParams: { prompt: 'select_account' } }
  });
  if (error) throw error;
  return true;
}

export async function signOut() {
  const sb = await getClient();
  if (sb) await sb.auth.signOut();
}

/* ---------- UI ---------- */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function profile(u) {
  const m = u?.user_metadata || {};
  const name = m.full_name || m.name || (u?.email || '').split('@')[0];
  return { name, first: String(name).split(' ')[0], email: u?.email || '', avatar: m.avatar_url || m.picture || '' };
}

function avatarHtml(p) {
  const initial = esc((p.first || '?').charAt(0).toUpperCase());
  return p.avatar
    ? `<img class="acc-av" src="${esc(p.avatar)}" alt="" width="24" height="24" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'acc-av acc-av-txt',textContent:'${initial}'}))">`
    : `<span class="acc-av acc-av-txt">${initial}</span>`;
}

function render() {
  const p = user ? profile(user) : null;
  document.documentElement.classList.toggle('rx-signed-in', !!user);

  document.querySelectorAll('.btn-google[data-action="login"]').forEach((btn) => {
    let acc = btn.nextElementSibling?.classList.contains('btn-account') ? btn.nextElementSibling : null;
    if (!user) { btn.hidden = false; acc?.remove(); return; }
    btn.hidden = true;
    if (!acc) {
      acc = document.createElement('button');
      acc.type = 'button';
      acc.className = 'btn-account';
      acc.dataset.action = 'account';
      btn.after(acc);
    }
    acc.setAttribute('aria-label', `${t('auth.account')}: ${p.email}`);
    acc.title = p.email;
    acc.innerHTML = `${avatarHtml(p)}<span>${esc(p.first)}</span>`;
  });

  // Kartica »En račun za vse igre«.
  const txt = document.querySelector('.account .muted');
  if (txt) {
    txt.dataset.i18n = user ? 'auth.cardText' : 'account.text';
    txt.textContent = t(txt.dataset.i18n);
  }

  // Okno za račun.
  const dlg = document.getElementById('login-dialog');
  if (dlg && user) {
    dlg.querySelector('#login-title').textContent = p.name;
    const para = dlg.querySelector('[data-i18n="login.text"], .acc-info');
    if (para) { para.removeAttribute('data-i18n'); para.className = 'muted acc-info'; para.innerHTML = `${esc(p.email)}<br>${esc(t('auth.cardText'))}`; }
    if (!dlg.querySelector('[data-action="logout"]')) {
      const out = document.createElement('button');
      out.type = 'button';
      out.className = 'btn btn-ghost';
      out.dataset.action = 'logout';
      out.dataset.i18n = 'auth.logout';
      out.textContent = t('auth.logout');
      dlg.querySelector('form')?.prepend(out);
    }
  }
}

/** Ob vsakem nalaganju: obdela vrnitev z Googla (?code=…) in obnovi shranjeno sejo. */
export async function initAuth({ onToast } = {}) {
  const params = new URLSearchParams(location.search);
  const returning = params.has('code');
  const oauthError = params.get('error_description') || params.get('error');
  let hasStored = false;
  try { hasStored = !!localStorage.getItem(TOKEN_KEY); } catch { /* prezri */ }

  if (oauthError) {
    onToast?.(`${t('auth.failed')}: ${oauthError}`);
    history.replaceState(null, '', returnUrl() + location.hash);
  }

  document.addEventListener('rx:lang', render);
  if (!returning && !hasStored) return; // anonimni obiskovalec: knjižnice ne nalagamo po nepotrebnem

  const sb = await getClient();
  if (!sb) return;
  sb.auth.onAuthStateChange((event, session) => {
    const was = !!user;
    user = session?.user || null;
    render();
    if (event === 'SIGNED_OUT' && was) location.reload();
    document.dispatchEvent(new CustomEvent('rx:auth', { detail: { user } }));
  });
  const { data } = await sb.auth.getSession();
  user = data?.session?.user || null;
  render();
  if (returning && location.search.includes('code=')) history.replaceState(null, '', returnUrl() + location.hash);
  if (t('auth.welcome') === 'auth.welcome') {
    await new Promise((r) => { document.addEventListener('rx:lang', r, { once: true }); setTimeout(r, 4000); });
    render();
  }
  if (returning) onToast?.(user ? `${t('auth.welcome')}, ${profile(user).first}!` : t('auth.failed'));
}
