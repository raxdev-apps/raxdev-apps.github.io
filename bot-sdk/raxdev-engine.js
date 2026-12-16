/**
 * RAXDEV Smart Offline Engine v2.0
 * Pametno lokalno ujemanje, namen vprašanja (intent) in anti-repeat spomin (SL/EN)
 */
(function () {
  const STORAGE_KEY = 'raxdev_bot_seen_v2';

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
      'mi', 'me', 'ti', 'vas', 'nam'
    ]);
    return norm
      .split(' ')
      .filter((t) => t.length >= 2 && !stopWords.has(t));
  }

  function stemApprox(word) {
    if (word.length <= 4) return word;
    return word.replace(/(ami|emi|imi|oma|ega|emu|ih|im|ah|ov|ev|je|ja|jo|ti|ci|ce|ka|ki|ko|ing|ed|es|s)$/i, '');
  }

  function detectIntent(normText) {
    if (/\b(sala|vic|hec|nasmej|joke|funny|humor|roast)\b/.test(normText)) return 'joke';
    if (/\b(napaka|ne dela|bug|problem|tezav|error|fix|ne deluje|kako poprav)\b/.test(normText)) return 'troubleshoot';
    if (/\b(kako|how to|navodila|uporab|postopek|korak|strategij|nasvet|tip)\b/.test(normText)) return 'howto';
    if (/\b(kaj je|what is|opis|o cem|za kaj|namen|funkcij|features)\b/.test(normText)) return 'about';
    return 'general';
  }

  function loadSeenIds() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveSeenId(id) {
    try {
      const seen = loadSeenIds().filter((x) => x !== id);
      seen.push(id);
      while (seen.length > 45) seen.shift();
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(seen));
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

  function scoreEntry(entry, queryNorm, queryTokens, queryStems, intent) {
    let score = 0;

    if (entry.intent && entry.intent === intent) {
      score += 4;
    }

    const keywords = entry.keywords || [];
    for (const kw of keywords) {
      const kwNorm = normalizeText(kw);
      if (!kwNorm) continue;

      if (queryNorm === kwNorm) {
        score += 18;
      } else if (queryNorm.includes(kwNorm) && kwNorm.length >= 3) {
        score += 10;
      } else {
        const kwTokens = tokenize(kwNorm);
        const kwStems = kwTokens.map(stemApprox);
        for (let i = 0; i < queryTokens.length; i++) {
          const qt = queryTokens[i];
          const qs = queryStems[i];
          if (kwTokens.includes(qt)) score += 5;
          else if (kwStems.length >= 4 && kwStems.includes(qs)) score += 3;
        }
      }
    }

    const tags = entry.tags || [];
    for (const tag of tags) {
      const tNorm = normalizeText(tag);
      if (queryNorm.includes(tNorm) || queryTokens.includes(tNorm)) {
        score += 4;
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
      const intent = detectIntent(queryNorm);

      // Če uporabnik izrecno prosi za šalo, poišči šale
      if (intent === 'joke') {
        const jokeItems = [];
        for (const entry of entries) {
          const isJokeEntry = entry.intent === 'joke' || (entry.tags || []).includes('joke');
          if (!isJokeEntry) continue;
          const items = entry.items || entry.responses || [];
          items.forEach((item, idx) => {
            if (typeof item === 'string') {
              jokeItems.push({ id: `${entry.id || 'j'}_${idx}`, text: item });
            } else if (item && item.text) {
              jokeItems.push({ id: item.id || `${entry.id || 'j'}_${idx}`, text: item.text });
            }
          });
        }
        if (jokeItems.length > 0) {
          return pickNonRepeating(jokeItems, pickNonRepeating(fallbackPool, ''));
        }
      }

      let bestScore = 0;
      let bestEntries = [];

      for (const entry of entries) {
        const sc = scoreEntry(entry, queryNorm, queryTokens, queryStems, intent);
        if (sc > bestScore) {
          bestScore = sc;
          bestEntries = [entry];
        } else if (sc > 0 && sc === bestScore) {
          bestEntries.push(entry);
        }
      }

      if (bestScore >= 5 && bestEntries.length > 0) {
        const pool = [];
        for (const entry of bestEntries) {
          const items = entry.items || entry.responses || [];
          items.forEach((item, idx) => {
            if (typeof item === 'string') {
              pool.push({ id: `${entry.id || 'e'}_${idx}`, text: item });
            } else if (item && item.text) {
              pool.push({ id: item.id || `${entry.id || 'e'}_${idx}`, text: item.text });
            }
          });
        }
        if (pool.length > 0) {
          return pickNonRepeating(pool, pickNonRepeating(fallbackPool, ''));
        }
      }

      return pickNonRepeating(fallbackPool, '');
    },
  };
})();
