// RAXDEV · glavna stran · vstopna točka (ES moduli, brez build koraka).
import { detectLang, setLang, t } from './i18n.js';
import { loadCatalog, catalog } from './catalog.js';
import { renderFeatured, renderCategories } from './render.js';
import { initForm } from './form.js';
import { initMenu, initActions } from './ui.js';
import { runIntro, replayIntro, connectCarousel } from './intro.js';
import { initCarousel } from './carousel.js';
import { initZoom } from './zoom.js';
import { initFx } from './fx.js';
import { initView } from './view.js';
import { initTheme } from './theme.js';
import { initMusic } from './music.js';
import { initField, initTilt, initTransition } from './wow.js';
import { initMosaic } from './mosaic.js';
import { initCircuit } from './circuit.js';
import { initVcard } from './vcard.js';

const $ = (id) => document.getElementById(id);

/** v2.4 · Izhod: stran se zmanjša, zamegli in potemni, nato ponovno nalaganje (intro RX se predvaja ob vsakem nalaganju). */
function reloadWithIntro() {
  const root = document.documentElement;
  if (root.classList.contains('rx-leave')) return;
  try { history.scrollRestoration = 'manual'; } catch { /* prezri */ }
  history.replaceState(null, '', location.pathname + location.search);
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('rx-leave');
  try { sessionStorage.removeItem('rx_gate'); } catch { /* prezri */ }   // v2.5: po dvokliku se pokaže predstran
  setTimeout(() => { window.scrollTo(0, 0); location.reload(); }, quick ? 60 : 560);
}

async function boot() {
  runIntro();
  initMenu();
  initActions();
  initView();
  initVcard();
  initTheme();
  initZoom();
  // Klik na logotip RX: na vrh, nato se znak RX sestavi iz kockic in razprši v škatle vrtiljaka (v2.2).
  // v2.4 · Hiter dvoklik: celotna stran se animira (razpade) in znova naloži prek intra RX iz kockic.
  let brandTimer = 0, brandLast = 0;
  document.querySelector('.brand')?.addEventListener('click', (e) => {
    e.preventDefault();
    const now = performance.now();
    if (now - brandLast < 380) { clearTimeout(brandTimer); brandLast = 0; reloadWithIntro(); return; }
    brandLast = now;
    brandTimer = setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      history.replaceState(null, '', location.pathname + location.search);
      replayIntro();
    }, 260);
  });
  $('year').textContent = new Date().getFullYear();

  // Jezik in katalog nalagamo vzporedno.
  const [langResult, catResult] = await Promise.allSettled([setLang(detectLang()), loadCatalog()]);
  if (langResult.status === 'rejected') console.error(langResult.reason);
  initMusic();

  initForm({
    form: $('order-form'),
    status: $('form-status'),
    submit: $('form-submit'),
    thanks: $('form-thanks'),
    again: $('form-again'),
    mail: $('form-mail'),
    phoneHint: $('phone-hint')
  });

  document.querySelectorAll('[data-lang]').forEach((b) =>
    b.addEventListener('click', () => setLang(b.dataset.lang, { remember: true }).catch(console.error))
  );

  if (catResult.status === 'rejected') {
    console.error(catResult.reason);
    const msg = document.createElement('p');
    msg.className = 'banner-msg';
    msg.textContent = t('error.catalog');
    $('projekti').replaceChildren(msg);
    return;
  }

  $('site-version').textContent = catalog().site.version;

  // v2.2 · 3D vrtiljak projektov namesto treh lebdečih naprav.
  const hero = $('vrh');
  const car = initCarousel($('projekti'), hero);
  connectCarousel(car);

  const renderAll = () => {
    renderFeatured($('featured'));
    renderCategories($('categories'));
  };
  renderAll();
  document.addEventListener('rx:lang', () => { car.render(); renderAll(); });

  // Ustavi animacije naslovnega dela, ko ni na zaslonu.
  new IntersectionObserver(([e]) => hero.classList.toggle('paused', !e.isIntersecting)).observe(hero);

  // F2 · WOW
  initField(hero); initMosaic(hero);
  // v2.8 · efekt ozadja (nevronska mreža / AI načrt) okoli vrtiljaka
  initFx(hero.querySelector('.hero-bg'), undefined, { ptrHost: hero, focus: () => {
    const h = hero.getBoundingClientRect(), s = car.stage.getBoundingClientRect();
    return { x: s.left - h.left + s.width / 2, y: s.top - h.top + s.height * 0.46, r: Math.min(s.width, 520) * 0.32 };
  } });
  const cats = catalog().categories.map((c) => c.accent);
  initCircuit({ hero, colors: cats });
  initTilt();
  initTransition();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
