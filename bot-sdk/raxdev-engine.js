/**
 * RAXDEV Smart Offline Engine v4.0
 * v4: prepoznava izdelkov po imenu (tudi z zatipki) iz vnosov z `entity`/`names`, izbira vidika vprašanja
 *     (kaj je, funkcije, cena, povezava, verzija, navodila), spomin na zadnji izdelek za nadaljnja vprašanja
 *     in nevsiljiv prodajni poziv (brain[lang].salesCta). Stari vnosi delujejo kot prej.
 *
 * RAXDEV Smart Offline Engine v3.0
 * Kontekstni spomin pogovora, prepoznavanje več namenov (multi-intent),
 * toleranca na zatipke (fuzzy matching) in anti-repeat spomin (SL/EN).
 */
(function () {
  const SEEN_KEY = 'raxdev_bot_seen_v3';
  const CONTEXT_KEY = 'raxdev_bot_ctx_v3';

  function normalizeText(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[čć]/g, 'c')
      .replace(/[š]/g, 's')
      .replace(/[ž]/g, 'z')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenize(str) {
    const norm = normalizeText(str);
    if (!norm) return [];
    const stopWords = new Set([
      'a', 'ali', 'am', 'an', 'and', 'are', 'as', 'at', 'be', 'bi', 'bo', 'by',
      'da', 'de', 'do', 'for', 'from', 'how', 'in', 'is', 'it', 'je', 'kaj',
      'kako', 'ki', 'ko', 'la', 'mi', 'na', 'ne', 'of', 'on', 'or', 'pa', 'se',
      'sem', 'so', 'ta', 'te', 'the', 'to', 'v', 'za', 'ze', 'zdaj', 'lahko',
      'me', 'ti', 'vas', 'nam', 'tega', 'tem', 'tudi', 'vec', 'se'
    ]);
    return norm.split(' ').filter((t) => t.length >= 2 && !stopWords.has(t));
  }

  function stemApprox(word) {
    if (word.length <= 4) return word;
    return word.replace(/(ami|emi|imi|oma|ega|emu|ih|im|ah|ov|ev|je|ja|jo|ti|ci|ce|ka|ki|ko|ing|ed|es|s)$/i, '');
  }

  // Hitra Levenshtein razdalja za prepoznavo zatipkov (npr. "clenscan", "cnea", "tycon")
  function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[a.length][b.length];
  }

  function detectIntents(normText) {
    const intents = [];
    if (/\b(sala|vic|hec|nasmej|joke|funny|humor|roast)\b/.test(normText)) intents.push('joke');
    if (/\b(cena|cene|cenik|koliko stane|stane|popust|naroc|kup|ponudb|price|cost|discount|quote)\b/.test(normText)) intents.push('sales');
    if (/\b(napaka|ne dela|bug|problem|tezav|error|fix|ne deluje|kako poprav)\b/.test(normText)) intents.push('troubleshoot');
    if (/\b(kako|how to|navodila|uporab|postopek|korak|strategij|nasvet|tip)\b/.test(normText)) intents.push('howto');
    if (/\b(kaj je|what is|opis|o cem|za kaj|namen|funkcij|features)\b/.test(normText)) intents.push('about');
    return intents.length > 0 ? intents : ['general'];
  }

  function isFollowUpQuery(normText, tokens) {
    if (tokens.length <= 3 && /\b(kako deluje|kako uporab|koliko stane|cena|popust|se vec|povej vec|podrobneje|nasvet|strategija|how does it work|more|price|cost)\b/.test(normText)) {
      return true;
    }
    return false;
  }

  function getContext() {
    try {
      const raw = sessionStorage.getItem(CONTEXT_KEY);
      return raw ? JSON.parse(raw) : { lastTopicTags: [], lastEntryId: null, turns: 0 };
    } catch {
      return { lastTopicTags: [], lastEntryId: null, turns: 0 };
    }
  }

  function saveContext(ctx) {
    try {
      sessionStorage.setItem(CONTEXT_KEY, JSON.stringify(ctx));
    } catch {}
  }

  function loadSeenIds() {
    try {
      const raw = sessionStorage.getItem(SEEN_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveSeenId(id) {
    try {
      const seen = loadSeenIds().filter((x) => x !== id);
      seen.push(id);
      while (seen.length > 75) seen.shift();
      sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen));
    } catch {}
  }

  function pickNonRepeating(candidates, fallbackText) {
    if (!Array.isArray(candidates) || candidates.length === 0) {
      return fallbackText;
    }
    const seen = new Set(loadSeenIds());
    const fresh = candidates.filter((c) => !seen.has(c.id));
    const pool = fresh.length > 0 ? fresh : candidates;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    saveSeenId(chosen.id);
    return chosen.text;
  }

  function extractPoolFromEntries(entries) {
    const pool = [];
    for (const entry of entries) {
      const items = entry.items || entry.responses || [];
      items.forEach((item, idx) => {
        if (typeof item === 'string') {
          pool.push({ id: `${entry.id || 'e'}_${idx}`, text: item, entry });
        } else if (item && item.text) {
          pool.push({ id: item.id || `${entry.id || 'e'}_${idx}`, text: item.text, entry });
        }
      });
    }
    return pool;
  }

  function scoreEntry(entry, queryNorm, queryTokens, queryStems, intents, ctx) {
    let score = 0;

    if (entry.intent && intents.includes(entry.intent)) {
      score += 4;
    }

    const keywords = entry.keywords || [];
    for (const kw of keywords) {
      const kwNorm = normalizeText(kw);
      if (!kwNorm) continue;

      if (queryNorm === kwNorm) {
        score += 22;
      } else if (queryNorm.includes(kwNorm) && kwNorm.length >= 3) {
        score += 12;
      } else {
        const kwTokens = tokenize(kwNorm);
        const kwStems = kwTokens.map(stemApprox);
        for (let i = 0; i < queryTokens.length; i++) {
          const qt = queryTokens[i];
          const qs = queryStems[i];
          if (kwTokens.includes(qt)) {
            score += 6;
          } else if (kwStems.length >= 4 && kwStems.includes(qs)) {
            score += 4;
          } else if (qt.length >= 5) {
            for (const kt of kwTokens) {
              if (kt.length >= 5 && editDistance(qt, kt) === 1) {
                score += 4;
                break;
              }
            }
          }
        }
      }
    }

    const tags = entry.tags || [];
    for (const tag of tags) {
      const tNorm = normalizeText(tag);
      if (queryNorm.includes(tNorm) || queryTokens.includes(tNorm)) {
        score += 5;
      }
      // Kontekstni bonus, če se vprašanje navezuje na prejšnjo temo
      if (ctx.lastTopicTags && ctx.lastTopicTags.includes(tag) && isFollowUpQuery(queryNorm, queryTokens)) {
        score += 6;
      }
    }

    return score;
  }

  // ---------- v4: izdelki (entitete) ----------
  const FACETS = [
    ['link', /\b(kje|povezav|link|url|odpr|igraj|zazen|najdem|stran izdelka|naslov|open|play|where|launch)/],
    ['price', /\b(cen|stane|stal|kosta|brezplac|placljiv|placa|zastonj|free|price|cost|paid)/],
    ['status', /\b(verzij|razlicic|version|beta|kdaj|izid|kmalu|soon|status|izdan|release|novost|posodob)/],
    ['features', /\b(funkcij|zmore|zna|moznost|lastnost|features|what can|kaj ima|kaj vse|podrobn)/],
    ['facts', /\b(naprav|telefon|racunalnik|jezik|starost|let|igralc|offline|brez interneta|device|language|age|players|privacy|zasebnost)/],
    ['howto', /\b(kako|navodil|zacet|uporab|igram|igrat|postopek|how|start|tutorial|use)/],
    ['tips', /\b(nasvet|strategij|trik|tips|tip|strategy|hint)/],
    ['trouble', /\b(napak|ne dela|ne deluje|bug|tezav|zastek|error|crash|problem)/],
  ];

  let entityCache = { n: -1, list: [] };
  function getEntities(entries) {
    if (entityCache.n === entries.length) return entityCache.list;
    const map = new Map();
    for (const e of entries) {
      if (!e.entity) continue;
      let ent = map.get(e.entity);
      if (!ent) { ent = { id: e.entity, names: new Set(), legacyTags: new Set(), entries: [] }; map.set(e.entity, ent); }
      (e.names || []).forEach((n) => { const nn = normalizeText(n); if (nn.length >= 3) ent.names.add(nn); });
      (e.legacyTags || []).forEach((t) => ent.legacyTags.add(t));
      ent.entries.push(e);
    }
    entityCache = { n: entries.length, list: [...map.values()] };
    return entityCache.list;
  }

  function detectEntity(entities, queryNorm, queryTokens) {
    const compact = queryNorm.replace(/\s+/g, '');
    let best = null, bestLen = 0;
    for (const ent of entities) {
      for (const name of ent.names) {
        let hit = false;
        if ((' ' + queryNorm + ' ').includes(' ' + name + ' ')) hit = true;
        else if (name.includes(' ') && compact.includes(name.replace(/\s+/g, ''))) hit = true;
        else if (!name.includes(' ') && name.length >= 5) {
          hit = queryTokens.some((t) => t.length >= 4 && (t === name || (t.length >= 5 && editDistance(t, name) === 1) || (t.startsWith(name) && t.length - name.length <= 3)));
        }
        if (hit && name.length > bestLen) { best = ent; bestLen = name.length; }
      }
    }
    return best;
  }

  function detectFacet(queryNorm, intents) {
    for (const [f, re] of FACETS) if (re.test(queryNorm)) return f;
    if (intents.includes('sales')) return 'price';
    return 'about';
  }

  function pickCta(langPack, ctx) {
    const pool = langPack.salesCta;
    if (!Array.isArray(pool) || !pool.length) return '';
    if ((ctx.turns || 0) % 3 !== 1) return ''; // nevsiljivo: približno vsak tretji odgovor o izdelku
    return pickNonRepeating(pool.map((t, i) => ({ id: 'cta_' + i, text: t })), '');
  }

  function resolveEntity(ent, facet, langPack, entries, queryNorm, queryTokens, queryStems, intents, ctx) {
    // Nasveti, težave, navodila: najprej ročno napisani vnosi o tem izdelku (če obstajajo), sicer vnos iz kataloga.
    if ((facet === 'tips' || facet === 'trouble' || facet === 'howto') && ent.legacyTags.size) {
      const legacy = entries
        .filter((e) => !e.entity && (e.tags || []).some((t) => ent.legacyTags.has(t)))
        .map((e) => ({ e, s: scoreEntry(e, queryNorm, queryTokens, queryStems, intents, ctx) + (facet === 'trouble' && (e.tags || []).includes('bug') ? 10 : 0) }))
        .sort((a, b) => b.s - a.s);
      if (legacy.length && legacy[0].s >= 6) {
        const r = pickNonRepeating(extractPoolFromEntries([legacy[0].e]), '');
        if (r) return r;
      }
    }
    const byFacet = (f) => ent.entries.filter((e) => (e.facet || 'about') === f);
    const order = { link: ['link', 'about'], price: ['price', 'about'], status: ['status', 'about'], features: ['features', 'about'], facts: ['facts', 'features', 'about'], howto: ['howto', 'features', 'about'], tips: ['howto', 'features', 'about'], trouble: ['trouble', 'link', 'about'], about: ['about'] }[facet] || ['about'];
    for (const f of order) {
      const list = byFacet(f);
      if (list.length) {
        const r = pickNonRepeating(extractPoolFromEntries(list), '');
        if (r) return r;
      }
    }
    return '';
  }

  window.RAXDEV_ENGINE = {
    version: '4.0.0',
    resolveReply(userText, lang, brain) {
      const currentLang = lang === 'en' ? 'en' : 'sl';
      const langPack = brain?.[currentLang] || {};
      const entries = langPack.entries || [];
      const fallbackPool = Array.isArray(langPack.fallback)
        ? langPack.fallback.map((txt, idx) => ({ id: `${currentLang}_fb_${idx}`, text: txt }))
        : [{ id: `${currentLang}_fb_0`, text: langPack.fallback || 'No data.' }];

      const queryNorm = normalizeText(userText);
      const queryTokens = tokenize(userText);
      const queryStems = queryTokens.map(stemApprox);
      const intents = detectIntents(queryNorm);
      const ctx = getContext();

      // 1. Če uporabnik izrecno prosi za šalo
      if (intents.includes('joke') && queryTokens.length <= 4) {
        const jokeEntries = entries.filter((e) => e.intent === 'joke' || (e.tags || []).includes('joke'));
        const jokePool = extractPoolFromEntries(jokeEntries);
        if (jokePool.length > 0) {
          saveContext({ ...ctx, turns: ctx.turns + 1 });
          return pickNonRepeating(jokePool, pickNonRepeating(fallbackPool, ''));
        }
      }

      // 1b. Izdelek po imenu (ali nadaljnje vprašanje o zadnjem izdelku)
      const entities = getEntities(entries);
      if (entities.length) {
        let ent = detectEntity(entities, queryNorm, queryTokens);
        // Nadaljnje vprašanje velja le, če ne govori o drugi temi (storitve, naročilo, druga vrsta izdelka).
        const otherTopic = /\b(spletn|stran|aplikacij|igr|program|projekt|storitv|narocil|narocim|podjetj|salon|website|app|game|service|order|business|raxdev|vi |vas )/.test(queryNorm + ' ');
        const followUp = !ent && !otherTopic && ctx.lastEntity && queryTokens.length <= 5 &&
          /\b(cen|stane|kolik|kje|povezav|link|odpr|igraj|verzij|kdaj|kako|funkcij|zmore|naprav|jezik|vec|podrobn|price|cost|where|open|play|version|how|features|more|it|ga|jo|to)\b/.test(queryNorm);
        if (!ent && followUp) ent = entities.find((x) => x.id === ctx.lastEntity) || null;
        if (ent) {
          const facet = detectFacet(queryNorm, intents);
          let reply = resolveEntity(ent, facet, langPack, entries, queryNorm, queryTokens, queryStems, intents, ctx);
          if (reply) {
            saveContext({ lastTopicTags: [...ent.legacyTags], lastEntryId: null, lastEntity: ent.id, turns: ctx.turns + 1 });
            const cta = facet === 'about' || facet === 'features' ? pickCta(langPack, ctx) : '';
            return cta ? `${reply}\n\n${cta}` : reply;
          }
        }
      }

      // 2. Oceni vse vnose
      const scored = entries
        .map((entry) => ({
          entry,
          score: scoreEntry(entry, queryNorm, queryTokens, queryStems, intents, ctx),
        }))
        .filter((x) => x.score >= 5)
        .sort((a, b) => b.score - a.score);

      if (scored.length > 0) {
        const topScore = scored[0].score;
        const primaryEntries = scored.filter((x) => x.score === topScore).map((x) => x.entry);
        const primaryPool = extractPoolFromEntries(primaryEntries);
        const primaryReply = pickNonRepeating(primaryPool, '');

        // Shrani kontekst teme za naslednje vprašanje
        const topTags = scored[0].entry.tags || [];
        saveContext({
          lastTopicTags: topTags.filter((t) => !['joke', 'humor', 'bug'].includes(t)),
          lastEntryId: scored[0].entry.id || null,
          lastEntity: ctx.lastEntity || null,
          turns: ctx.turns + 1,
        });

        // 3. Multi-intent: če je uporabnik hkrati vprašal za produkt/igro IN ceno/popust, združi oba odgovora
        const askedProduct = scored[0].entry.tags?.some((t) => !['pricing', 'discount', 'sales'].includes(t));
        const askedSales = intents.includes('sales') && !scored[0].entry.tags?.includes('pricing');
        if (askedProduct && askedSales) {
          const salesEntries = entries.filter((e) => (e.tags || []).includes('pricing') || (e.tags || []).includes('discount'));
          const salesPool = extractPoolFromEntries(salesEntries);
          if (salesPool.length > 0) {
            const salesAddon = pickNonRepeating(salesPool, '');
            if (salesAddon && salesAddon !== primaryReply) {
              return `${primaryReply}\n\n${salesAddon}`;
            }
          }
        }

        if (primaryReply) return primaryReply;
      }

      saveContext({ ...ctx, turns: ctx.turns + 1 });
      return pickNonRepeating(fallbackPool, '');
    },
  };
})();
