/**
 * RAXDEV Brain CORE v1.1 (funkcije iz kataloga, tema pogovora, slovar, pametni »ne vem«)
 * v1.0 — natančni odgovori za najpogostejša vprašanja (SL/EN).
 * Ima prednost pred splošno pametjo: vsako pravilo zahteva jasen namen (regex), ne posamezne besede,
 * zato ne zadene napačne teme. Če nobeno pravilo ne ustreza, vrne null in odgovarja ostala pamet.
 * Brez zunanjih storitev, brez stroškov, vse deluje v brskalniku.
 */
(function () {
  var SITE = 'https://raxdevlab.com';
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s?!.,-]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // Izdelki: ime, povezava, kratek opis (SL/EN), ključne besede za priporočila.
  var P = {
    rxhq: { n: 'RXHQ', u: '/rxhq/', sl: 'mesto robotkov, ki dela tudi, ko te ni: šest materialov, Kovnica in RX za vse igre RAXDEV.', en: 'a robot city that works even while you’re away: six materials, a Mint, and RX for every RAXDEV game.' },
    rakagame: { n: 'Animata', u: '/animata/', sl: 'živi 3D šah: kamnite figure v jami premikaš z glasom ali dotikom.', en: 'living 3D chess: move stone pieces in a cave with your voice or a tap.' },
    skitriglave: { n: 'SkiTriglave', u: '/skitriglave/', sl: 'smučanje z vrha Triglava v Krmo, prave gore in pravo vreme. Samo igra, tako se tam ne smuča.', en: 'ski from the top of Triglav to Krma, real mountains and real weather. Only a game, never ski there like this.' },
    alpinewood: { n: 'Alpinewood', u: '/alpinewood/', sl: 'velika lesna tovarna v alpski dolini: stroji, kamnolom, steklarna, voda in celo mesto.', en: 'a giant timber factory in an Alpine valley: machines, a quarry, a glassworks, water and a whole town.' },
    cubeinfinity: { n: 'CubeInfinity', u: '/cubeinfinity/', sl: 'igra podvajanja kock: 2, 4, 8 in naprej, iz ene kocke skozi nove svetove do vesolja.', en: 'a cube doubling game: 2, 4, 8 and on, from one cube through new worlds to the universe.' },
    avtoplac: { n: 'Avtoplac', u: '/avtoplac/', sl: 'igra o lastni avtohiši: kupuj, popravljaj in prodajaj avte, od makadama do steklenega salona.', en: 'a car dealership game: buy, fix and sell cars, from a gravel lot to a glass showroom.' },
    skizvon: { n: 'SkiZvon', u: '/skizvon/', sl: 'igra, v kateri zgradiš smučišče na pravem hribu, žičnice, proge in koče, nato ga odsmučaš sam.', en: 'a game where you build a ski resort on a real mountain, with lifts, pistes and huts, and then ski it yourself.' },
    botevolve: { n: 'BotEvolve', u: '/botevolve/', sl: 'igra o tovarni robotov: sestaviš jih po željah kupcev, pošlješ na misije in v areno ter odločiš, kdo vodi tovarno.', en: 'a robot factory game: build robots to order, send them on missions and into the arena, and decide who runs the factory.' },
    sproxi: { n: 'Sproxi', u: '/sproxi/', sl: '3D ljubljenček Kalček, ki se izvali iz jajčka in raste, ko skrbiš zanj in zase. Ponoči s svetilko iščeta semena v vrtu.', en: 'a 3D pet called Kalček that hatches from an egg and grows as you care for him and for yourself. At night you look for seeds in the garden by lantern light.' },
    casino: { n: 'Casino Tycoon', u: '/casinotycoon/', sl: 'gradiš igralniški imperij od treh avtomatov do resorta v Las Vegasu.', en: 'build a casino empire from three slot machines to a Las Vegas resort.' },
    game11: { n: 'Game11v1', u: '/game11v1/', sl: 'enajst sproščujočih iger v enem paketu: križanka, sudoku, kača, pasjansa, puzzle in druge, vse z enakimi kontrolami.', en: 'eleven relaxing games in one pack: crossword, sudoku, snake, solitaire, puzzles and more, all with the same controls.' },
    ratescape: { n: 'Ratescape', u: '/ratescape/', sl: 'družabna igra o denarju za družine in šole.', en: 'the board game about money for families and schools.' },
    academy: { n: 'Ratescape Academy', u: '/ratescapeacademy/', sl: 'finančna akademija in spremljevalec igre Ratescape.', en: 'a financial literacy academy and companion to Ratescape.' },
    lifepath: { n: 'Life Path', u: '/lifepath/', sl: 'življenje od 15. leta do finančne svobode: čas, kariera in denar.', en: 'life from age 15 to financial freedom: time, career and money.' },
    cutreceipt: { n: 'CutReceipt', u: '/cutreceipt/', sl: 'razreže račun iz restavracije ali trgovine, vsak dobi svoj del s QR kodo za plačilo.', en: 'splits a restaurant or shop bill, everyone gets their share with a payment QR code.' },
    cleanscan: { n: 'CleanScan', u: '/CleanScan/', sl: 'skeniraš sestavine s kamero in takoj vidiš, ali je izdelek OK zate (alergeni).', en: 'scan ingredients with your camera and see instantly if a product is OK for you (allergens).' },
    vaultok: { n: 'Vaultok', u: '/vaultok/', sl: 'računi, naročnine, termini in beležke na enem mestu, s šifriranim trezorjem. Podatki ostanejo na tvoji napravi.', en: 'bills, subscriptions, appointments and notes in one place, with an encrypted vault. Your data stays on your device.' },
    chefdice: { n: 'ChefDice', u: '/chefdice/', sl: 'izbereš sestavine, ki jih imaš doma, in dobiš recepte iz njih, nato kuhaš po korakih s časovniki.', en: 'pick the ingredients you have at home, get recipes that use them and cook step by step with timers.' },
    dailyfold: { n: 'DailyFold', u: '/dailyfold/', sl: 'dnevni nogometni tiket z 2–3 nizkimi kvotami in analizo forme.', en: 'a daily football ticket with 2–3 low-odds picks and form analysis.' },
    goalcompound: { n: 'GoalCompound', u: '/goalcompound/', sl: 'vsak dan 0–6 statistično izbranih stav na gole z mesečnim rebalansom.', en: 'every day 0–6 statistically picked goal bets with a monthly rebalance.' },
    edge1x2: { n: 'Edge 1X2', u: '/edge1x2/', sl: 'dnevni skener 1X2 in dvojnih priložnosti z Edge Scorom.', en: 'a daily 1X2 and double-chance scanner with Edge Score.' },
    welcomi: { n: 'Welcomi360', u: '/welcomi360/', sl: 'digitalna recepcija za apartmaje in hotele: 360° pot do vrat, kode in navodila.', en: 'a digital reception for apartments and hotels: 360° way to the door, codes and guides.' },
    welcomi3d: { n: 'Welcomi3D', u: '/welcomi3d/', sl: 'primer 3D spletne strani za apartmaje, sobe in počitniške hiše: izbereš slog, vpišeš ime in naročiš testno stran.', en: 'an example 3D website for apartments, rooms and holiday houses: choose a style, type the name and order a test website.' },
    breath: { n: 'Breath', u: '/breath/', sl: 'igra, ki ti stoji ob strani, ko opuščaš kajenje: boji z dihanjem, let z galebom in otok, ki oživi.', en: 'a game that’s on your side while you quit smoking: breathing battles, a gull to fly and an island that comes alive.' },
    looloot: { n: 'LooLoot', u: '/looloot/', sl: 'šaljiva aplikacija, ki izračuna, koliko zaslužiš na stranišču med delom.', en: 'a funny app that works out how much you earn on the toilet at work.' },
    rainbow: { n: 'Mavrični prijatelji', u: '/rainbowfriends/', sl: '10 toplih zgodbic za otroke do 5 let: poslušaj, pobarvaj, igraj Spomin.', en: '10 warm stories for children up to 5: listen, colour, play Memory.' }
  };
  var CAT_ID = { rxhq: 'rxhq', rakagame: 'animata', skitriglave: 'skitriglave', alpinewood: 'alpinewood', cubeinfinity: 'cubeinfinity', avtoplac: 'avtoplac', skizvon: 'skizvon', botevolve: 'botevolve', sproxi: 'sproxi', casino: 'casino-tycoon', game11: 'game11v1', ratescape: 'ratescape', academy: 'ratescape-academy', lifepath: 'life-path', cutreceipt: 'cutreceipt', cleanscan: 'cleanscan-studio', vaultok: 'vaultok', chefdice: 'chefdice', dailyfold: 'dailyfold', goalcompound: 'goalcompound', edge1x2: 'edge1x2', welcomi: 'welcomi360', welcomi3d: 'welcomi3d', looloot: 'looloot', breath: 'breath', rainbow: 'mavricni-prijatelji' };
  var CAT = {};
  try {
    fetch(SITE + '/catalog.json', { cache: 'force-cache' }).then(function (r) { return r.json(); }).then(function (c) {
      (c.projects || []).forEach(function (p) { CAT[p.id] = p; });
    }).catch(function () {});
  } catch (e) { /* brez kataloga ostanejo kratki opisi */ }
  function tx(v, lang) { return !v ? '' : typeof v === 'string' ? v : (v[lang] || v.sl || v.en || ''); }
  function features(k, lang) {
    var c = CAT[CAT_ID[k]]; var pg = c && c.page; if (!pg || !pg.features) return '';
    return pg.features.slice(0, 5).map(function (f) { return '• ' + tx(f.t, lang) + ' — ' + tx(f.d, lang); }).join('\n');
  }
  function tagline(k, lang) { var c = CAT[CAT_ID[k]]; return c && c.page ? tx(c.page.tagline, lang) : ''; }

  // Sledenje temi: zadnja omenjena aplikacija (za vprašanja »koliko stane?«, »kako deluje?«).
  var lastK = null;
  try { lastK = sessionStorage.getItem('rx_core_last') || null; } catch (e) {}
  function remember(k) { lastK = k; try { sessionStorage.setItem('rx_core_last', k); } catch (e) {} }

  function aboutApp(k, t, lang) {
    var p = P[k]; var sl = lang === 'sl';
    remember(k);
    var free = /(brezplac|zastonj|free|cost|stane|cena|placljiv|price)/.test(t);
    var how = /(kako deluje|kaj zna|kaj ponuja|kaj omogoca|funkcij|zmore|lastnost|features|how does|what does|what can|how to use|kako (ga|jo|se) uporablja)/.test(t);
    var open = /(kje|odpri|povezav|link|naslov|where|open|url)/.test(t);
    var head = p.n + ' — ' + (tagline(k, lang) || p[lang]);
    if (free) return head + '\n' + (sl ? 'Uporaba je brezplačna, v brskalniku, brez naročnine.' : 'It is free to use in your browser, no subscription.') + '\n' + (sl ? 'Odpri: ' : 'Open: ') + SITE + p.u;
    if (open && !how) return (sl ? 'Odpri ' : 'Open ') + p.n + ': ' + SITE + p.u;
    var f = features(k, lang);
    if (how && f) return head + '\n' + f + '\n' + (sl ? 'Odpri: ' : 'Open: ') + SITE + p.u;
    return head + (f && how ? '\n' + f : '') + '\n' + p[lang].charAt(0).toUpperCase() + p[lang].slice(1) + '\n' + (sl ? 'Odpri: ' : 'Open: ') + SITE + p.u + (f ? '\n' + (sl ? 'Vprašaj me »kako deluje?« za vse funkcije.' : 'Ask me “how does it work?” for all features.') : '');
  }

  // Slovar stavnih in finančnih izrazov (DailyFold, GoalCompound, Edge 1X2).
  var GLOSS = [
    [/\b1 ?r\b|\benota\b|\bunit\b/, 'R (enota vložka): 1R je 1 % tvojega bankrolla. Vsi vložki in rezultati so v R, zato se lahko primerjajo ne glede na velikost bankrolla.', 'R (stake unit): 1R is 1% of your bankroll. All stakes and results are in R, so they compare regardless of bankroll size.'],
    [/rebalans\w*|rebalanc\w*/, 'Mesečni rebalans: 1. v mesecu se 1R preračuna kot 1 % trenutnega bankrolla. Po dobrem mesecu se vložki povečajo (obrestno obrestovanje), po slabem zmanjšajo in s tem tveganje.', 'Monthly rebalance: on the 1st of each month 1R is recalculated as 1% of the current bankroll. After a good month stakes grow (compounding), after a bad one they shrink, cutting risk.'],
    [/forward ?test\w*|forwardtest/, 'Forward-test: predlogi se objavijo pred začetkom tekme in se ne spreminjajo za nazaj, zato statistika pokaže pošten rezultat modela.', 'Forward test: picks are published before kick-off and never changed afterwards, so the stats show the model’s honest result.'],
    [/edge ?score/, 'Edge Score (0–100) v Edge 1X2 oceni kakovost priložnosti iz forme, kvot in roba. V izbor pridejo samo stave z dovolj visokim Score in pozitivnim robom.', 'Edge Score (0–100) in Edge 1X2 rates an opportunity from form, odds and edge. Only bets with a high enough Score and a positive edge make the cut.'],
    [/\bclv\b|closing line|zakljucn\w* kvot\w*/, 'CLV (closing line value): primerjava tvoje kvote z zaključno kvoto pred tekmo. Če redno dobiš višjo kvoto od zaključne, model dolgoročno najde vrednost.', 'CLV (closing line value): comparing your odds with the closing odds before kick-off. Regularly beating the closing line is a sign the model finds real value.'],
    [/\bev\b|pricakovan\w* vrednost|expected value|vrednostn\w* stav\w*|value bet\w*|\brob\b|\bedge\b(?! ?(1x2|score))/, 'Vrednostna stava (pozitiven EV): kvota je višja, kot bi morala biti glede na resnično verjetnost. Npr. EV +10 % pomeni, da je stava v povprečju vredna 10 % več, kot staneš. Posamezne stave lahko kljub temu izgubijo.', 'Value bet (positive EV): the odds are higher than the true probability justifies. EV +10% means the bet is worth 10% more than its cost on average. Single bets can still lose.'],
    [/dvojn\w* priloznost\w*|double chance|\b1x\b|\bx2\b/, 'Dvojna priložnost: 1X pomeni zmaga domačih ali remi, X2 zmaga gostov ali remi. Kvota je nižja, a stava zmaga pogosteje.', 'Double chance: 1X means home win or draw, X2 means away win or draw. Lower odds, but it wins more often.'],
    [/\bppg\b|tock\w* na tekmo|points per game/, 'PPG (točke na tekmo): povprečno število točk ekipe na tekmo v zadnjem obdobju. Edge 1X2 zahteva PPG vsaj 1,83 za izbrano stran.', 'PPG (points per game): a team’s average points per match recently. Edge 1X2 requires a PPG of at least 1.83 for the picked side.'],
    [/bankroll\w*|bankrol\w*|banka za stave/, 'Bankroll je denar, ki ga nameniš samo stavam in si ga lahko privoščiš izgubiti. Nikoli ne stavi z denarjem za račune ali vsakdanje stroške.', 'Your bankroll is money set aside only for betting that you can afford to lose. Never bet with money meant for bills or everyday costs.']
  ];

  // Ko vprašanja ne razume: predlaga najbližje ime aplikacije in konkretne možnosti.
  function dist(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var d = []; for (var i = 0; i <= a.length; i++) d[i] = [i];
    for (var j = 1; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function guess(t) {
    var best = null, bd = 3;
    t.split(' ').forEach(function (w) {
      if (w.length < 4) return;
      Object.keys(P).forEach(function (k) {
        P[k].n.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').forEach(function (nm) {
          if (nm.length < 4) return; var d = dist(w, nm); if (d < bd && d > 0) { bd = d; best = k; }
        });
      });
    });
    return best;
  }
  function fallback(text, lang) {
    var sl = (lang === 'sl'); var t = norm(text); var g = guess(t);
    if (g) return (sl ? 'Morda misliš ' : 'Did you mean ') + P[g].n + '? ' + P[g][lang] + ' ' + SITE + P[g].u;
    return sl
      ? 'Tega še ne znam dobro odgovoriti. Lahko ti pomagam z:\n• priporočilom igre ali aplikacije (»priporoči mi igro«),\n• razlago RX kovancev, energije in RXHQ,\n• opisom katere koli aplikacije (npr. »kako deluje CutReceipt«),\n• naročilom tvoje spletne strani ali aplikacije (»naroči projekt«).'
      : 'I can’t answer that well yet. I can help with:\n• recommending a game or app (“recommend a game”),\n• explaining RX coins, energy and RXHQ,\n• describing any app (e.g. “how does CutReceipt work”),\n• ordering your own website or app (“order a project”).';
  }

  function link(k, lang) { var p = P[k]; return p.n + ' (' + SITE + p.u + ')'; }
  function line(k, lang) { var p = P[k]; return '• ' + p.n + ' — ' + p[lang] + ' ' + SITE + p.u; }
  function list(keys, lang) { return keys.map(function (k) { return line(k, lang); }).join('\n'); }

  // Pravila: [regex na normaliziranem besedilu, funkcija(lang) -> odgovor]. Vrstni red je pomemben.
  var R = [
    // --- pozdravi in vljudnost ---
    [/^(zivjo|zdravo|hej|hello|hi|hey|ojla|dober dan|good (morning|evening|afternoon)|pozdravljen\w*)[ !.?]*$/, function (l) {
      return l === 'sl' ? 'Živjo! Sem RXDEV1, vodič po RX Portalu. Pomagam ti najti pravo aplikacijo ali igro, razložim RX kovance in RXHQ, zapomnim si, kar mi naročiš, ali pa ti povem, kako naročiš svoj projekt. Kaj te zanima?' : 'Hi! I am RXDEV1, your RX Portal guide. I can find the right app or game for you, explain RX coins and RXHQ, remember what you tell me, or show you how to order your own project. What are you into?';
    }],
    [/^(hvala|najlepsa hvala|thanks|thank you|thx|super hvala)\b/, function (l) {
      return l === 'sl' ? 'Z veseljem! Če rabiš še kaj, sem tukaj.' : 'You are welcome! I am here if you need anything else.';
    }],
    [/^(adijo|lep pozdrav|nasvidenje|bye|goodbye|see you|lp)\b/, function (l) {
      return l === 'sl' ? 'Adijo! Ko me rabiš, klikni name ali me pokliči v Google oknu.' : 'Bye! Click me whenever you need me, or call me from the Google window.';
    }],
    [/(kaj (vse )?(znas|zna[sš]|lahko delas|delas)|kdo si|what can you do|who are you|kaj si ti)/, function (l) {
      return l === 'sl' ? 'Sem RXDEV1, robotek RX Portala. Znam:\n• priporočiti aplikacijo ali igro glede na to, kar te zanima,\n• razložiti RX kovance, energijo, diamante in RXHQ,\n• zapomniti si stvari (»zapomni si …«), če si prijavljen z Google,\n• povedati, kako naročiš svojo spletno stran, aplikacijo ali igro,\n• in povedati šalo.\nPoskusi npr. »priporoči mi igro« ali »kaj je RXHQ«.' : 'I am RXDEV1, the RX Portal robot. I can:\n• recommend an app or game for what you like,\n• explain RX coins, energy, diamonds and RXHQ,\n• remember things (“remember …”) when you are signed in with Google,\n• tell you how to order your own website, app or game,\n• and tell a joke.\nTry “recommend a game” or “what is RXHQ”.';
    }],

    // --- RXHQ in igra ---
    [/(kaj je|what is|razlozi|explain|o igri|about) ?(rxhq|rx hq|bothq|bot hq)|^(rxhq|rx hq|bothq)\??$/, function (l) {
      return l === 'sl' ? 'RXHQ je mesto RAXDEV robotkov. Robotki pridelujejo šest materialov, z njimi gradiš in nadgrajuješ postaje, skladišča in Kovnico. Kovnica dela mRX tudi, ko te ni (1.000 mRX = 1 RX). Napredek se shrani v tvoj Google račun. Odpri: ' + SITE + '/rxhq/' : 'RXHQ is the city of the RAXDEV robots. The robots make six materials, and you use them to build and upgrade stations, warehouses and the Mint. The Mint makes mRX even while you are away (1,000 mRX = 1 RX). Progress is saved to your Google account. Open: ' + SITE + '/rxhq/';
    }],
    [/(odklen\w*|kupi\w*|unlock|buy) .*(robot\w*|agent\w*|pisarn\w*)|(robot\w*|agent\w*) .*(odklen\w*|unlock)/, function (l) {
      return l === 'sl' ? 'Robotka odkleneš v RXHQ: klikni zaklenjeno pisarno in nato »Odkleni«. Potrebuješ dovolj mRX, nekateri robotki imajo še pogoj, npr. obisk druge RAXDEV aplikacije. Za shranjevanje v oblak bodi prijavljen z Google.' : 'Unlock robots in RXHQ: click a locked office and then “Unlock”. You need enough mRX, and some robots have an extra condition, like visiting another RAXDEV app. Sign in with Google to save to the cloud.';
    }],
    [/(rx kovanc\w*|rx coin\w*|kovance|coins?)\b.*(dobim|zasluzim|zberem|get|earn|more|vec)|(kako|how).*(dobim|zasluzim|get|earn).*(rx|kovanc|coin)/, function (l) {
      return l === 'sl' ? 'RX je redek kovanec in velja v celotnem RAXDEV. Dobiš ga tako:\n• Kovnica v RXHQ dela mRX tudi, ko te ni, v Menjalnici pa 1.000 mRX zamenjaš za 1 RX,\n• igranje katere koli RAXDEV igre: minute se seštevajo, nagrado prevzameš v RXHQ,\n• naloge, naročila, dnevni sestanek in dnevni niz.\nVišja raven Kovnice = več mRX na uro.' : 'RX is a scarce coin valid across all of RAXDEV. You earn it like this:\n• the Mint in RXHQ makes mRX even while you are away, and the Exchange turns 1,000 mRX into 1 RX,\n• playing any RAXDEV game: minutes add up and you claim the reward in RXHQ,\n• quests, orders, the daily meeting and the daily streak.\nA higher Mint level = more mRX per hour.';
    }],
    [/(energij\w*|energy|turbo)/, function (l) {
      return l === 'sl' ? 'Energija (⚡) poganja 2× Turbo v RXHQ. Dobiš jo z obiskom različnih RAXDEV aplikacij (do 3× na dan po +35 ⚡). Ko je dovolj, v RXHQ vklopiš Turbo in robotki nekaj časa proizvajajo dvojno.' : 'Energy (⚡) powers 2× Turbo in RXHQ. You get it by visiting different RAXDEV apps (up to 3× a day, +35 ⚡ each). When you have enough, switch on Turbo in RXHQ and the robots produce double for a while.';
    }],
    [/(diamant\w*|diamond\w*|gems?)\b/, function (l) {
      return l === 'sl' ? 'Diamanti (💎) veljajo v vseh RAXDEV igrah. V Menjalnici je 100 RX vedno 1 💎. Dobiš jih še za prvo prijavo (+10 💎), za dosežke, mesečno ligo in Novo mesto v RXHQ (+300 💎). Kdor več igra, več zasluži.' : 'Diamonds (💎) work in every RAXDEV game. In the Exchange, 100 RX is always 1 💎. You also get them for your first sign-in (+10 💎), achievements, the monthly league and the New city in RXHQ (+300 💎). The more you play, the more you earn.';
    }],
    [/(skrit\w* kod\w*|secret code\w*|promo kod\w*|koda za)/, function (l) {
      return l === 'sl' ? 'Skritih kod je 10. Vpiši jih kar v klepet (npr. RAXDEV). Vsaka da nagrado samo enkrat. Ostale iskanje je del zabave 😉' : 'There are 10 secret codes. Type them right here in the chat (e.g. RAXDEV). Each gives a reward only once. Finding the rest is part of the fun 😉';
    }],
    [/(pocket ?os)/, function (l) {
      return l === 'sl' ? 'Pocket OS je moj žepni zavihek: tu vidiš RX, mRX, energijo, diamante in sezonske točke, seznam RAXDEV aplikacij ter svoj račun. Je enak v vseh aplikacijah RX Portala.' : 'Pocket OS is my pocket tab: your RX, mRX, energy, diamonds and season points, the list of RAXDEV apps and your account. It is the same in every RX Portal app.';
    }],
    [/(wow|sprehod|izgin\w*|kje si|where are you|come back|vrni se|poklic\w*)/, function (l) {
      return l === 'sl' ? 'Z gumbom z ikono hoje me pošlješ na sprehod. Nazaj me pokličeš z gumbom »RXDEV1« v kotu ali v Google oknu, sicer se vrnem sam čez 20 minut.' : 'The walking icon sends me for a walk. Call me back with the “RXDEV1” button in the corner or from the Google window, otherwise I come back by myself in 20 minutes.';
    }],

    // --- račun, prijava, spomin, zasebnost ---
    [/(prijav\w*|registr\w*|log ?in|sign ?in|google racun\w*|google account|moj racun|my account|odjav\w*|log ?out|sign ?out)/, function (l) {
      return l === 'sl' ? 'Prijava je ena za ves RX Portal: klikni »Prijava« (ali zavihek Moj račun) in izberi Google. Potem se RX kovanci, napredek v igrah in moj spomin shranijo v oblak in jih imaš na vseh napravah.' : 'There is one sign-in for the whole RX Portal: click “Sign in” (or the My account tab) and choose Google. Your RX coins, game progress and my memory are then saved to the cloud on all your devices.';
    }],
    [/(zasebnost|podatk\w*|gdpr|privacy|personal data|kaj shranjujes|what do you store)/, function (l) {
      return l === 'sl' ? 'Shranjujem samo teme, ki te zanimajo, in tisto, kar mi izrecno naročiš z »zapomni si«. Besedil vprašanj ne shranjujem. Vse lahko izbrišeš z »pozabi me«. Več: ' + SITE + '/zasebnost.html' : 'I only store the topics you are into and what you explicitly ask me to remember. I do not store your questions. Delete everything with “forget me”. More: ' + SITE + '/zasebnost.html';
    }],

    // --- naročilo projekta, cena, kontakt ---
    [/(koliko stane|cen\w*|price|cost|how much|ponudb\w*|quote)/, function (l) {
      return l === 'sl' ? 'Cena je odvisna od obsega: preprosta predstavitvena stran je hitro narejena, aplikacija ali igra z računi in oblakom pa vzame več časa. Najlažje je, da izpolniš kratek obrazec in v 24 urah dobiš konkreten predlog in ceno: ' + SITE + '/#kontakt' : 'The price depends on scope: a simple presentation site is quick, an app or game with accounts and cloud takes longer. The easiest way is to fill in the short form and get a concrete proposal and price within 24 hours: ' + SITE + '/#kontakt';
    }],
    [/(narocit\w*|narocil\w*|naroci\w*|izdelav\w*|naredite|naredi mi|potrebujem|rabim|zelim|i need|i want|build me|make me|order).*(stran\w*|spletn\w*|aplikacij\w*|app\w*|igr\w*|website|site|game|program)|(spletna stran|website) za\b|za (svoj|moj|nas)\w* (salon|lokal|podjetj\w*|restavracij\w*|apartma\w*|hotel\w*|trgovin\w*|klub\w*|frizer\w*)/, function (l) {
      return l === 'sl' ? 'Super, to delamo! RAXDEV izdela spletne strani, aplikacije in igre po meri, od prve ideje do objave in kasnejših nadgradenj. Za salon, lokal ali apartma so pogosto dobra izbira predstavitvena stran z rezervacijo, zvestobni program ali digitalna recepcija (kot Welcomi360). Opiši, kaj rabiš, tukaj: ' + SITE + '/#kontakt (odgovor v 24 urah, tudi ob vikendih).' : 'Great, that is what we do! RAXDEV builds custom websites, apps and games, from the first idea to launch and later upgrades. For a salon, venue or apartment a presentation site with booking, a loyalty program or a digital reception (like Welcomi360) often works well. Describe what you need here: ' + SITE + '/#kontakt (reply within 24 hours, weekends included).';
    }],
    [/(kontakt\w*|contact|e ?mail|pisem vam|write to you|kako vas dobim|how (do i|can i) reach)/, function (l) {
      return l === 'sl' ? 'Najhitreje prek obrazca na portalu: ' + SITE + '/#kontakt. Odgovor dobiš v 24 urah, tudi ob vikendih.' : 'The fastest way is the form on the portal: ' + SITE + '/#kontakt. You get a reply within 24 hours, weekends included.';
    }],

    // --- iskanje po potrebi (pred splošnimi seznami) ---
    [/(razdel\w*|razrez\w*|deli\w*|delj\w*|split).*(racun\w*|bill|receipt)|(racun\w*|bill).*(razdel\w*|deli\w*|delj\w*|split)/, function (l) { return (l === 'sl' ? 'Za to je ' : 'That is ') + link('cutreceipt', l) + (l === 'sl' ? ': ' : ': ') + P.cutreceipt[l]; }],
    [/(alergen\w*|allerg\w*|sestavin\w*|ingredient\w*|gluten|laktoz\w*|lactose|skenir\w* izdel\w*)/, function (l) { return (l === 'sl' ? 'Poskusi ' : 'Try ') + link('cleanscan', l) + ': ' + P.cleanscan[l]; }],
    [/(narocnin\w*|opomnik\w*|polozni\w*|trezor\w*|subscription\w*|reminder\w*|vault)/, function (l) { return (l === 'sl' ? 'Poskusi ' : 'Try ') + link('vaultok', l) + ': ' + P.vaultok[l]; }],
    [/(recept\w*|kuhat\w*|kuhan\w*|kaj (naj )?skuham|jest|vecerj\w*|kosil\w*|recipe\w*|cook\w*|dinner|lunch)/, function (l) { return (l === 'sl' ? 'Poskusi ' : 'Try ') + link('chefdice', l) + ': ' + P.chefdice[l]; }],
    [/^(?!kdo |who |koliko je |kdaj )(.*)(nogomet\w*|stav\w*|tiket\w*|kvot\w*|football|soccer|betting|bets?|odds)/, function (l) {
      return (l === 'sl' ? 'Za nogomet imamo tri orodja:\n' : 'We have three football tools:\n') + list(['dailyfold', 'goalcompound', 'edge1x2'], l) + (l === 'sl' ? '\nStave so tvegane, igraj odgovorno in samo z zneski, ki si jih lahko privoščiš izgubiti (18+).' : '\nBetting is risky; play responsibly and only with money you can afford to lose (18+).');
    }],
    [/(otrok\w*|otroc\w*|malcek\w*|vrtec\w*|pravljic\w*|zgodbic\w*|pobarvank\w*|kids?|children|child|toddler)/, function (l) {
      return (l === 'sl' ? 'Za otroke:\n' : 'For kids:\n') + list(['rainbow', 'ratescape'], l) + (l === 'sl' ? '\nZa starejše otroke in najstnike pa ' : '\nFor older kids and teens: ') + link('lifepath', l) + '.';
    }],
    [/(denar\w*|financ\w*|varcevan\w*|investir\w*|money|finance\w*|saving\w*|invest\w*|podganj\w* dirk\w*|rat race)/, function (l) {
      return (l === 'sl' ? 'Za učenje o denarju:\n' : 'To learn about money:\n') + list(['ratescape', 'academy', 'lifepath'], l);
    }],
    [/(apartma\w*|hotel\w*|gost\w*|airbnb|nastanitev|check ?in|recepcij\w*|guests?|rental)/, function (l) { return (l === 'sl' ? 'Za nastanitve je ' : 'For accommodation there is ') + link('welcomi', l) + ': ' + P.welcomi[l]; }],
    [/(kajenj\w*|\bkadi\w*|cigaret\w*|dihanj\w*|dihaln\w*|smok\w*|breath\w*)/, function (l) {
      return (l === 'sl' ? 'Poskusi ' : 'Try ') + link('breath', l) + ': ' + P.breath[l] + (l === 'sl' ? ' Je opora v igri, ne zdravljenje. Brezplačen pogovor v Sloveniji: 080 27 77.' : ' It is playful support, not a medical treatment.');
    }],
    [/(trening\w*|regeneracij\w*|fitnes\w*|workout|recovery)/, function (l) {
      return l === 'sl' ? 'Recovr (regeneracija po treningu z obroki po meri) je v pripravi in pride kmalu. Do takrat te morda zanima ' + link('chefdice', l) + ' za hitre recepte.' : 'Recovr (post-workout recovery with custom meals) is in the works and coming soon. Meanwhile you might like ' + link('chefdice', l) + ' for quick recipes.';
    }],
    [/(smesn\w*|zabav\w*|hec\w*|funny|fun app|stranisc\w*|toilet)/, function (l) { return (l === 'sl' ? 'Za smeh: ' : 'For a laugh: ') + link('looloot', l) + ' — ' + P.looloot[l]; }],
    [/(lesn\w* tovarn\w*|zag\w*|sawmill|timber|lumber)( |$|[?.!,])/, function (l) { return (l === 'sl' ? 'To je v ' : 'That is in ') + link('alpinewood', l) + ': ' + P.alpinewood[l]; }],
    [/(ljubljenc\w*|tamago\w*|kalcek|kalck\w*|virtual pet)/, function (l) { return (l === 'sl' ? 'To je v ' : 'That is in ') + link('sproxi', l) + ': ' + P.sproxi[l]; }],
    [/(smuc\w*|triglav\w*|kredaric\w*|skiing|ski)( |$|[?.!,])/, function (l) { return (l === 'sl' ? 'To je v ' : 'That is in ') + link('skitriglave', l) + ': ' + P.skitriglave[l]; }],
    [/(sah|saha|sahovsk\w*|sahir\w*|chess)/, function (l) { return (l === 'sl' ? 'To je v ' : 'That is in ') + link('rakagame', l) + ': ' + P.rakagame[l]; }],
    [/(puzz?l\w*|sestavljank\w*|jigsaw\w*|krizank\w*|crossword\w*|sudoku|pasjans\w*|solitaire|osmerosmerk\w*)/, function (l) { return (l === 'sl' ? 'To je v ' : 'That is in ') + link('game11', l) + ': ' + P.game11[l]; }],
    [/(igralnic\w*|casino|tycoon|imperij\w*|empire)/, function (l) { return link('casino', l) + ': ' + P.casino[l]; }],

    // --- seznami in priporočila ---
    [/(priporoc\w*|predlagaj|svetuj|kaj naj (igram|poskusim|izberem)|recommend|suggest|what should i (play|try)).*(igr\w*|game\w*)|(katera|kaksn\w*|which|what) .*(igra|igre|game)|(kje|where).*(igr\w*|games)|^igre\??$|^games\??$|^(seznam )?iger\??$/, function (l) {
      return (l === 'sl' ? 'Igre na RX Portalu:\n' : 'Games on the RX Portal:\n') + list(['rxhq', 'skitriglave', 'ratescape', 'casino', 'rakagame', 'game11', 'alpinewood', 'cubeinfinity', 'avtoplac', 'skizvon', 'botevolve', 'sproxi', 'lifepath'], l) + (l === 'sl' ? '\nPovej, kaj ti je všeč (3D, strategija, denar, družina), in izberem eno zate.' : '\nTell me what you like (3D, strategy, money, family) and I will pick one for you.');
    }],
    [/(priporoc\w*|predlagaj|svetuj|recommend|suggest).*(aplikacij\w*|app\w*|orodj\w*|tool\w*)|(katere|which|what) .*(aplikacij\w*|apps)|(kje|where).*(aplikacij\w*|apps)|^aplikacije\??$|^apps\??$/, function (l) {
      return (l === 'sl' ? 'Aplikacije na RX Portalu:\n' : 'Apps on the RX Portal:\n') + list(['chefdice', 'vaultok', 'academy', 'cutreceipt', 'cleanscan', 'dailyfold', 'welcomi', 'welcomi3d'], l) + (l === 'sl' ? '\nPovej, kaj rabiš, in ti povem, katera je prava.' : '\nTell me what you need and I will point you to the right one.');
    }],
    [/^(priporoc\w*|predlagaj|svetuj|recommend|suggest)\w*( mi| me)?( nekaj| something)?[ ?!.]*$|kaj mi priporocas|what do you recommend/, function (l) {
      return l === 'sl' ? 'Z veseljem! Kaj te bolj zanima: igra (3D, strategija, za družino) ali uporabna aplikacija (račun, recepti, alergeni, nogomet, nastanitve)? Lahko pa začneš z RXHQ, našo 3D pisarno robotkov: ' + SITE + '/rxhq/' : 'Sure! What are you after: a game (3D, strategy, family) or a useful app (bill splitting, recipes, allergens, football, accommodation)? Or start with RXHQ, our 3D robot office: ' + SITE + '/rxhq/';
    }],

    // --- tehnično ---
    [/(brezplac\w*|zastonj|placljiv\w*|free|paid|subscription|narocnin\w*)/, function (l) {
      return l === 'sl' ? 'Aplikacije in igre na RX Portalu so brezplačne za uporabo v brskalniku, brez naročnine. Za shranjevanje napredka se prijaviš z Google, tudi to je brezplačno.' : 'The apps and games on the RX Portal are free to use in your browser, no subscription. To save progress you sign in with Google, which is free too.';
    }],
    [/(namest\w*|instal\w*|telefon\w*|mobil\w*|android|iphone|ios|domac\w* zaslon|home screen|offline)/, function (l) {
      return l === 'sl' ? 'Vse deluje v brskalniku na telefonu, tablici in računalniku. Večino aplikacij lahko dodaš na domači zaslon: v brskalniku odpri meni in izberi »Dodaj na začetni zaslon« (na iPhonu Deli → Dodaj na začetni zaslon).' : 'Everything runs in the browser on phone, tablet and computer. Most apps can be added to your home screen: open the browser menu and choose “Add to Home screen” (on iPhone: Share → Add to Home Screen).';
    }],
    [/(ne dela|ne deluje|napak\w*|zatika|zamrzn\w*|bug|error|not working|broken|crash\w*|stara verzija|old version)/, function (l) {
      return l === 'sl' ? 'Žal mi je! Najprej poskusi trdo osvežitev (Ctrl+Shift+R ali Ctrl+F5, na telefonu zapri in znova odpri zavihek). Če ne pomaga, mi opiši, kaj ne dela in na kateri napravi, ali pa napiši prek obrazca: ' + SITE + '/#kontakt' : 'Sorry about that! First try a hard refresh (Ctrl+Shift+R or Ctrl+F5; on a phone close and reopen the tab). If it still fails, tell me what is broken and on which device, or write via the form: ' + SITE + '/#kontakt';
    }],
    [/(jezik\w*|anglesk\w*|slovensk\w*|language|english|slovenian)/, function (l) {
      return l === 'sl' ? 'Govorim slovensko in angleško. Jezik zamenjaš z gumbom SL/EN v zgornjem delu mojega okna.' : 'I speak Slovenian and English. Switch with the SL/EN button at the top of my window.';
    }],
    [/(kdo (je |stoji za )?raxdev|kaj je raxdev|who is raxdev|what is raxdev|about raxdev|o raxdev)/, function (l) {
      return l === 'sl' ? 'RAXDEV je slovenski studio, ki izdeluje spletne strani, aplikacije in igre po meri. Na RX Portalu so naši izdelki, vse z enim Google računom in skupnimi RX kovanci. Naroči svoj projekt: ' + SITE + '/#kontakt' : 'RAXDEV is a Slovenian studio building custom websites, apps and games. The RX Portal shows our products, all with one Google account and shared RX coins. Order your project: ' + SITE + '/#kontakt';
    }]
  ];

  // Ime izdelka samo po sebi ali »kaj je X« → kratek opis z navodilom.
  var NAMES = [
    [/cut ?receipt|razrezi si/, 'cutreceipt'], [/clean ?scan/, 'cleanscan'], [/vault ?ok/, 'vaultok'], [/chef ?dice|kaj skuhati/, 'chefdice'],
    [/daily ?fold|red ?ticket/, 'dailyfold'], [/goal ?compound/, 'goalcompound'], [/edge ?1 ?x ?2/, 'edge1x2'],
    [/welcomi ?3d|3d (stran|website|site)/, 'welcomi3d'], [/welcomi|stay ?360/, 'welcomi'], [/loo ?loot|poop ?pay/, 'looloot'], [/mavricn\w* prijatelj\w*|rainbow friends/, 'rainbow'],
    [/ratescape academy|academy/, 'academy'], [/ratescape/, 'ratescape'], [/life ?path|life simulator/, 'lifepath'],
    [/animata|raka ?game/, 'rakagame'], [/ski ?triglave?/, 'skitriglave'], [/alpine ?wood/, 'alpinewood'], [/cube ?infinity/, 'cubeinfinity'], [/avto ?plac/, 'avtoplac'], [/ski ?zvon/, 'skizvon'], [/bot ?evolve|tovarn\w* robot|robot factory/, 'botevolve'], [/sproxi/, 'sproxi'], [/game ?11 ?v ?1|game ?11|enajst iger|paket iger|11 ?v ?1|puzzle ?studio|puzzlestudio/, 'game11'], [/casino ?tycoon/, 'casino'], [/breath|dihalne vaje/, 'breath'], [/recovr/, 'soon']
  ];

  function reply(text, lang) {
    lang = lang === 'en' ? 'en' : 'sl';
    var t = norm(text);
    // Odgovori v jeziku vprašanja (če nekdo piše slovensko v angleškem oknu ali obratno).
    var slw = /[čšž]/i.test(text) || /\b(kaj|kako|kje|katera|katere|kateri|zelim|hvala|zivjo|imam|lahko|koliko|ali|naroci\w*|priporoci\w*|igro|igre|aplikacij\w*)\b/.test(t);
    var enw = /\b(what|how|which|where|the|is|are|do|does|can|i|you|want|recommend|thanks|hello|price|games?|apps?)\b/.test(t);
    if (slw && !enw) lang = 'sl'; else if (enw && !slw) lang = 'en';
    if (!t) return null;
    // 1) izdelek po imenu (samo kratka vprašanja, da »razreži račun v CutReceipt« ne preskoči drugih pravil)
    if (t.split(' ').length <= 7) {
      for (var i = 0; i < NAMES.length; i++) {
        if (NAMES[i][0].test(t)) {
          var k = NAMES[i][1], p = P[k];
          if (k === 'soon') return lang === 'sl' ? 'Recovr (regeneracija po treningu) je v pripravi in pride kmalu na RX Portal.' : 'Recovr (post-workout recovery) is in the works and coming soon to the RX Portal.';
          return aboutApp(k, t, lang);
        }
      }
    }
    // 1b) slovar izrazov (1R, rebalans, EV …)
    for (var g = 0; g < GLOSS.length; g++) {
      if (GLOSS[g][0].test(t) && /(kaj|pomen|razlozi|pomeni|what|mean|explain|\?)/.test(t + (text.indexOf('?') > -1 ? ' ?' : ''))) return lang === 'sl' ? GLOSS[g][1] : GLOSS[g][2];
    }
    // 1c) nadaljnje vprašanje o zadnji aplikaciji (»koliko stane?«, »kako deluje?«, »kje ga najdem?«)
    if (lastK && P[lastK] && t.split(' ').length <= 6 && /^(in |pa |a |and |so )?(koliko stane|kaksna je cena|je (to )?brezplac\w*|je zastonj|kako deluje|kaj (se )?zna|kaj ponuja|kje (ga|jo|to) najdem|kje je|odpri (ga|jo)?|povezava|link|how much|is it free|how does it work|what can it do|where is it|open it)/.test(t)) {
      return aboutApp(lastK, t, lang);
    }
    // 2) pravila po namenu
    for (var j = 0; j < R.length; j++) {
      if (R[j][0].test(t)) return R[j][1](lang);
    }
    return null;
  }

  window.RAXDEV_CORE = { version: '1.1.0', reply: reply, fallback: fallback };
})();
