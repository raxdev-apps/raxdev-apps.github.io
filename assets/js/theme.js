// Barvne teme: temna (privzeta), svetla, oranžna, zelena.
// v2.4: vsak nov obisk se začne v temni temi; izbira velja do zaprtja zavihka (sessionStorage), tudi na podstraneh.
// Tema se nastavi že v <head> (brez utripa); tukaj samo gumbi in barva brskalnika.
import { local, session, KEYS } from './store.js';

export const THEMES = ['dark', 'light', 'orange', 'green'];
const BAR = { dark: '#14110F', light: '#F7F3EE', orange: '#1E0F07', green: '#0A1712' };

export function initTheme() {
  local.remove(KEYS.theme);   // stara trajna izbira iz v1.5–v2.3 ne velja več
  const root = document.documentElement;
  const buttons = [...document.querySelectorAll('[data-theme-set]')];
  const meta = document.querySelector('meta[name="theme-color"]');

  let apply = function (name, save) {
    if (!THEMES.includes(name)) name = 'dark';
    root.dataset.theme = name;
    if (meta) meta.setAttribute('content', BAR[name]);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === name)));
    if (save) session.set(KEYS.theme, name);
    document.dispatchEvent(new CustomEvent('rx:theme', { detail: name }));
  };

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.themeSet, true)));
  // v4.6 · tema je naša izbira (shranjena v seji, sicer temna). Če jo kdo od zunaj prepiše
  // (npr. okvir predogleda nastavi data-theme po svoji temi), jo takoj vrnemo.
  const saved = session.get(KEYS.theme);
  let current = THEMES.includes(saved) ? saved : 'dark';
  const origApply = apply;
  apply = (name, save) => { current = THEMES.includes(name) ? name : 'dark'; origApply(current, save); };
  new MutationObserver(() => { if (root.dataset.theme !== current) origApply(current, false); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  apply(current, false);
}
