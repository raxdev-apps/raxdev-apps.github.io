/**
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

  window.RAXDEV_ENGINE = {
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
