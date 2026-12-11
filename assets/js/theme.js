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

  function apply(name, save) {
    if (!THEMES.includes(name)) name = 'dark';
    root.dataset.theme = name;
    if (meta) meta.setAttribute('content', BAR[name]);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === name)));
    if (save) session.set(KEYS.theme, name);
    document.dispatchEvent(new CustomEvent('rx:theme', { detail: name }));
  }

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.themeSet, true)));
  apply(root.dataset.theme, false);
}
