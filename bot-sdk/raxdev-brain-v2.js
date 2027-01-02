/**
 * RAXDEV Pamet 2.0 (SL / EN) — dodatek k obstoječim raxdev-brain*.js (nič ne briše, samo doda).
 *
 * 1) IZDELKI: vse izdelke prebere iz /catalog.json (ime, vrsta, opis, funkcije, dejstva, cena, verzija, povezava).
 *    Nov izdelek v catalog.json = robotek ga takoj pozna, brez urejanja te datoteke.
 * 2) STORITVE IN NIŠA: spletne strani, aplikacije, igre, programi po meri, postopek naročila, cene po dogovoru,
 *    roki, nadgradnje, priporočila, panoge — iz besedil na portalu (i18n), brez izmišljenih obljub.
 * 3) PRODAJALEC: kvalifikacija povpraševanja, odgovori na pomisleke, nevsiljiv poziv k naročilu (salesCta).
 *
 * Potrebuje raxdev-engine.js v4 (prepoznava izdelkov po imenu). Pripravljenost: window.RAXDEV_BRAIN_READY (Promise).
 */
(function () {
  if (!window.RAXDEV_BRAIN) window.RAXDEV_BRAIN = { sl: { entries: [] }, en: { entries: [] } };
  const B = window.RAXDEV_BRAIN;
  ['sl', 'en'].forEach((l) => { B[l] = B[l] || {}; B[l].entries = B[l].entries || []; });

  // Kje je portal (catalog.json, strani izdelkov) — isti strežnik kot ta skripta.
  const SCRIPT = document.currentScript && document.currentScript.src;
  const ORIGIN = (() => { try { return new URL('../', SCRIPT || location.href).href; } catch (e) { return 'https://raxdevlab.com/'; } })();
  const PORTAL = 'https://raxdevlab.com/';
  const abs = (p) => { if (!p) return PORTAL; if (/^https?:/i.test(p)) return p; return PORTAL + String(p).replace(/^\/+/, ''); };
  const ORDER_SL = 'obrazec »Naročite projekt« na portalu (' + PORTAL + '#kontakt)';
  const ORDER_EN = 'the "Order a project" form on the portal (' + PORTAL + '#kontakt)';

  // Dodatna imena, pod katerimi ljudje iščejo izdelke (+ povezava na stare ročne vnose prek oznak).
  const ALIASES = {
    'casino-tycoon': { names: ['casino tycoon', 'casinotycoon', 'casino', 'kazino', 'tycoon'], tags: ['casinotycoon', 'tycoon'] },
    'ratescape': { names: ['ratescape', 'rate scape', 'ratescape igra', 'druzabna igra o denarju'], tags: ['ratescape', 'finance'] },
    'ratescape-academy': { names: ['ratescape academy', 'ratescapeacademy', 'academy', 'akademija', 'financna akademija'], tags: ['ratescape', 'finance'] },
    'cutreceipt': { names: ['cutreceipt', 'cut receipt', 'razrezi si', 'razrezi racun', 'delitev racuna', 'split bill'], tags: ['cutreceipt', 'split'] },
    'cleanscan-studio': { names: ['cleanscan', 'clean scan', 'cleanscan studio', 'skener sestavin', 'ingredient scanner'], tags: ['cleanscan', 'ingredients', 'scanner'] },
    'life-path': { names: ['life path', 'lifepath', 'life simulator', 'simulator zivljenja', 'zivljenjska pot'], tags: ['simulator'] },
    'goalcompound': { names: ['goalcompound', 'goal compound'], tags: ['goalcompound', 'bankroll', 'value'] },
    'edge1x2': { names: ['edge1x2', 'edge 1x2', 'edge'], tags: ['edge1x2', 'doublechance'] },
    'welcomi3d': { names: ['welcomi3d', 'welcomi 3d', '3d stran za apartmaje'], tags: [] },
    'welcomi360': { names: ['welcomi360', 'welcomi 360', 'welcomi', 'digitalna recepcija', 'stay360'], tags: [] },
    'vaultok': { names: ['vaultok', 'vault ok'], tags: [] },
    'chefdice': { names: ['chefdice', 'chef dice', 'kaj skuhati', 'kaj skuhati zdaj'], tags: [] },
    'rakagame': { names: ['animata', 'rakagame', 'raka game'], tags: [] },
    'skitriglave': { names: ['skitriglave', 'ski triglave', 'ski triglav'], tags: [] },
    'alpinewood': { names: ['alpinewood', 'alpine wood', 'kranjski les'], tags: [] },
    'cubeinfinity': { names: ['cubeinfinity', 'cube infinity', 'neskoncna kocka'], tags: [] },
    'avtoplac': { names: ['avtoplac', 'avto plac', 'avtohisa'], tags: [] },
    'skizvon': { names: ['skizvon', 'ski zvon', 'smucisce'], tags: [] },
    'botevolve': { names: ['botevolve', 'bot evolve'], tags: [] },
    'sproxi': { names: ['sproxi', 'kalcek'], tags: [] },
    'recovr': { names: ['recovr', 'recover'], tags: ['recovr', 'recovery'] },
    'breath': { names: ['breath', 'dihalne vaje'], tags: ['habits'] },
    'looloot': { names: ['looloot', 'loo loot', 'pooppay'], tags: [] },
    'mavricni-prijatelji': { names: ['mavricni prijatelji', 'mavricni', 'rainbow friends', 'rainbowfriends', 'zgodbice', 'pobarvanke', 'otroske zgodbice', 'pravljice'], tags: [] },
  };

  const pick = (v, l) => (v == null ? '' : typeof v === 'string' ? v : v[l] || v.sl || v.en || '');
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let uid = 0;
  const E = (o) => Object.assign({ id: 'v2_' + (++uid) }, o);

  /* ===================== 1) IZDELKI IZ KATALOGA ===================== */
  function productEntries(c, l) {
    const out = [];
    const types = c.types || {};
    const sl = l === 'sl';
    const projects = (c.projects || []).filter((p) => p && p.id && p.name);
    const live = projects.filter((p) => p.status === 'live');
    const soon = projects.filter((p) => p.status !== 'live');

    for (const p of projects) {
      const pg = p.page || {};
      const typeLabel = pick((types[p.type] || {}).label, l) || (sl ? 'izdelek' : 'product');
      const facts = (pg.facts || []).map((f) => ({ k: pick(f.k, l), v: pick(f.v, l) })).filter((f) => f.k && f.v);
      const fact = (re) => (facts.find((f) => re.test(norm(f.k))) || {}).v || '';
      const isLive = p.status === 'live';
      const ver = p.version ? (sl ? ` · verzija ${p.version}` : ` · version ${p.version}`) : '';
      const beta = p.beta ? (sl ? ' (javna beta)' : ' (public beta)') : '';
      const tagline = pick(pg.tagline, l);
      const about = (pg.about && (pg.about[l] || pg.about.sl)) || [];
      const desc = pick(p.long, l) || pick(p.desc, l);
      const appUrl = abs(p.path);
      const pageUrl = PORTAL + 'izdelki/' + p.id + '/';
      const feats = (pg.features || []).map((f) => ({ t: pick(f.t, l), d: pick(f.d, l) })).filter((f) => f.t);
      const alias = ALIASES[p.id] || { names: [], tags: [] };
      const names = [p.name, p.id, p.id.replace(/-/g, ' '), p.name.replace(/\s+/g, '')].concat(alias.names);
      const base = { entity: p.id, names, legacyTags: alias.tags, tags: [p.id, 'product'] };
      const head = `${p.name} — ${typeLabel.toLowerCase()}${ver}${beta}.`;

      // KAJ JE
      const aboutTxt = about.length ? about.join(' ') : desc;
      const aboutItems = [
        `${head} ${tagline ? tagline + ' ' : ''}${aboutTxt}`.trim(),
      ];
      if (desc && about.length) aboutItems.push(`${head} ${desc}`);
      if (!isLive) aboutItems[0] += sl ? ' Projekt je še v izdelavi — kmalu na portalu.' : ' This project is still being built — coming soon to the portal.';
      out.push(E({ ...base, facet: 'about', items: aboutItems }));

      // FUNKCIJE
      if (feats.length) {
        const list = feats.slice(0, 6).map((f) => `• ${f.t}${f.d ? ' — ' + f.d : ''}`).join('\n');
        out.push(E({ ...base, facet: 'features', items: [(sl ? `Kaj zmore ${p.name}:\n` : `What ${p.name} can do:\n`) + list] }));
      }

      // DEJSTVA (naprave, jeziki, starost …)
      if (facts.length) {
        const list = facts.map((f) => `• ${f.k}: ${f.v}`).join('\n');
        out.push(E({ ...base, facet: 'facts', items: [(sl ? `${p.name} na kratko:\n` : `${p.name} at a glance:\n`) + list] }));
      }

      // POVEZAVA
      out.push(E({ ...base, facet: 'link', items: [isLive
        ? (sl ? `${p.name} odpreš tukaj: ${appUrl}\nVeč o projektu (slike, funkcije): ${pageUrl}` : `Open ${p.name} here: ${appUrl}\nMore about it (screens, features): ${pageUrl}`)
        : (sl ? `${p.name} je še v izdelavi, zato javne povezave še ni. Predstavitev: ${pageUrl}` : `${p.name} is still in development, so there is no public link yet. Overview: ${pageUrl}`)] }));

      // CENA
      const price = fact(/^(cena|price)/);
      out.push(E({ ...base, facet: 'price', items: [price
        ? (sl ? `${p.name}: ${price}. Odpreš ga tukaj: ${appUrl}` : `${p.name}: ${price}. Open it here: ${appUrl}`)
        : (sl ? `Za ${p.name} cena na portalu ni navedena — podrobnosti so na strani izdelka: ${pageUrl}. Če želite podobno rešitev po meri za svoje podjetje, je cena po dogovoru (izveste jo v načrtu gradnje, preden začnemo).`
              : `No price is listed on the portal for ${p.name} — details are on its page: ${pageUrl}. If you want a similar custom solution for your business, the price is agreed individually (you get it in the build plan before any work starts).`)] }));

      // VERZIJA / STATUS
      out.push(E({ ...base, facet: 'status', items: [isLive
        ? (sl ? `${p.name} je objavljen${p.version ? ', trenutna verzija ' + p.version : ''}${p.beta ? ' (javna beta)' : ''}.${p.added ? ' Na portalu od ' + p.added + '.' : ''}` : `${p.name} is live${p.version ? ', current version ' + p.version : ''}${p.beta ? ' (public beta)' : ''}.${p.added ? ' On the portal since ' + p.added + '.' : ''}`)
        : (sl ? `${p.name} je v izdelavi in bo kmalu objavljen na portalu.` : `${p.name} is in development and will be published on the portal soon.`)] }));

      // KAKO ZAČETI
      const dev = fact(/^(naprave|devices)/);
      out.push(E({ ...base, facet: 'howto', items: [isLive
        ? (sl ? `Začetek je preprost: odpri ${appUrl}${dev ? ' (' + dev.toLowerCase() + ')' : ''}${feats[0] ? ' in začni pri »' + feats[0].t + '«' : ''}. Nič ni treba nameščati, napredek pa se pri igrah z Google prijavo shrani v oblak.`
              : `Getting started is easy: open ${appUrl}${dev ? ' (' + dev.toLowerCase() + ')' : ''}${feats[0] ? ' and start with "' + feats[0].t + '"' : ''}. Nothing to install, and for games your progress is saved to the cloud with Google sign-in.`)
        : (sl ? `${p.name} še ni objavljen. Medtem si oglej ostale projekte na ${PORTAL}` : `${p.name} is not published yet. Meanwhile, check out the other projects at ${PORTAL}`)] }));

      // TEŽAVE
      out.push(E({ ...base, facet: 'trouble', items: [sl
        ? `Če ${p.name} ne deluje pravilno: 1) naredi trdo osvežitev (Ctrl + F5 ali zapri in ponovno odpri zavihek), 2) preveri, da imaš posodobljen brskalnik, 3) če težava ostane, opiši, kaj se zgodi, prek ${ORDER_SL} (izberi »Nadgradnja obstoječega projekta«) — odgovor v 24 urah.`
        : `If ${p.name} misbehaves: 1) hard-refresh (Ctrl + F5 or close and reopen the tab), 2) make sure your browser is up to date, 3) if it persists, describe what happens via ${ORDER_EN} (choose "Upgrade of an existing project") — reply within 24 h.`] }));
    }

    // SEZNAMI
    const byType = (arr, types) => arr.filter((p) => types.includes(p.type));
    const line = (p) => `• ${p.name} — ${pick(p.desc, l)}`;
    const listEntry = (id, kwSl, kwEn, arr, titleSl, titleEn) => {
      if (!arr.length) return;
      out.push(E({ id, intent: 'about', tags: ['catalog', 'list'], keywords: sl ? kwSl : kwEn,
        items: [`${sl ? titleSl : titleEn}\n${arr.map(line).join('\n')}`] }));
    };
    listEntry('v2_list_games', ['katere igre', 'igre imate', 'seznam iger', 'vse igre', 'kaksne igre', 'igre'], ['which games', 'your games', 'list of games', 'all games', 'games'],
      byType(live, ['game']), 'Naše objavljene igre (igrate jih kar v brskalniku):', 'Our published games (play them right in your browser):');
    listEntry('v2_list_apps', ['katere aplikacije', 'aplikacije imate', 'seznam aplikacij', 'vse aplikacije', 'orodja', 'programi', 'aplikacije'], ['which apps', 'your apps', 'list of apps', 'all apps', 'tools', 'apps'],
      byType(live, ['app', 'program']), 'Naše objavljene aplikacije in orodja:', 'Our published apps and tools:');
    listEntry('v2_list_fun', ['zabavne aplikacije', 'zabava', 'smesno', 'zabavno'], ['fun apps', 'funny app', 'fun'],
      byType(live, ['fun']), 'Za smeh in zabavo:', 'For fun:');
    listEntry('v2_list_all', ['vsi projekti', 'vsi izdelki', 'kaj ste naredili', 'kaj ste ustvarili', 'portfolio', 'reference', 'primeri', 'vase delo', 'seznam izdelkov', 'katere izdelke'],
      ['all projects', 'all products', 'what have you built', 'portfolio', 'references', 'examples', 'your work', 'product list'],
      live, `Na portalu je trenutno ${live.length} objavljenih izdelkov:`, `There are currently ${live.length} published products on the portal:`);
    listEntry('v2_list_soon', ['kmalu', 'v izdelavi', 'prihaja', 'novi projekti', 'kaj pripravljate'], ['coming soon', 'in development', 'upcoming', 'what are you working on'],
      soon, 'V izdelavi (kmalu na portalu):', 'In development (coming soon):');
    const newDays = (c.site && c.site.newDays) || 30;
    const fresh = live.filter((p) => p.added && (Date.now() - Date.parse(p.added)) / 864e5 <= newDays);
    listEntry('v2_list_new', ['kaj je novega', 'novosti', 'najnovejse', 'nove aplikacije', 'novo na portalu'], ['what is new', 'whats new', 'latest', 'new apps', 'news'],
      fresh.length ? fresh : live.slice(0, 4), 'Novo na portalu:', 'New on the portal:');

    return { out, live };
  }

  /* ===================== 2) STORITVE, NIŠA, PRODAJA ===================== */
  function nicheSl(liveNames) {
    const ex = liveNames.slice(0, 6).join(', ');
    return [
      E({ intent: 'about', tags: ['services', 'sales', 'custom'], keywords: ['storitve', 'kaj delate', 'kaj ponujate', 'kaj izdelate', 'po narocilu', 'po meri', 'izdelava', 'razvoj', 'studio', 'naredite', 'ali lahko naredite'],
        items: [
          'Studio RAXDEV izdeluje po naročilu:\n• Spletne strani — predstavitvene strani in portali, hitri na telefonu in enostavni za urejanje.\n• Aplikacije — ki si jih vaše stranke namestijo na telefon.\n• Igre — brskalniške in mobilne, od arkad do tycoon simulacij.\n• Programe po dogovoru — rezervacije, predračuni, interni sistemi.\nCena je po dogovoru, odgovor dobite v 24 urah. Kaj bi radi zgradili?',
          `Delamo spletne strani, aplikacije, igre in programe po meri — od prve ideje do zagona in nadgradenj kasneje. Za vzorec poglejte naše izdelke (${ex}). Opišite idejo v ${ORDER_SL}.`,
        ] }),
      E({ intent: 'about', tags: ['services', 'web'], keywords: ['spletna stran', 'spletno stran', 'spletne strani', 'website', 'landing', 'predstavitvena stran', 'portal po meri', 'domača stran', 'stran za podjetje', 'web stran'],
        items: [
          'Spletne strani izdelamo tako, da so hitre na telefonu in da jih znate sami posodabljati. Primerne so za podjetja, salone, gostinstvo, turizem, društva ali osebne projekte. Postopek: obrazec → odgovor v 24 urah → sestanek → načrt gradnje s ceno in rokom → gradnja z vmesnimi verzijami → zagon. Začnete v ' + ORDER_SL + '.',
          'Za dobro spletno stran potrebujemo vaš namen (kaj naj obiskovalec naredi), ciljno publiko in nekaj primerov, ki so vam všeč. Vse to vpišete v obrazec za naročilo, mi pa vam v 24 urah odgovorimo s predlogom naslednjega koraka.',
        ] }),
      E({ intent: 'about', tags: ['services', 'apps', 'pwa'], keywords: ['aplikacijo', 'aplikacija po meri', 'mobilna aplikacija', 'app', 'pwa', 'namestitev na telefon', 'aplikacijo za podjetje', 'android', 'iphone'],
        items: [
          `Aplikacije izdelamo tako, da si jih vaše stranke namestijo na telefon — brez zapletov. Primeri iz našega portala: ${ex}. Povejte, kaj naj aplikacija reši, pa predlagamo prvi korak. Naročilo oddate v ${ORDER_SL}.`,
          'Dobra aplikacija reši en jasen problem hitro. Zato najprej skupaj določimo bistvene funkcije, ostalo lahko dodamo z nadgradnjami. Cena in rok sta v načrtu gradnje, še preden začnemo.',
        ] }),
      E({ intent: 'about', tags: ['services', 'games'], keywords: ['igro po meri', 'izdelava igre', 'igra za podjetje', 'igrifikacija', 'gamifikacija', 'tycoon igra', 'arkada', 'igro za otroke', 'izobrazevalna igra', 'custom game'],
        items: [
          'Izdelujemo brskalniške in mobilne igre — od arkad do tycoon simulacij. Kaj zmoremo, vidite v naših igrah: Casino Tycoon (upravljanje kazinoja), Ratescape (družabna igra o denarju) in Life Path (simulacija življenja). Lahko pripravimo tudi izobraževalno ali promocijsko igro za vaše podjetje, šolo ali dogodek.',
          'Igra po meri je odličen način, da si vas ljudje zapomnijo — za promocijo, učenje ali zabavo. Opišite idejo in ciljno publiko v obrazcu za naročilo, odgovor dobite v 24 urah.',
        ] }),
      E({ intent: 'about', tags: ['services', 'programs'], keywords: ['program po meri', 'rezervacije', 'sistem za rezervacije', 'predracun', 'predracuni', 'interni sistem', 'evidenca', 'crm', 'booking', 'avtomatizacija', 'orodje za delo'],
        items: [
          'Programe po dogovoru izdelamo za vaše delo: rezervacije, predračune, interne sisteme in podobna orodja, ki vam prihranijo čas. Opišite trenutni postopek in kaj vas najbolj upočasnjuje — v načrtu gradnje dobite predlog, ceno in rok.',
        ] }),
      E({ intent: 'sales', tags: ['pricing', 'sales'], keywords: ['cena', 'cene', 'cenik', 'koliko stane', 'koliko bi stalo', 'proracun', 'strosek', 'koliko kosta', 'predracun za stran', 'ponudba', 'koliko stane spletna stran', 'koliko stane stran', 'cena spletne strani', 'koliko stane aplikacija', 'cena aplikacije', 'koliko stane igra', 'koliko stane program'],
        items: [
          'Cena je po dogovoru, ker je vsak projekt drugačen. Natančno ceno (in rok) dobite v načrtu gradnje, še preden karkoli začnemo — gradnja se začne šele po vaši potrditvi. V obrazcu lahko označite okvirni proračun: do 1.000 €, 1.000–3.000 €, 3.000–7.000 €, nad 7.000 € ali »ne vem še«.',
          'Brez skritih stroškov: najprej opišete želje, v 24 urah se vam oglasimo, po sestanku dobite načrt gradnje s ceno in rokom. Šele ko potrdite, začnemo. Okvirni proračun izberete kar v ' + ORDER_SL + '.',
        ] }),
      E({ intent: 'howto', tags: ['process', 'sales'], keywords: ['kako narocim', 'kako naročim', 'postopek', 'koraki', 'kako poteka', 'kako zacnem', 'kako začnem', 'narocilo', 'naročilo', 'potek dela', 'sodelovanje'],
        items: [
          'Od obrazca do zagona v sedmih korakih:\n1. Obrazec — opišete želje in zahteve.\n2. Odgovor v 24 urah — po e-pošti ali telefonu, tudi ob vikendih in praznikih.\n3. Sestanek — uskladimo cilje in podrobnosti.\n4. Načrt gradnje — čas in cena po dogovoru, gradnja se začne po vaši potrditvi.\n5. Gradnja — vmesne verzije za vaš pregled.\n6. Testiranje in zagon — skupaj preverimo in objavimo.\n7. Nadgradnje — po vaši želji, kadarkoli.\nZačnete v ' + ORDER_SL + '.',
        ] }),
      E({ intent: 'about', tags: ['timeline', 'sales'], keywords: ['rok', 'koliko casa', 'koliko časa', 'kdaj bo gotovo', 'kako hitro', 'trajanje', 'nujno', 'cim prej'],
        items: [
          'Rok je odvisen od obsega, zato ga določimo v načrtu gradnje skupaj s ceno. V obrazcu izberete želeni rok: čim prej, 1 mesec, 2–3 mesece ali »ni pomembno«. Med gradnjo dobite vmesne verzije, da vidite napredek.',
        ] }),
      E({ intent: 'about', tags: ['contact', 'sales'], keywords: ['kontakt', 'e posta', 'email', 'mail', 'telefon', 'poklicite', 'pisite', 'kako vas dosezem', 'odgovor', 'odzivni cas'],
        items: [
          'Najhitreje: ' + ORDER_SL + '. Odgovorimo v 24 urah po e-pošti ali s klicem — kot izberete v obrazcu, tudi ob vikendih in praznikih. E-pošta: info@raxdevlab.com',
        ] }),
      E({ intent: 'about', tags: ['upgrades', 'support'], keywords: ['nadgradnja', 'nadgradnje', 'vzdrzevanje', 'vzdrževanje', 'popravek', 'popravki', 'podpora', 'po zagonu', 'obstojeca stran', 'prenova', 'prenovo'],
        items: [
          'Nadgradnje so po vaši želji, kadarkoli: popravek ali nova želja gre nazaj v gradnjo, nato skupaj preverimo in objavimo. Za obstoječ projekt v obrazcu izberite »Nadgradnja obstoječega projekta«.',
        ] }),
      E({ intent: 'about', tags: ['cms', 'web'], keywords: ['sam urejam', 'sami urejamo', 'urejanje vsebine', 'posodabljati', 'spremenim besedilo', 'cms', 'administracija', 'dodajam slike'],
        items: [
          'Strani izdelamo tako, da jih znate sami posodabljati — besedila, slike in novice. Za večje spremembe ali nove funkcije pa so tu nadgradnje po želji.',
        ] }),
      E({ intent: 'sales', tags: ['discount', 'referral'], keywords: ['priporocilo', 'priporočilo', 'priporocite prijatelja', 'koda priporocila', 'referral', 'popust za prijatelja', 'kupon'],
        items: [
          'Priporočite prijatelja: prijatelj ob prvem naročilu prejme 10 % popusta, vi pa 20 % popusta za naslednjo storitev, ko on prejme svojo prvo storitev ali produkt. Na eno naročilo velja en popust; kuponi se ne seštevajo. Kodo priporočila vpišete v obrazec za naročilo.',
        ] }),
      E({ intent: 'about', tags: ['why', 'sales'], keywords: ['zakaj vi', 'zakaj raxdev', 'prednosti', 'zakaj bi izbral', 'zakaj naj', 'kaj vas loci', 'zaupanje', 'izkusnje'],
        items: [
          `Zakaj RAXDEV:\n• Odgovor v 24 urah, tudi ob vikendih.\n• Načrt s ceno in rokom pred gradnjo — brez presenečenj.\n• Vmesne verzije med gradnjo, skupno testiranje pred zagonom.\n• Nadgradnje po želji tudi kasneje.\n• Dokazano delo: na portalu je ${liveNames.length} objavljenih izdelkov (npr. ${ex}).`,
        ] }),
      E({ intent: 'sales', tags: ['consultation', 'sales'], keywords: ['imam idejo', 'rad bi', 'rada bi', 'potrebujem', 'zelim', 'želim', 'iscem nekoga', 'iščem nekoga', 'bi naredili', 'zanima me izdelava'],
        items: [
          'Super, z veseljem pomagam! Da vam pripravimo pravi predlog, mi povejte:\n1. Kaj naj rešitev naredi (spletna stran, aplikacija, igra ali program)?\n2. Komu je namenjena?\n3. Do kdaj jo potrebujete in kakšen je okvirni proračun?\nNato vse to vpišite v ' + ORDER_SL + ' — odgovor dobite v 24 urah.',
        ] }),
      E({ intent: 'sales', tags: ['objections', 'sales'], keywords: ['predrago', 'drago', 'nimam denarja', 'premalo proracuna', 'bom premislil', 'bom premislila', 'ne vem ce', 'ni nujno'],
        items: [
          'Razumem. Zato je cena pri nas vedno znana vnaprej v načrtu gradnje in začnemo šele po vaši potrditvi. Lahko začnemo z manjšim obsegom — samo z nujnimi funkcijami — ostalo pa dodamo z nadgradnjami, ko bo smiselno. Povpraševanje vas nič ne stane.',
        ] }),
      // Panoge → konkreten primer iz portfelja
      E({ intent: 'about', tags: ['niche', 'tourism'], keywords: ['apartma', 'apartmaji', 'turizem', 'hotel', 'sobe', 'glamping', 'gostje', 'airbnb', 'nastanitev'],
        items: ['Za apartmaje, sobe in hotele imamo Welcomi360 — digitalno recepcijo s 360° potjo do vrat, kodami, navodili za naprave in lokalnimi nasveti v telefonu gosta: ' + PORTAL + 'welcomi360/ . Če želite rešitev po meri za vašo nastanitev, opišite želje v ' + ORDER_SL + '.'] }),
      E({ intent: 'about', tags: ['niche', 'food'], keywords: ['restavracija', 'gostinstvo', 'lokal', 'bar', 'kavarna', 'racun za mizo', 'hrana', 'recepti', 'kuhanje'],
        items: ['Za gostinstvo in hrano: CutReceipt razreže račun, da vsak plača svoj del s QR kodo, ChefDice predlaga recept iz tega, kar imate doma, CleanScan pa preveri sestavine izdelka. Spletno stran ali aplikacijo za vaš lokal izdelamo po meri — začnete v ' + ORDER_SL + '.'] }),
      E({ intent: 'about', tags: ['niche', 'education'], keywords: ['sola', 'šola', 'ucitelj', 'učitelj', 'izobrazevanje', 'financna pismenost', 'otroci', 'mladi', 'ucenje', 'družine'],
        items: ['Za šole in družine: Ratescape (družabna igra o denarju, 10+), Ratescape Academy (finančna akademija s sledilnikom denarnega toka) in Life Path (simulacija življenja do finančne svobode). Po meri lahko pripravimo tudi izobraževalno igro ali aplikacijo za vašo šolo ali projekt.'] }),
      E({ intent: 'about', tags: ['niche', 'business'], keywords: ['podjetje', 'firma', 'salon', 'frizer', 'obrt', 's.p.', 'drustvo', 'društvo', 'trgovina', 'mala podjetja'],
        items: ['Za podjetja, salone, obrtnike in društva najpogosteje izdelamo predstavitveno spletno stran, ki jo znate sami posodabljati, ali program za rezervacije in predračune. Opišite, kaj potrebujete, v ' + ORDER_SL + ' — odgovor v 24 urah, cena po dogovoru.'] }),
      E({ intent: 'about', tags: ['account', 'login'], keywords: ['prijava', 'google prijava', 'racun', 'račun', 'oblak', 'shranjevanje napredka', 'sinhronizacija', 'en racun'],
        items: ['En Google račun za vse RAXDEV igre in aplikacije: prijavite se enkrat in napredek se shrani v oblak — na voljo na vseh vaših napravah. Prijavo najdete zgoraj desno na portalu ali v mojem oknu Pocket OS.'] }),
    ];
  }

  function nicheEn(liveNames) {
    const ex = liveNames.slice(0, 6).join(', ');
    return [
      E({ intent: 'about', tags: ['services', 'sales', 'custom'], keywords: ['services', 'what do you do', 'what do you offer', 'custom', 'made to order', 'development', 'studio', 'can you build', 'can you make'],
        items: [
          'Studio RAXDEV builds to order:\n• Websites — presentation sites and portals, fast on phones and easy to update.\n• Apps — that your customers install on their phones.\n• Games — browser and mobile, from arcade to tycoon simulations.\n• Custom programs — bookings, quotes, internal systems.\nPrice is agreed individually, reply within 24 h. What would you like to build?',
          `We build custom websites, apps, games and programs — from the first idea to launch and upgrades later. See our products for a taste (${ex}). Describe your idea in ${ORDER_EN}.`,
        ] }),
      E({ intent: 'about', tags: ['services', 'web'], keywords: ['website', 'web site', 'landing page', 'homepage', 'site for my business', 'web page'],
        items: ['We build websites that are fast on phones and that you can update yourself — for businesses, salons, hospitality, tourism, clubs or personal projects. Process: form → reply within 24 h → meeting → build plan with price and timeline → build with preview versions → launch. Start in ' + ORDER_EN + '.'] }),
      E({ intent: 'about', tags: ['services', 'apps', 'pwa'], keywords: ['app', 'custom app', 'mobile app', 'pwa', 'android', 'iphone', 'app for my business'],
        items: [`We build apps your customers install on their phones. Examples from our portal: ${ex}. Tell us what the app should solve and we will suggest a first step. Order via ${ORDER_EN}.`] }),
      E({ intent: 'about', tags: ['services', 'games'], keywords: ['custom game', 'game for my company', 'gamification', 'educational game', 'promo game', 'tycoon game'],
        items: ['We make browser and mobile games — from arcade to tycoon simulations. See Casino Tycoon, Ratescape and Life Path for what we can do. We can also create an educational or promotional game for your company, school or event.'] }),
      E({ intent: 'about', tags: ['services', 'programs'], keywords: ['custom program', 'booking system', 'reservations', 'quotes', 'internal system', 'crm', 'automation', 'business tool'],
        items: ['We build custom programs for your work: bookings, quotes, internal systems and other tools that save you time. Describe your current process and what slows you down — the build plan gives you a proposal, price and timeline.'] }),
      E({ intent: 'sales', tags: ['pricing', 'sales'], keywords: ['price', 'prices', 'pricing', 'how much', 'cost', 'budget', 'quote', 'estimate', 'how much does a website cost', 'website price', 'how much does an app cost', 'app price', 'how much does a game cost'],
        items: ['The price is agreed individually because every project is different. You get the exact price (and timeline) in the build plan before any work starts — building begins only after you confirm. In the form you can pick a rough budget: up to €1,000, €1,000–3,000, €3,000–7,000, over €7,000 or "not sure yet".'] }),
      E({ intent: 'howto', tags: ['process', 'sales'], keywords: ['how to order', 'how do i order', 'how can i order', 'place an order', 'order a project', 'process', 'steps', 'how does it work', 'how do we start', 'ordering', 'workflow'],
        items: ['From form to launch in seven steps:\n1. Form — describe your wishes.\n2. Reply within 24 h — by email or phone, weekends and holidays too.\n3. Meeting — align goals and details.\n4. Build plan — timeline and price agreed; building starts after your approval.\n5. Build — preview versions for your review.\n6. Testing and launch — we check and publish together.\n7. Upgrades — whenever you like.\nStart in ' + ORDER_EN + '.'] }),
      E({ intent: 'about', tags: ['timeline', 'sales'], keywords: ['deadline', 'how long', 'when will it be ready', 'how fast', 'timeline', 'urgent', 'asap'],
        items: ['Timing depends on scope, so we set it in the build plan together with the price. In the form you choose a desired deadline: ASAP, 1 month, 2–3 months or "doesn\'t matter". You get preview versions during the build.'] }),
      E({ intent: 'about', tags: ['contact', 'sales'], keywords: ['contact', 'email', 'phone', 'call me', 'reach you', 'response time'],
        items: ['Fastest: ' + ORDER_EN + '. We reply within 24 h by email or phone — as you choose — weekends and holidays included. Email: info@raxdevlab.com'] }),
      E({ intent: 'about', tags: ['upgrades', 'support'], keywords: ['upgrade', 'upgrades', 'maintenance', 'fix', 'support', 'after launch', 'redesign', 'existing site'],
        items: ['Upgrades whenever you like: a fix or a new wish goes back into the build, then we check and publish together. For an existing project choose "Upgrade of an existing project" in the form.'] }),
      E({ intent: 'sales', tags: ['discount', 'referral'], keywords: ['referral', 'refer a friend', 'referral code', 'coupon', 'friend discount'],
        items: ['Refer a friend: your friend gets 10% off their first order, and you get 20% off your next service once they receive their first service or product. One discount per order; coupons do not stack. Enter the referral code in the order form.'] }),
      E({ intent: 'about', tags: ['why', 'sales'], keywords: ['why you', 'why raxdev', 'advantages', 'why choose', 'what makes you different', 'trust', 'experience'],
        items: [`Why RAXDEV:\n• Reply within 24 h, weekends too.\n• A plan with price and timeline before building — no surprises.\n• Preview versions during the build, joint testing before launch.\n• Upgrades whenever you want later.\n• Proven work: ${liveNames.length} published products on the portal (e.g. ${ex}).`] }),
      E({ intent: 'sales', tags: ['consultation', 'sales'], keywords: ['i have an idea', 'i need', 'i want', 'looking for someone', 'could you build', 'interested in'],
        items: ['Great, happy to help! To prepare the right proposal, tell me:\n1. What should it do (website, app, game or program)?\n2. Who is it for?\n3. When do you need it and what is the rough budget?\nThen put it into ' + ORDER_EN + ' — reply within 24 h.'] }),
      E({ intent: 'sales', tags: ['objections', 'sales'], keywords: ['too expensive', 'expensive', 'no budget', 'i will think', 'not sure', 'maybe later'],
        items: ['I understand. That is why the price is always known in advance in the build plan and we only start after your approval. We can begin with a smaller scope — just the essentials — and add the rest through upgrades later. Asking costs nothing.'] }),
      E({ intent: 'about', tags: ['niche', 'tourism'], keywords: ['apartment', 'rental', 'hotel', 'rooms', 'glamping', 'guests', 'airbnb', 'accommodation'],
        items: ['For apartments, rooms and hotels we have Welcomi360 — a digital reception with a 360° path to the door, codes, device guides and local tips on the guest\'s phone: ' + PORTAL + 'welcomi360/ . Want a custom solution for your property? Describe it in ' + ORDER_EN + '.'] }),
      E({ intent: 'about', tags: ['niche', 'food'], keywords: ['restaurant', 'hospitality', 'bar', 'cafe', 'split bill', 'food', 'recipes', 'cooking'],
        items: ['For hospitality and food: CutReceipt splits a bill so everyone pays their part by QR code, ChefDice suggests a recipe from what you have at home, and CleanScan checks a product\'s ingredients. We build custom websites or apps for your venue too.'] }),
      E({ intent: 'about', tags: ['niche', 'education'], keywords: ['school', 'teacher', 'education', 'financial literacy', 'kids', 'students', 'learning', 'families'],
        items: ['For schools and families: Ratescape (a board game about money, 10+), Ratescape Academy (a finance academy with a cash-flow tracker) and Life Path (a life simulation towards financial freedom). We can also build a custom educational game or app for your school or project.'] }),
      E({ intent: 'about', tags: ['niche', 'business'], keywords: ['company', 'business', 'salon', 'small business', 'shop', 'club', 'freelancer'],
        items: ['For companies, salons, trades and clubs we most often build a presentation website you can update yourself, or a program for bookings and quotes. Describe what you need in ' + ORDER_EN + ' — reply within 24 h, price agreed individually.'] }),
      E({ intent: 'about', tags: ['account', 'login'], keywords: ['sign in', 'google login', 'account', 'cloud', 'save progress', 'sync', 'one account'],
        items: ['One Google account for all RAXDEV games and apps: sign in once and your progress is saved to the cloud — available on all your devices. Sign in at the top right of the portal or in my Pocket OS window.'] }),
    ];
  }

  const CTA_SL = [
    'Bi želeli podobno rešitev za svoje podjetje? Opišite idejo v obrazcu »Naročite projekt« — odgovor v 24 urah.',
    'Mimogrede: tak izdelek lahko izdelamo tudi po meri za vas. Cena po dogovoru, načrt dobite pred gradnjo.',
    'Imate svojo idejo za aplikacijo, igro ali spletno stran? Povejte mi, kaj naj reši, pa vam pomagam do prvega koraka.',
  ];
  const CTA_EN = [
    'Would you like a similar solution for your business? Describe your idea in the "Order a project" form — reply within 24 h.',
    'By the way: we can build something like this custom for you. Price agreed individually, plan before building.',
    'Got your own idea for an app, game or website? Tell me what it should solve and I will help you take the first step.',
  ];

  function install(c) {
    const ps = productEntries(c, 'sl');
    const pe = productEntries(c, 'en');
    const liveNames = ps.live.map((p) => p.name);
    B.sl.entries.push(...ps.out, ...nicheSl(liveNames));
    B.en.entries.push(...pe.out, ...nicheEn(liveNames));
    B.sl.salesCta = CTA_SL;
    B.en.salesCta = CTA_EN;
    const few = liveNames.slice(0, 6).join(', ');
    B.sl.fallback = [
      `Tega še ne vem z gotovostjo. Vprašaj me o katerem koli našem izdelku (npr. ${few}) ali o izdelavi spletne strani, aplikacije ali igre po meri.`,
      'Nisem čisto prepričan, kaj misliš. Poskusi z imenom izdelka ali vprašaj »Katere storitve ponujate?«, »Koliko stane spletna stran?« ali »Katere igre imate?«.',
      `Za to še nimam odgovora, lahko pa ti povem vse o naših ${liveNames.length} izdelkih in o tem, kako naročiš projekt po meri (odgovor v 24 urah).`,
    ];
    B.en.fallback = [
      `I am not sure about that yet. Ask me about any of our products (e.g. ${few}) or about building a custom website, app or game.`,
      'I am not quite sure what you mean. Try a product name or ask "What services do you offer?", "How much does a website cost?" or "Which games do you have?".',
      `I do not have an answer for that yet, but I can tell you everything about our ${liveNames.length} products and how to order a custom project (reply within 24 h).`,
    ];
    B.sl.quickChips = ['Katere storitve ponujate?', 'Koliko stane spletna stran?', 'Katere igre imate?', 'Kako naročim projekt?', 'Povej šalo'];
    B.en.quickChips = ['What services do you offer?', 'How much does a website cost?', 'Which games do you have?', 'How do I order?', 'Tell me a joke'];
    B.version = '2.0.0';
  }

  const catalogUrl = (() => { try { return new URL('catalog.json', ORIGIN).href; } catch (e) { return PORTAL + 'catalog.json'; } })();
  window.RAXDEV_BRAIN_READY = fetch(catalogUrl, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .catch(() => fetch(PORTAL + 'catalog.json').then((r) => r.json()))
    .then(install)
    .catch(() => install({ projects: [] }));
})();
