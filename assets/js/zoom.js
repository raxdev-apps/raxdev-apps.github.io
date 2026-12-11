// v2.5 · Povečava slike: klik na naslovno sliko (sprednja škatla vrtiljaka, izpostavljeni projekt) jo odpre čez zaslon.
// Slika »zraste« iz mesta, kjer je bila (FLIP). Zapre se s klikom, tipko Esc ali gumbom ×.
import { t } from './i18n.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let box = null, img = null, cap = null, open = null, from = null, last = null;

function build() {
  box = document.createElement('div');
  box.className = 'zoom';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = `
    <button type="button" class="zoom-x" aria-label="×"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <figure class="zoom-fig"><img alt=""><figcaption><span class="zoom-name"></span><a class="btn zoom-open" href="#"></a></figcaption></figure>`;
  document.body.append(box);
  img = box.querySelector('img');
  cap = box.querySelector('figcaption');
  open = box.querySelector('.zoom-open');
  box.addEventListener('click', (e) => { if (!e.target.closest('.zoom-open')) close(); });
  document.addEventListener('keydown', (e) => { if (!box.hidden && e.key === 'Escape') { e.preventDefault(); close(); } });
}

/** src: slika, name: ime projekta, href: podstran (neobvezno), accent: barva, origin: element, iz katerega slika zraste. */
export function zoomImage({ src, name = '', href = '', accent = '', origin = null }) {
  if (!src) return;
  if (!box) build();
  last = document.activeElement;
  from = origin ? origin.getBoundingClientRect() : null;
  img.src = src;
  img.alt = name;
  box.style.setProperty('--za', accent || 'var(--acc)');
  box.querySelector('.zoom-name').textContent = name;
  box.querySelector('.zoom-x').setAttribute('aria-label', t('carousel.close'));
  box.setAttribute('aria-label', name || t('carousel.zoom'));
  open.hidden = !href;
  if (href) { open.href = href; open.textContent = t('carousel.open'); }
  box.hidden = false;
  document.documentElement.classList.add('zoom-on');
  requestAnimationFrame(() => {
    box.classList.add('on');
    if (from && !reduce.matches) {
      const to = img.getBoundingClientRect();
      if (to.width) {
        const s = from.width / to.width;
        img.animate([
          { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${s})`, borderRadius: '12px' },
          { transform: 'none', borderRadius: '18px' }
        ], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    }
    box.querySelector('.zoom-x').focus({ preventScroll: true });
  });
}

function close() {
  if (!box || box.hidden) return;
  box.classList.remove('on');
  document.documentElement.classList.remove('zoom-on');
  setTimeout(() => { box.hidden = true; img.removeAttribute('src'); }, reduce.matches ? 0 : 260);
  last?.focus?.({ preventScroll: true });
}

/** Izpostavljeni projekt: klik na sliko jo poveča. */
export function initZoom() {
  document.addEventListener('click', (e) => {
    const im = e.target.closest?.('.featured-shot img');
    if (!im) return;
    e.preventDefault();
    const card = im.closest('.featured');
    zoomImage({ src: im.currentSrc || im.src, name: card?.querySelector('h2')?.textContent || '', accent: getComputedStyle(card).getPropertyValue('--accent'), origin: im });
  });
}
