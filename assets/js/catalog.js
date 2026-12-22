// Katalog projektov: edini vir vsebine za pasico, izpostavljeni projekt, kategorije in naprave v naslovnem delu.
import { t, pick } from './i18n.js';
import { CONFIG } from './config.js';

let data = null;

export async function loadCatalog() {
  const res = await fetch('catalog.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`catalog: ${res.status}`);
  data = await res.json();
  // Ena vrsta izdelkov = ena barva po vsej strani (barva kategorije prevlada nad barvo posameznega izdelka).
  const cats = Object.fromEntries(data.categories.map((c) => [c.id, c]));
  // Lastni barvi izdelka ostaneta shranjeni (own*) za 3D vrtiljak v naslovnem delu (v2.2).
  data.projects.forEach((p, i) => { p.ownAccent = p.accent; p.ownTint = p.tint; const c = cats[p.category]; if (c) { p.accent = c.accent; p.tint = c.tint; } p._i = i; });
  // Najprej objavljeni, nato v izdelavi (znotraj tega vrstni red iz kataloga).
  data.projects.sort((a, b) => (b.status === 'live') - (a.status === 'live') || a._i - b._i);
  // v2.2.1 · Na strani so samo objavljeni projekti. Nedokončani ostanejo v katalogu (all) za neposredne povezave na podstrani.
  data.all = data.projects;
  data.projects = data.all.filter((p) => p.status === 'live');
  return data;
}

export const catalog = () => data;
/** Polni naslov aplikacije (deluje tudi v predogledu in na podstraneh z <base>). */
export const appUrl = (p) => (p.path ? new URL(p.path.replace(/^\//, ''), CONFIG.siteUrl).href : null);
export const byId = (id) => (data.all || data.projects).find((p) => p.id === id);
export const typeOf = (p) => data.types[p.type] || { label: { sl: p.type, en: p.type }, accent: '#E0A35B', tint: '#221D19' };

/** Projekt je NOV, če ima v katalogu `new: true` ali je bil dodan pred manj kot `site.newDays` dnevi. */
export function isNew(p, now = Date.now()) {
  if (p.new === true) return true;
  if (!p.added) return false;
  const added = Date.parse(p.added + 'T00:00:00');
  if (Number.isNaN(added)) return false;
  const days = (now - added) / 86400000;
  return days >= 0 && days < (data.site.newDays ?? 30);
}

export function badges(p) {
  const out = [];
  if (p.status === 'live') out.push({ cls: 'live', text: t(p.beta ? 'badge.beta' : 'badge.live') + (p.version ? ` v${p.version}` : '') });
  else out.push({ cls: 'soon', text: t('badge.soon') });
  if (isNew(p)) out.push({ cls: 'new', text: t('badge.new') });
  return out;
}

export function filterProjects(filterId) {
  const f = data.filters.find((x) => x.id === filterId) || data.filters[0];
  return f.types ? data.projects.filter((p) => f.types.includes(p.type)) : data.projects.slice();
}

export const desc = (p) => (p.desc ? pick(p.desc) : t('card.descSoon'));
