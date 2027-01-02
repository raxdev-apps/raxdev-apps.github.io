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

;/**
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

;/**
 * RAXDEV Offline Knowledge Base - Paket 1 (SL / EN)
 * Bogati koristni odgovori, vodniki, nasveti in šale za RAXDEV ter vse aplikacije in igre.
 */
window.RAXDEV_BRAIN = {
  sl: {
    placeholder: 'Vprašaj me o RAXDEV, aplikacijah, igrah ali šali...',
    quickChips: [
      'Kaj je RAXDEV?',
      'GoalCompound & Edge 1X2',
      'CleanScan & Cut Receipt',
      'Casino Tycoon & RXHQ',
      'Povej šalo',
    ],
    fallback: [
      'Za to natančno vprašanje še nimam posebnega zapisa — lahko pa ti razložim RAXDEV portal, aplikacije (GoalCompound, Edge 1X2, CleanScan, Cut Receipt, Lojalna Slovenija, Recovr, AI Mojster, Dokazi) ali igre (Casino Tycoon, Ratescape, RXHQ).',
      'Tega še ne vem z gotovostjo. Vprašaj me o katerem koli RAXDEV projektu, kako delujejo orodja ali pa reci "povej šalo" za hiter odklop.',
      'Nisem čisto prepričan, kaj misliš — poskusi vprašati z imenom aplikacije ali igre (npr. CleanScan, Cut Receipt, GoalCompound, Casino Tycoon, RXHQ) ali pa pojasni, kaj želiš doseči.',
    ],
    entries: [
      {
        id: 'raxdev_about',
        intent: 'about',
        keywords: ['raxdev', 'portal', 'ekosistem', 'kdo ste', 'kaj je to', 'o strani'],
        tags: ['portal', 'raxdev'],
        items: [
          {
            id: 'rd_a_1',
            text: 'RAXDEV je neodvisen razvojni portal za spletne aplikacije, pametna orodja in igre — poudarek je na hitrem delovanju, jasnem vmesniku in praktični uporabnosti brez nepotrebne navlake.',
          },
          {
            id: 'rd_a_2',
            text: 'V RAXDEV ekosistemu se združujejo analitična orodja, vsakdanje uporabne aplikacije (kot sta CleanScan in Cut Receipt) ter tycoon in simulacijske igre (npr. Casino Tycoon, Ratescape in RXHQ).',
          },
          {
            id: 'rd_a_3',
            text: 'Filozofija RAXDEV je preprosta: stvari morajo delovati hitro, tekoče tudi na telefonu in imeti jasen namen — bodisi da ti prihranijo čas, dajo boljši vpogled ali te sprostijo.',
          },
        ],
      },
      {
        id: 'raxdev_howto',
        intent: 'howto',
        keywords: ['kako uporabljati', 'navigacija', 'prijava', 'google', 'denarnica', 'rx', 'racun'],
        tags: ['portal', 'wallet', 'login'],
        items: [
          {
            id: 'rd_h_1',
            text: 'Na RAXDEV strani lahko brskaš med aplikacijami in igrami neposredno v brskalniku, z Google prijavo v mojem okencu pa lahko spremljaš svojo RX denarnico in stopnjo (LVL).',
          },
          {
            id: 'rd_h_2',
            text: 'Če se ti kdaj zdi, da katera od strani kaže staro različico, naredi trdo osvežitev (Ctrl + F5 oziroma ponovno odpri zavihek), da brskalnik potegne najnovejše datoteke.',
          },
          {
            id: 'rd_h_3',
            text: 'Nasvet za hiter pregled: najprej izberi, ali iščeš praktično orodje za vsakdan (računi, sestavine, športna statistika) ali igro za sprostitev oziroma učenje.',
          },
        ],
      },
      {
        id: 'goalcompound',
        intent: 'about',
        keywords: ['goalcompound', 'goal compound', 'stave', 'kvote', 'value', 'verjetnost', 'poisson'],
        tags: ['goalcompound', 'analytics', 'sport'],
        items: [
          {
            id: 'gc_a_1',
            text: 'GoalCompound je analitična spletna aplikacija za vrednotenje nogometnih kvot in verjetnosti — namesto ugibanja na občutek primerja statistično ocenjeno verjetnost s ponudbo stavnic.',
          },
          {
            id: 'gc_a_2',
            text: 'Glavna prednost GoalCompound je disciplina: pomaga prepoznati primere, kjer je kvota višja od ocenjene verjetnosti (value), in spremljati učinek doslednega upravljanja bankrolla.',
          },
          {
            id: 'gc_a_3',
            text: 'Nasvet pri uporabi GoalCompound: nikoli ne presojaj modela po enem samem zadetku ali zgrešeni tekmi — smisel se pokaže šele na večjem vzorcu in ob strogem obvladovanju tveganja.',
          },
        ],
      },
      {
        id: 'edge_1x2',
        intent: 'about',
        keywords: ['edge 1x2', 'edge1x2', 'dvojna sansa', '1x2', 'analizator'],
        tags: ['edge1x2', 'analytics'],
        items: [
          {
            id: 'e1_a_1',
            text: 'Edge 1X2 je specializiran analizator za nogometne izide 1X2 in dvojno priložnost (1X, X2, 12), ki pomaga hitro oceniti, kje se skriva realna statistična prednost.',
          },
          {
            id: 'e1_a_2',
            text: 'Namesto da loviš visoke kvote za vsako ceno, Edge 1X2 spodbuja primerjavo med pričakovano verjetnostjo dogodka in ponujeno kvoto.',
          },
          {
            id: 'e1_a_3',
            text: 'Koristen nasvet: vedno preveri še kontekst tekme (motivacija, poškodbe, zgostitev tekem), saj statistika ne vidi garderobe.',
          },
        ],
      },
      {
        id: 'cleanscan',
        intent: 'about',
        keywords: ['cleanscan', 'clean scan', 'sestavine', 'alergeni', 'ocr', 'skener', 'hrana'],
        tags: ['cleanscan', 'scanner', 'health'],
        items: [
          {
            id: 'cs_a_1',
            text: 'CleanScan je orodje za hiter pregled sestavin in alergenov — zasnovano tako, da lahko takoj preveriš, ali izdelek ustreza tvojim omejitvam (npr. brez sladkorja, laktoze, glutena ali alergenov).',
          },
          {
            id: 'cs_a_2',
            text: 'Velik plus CleanScan je lokalna obdelava kar v brskalniku (OCR), kar pomeni hitrost, preprostost in več zasebnosti brez nepotrebnega pošiljanja podatkov.',
          },
          {
            id: 'cs_a_3',
            text: 'Nasvet ob nakupovanju: poskrbi za dobro osvetlitev deklaracije in poravnano sliko, da bo prepoznavanje besedila kar se da natančno.',
          },
        ],
      },
      {
        id: 'cut_receipt',
        intent: 'about',
        keywords: ['cut receipt', 'racun', 'deljenje racuna', 'stroski', 'skupinski racun'],
        tags: ['cutreceipt', 'finance', 'tools'],
        items: [
          {
            id: 'cr_a_1',
            text: 'Cut Receipt je aplikacija za hitro in pošteno deljenje skupnih računov — idealna za večerje, izlete, dopust ali skupne nakupe, ko vsak vzame nekaj drugega.',
          },
          {
            id: 'cr_a_2',
            text: 'Namesto ročnega seštevanja na kalkulatorju in prepiranja, kdo je naročil pijačo ali predjed, Cut Receipt razdeli postavke pregledno in brez stresa.',
          },
          {
            id: 'cr_a_3',
            text: 'Nasvet: pred zaključkom delitve vedno preveri, ali so vključeni skupni stroški (npr. napitnina ali dostava) in ali se vsota ujema s končnim zneskom računa.',
          },
        ],
      },
      {
        id: 'lojalna_slovenija',
        intent: 'about',
        keywords: ['lojalna slovenija', 'lojalnost', 'restavracije', 'tocke', 'pwa', 'kuponi'],
        tags: ['lojalna', 'pwa', 'loyalty'],
        items: [
          {
            id: 'ls_a_1',
            text: 'Lojalna Slovenija je regionalni lojalnostni sistem v obliki PWA aplikacije, namenjen gostinskim lokalom in stalnim gostom, ki želijo preprosto zbiranje ugodnosti brez težkih plastičnih kartic.',
          },
          {
            id: 'ls_a_2',
            text: 'Kot PWA deluje neposredno v mobilnem brskalniku, se hitro nalaga in omogoča enostavno namestitev na začetni zaslon telefona.',
          },
          {
            id: 'ls_a_3',
            text: 'Nasvet za lokale: najboljši lojalnostni program je tisti, ki ga gost razume v treh sekundah in nagrado doseže v razumnem številu obiskov.',
          },
        ],
      },
      {
        id: 'recovr',
        intent: 'about',
        keywords: ['recovr', 'regeneracija', 'trening', 'obrok', 'okrevanje', 'fitnes'],
        tags: ['recovr', 'fitness', 'recovery'],
        items: [
          {
            id: 'rc_a_1',
            text: 'Recovr pomaga načrtovati obroke in regeneracijo po treningu, da telo hitreje nadomesti energijo in se lažje pripravi na naslednji napor.',
          },
          {
            id: 'rc_a_2',
            text: 'Dober trening je le polovica zgodbe — prava razlika pri moči, vzdržljivosti in počutju nastane v urah med treningi.',
          },
          {
            id: 'rc_a_3',
            text: 'Nasvet: po težjem treningu ne pozabi na hidracijo, kakovosten obrok in spanec — noben dodatek ne nadomesti osnov.',
          },
        ],
      },
      {
        id: 'ai_mojster_dokazi',
        intent: 'about',
        keywords: ['ai mojster', 'predracun', 'pdf', 'dokazi', 'prove it', 'izziv', 'fitnes izziv'],
        tags: ['aimojster', 'dokazi', 'tools'],
        items: [
          {
            id: 'am_a_1',
            text: 'AI Mojster je hiter generator ponudb in predračunov v PDF obliki za mojstre in storitvene dejavnosti — cilj je prihraniti večerni čas za papirologijo.',
          },
          {
            id: 'am_a_2',
            text: 'Dokazi (Prove It) pa je izzivna aplikacija za dokazovanje rezultatov in napredka pri fizičnih ali vsakodnevnih ciljih — kjer šteje izvedba, ne le obljube.',
          },
          {
            id: 'am_a_3',
            text: 'Oba projekta sledita isti ideji: manj praznega tipkanja, več jasnega, konkretnega rezultata.',
          },
        ],
      },
      {
        id: 'casino_tycoon',
        intent: 'about',
        keywords: ['casino tycoon', 'kazino', 'ruleto', 'tycoon', 'upravljanje', 'igralnica'],
        tags: ['casinotycoon', 'game', 'tycoon'],
        items: [
          {
            id: 'ct_a_1',
            text: 'Casino Tycoon je upravljavska tycoon igra, kjer gradiš, širiš in optimiziraš svojo igralnico, skrbiš za zadovoljstvo gostov, ravnovesje miz in rast prihodkov.',
          },
          {
            id: 'ct_a_2',
            text: 'V dobrem tycoonu ni dovolj le hitro klikanje — pomembno je, kako razporediš naložbe, vzdržuješ zanimanje obiskovalcev in vlagaš dobiček v naslednjo raven.',
          },
          {
            id: 'ct_a_3',
            text: 'Nasvet: najprej utrdi stabilen denarni tok in osnovne postaje, šele nato pa agresivno širi ponudbo.',
          },
        ],
      },
      {
        id: 'ratescape_bothq',
        intent: 'about',
        keywords: ['ratescape', 'bothq', 'rxhq', 'rx hq', 'bot hq', 'podganja dirka', 'financna igra', 'agenti', 'simulator'],
        tags: ['ratescape', 'bothq', 'games'],
        items: [
          {
            id: 'rb_a_1',
            text: 'Ratescape je finančna simulacijska igra v slogu izhoda iz podganje dirke, kjer z odločitvami o prihodkih, stroških, naložbah in pasivnem toku gradiš finančno svobodo.',
          },
          {
            id: 'rb_a_2',
            text: 'RXHQ pa je poveljniški center v slogu tople 2.5D/3D delavnice, kjer spremljaš AI agente, dnevne predloge (npr. Scout Bot) in napredek.',
          },
          {
            id: 'rb_a_3',
            text: 'V RAXDEV nastajajo tudi drugi tematski tycoon in življenjski simulatorji — vsak s svojim ritmom, nadgradnjami in ekonomijo.',
          },
        ],
      },
      {
        id: 'troubleshoot',
        intent: 'troubleshoot',
        keywords: ['ne dela', 'napaka', 'bug', 'pocasi', 'steje', 'zasteka', 'tezava'],
        tags: ['help', 'bug'],
        items: [
          {
            id: 'tr_1',
            text: 'Če se katerakoli spletna aplikacija na RAXDEV obnaša čudno, najprej osveži stran, preveri, ali brskalnik ne blokira skript ali piškotkov, in po potrebi počisti predpomnilnik za to stran.',
          },
          {
            id: 'tr_2',
            text: 'Pri OCR orodjih (kot je CleanScan) je najpogostejši vzrok za slabši rezultat slaba svetloba, bleščanje ali premik fotoaparata med zajemom.',
          },
          {
            id: 'tr_3',
            text: 'Če opaziš konkretno napako na strani, si zapiši, katero aplikacijo si odprl in kaj točno se je zgodilo — tako jo je najlažje hitro odpraviti.',
          },
        ],
      },
      {
        id: 'jokes_sl',
        intent: 'joke',
        keywords: ['sala', 'vic', 'hec', 'nasmej', 'fora', 'smeh'],
        tags: ['joke', 'humor'],
        items: [
          {
            id: 'jk_sl_1',
            text: 'Zakaj razvijalec nikoli ne gre spat ob 22:00? Ker ob 21:58 pomisli: "Samo še tole malenkost popravim, pa bo!" — ura je pa nenadoma 01:30.',
          },
          {
            id: 'jk_sl_2',
            text: 'Kaj reče koda, ko deluje v prvem poskusu? Nič — ker je to očitno kakšna čudna halucinacija.',
          },
          {
            id: 'jk_sl_3',
            text: 'Zakaj ima RX Bot rad kocke? Ker se nikoli ne skotalijo pod kavč, ko mu padejo na tla.',
          },
          {
            id: 'jk_sl_4',
            text: 'Razlika med optimističnim in realističnim razvijalcem: optimist misli, da bo pol ure dovolj; realist ve, da bodo iz tega nastale tri ure.',
          },
          {
            id: 'jk_sl_5',
            text: 'Kaj je najdražja beseda v programiranju? "Dela na mojem računalniku."',
          },
        ],
      },
    ],
  },
  en: {
    placeholder: 'Ask me about RAXDEV, apps, games, or a joke...',
    quickChips: [
      'What is RAXDEV?',
      'GoalCompound & Edge 1X2',
      'CleanScan & Cut Receipt',
      'Casino Tycoon & RXHQ',
      'Tell me a joke',
    ],
    fallback: [
      "I don't have a specific entry for that exact question yet—ask me about RAXDEV, our apps (GoalCompound, Edge 1X2, CleanScan, Cut Receipt, Lojalna Slovenija, Recovr, AI Mojster, Dokazi), or games (Casino Tycoon, Ratescape, RXHQ).",
      "Not sure about that one yet. Ask me how any RAXDEV app or game works, or say 'tell me a joke' for a quick break.",
      'Try asking with the name of a specific app or game (like CleanScan, Cut Receipt, GoalCompound, Casino Tycoon, or RXHQ).',
    ],
    entries: [
      {
        id: 'en_raxdev_about',
        intent: 'about',
        keywords: ['raxdev', 'portal', 'ecosystem', 'about', 'what is this'],
        tags: ['portal', 'raxdev'],
        items: [
          {
            id: 'en_rd_1',
            text: 'RAXDEV is an independent web portal for apps, practical tools, and games—built around speed, clean UI, and real utility without bloat.',
          },
          {
            id: 'en_rd_2',
            text: 'Inside RAXDEV you will find analytics tools, everyday utilities (such as CleanScan and Cut Receipt), and tycoon or simulation games (such as Casino Tycoon, Ratescape, and RXHQ).',
          },
        ],
      },
      {
        id: 'en_apps_games',
        intent: 'about',
        keywords: ['goalcompound', 'edge 1x2', 'cleanscan', 'cut receipt', 'casino tycoon', 'ratescape', 'bothq', 'recovr'],
        tags: ['apps', 'games'],
        items: [
          {
            id: 'en_ag_1',
            text: 'GoalCompound and Edge 1X2 focus on probability vs. odds value analysis for football markets, emphasizing disciplined bankroll thinking over gut feeling.',
          },
          {
            id: 'en_ag_2',
            text: 'CleanScan helps check ingredients and allergens fast with local browser OCR, while Cut Receipt makes splitting shared bills painless.',
          },
          {
            id: 'en_ag_3',
            text: 'Casino Tycoon, Ratescape, and RXHQ bring management, financial simulation, and AI agent command center mechanics into interactive browser play.',
          },
        ],
      },
      {
        id: 'en_jokes',
        intent: 'joke',
        keywords: ['joke', 'funny', 'humor', 'laugh'],
        tags: ['joke', 'humor'],
        items: [
          {
            id: 'en_jk_1',
            text: 'Why do developers hate nature? Too many bugs.',
          },
          {
            id: 'en_jk_2',
            text: "A QA engineer walks into a bar. Orders a beer. Orders 0 beers. Orders 999999999 beers. Orders a lizard. Orders -1 beers.",
          },
          {
            id: 'en_jk_3',
            text: 'Why does RX Bot love voxels? Because they never roll away when dropped.',
          },
        ],
      },
    ],
  },
};

;/**
 * RAXDEV Offline Knowledge Base - Paket 2: Aplikacije & Orodja (SL / EN)
 * Podrobni odgovori, praktični nasveti, pogoste zagate in uporaba za RAXDEV orodja.
 */
(function () {
  if (!window.RAXDEV_BRAIN) {
    window.RAXDEV_BRAIN = { sl: { entries: [] }, en: { entries: [] } };
  }

  const extraSl = [
    // GoalCompound - podrobno
    {
      id: 'gc_howto',
      intent: 'howto',
      keywords: ['goalcompound strategija', 'goalcompound nasvet', 'bankroll', 'value kvota', 'stave strategija', 'kompound'],
      tags: ['goalcompound', 'bankroll', 'value'],
      items: [
        {
          id: 'gc_h_1',
          text: 'Pri GoalCompound je ključna primerjava med statistično ocenjeno verjetnostjo in ponujeno kvoto — če ocenjena verjetnost nakazuje višjo realno možnost, kot jo odraža kvota, govoriva o potencialni vrednosti (value).',
        },
        {
          id: 'gc_h_2',
          text: 'Za dolgoročno stabilnost imej vedno vnaprej določen enotni vložek (npr. majhen delež bankrolla) in se izogibaj podvajanju vložkov po neuspešnem nizu.',
        },
        {
          id: 'gc_h_3',
          text: 'Dober pristop je beleženje vsake odločitve in primerjava kvot na večjem vzorcu — šele po več deset ali stotinah dogodkov vidiš, ali model res drži vodo.',
        },
      ],
    },
    {
      id: 'gc_troubleshoot',
      intent: 'troubleshoot',
      keywords: ['goalcompound napaka', 'goalcompound ne dela', 'kvote se ne osvezijo', 'api kvote', 'goalcompound tezava'],
      tags: ['goalcompound', 'bug'],
      items: [
        {
          id: 'gc_t_1',
          text: 'Če v GoalCompound manjkajo tekme ali se podatki ne osvežijo takoj, preveri, ali je izbrana prava liga/obdobje in ali povezava s ponudnikom kvot ni začasno omejena.',
        },
        {
          id: 'gc_t_2',
          text: 'Če je rezultat analize videti nenavaden, preveri vhodne parametre (npr. število zadetkov, vzorec tekem ali prag verjetnosti) — model je le tako natančen kot podatki, ki jih dobi.',
        },
      ],
    },

    // Edge 1X2 - podrobno
    {
      id: 'e1_howto',
      intent: 'howto',
      keywords: ['edge 1x2 uporaba', 'dvojna sansa nasvet', '1x', 'x2', '12', 'kako izbrati 1x2'],
      tags: ['edge1x2', 'doublechance'],
      items: [
        {
          id: 'e1_h_1',
          text: 'Dvojna priložnost (1X, X2, 12) v Edge 1X2 pride najbolj prav pri tesnih tekmah, kjer je remi realen scenarij ali kjer favorit igra v gosteh in želiš zmanjšati nihanje.',
        },
        {
          id: 'e1_h_2',
          text: 'Nižje tveganje pri dvojni priložnosti pomeni tudi nižjo kvoto — zato vedno preveri, ali se razmerje med tveganjem in donosom še izplača glede na tvoj cilj.',
        },
        {
          id: 'e1_h_3',
          text: 'Pred potrditvijo izbire poglej še formo doma/v gosteh in razpored tekem v istem tednu — utrujena ekipa pogosto izgubi prednost v zadnjih 20 minutah.',
        },
      ],
    },

    // CleanScan - podrobno
    {
      id: 'cs_howto',
      intent: 'howto',
      keywords: ['cleanscan kako deluje', 'cleanscan skeniranje', 'deklaracija', 'sladkor laktoza gluten', 'alergeni skener'],
      tags: ['cleanscan', 'ocr', 'ingredients'],
      items: [
        {
          id: 'cs_h_1',
          text: 'V CleanScan usmeri kamero ali naloži čisto sliko seznama sestavin tako, da je besedilo vodoravno in dobro osvetljeno — brez močnih bleščanj folije ali plastike.',
        },
        {
          id: 'cs_h_2',
          text: 'Aplikacija je narejena za hiter vsakdanji pregled: označi sestavine ali skupine, na katere si pozoren (npr. sladkor, mlečni izdelki, gluten, aditivi), da takoj opaziš rdeče zastavice.',
        },
        {
          id: 'cs_h_3',
          text: 'Pri zelo drobni pisavi na embalaži pomagaj z bližjim posnetkom samo bloka "Sestavine" in "Lahko vsebuje sledi", namesto celotne zadnje strani izdelka.',
        },
      ],
    },
    {
      id: 'cs_troubleshoot',
      intent: 'troubleshoot',
      keywords: ['cleanscan ne prepozna', 'ocr napaka', 'slaba slika cleanscan', 'kamera cleanscan'],
      tags: ['cleanscan', 'ocr'],
      items: [
        {
          id: 'cs_t_1',
          text: 'Če OCR pri CleanScan narobe prebere posamezne črke, je najpogostejši razlog ukrivljena embalaža, odsev luči ali zamegljenost — poskusi z bolj enakomerno svetlobo in mirno roko.',
        },
        {
          id: 'cs_t_2',
          text: 'Ker obdelava teče v brskalniku, pri prvem zagonu morda potrebuje kakšno sekundo za nalaganje orodja; po tem je odziv hiter.',
        },
      ],
    },

    // Cut Receipt - podrobno
    {
      id: 'cr_howto',
      intent: 'howto',
      keywords: ['cut receipt kako deluje', 'razdelitev racuna', 'skupni stroski', 'napitnina racun', 'koliko dolgujem'],
      tags: ['cutreceipt', 'split'],
      items: [
        {
          id: 'cr_h_1',
          text: 'S Cut Receipt najprej vneseš ali prepoznaš postavke z računa, nato pa vsako postavko dodeliš osebi ali skupini ljudi, ki si jo je delila.',
        },
        {
          id: 'cr_h_2',
          text: 'Če ste naročili skupno predjed, pijačo za mizo ali delili dostavo, jo razdeli enakomerno med sodelujoče, da vsak plača točno svoj delež.',
        },
        {
          id: 'cr_h_3',
          text: 'Preden pošlješ končni znesek prijateljem, vedno hitro primerjaj seštevek vseh deležev s skupnim zneskom na računu.',
        },
      ],
    },

    // Lojalna Slovenija - podrobno
    {
      id: 'ls_howto',
      intent: 'howto',
      keywords: ['lojalna slovenija kako deluje', 'lojalnostni program', 'gostinski lokali', 'pwa namestitev', 'zvestoba'],
      tags: ['lojalna', 'loyalty'],
      items: [
        {
          id: 'ls_h_1',
          text: 'Lojalna Slovenija je zasnovana kot lahka PWA rešitev za restavracije, kavarne in druge lokalne ponudnike, ki želijo nagrajevati redne goste brez drage lastne nativne aplikacije.',
        },
        {
          id: 'ls_h_2',
          text: 'Gostje lahko aplikacijo odprejo neposredno v brskalniku in si jo dodajo na domači zaslon, kar poenostavi uporabo in zmanjša trenje ob obisku.',
        },
        {
          id: 'ls_h_3',
          text: 'Za uspeh programa priporočam jasna pravila: npr. vsak 6. ali 10. obisk prinese konkretno ugodnost ali darilo, brez zapletenih pogojev.',
        },
      ],
    },

    // Recovr, AI Mojster & Dokazi - podrobno
    {
      id: 'rc_howto',
      intent: 'howto',
      keywords: ['recovr kako deluje', 'po treningu', 'obrok po treningu', 'regeneracija nasvet', 'hidracija'],
      tags: ['recovr', 'recovery'],
      items: [
        {
          id: 'rc_h_1',
          text: 'Recovr ti pomaga strukturirati korake po treningu glede na intenzivnost napora, da lažje uskladiš vnos tekočine, hranil in počitka.',
        },
        {
          id: 'rc_h_2',
          text: 'Če imaš v istem dnevu več obveznosti ali naporen naslednji dan, prilagodi količino in težo obroka tako, da te ne obteži in ne pokvari spanca.',
        },
      ],
    },
    {
      id: 'am_howto',
      intent: 'howto',
      keywords: ['ai mojster predlog', 'ponudba pdf', 'mojstri predpona', 'dokazi izziv', 'prove it'],
      tags: ['aimojster', 'dokazi'],
      items: [
        {
          id: 'am_h_1',
          text: 'AI Mojster je namenjen hitri pripravi urejenih ponudb in predračunov v PDF obliki — vpišeš osnovne postavke dela in materiala ter dobiš pregleden dokument za stranko.',
        },
        {
          id: 'am_h_2',
          text: 'Dokazi (Prove It) pa postavlja v ospredje merljivost in odgovornost: namesto praznih besed spremljaš dejansko izvedbo zastavljenih izzivov.',
        },
      ],
    },
  ];

  const extraEn = [
    {
      id: 'en_gc_e1',
      intent: 'howto',
      keywords: ['goalcompound', 'edge 1x2', 'value odds', 'bankroll', 'probability'],
      tags: ['goalcompound', 'edge1x2'],
      items: [
        {
          id: 'en_gc_1',
          text: 'GoalCompound and Edge 1X2 focus on comparing estimated event probabilities against market odds to highlight potential value while keeping stake sizing disciplined.',
        },
        {
          id: 'en_gc_2',
          text: 'Always evaluate analytical tools over a meaningful sample size rather than judging by a single match result.',
        },
      ],
    },
    {
      id: 'en_cs_cr',
      intent: 'howto',
      keywords: ['cleanscan', 'cut receipt', 'ocr', 'split bill', 'ingredients', 'allergens'],
      tags: ['cleanscan', 'cutreceipt'],
      items: [
        {
          id: 'en_cs_1',
          text: 'CleanScan helps inspect ingredient lists and allergens quickly with browser-side OCR—use bright, even lighting and clear framing for best text recognition.',
        },
        {
          id: 'en_cs_2',
          text: 'Cut Receipt simplifies splitting shared tabs and group expenses, including shared items and extra costs, without manual spreadsheet headaches.',
        },
      ],
    },
  ];

  window.RAXDEV_BRAIN.sl.entries.push(...extraSl);
  window.RAXDEV_BRAIN.en.entries.push(...extraEn);
})();

;/**
 * RAXDEV Offline Knowledge Base - Paket 3: Igre & Simulatorji (SL / EN)
 * Strategije, mehanike, nasveti, pogoste težave in šale za RAXDEV igre in simulatorje.
 */
(function () {
  if (!window.RAXDEV_BRAIN) {
    window.RAXDEV_BRAIN = { sl: { entries: [] }, en: { entries: [] } };
  }

  const gamesSl = [
    // Casino Tycoon - podrobno
    {
      id: 'ct_howto',
      intent: 'howto',
      keywords: ['casino tycoon nasvet', 'casino tycoon strategija', 'kako igrati casino tycoon', 'mize kazino', 'dobicek igralnica'],
      tags: ['casinotycoon', 'strategy', 'game'],
      items: [
        {
          id: 'ct_h_1',
          text: 'V Casino Tycoon je ključno ravnovesje med privlačnostjo za goste in stroški delovanja — prehitra širitev brez zadostne rezerve lahko hitro zamaje denarni tok.',
        },
        {
          id: 'ct_h_2',
          text: 'Dobro pravilo pri tycoon igrah: najprej optimiziraj obstoječe postaje in zadovoljstvo obiskovalcev, šele nato odpiraj nove ali dražje enote.',
        },
        {
          id: 'ct_h_3',
          text: 'Spremljaj ritem igre in ponovne investicije — ko prihodki tekoče pokrivajo tekoče stroške, začne dobiček resno delati zate.',
        },
      ],
    },
    {
      id: 'ct_troubleshoot',
      intent: 'troubleshoot',
      keywords: ['casino tycoon ne dela', 'casino tycoon napaka', 'shranjevanje igra', 'igra zasteka', 'tycoon tezava'],
      tags: ['casinotycoon', 'bug', 'save'],
      items: [
        {
          id: 'ct_t_1',
          text: 'Če se napredek v brskalniški igri ne shrani ali se vmesnik zatakne, preveri, ali brskalnik dovoljuje lokalno shranjevanje (localStorage) in ni v strogem načinu brez shranjevanja.',
        },
        {
          id: 'ct_t_2',
          text: 'Po večjih posodobitvah igre priporočam osvežitev strani (Ctrl + F5), da se naložijo najnovejše skripte in slogi.',
        },
      ],
    },

    // Ratescape - finančna simulacija
    {
      id: 'rs_howto',
      intent: 'howto',
      keywords: ['ratescape strategija', 'ratescape nasvet', 'pasivni dohodek', 'podganja dirka', 'financna igra nasvet'],
      tags: ['ratescape', 'finance', 'game'],
      items: [
        {
          id: 'rs_h_1',
          text: 'V Ratescape ni bistvo samo v velikosti trenutne plače ali prihodka, ampak v razliki med tem, kar ustvariš, in tem, kar ti vsak krog odtečejo fiksni stroški.',
        },
        {
          id: 'rs_h_2',
          text: 'Naložbe, ki gradijo ponavljajoč se donos (pasivni tok), postopno razbremenijo odvisnost od aktivnega dela — pod pogojem, da ne napihneš stroškov življenjskega sloga.',
        },
        {
          id: 'rs_h_3',
          text: 'Vedno ohrani varnostno blazino za nepričakovane dogodke, da te ena slaba karta ali padec ne vrže nazaj na začetek.',
        },
      ],
    },

    // RXHQ - poveljniški center
    {
      id: 'bhq_howto',
      intent: 'howto',
      keywords: ['rxhq uporaba', 'bothq uporaba', 'bot hq kako deluje', 'scout bot', 'odobritve', 'agenti bothq', 'rxhq'],
      tags: ['bothq', 'rxhq', 'agents', 'scout'],
      items: [
        {
          id: 'bhq_h_1',
          text: 'RXHQ povezuje vizualno izkušnjo delavnice z resničnim delom agentov — tukaj spremljaš dnevne ugotovitve, poročila in čakalne predloge za odobritev.',
        },
        {
          id: 'bhq_h_2',
          text: 'Ko se v čakalni vrsti pojavi nov predlog (npr. od Scout Bota), ga pregledaš, presodiš, ali ima smisel za RAXDEV projekte, in ga potrdiš ali zavržeš.',
        },
        {
          id: 'bhq_h_3',
          text: 'Najboljša uporaba RXHQ je kratek, fokusiran pregled: hitra odločitev, kaj gre v izvedbo in kaj ostane na čakanju.',
        },
      ],
    },

    // Ostali tematski tycoon in življenjski simulatorji
    {
      id: 'other_tycoons',
      intent: 'about',
      keywords: ['ski resort tycoon', 'baustela tycoon', 'factory tycoon', 'mega burger bled tycoon', 'marina tycoon', 'life simulator', 'otroske igre'],
      tags: ['tycoon', 'simulator', 'kids'],
      items: [
        {
          id: 'ot_1',
          text: 'V RAXDEV naboru idej in iger se prepletajo različni svetovi: od upravljanja gradbišč, tovarn, smučišč in marin do gostinskih in življenjskih simulatorjev.',
        },
        {
          id: 'ot_2',
          text: 'Pri življenjskih in upravljavskih simulatorjih je vedno zanimiva povezava med energijo, časom, resursi in dolgoročnimi cilji.',
        },
        {
          id: 'ot_3',
          text: 'Pri igrah za mlajše pa je glavno vodilo jasna, prijazna vizualna povratna informacija, preprosta pravila in igrivo učenje skozi poskuse.',
        },
      ],
    },

    // Dodatne šale v slovenščini
    {
      id: 'jokes_sl_2',
      intent: 'joke',
      keywords: ['vec sal', 'se eno salo', 'nova sala', 'vic se en', 'nasmej me se'],
      tags: ['joke', 'humor'],
      items: [
        {
          id: 'jk_sl_6',
          text: 'Zakaj ima igralec tycoon iger vedno odprtih deset zavihkov? Ker vsak trenutek testira "samo še eno optimizacijo".',
        },
        {
          id: 'jk_sl_7',
          text: 'Kaj reče kazino miza v igri, ko jo nadgradiš na maksimum? "Zdaj pa končno sijem bolj kot tvoja baterija na telefonu."',
        },
        {
          id: 'jk_sl_8',
          text: 'Zakaj Scout Bot nikoli ne spi? Ker je po definiciji na nočni izmeni — tudi ko vsi ostali že sanjajo o naslednji verziji.',
        },
        {
          id: 'jk_sl_9',
          text: 'Kaj je razlika med načrtom in realnostjo v programiranju? Načrt je raven kot ravnilo, realnost pa ima vmes še tri ovinke in eno "zakaj tole ne dela?".',
        },
        {
          id: 'jk_sl_10',
          text: 'Zakaj kocka v RX logotipu nikoli ne izgubi ravnotežja? Ker ima svoj ritem — in ne pije kave prehitro.',
        },
      ],
    },
  ];

  const gamesEn = [
    {
      id: 'en_tycoon_tips',
      intent: 'howto',
      keywords: ['casino tycoon', 'ratescape', 'bothq', 'tycoon tips', 'strategy', 'passive income'],
      tags: ['games', 'tycoon', 'strategy'],
      items: [
        {
          id: 'en_gt_1',
          text: 'In tycoon and simulation games like Casino Tycoon and Ratescape, pacing matters: stabilize cash flow and core upgrades before pushing aggressive expansion.',
        },
        {
          id: 'en_gt_2',
          text: 'In RXHQ, the goal is turning agent suggestions and activity logs into clear decisions—approve what adds real value and skip noise.',
        },
      ],
    },
    {
      id: 'en_jokes_2',
      intent: 'joke',
      keywords: ['another joke', 'more jokes', 'tell me another', 'funny'],
      tags: ['joke', 'humor'],
      items: [
        {
          id: 'en_jk_4',
          text: 'Why did the tycoon manager bring a calculator to a coffee break? Just to check the ROI on the espresso.',
        },
        {
          id: 'en_jk_5',
          text: 'Why do offline apps feel so fast? Because they do not wait around for the Wi-Fi to make up its mind.',
        },
      ],
    },
  ];

  window.RAXDEV_BRAIN.sl.entries.push(...gamesSl);
  window.RAXDEV_BRAIN.en.entries.push(...gamesEn);
})();

;/**
 * RAXDEV Offline Knowledge Base - Paket 4: Splošni koristni odgovori, produktivnost & šale (SL / EN)
 * Praktični nasveti za fokus, izvedbo projektov, tehniko, gibanje in raznolike šale.
 */
(function () {
  if (!window.RAXDEV_BRAIN) {
    window.RAXDEV_BRAIN = { sl: { entries: [] }, en: { entries: [] } };
  }

  const generalSl = [
    // Produktivnost in izvedba
    {
      id: 'prod_focus',
      intent: 'howto',
      keywords: ['fokus', 'produktivnost', 'prokrastinacija', 'odlasanje', 'kako zaceli', 'organizacija', 'disciplina'],
      tags: ['productivity', 'focus', 'tips'],
      items: [
        {
          id: 'pr_f_1',
          text: 'Ko se ti zdi, da je naloga prevelika, jo razbij na prvi najmanjši oprijemljiv korak (5–10 minut dela) — zagon je pogosto težji od same izvedbe.',
        },
        {
          id: 'pr_f_2',
          text: 'Največji napredek pride, ko ločiš fazo načrtovanja od faze izvajanja: najprej določiš, kaj delaš, nato pa samo delaš, brez nenehnega spreminjanja smeri sredi koraka.',
        },
        {
          id: 'pr_f_3',
          text: 'En jasen cilj na sejo ali dan prinaša več kot pet napol odprtih stvari — dokončana malenkost premakne projekt naprej, nedokončana pa le jemlje energijo.',
        },
      ],
    },

    // Tehnika, spletne aplikacije in zmogljivost
    {
      id: 'tech_perf',
      intent: 'howto',
      keywords: ['hitrost', 'zmogljivost', 'predpomnilnik', 'cache', 'brskalnik', 'optimizacija', 'stevec'],
      tags: ['tech', 'performance', 'web'],
      items: [
        {
          id: 'tc_p_1',
          text: 'Pri spletnih aplikacijah in igrah v brskalniku je ključna lahkotnost: manj nepotrebnih zahtevkov v ozadju pomeni hitrejše nalaganje in manj porabljene baterije na telefonu.',
        },
        {
          id: 'tc_p_2',
          text: 'Če testiraš svežo različico skripte in se sprememba ne vidi takoj, preveri, ali gre za predpomnilnik (cache) brskalnika ali CDN-ja, preden spreminjaš kodo.',
        },
        {
          id: 'tc_p_3',
          text: 'Dober inženirski pristop je: najprej naj deluje zanesljivo in čisto, šele nato dodajaj okraske in podrobnosti.',
        },
      ],
    },

    // Gibanje, energija in rutina
    {
      id: 'health_routine',
      intent: 'howto',
      keywords: ['energija', 'utrujenost', 'spanec', 'trening', 'rutina', 'navade', 'regeneracija'],
      tags: ['routine', 'energy', 'habits'],
      items: [
        {
          id: 'hr_1',
          text: 'Stabilna energija čez dan se redko zgodi po naključju — običajno je rezultat urejenega spanca, dovolj vode, kakovostne prehrane in uravnotežene obremenitve.',
        },
        {
          id: 'hr_2',
          text: 'Če si po napornem dnevu ali treningu izčrpan, je včasih najbolj pametna poteza kakovosten počitek in lažji obrok namesto še ene pozne obremenitve.',
        },
        {
          id: 'hr_3',
          text: 'Doslednost premaga občasen naval motivacije: povprečen dan, ko vseeno narediš svoje, šteje več kot popoln dan enkrat na mesec.',
        },
      ],
    },

    // Odločanje in tveganje
    {
      id: 'decision_risk',
      intent: 'howto',
      keywords: ['odlocitev', 'tveganje', 'risk', 'napaka', 'kako odlociti', 'dvom'],
      tags: ['decisions', 'risk', 'mindset'],
      items: [
        {
          id: 'dr_1',
          text: 'Pred večjo odločitvijo si vedno postavi dve vprašanji: kaj je najboljši realen izid in kaj je najslabši scenarij, ki ga še lahko mirno prenesem?',
        },
        {
          id: 'dr_2',
          text: 'Kadar čutiš močno čustveno naglico ali frustracijo, si vzemi kratek premor — impulzivne odločitve imajo pogosto višjo ceno.',
        },
      ],
    },

    // Še več šal v slovenščini
    {
      id: 'jokes_sl_3',
      intent: 'joke',
      keywords: ['vec vicov', 'se kaksen vic', 'kaksna dobra sala', 'smeh', 'zabavaj me', 'hecaj se'],
      tags: ['joke', 'humor'],
      items: [
        {
          id: 'jk_sl_11',
          text: 'Zakaj ima pameten offline bot najraje izpad interneta? Ker takrat končno dobi vso pozornost, medtem ko drugi iščejo ruter po stanovanju.',
        },
        {
          id: 'jk_sl_12',
          text: 'Kaj reče kalkulator, ko mu daš preračunati skupni račun po kosilu z desetimi ljudmi? "Daj, razdelita to vsaj po glavah, ne pa po spominu!"',
        },
        {
          id: 'jk_sl_13',
          text: 'Zakaj razvijalec ne mara spraševanja "kdaj bo končano"? Ker je odgovor vedno med "skoraj gotovo" in "odvisno, kaj še odkrijem vmes".',
        },
        {
          id: 'jk_sl_14',
          text: 'Kaj je razlika med dobro idejo in dobrim izdelkom? Dobra ideja ti pride ob kavi, dober izdelek pa preživi tudi tisti trenutek, ko ga prvič klikne nekdo drug.',
        },
        {
          id: 'jk_sl_15',
          text: 'Zakaj RX Bot ne potrebuje budilke? Ker mu kocke že same povedo, kdaj je čas za nov krog.',
        },
      ],
    },
  ];

  const generalEn = [
    {
      id: 'en_prod_tech',
      intent: 'howto',
      keywords: ['productivity', 'focus', 'tips', 'cache', 'performance', 'habits'],
      tags: ['productivity', 'tech', 'tips'],
      items: [
        {
          id: 'en_pt_1',
          text: 'Break big tasks into a small first step you can start right now—momentum usually beats waiting for the perfect mood.',
        },
        {
          id: 'en_pt_2',
          text: 'Keep browser tools fast and lightweight: clear logic, minimal bloat, and a quick hard refresh when checking fresh updates.',
        },
        {
          id: 'en_pt_3',
          text: 'Consistency over time compounds much better than occasional bursts of intensity followed by burnout.',
        },
      ],
    },
    {
      id: 'en_jokes_3',
      intent: 'joke',
      keywords: ['joke', 'funny', 'humor', 'another joke', 'tell a joke'],
      tags: ['joke', 'humor'],
      items: [
        {
          id: 'en_jk_6',
          text: 'Why did the offline bot smile when the Wi-Fi dropped? "Finally, a fair fight with zero latency."',
        },
        {
          id: 'en_jk_7',
          text: 'Why do developers love dark mode? Because bugs are drawn to bright light.',
        },
      ],
    },
  ];

  window.RAXDEV_BRAIN.sl.entries.push(...generalSl);
  window.RAXDEV_BRAIN.en.entries.push(...generalEn);
})();

;/**
 * RAXDEV Offline Knowledge Base - Paket 5: Prodaja, cene, popusti & vrhunski prodajalec (SL / EN)
 * Cena po dogovoru, ugodnosti za redne stranke (vsaj 2 izdelka na leto) in svetovalni prodajni nastop.
 */
(function () {
  if (!window.RAXDEV_BRAIN) {
    window.RAXDEV_BRAIN = { sl: { entries: [] }, en: { entries: [] } };
  }

  const salesSl = [
    {
      id: 'sales_pricing_general',
      intent: 'about',
      keywords: [
        'cena', 'cene', 'cenik', 'koliko stane', 'stane', 'strosek', 'stroski',
        'narocilo', 'narocim', 'kupim', 'ponudba', 'dogovor', 'placilo'
      ],
      tags: ['pricing', 'sales', 'offer'],
      items: [
        {
          id: 'sl_pr_1',
          text: 'Cena je vedno po dogovoru — odvisna je od obsega, posebnosti in tega, kaj točno potrebuješ, zato dobiš rešitev, ki dejansko ustreza tvojemu cilju, ne pa generičen paket.',
        },
        {
          id: 'sl_pr_2',
          text: 'Pri nas ne gre za slepo ugibanje ali napihnjene cene: najprej pogledava, kaj želiš doseči, kakšen obseg dela ali uporabe je v igri in kakšna rešitev prinese največjo vrednost — cena se nato določi po dogovoru.',
        },
        {
          id: 'sl_pr_3',
          text: 'Če te zanima konkretna postavka, mi napiši, kateri izdelek, aplikacija ali tip rešitve te zanima in kaj želiš z njo doseči — tako ti lahko dam najbolj smiselno usmeritev za dogovor.',
        },
        {
          id: 'sl_pr_4',
          text: 'Dobra ponudba ni najcenejša na papirju, ampak tista, ki ti najhitreje prihrani čas, denar ali odpre nov zaslužek. Zato je cena pri nas stvar dogovora glede na dejansko vrednost in obseg.',
        },
      ],
    },
    {
      id: 'sales_regular_discount',
      intent: 'howto',
      keywords: [
        'popust', 'popusti', 'redna stranka', 'redne stranke', 'ugodnost', 'ugodnosti',
        'koliko izdelkov', 'dva izdelka', '2 izdelka', 'na leto', 'letno', 'stalen kupec', 'rabat'
      ],
      tags: ['discount', 'regular_customer', 'sales'],
      items: [
        {
          id: 'sl_dc_1',
          text: 'Redne stranke imajo poseben popust — kot redna stranka se šteje vsak, ki naroči vsaj 2 izdelka na leto.',
        },
        {
          id: 'sl_dc_2',
          text: 'Če v letu dni naročiš vsaj 2 izdelka, že spadaš med redne stranke in ti pripada popust pri dogovoru. Več ko sodelujeva in več ko gradiva, boljši je tudi občutek in dolgoročna vrednost.',
        },
        {
          id: 'sl_dc_3',
          text: 'Če že razmišljaš o več kot enem projektu ali izdelku v tem letu, je to super izhodišče: že pri drugem izdelku na leto gre za status redne stranke s popustom.',
        },
      ],
    },
    {
      id: 'sales_closer_consultation',
      intent: 'howto',
      keywords: [
        'katero izberem', 'kaj priporocas', 'priporocilo', 'pomagaj izbrati',
        'se splaca', 'zakaj vi', 'prednost', 'sodelovanje', 'projekt', 'ideja'
      ],
      tags: ['consultation', 'closing', 'value'],
      items: [
        {
          id: 'sl_cl_1',
          text: 'Najboljša izbira je tista, ki reši tvoj največji vsakdanji izziv v najkrajšem možnem času. Povej mi, kaj te trenutno najbolj bremeni ali kaj želiš izboljšati, pa takoj zoživa izbor.',
        },
        {
          id: 'sl_cl_2',
          text: 'Če rabiš hitro praktično orodje za vsakdan, pogledava aplikacije; če želiš interaktivno igro ali simulacijo, izbereva pravi format; če pa imaš svojo idejo, se dogovoriva po meri.',
        },
        {
          id: 'sl_cl_3',
          text: 'Ni ti treba imeti popolnoma dodelanega načrta vnaprej — dovolj je, da poveš izhodišče in cilj, ostalo pa razčleniva korak za korakom.',
        },
        {
          id: 'sl_cl_4',
          text: 'Ko je rešitev narejena s pravim fokusom, se vložek hitro povrne skozi prihranjen čas, boljšo preglednost ali boljšo uporabniško izkušnjo. Kateri cilj je zate zdaj številka ena?',
        },
      ],
    },
    {
      id: 'sales_objections',
      intent: 'troubleshoot',
      keywords: [
        'previsoka cena', 'drago', 'nimam budgeta', 'proracun', 'razmislim',
        'kasneje', 'nisem preprican', 'pomislek'
      ],
      tags: ['objections', 'sales'],
      items: [
        {
          id: 'sl_ob_1',
          text: 'Povsem razumem, da želiš najprej premisliti. Ker je cena po dogovoru, lahko obseg vedno prilagodiva tako, da začneva z jasnim, smiselnim prvim korakom.',
        },
        {
          id: 'sl_ob_2',
          text: 'Če te skrbi strošek, je najboljša pot, da najprej določiva nujne funkcije, ostale pa pustiva za pozneje — tako ne plačuješ za stvari, ki jih ta trenutek ne potrebuješ.',
        },
        {
          id: 'sl_ob_3',
          text: 'Vseeno si zapiši, kaj točno iščeš: ko bo pravi trenutek ali če v letu dni prideš vsaj do 2 izdelkov, že velja popust za redne stranke.',
        },
      ],
    },
    {
      id: 'sales_jokes',
      intent: 'joke',
      keywords: ['prodajni vic', 'sala o prodaji', 'cenik sala', 'popust vic'],
      tags: ['joke', 'sales'],
      items: [
        {
          id: 'sl_jk_s1',
          text: 'Kakšna je razlika med "po dogovoru" in "dragim"? Po dogovoru pomeni, da se pogovoriva o tem, kaj res dobiš — in da redne stranke (2+ izdelka na leto) že imajo popust.',
        },
        {
          id: 'sl_jk_s2',
          text: 'Pravi prodajalec ne vsiljuje stvari, ki jih ne rabiš — razen če mu rečeš, da ti je zmanjkalo idej in kave ob dveh zjutraj.',
        },
      ],
    },
  ];

  const salesEn = [
    {
      id: 'en_sales_pricing',
      intent: 'about',
      keywords: ['price', 'pricing', 'cost', 'how much', 'quote', 'discount', 'regular customer', 'per year'],
      tags: ['pricing', 'discount', 'sales'],
      items: [
        {
          id: 'en_sl_1',
          text: 'Pricing is by agreement so it matches the actual scope, needs, and value of what you want to build or use.',
        },
        {
          id: 'en_sl_2',
          text: 'Regular customers get a discount—anyone who orders at least 2 products per year qualifies as a regular customer.',
        },
        {
          id: 'en_sl_3',
          text: 'Tell me what goal or problem you want to solve first, and we can shape the right solution and terms together.',
        },
      ],
    },
    {
      id: 'en_sales_jokes',
      intent: 'joke',
      keywords: ['sales joke', 'pricing joke', 'joke'],
      tags: ['joke', 'sales'],
      items: [
        {
          id: 'en_sl_jk1',
          text: 'What is the best discount in tech? Ordering at least 2 products a year so you are officially a regular customer.',
        },
      ],
    },
  ];

  window.RAXDEV_BRAIN.sl.entries.push(...salesSl);
  window.RAXDEV_BRAIN.en.entries.push(...salesEn);
})();

;/**
 * RAXDEV Offline Knowledge Base - Paket 6: Napredni pogovor, primerjave & prodajni mojster (SL / EN)
 */
(function () {
  if (!window.RAXDEV_BRAIN) {
    window.RAXDEV_BRAIN = { sl: { entries: [] }, en: { entries: [] } };
  }

  const proSl = [
    // Naravni pogovor: pozdravi, zahvale, kdo si
    {
      id: 'chat_greetings',
      intent: 'general',
      keywords: ['zivijo', 'zdravo', 'hej', 'pozdrav', 'dober dan', 'dobro jutro', 'dober vecer', 'kako si'],
      tags: ['greeting', 'chat'],
      items: [
        {
          id: 'cg_1',
          text: 'Živijo! Sem RX Bot — tvoj vodič po portalu RAXDEV. Zanima te katera od naših aplikacij, iger, sodelovanje po dogovoru ali pa rabiš dobro šalo?',
        },
        {
          id: 'cg_2',
          text: 'Zdravo! Kockice so poravnane in pripravljen sem. Povej, kaj iščeš — orodje za vsakdan, igro za sprostitev ali ponudbo po meri?',
        },
        {
          id: 'cg_3',
          text: 'Hej! Odlično sem, hvala. Kako ti lahko danes prihranim čas ali pomagam izbrati pravo RAXDEV rešitev?',
        },
      ],
    },
    {
      id: 'chat_thanks',
      intent: 'general',
      keywords: ['hvala', 'super', 'odlicno', 'top', 'bravo', 'hvala lepa', 'legenda'],
      tags: ['thanks', 'chat'],
      items: [
        {
          id: 'ct_1',
          text: 'Z veseljem! Če te zanima še katera podrobnost, cena po dogovoru ali pa bi preizkusil drugo RAXDEV aplikacijo, sem tukaj.',
        },
        {
          id: 'ct_2',
          text: 'Ni za kaj — za to sem tukaj. Povej, če želiš, da greva še korak globlje ali pogledava še kakšen drug projekt.',
        },
      ],
    },

    // Primerjave med RAXDEV rešitvami
    {
      id: 'compare_apps',
      intent: 'howto',
      keywords: ['razlika med', 'primerjava', 'goalcompound ali edge', 'cleanscan ali cut receipt', 'katera aplikacija'],
      tags: ['comparison', 'apps'],
      items: [
        {
          id: 'cmp_1',
          text: 'GoalCompound je širši analitični sistem za vrednostne kvote in dolgoročno vodenje bankrolla, medtem ko je Edge 1X2 osredotočen prav na hiter pregled izidov 1X2 in dvojne priložnosti (1X, X2, 12).',
        },
        {
          id: 'cmp_2',
          text: 'CleanScan pregleduje sestavine in alergene na embalaži (idealno pred nakupom), Cut Receipt pa razdeli postavke na skupnem računu po nakupu ali večerji.',
        },
        {
          id: 'cmp_3',
          text: 'Če iščeš upravljanje in rast imperija, izberi Casino Tycoon; če te zanima finančna logika izhoda iz podganje dirke, izberi Ratescape; za vodenje AI agentov pa RXHQ.',
        },
      ],
    },

    // Vrhunski prodajalec: paketi, 2+ izdelka na leto, sodelovanje po meri
    {
      id: 'sales_master_pitch',
      intent: 'sales',
      keywords: [
        'narocilo po meri', 'izdelava aplikacije', 'izdelava strani', 'sodelovanje',
        'vec izdelkov', 'paket', 'letni popust', 'stalno sodelovanje', 'poslovno'
      ],
      tags: ['pricing', 'discount', 'sales', 'custom'],
      items: [
        {
          id: 'smp_1',
          text: 'Vsak projekt ali izdelek prilagodiva tvojemu cilju — cena je po dogovoru, ker plačaš za tisto, kar ti dejansko prinese rezultat. Če naročiš vsaj 2 izdelka na leto, pa že pridobiš status redne stranke in popust.',
        },
        {
          id: 'smp_2',
          text: 'Najbolj pametne stranke pogosto začnejo z enim konkretnim orodjem ali rešitvijo, nato pa v istem letu dodajo še drugo — tako že izkoristijo popust za redne stranke (2+ izdelka na leto) in imajo vse usklajeno.',
        },
        {
          id: 'smp_3',
          text: 'Če imaš v mislih svojo spletno aplikacijo, igro ali digitalno orodje v RAXDEV slogu: povej mi glavno idejo in komu je namenjena, ceno pa oblikujeva po dogovoru glede na obseg.',
        },
      ],
    },

    // Še več dobrih šal (SL)
    {
      id: 'jokes_sl_pro',
      intent: 'joke',
      keywords: ['se kaksna sala', 'povej vic', 'nasmej me', 'nekaj smesnega', 'hec'],
      tags: ['joke', 'humor'],
      items: [
        {
          id: 'jk_pro_1',
          text: 'Zakaj je dober prodajalec kot dober algoritem? Ker najprej posluša vhodne podatke, šele potem ponudi rešitev — in rednim strankam (2+ izdelka na leto) vedno prizna popust.',
        },
        {
          id: 'jk_pro_2',
          text: 'Kaj reče AI agent ob 3:00 zjutraj v RXHQ? "Šef spi, jaz pa sem pravkar našel tri nove ideje in nobenega hrošča — vsaj dokler ne odpre brskalnika."',
        },
        {
          id: 'jk_pro_3',
          text: 'Zakaj se spletna stran nikoli ne skrega z uporabnikom? Ker vedno reče: "Osveži me, pa začneva znova."',
        },
        {
          id: 'jk_pro_4',
          text: 'Kakšna je razlika med amaterjem in profesionalcem pri računu v restavraciji? Amater pol ure deli na kalkulatorju, profesionalec pa v 10 sekundah odpre Cut Receipt.',
        },
      ],
    },
  ];

  const proEn = [
    {
      id: 'en_greetings_sales',
      intent: 'general',
      keywords: ['hello', 'hi', 'hey', 'thanks', 'thank you', 'custom project', 'order', 'deal'],
      tags: ['greeting', 'sales', 'pricing'],
      items: [
        {
          id: 'en_gs_1',
          text: 'Hi! I am RX Bot, your offline RAXDEV guide. Ask me about any app, game, custom pricing by agreement, or tell me to crack a joke.',
        },
        {
          id: 'en_gs_2',
          text: 'All pricing is by agreement tailored to your scope and goals—and regular customers who order at least 2 products per year receive a discount.',
        },
      ],
    },
  ];

  window.RAXDEV_BRAIN.sl.entries.push(...proSl);
  window.RAXDEV_BRAIN.en.entries.push(...proEn);
})();

;/**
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

;(()=>{var t="https://raxdevlab.com";var k=[{id:"portal",name:"RX Portal",shortDescSl:"Glavna stran RAXDEV, projekti in naro\u010Dilo po meri",shortDescEn:"Official RAXDEV hub, projects & custom builds",url:`${t}/`,badge:"PORTAL",accent:"#22c55e",category:"portal",status:"live",matchTokens:["raxdevlab.com/$","raxdevlab.com/index.html"],keywords:["portal","raxdev","stran","naro\u010Di","naroci","storitev","website"]},{id:"bothq",name:"RXHQ",shortDescSl:"3D pisarna RAXDEV s 6 AI robotki, proizvodnjo mRX/RX in ligo",shortDescEn:"3D RAXDEV office with 6 AI robots, mRX/RX production & league",url:`${t}/rxhq/`,badge:"3D HQ",accent:"#4ade80",category:"igre",status:"live",matchTokens:["/rxhq","/bothq","bothq","rxhq","localhost","run.app"],keywords:["rxhq","bothq","pisarna","robot","hq"]},{id:"skitriglave",name:"SkiTriglave",shortDescSl:"Smu\u010Danje z vrha Triglava v Krmo, prave gore in pravo vreme",shortDescEn:"Ski from the top of Triglav to Krma, real mountains and weather",url:`${t}/skitriglave/`,badge:"3D",accent:"#46c98b",category:"igre",status:"live",matchTokens:["/skitriglave"],keywords:["skitriglave","triglav","smu\u010D","smuc","ski","kredaric","krma"]},{id:"ratescape",name:"Ratescape",shortDescSl:"Dru\u017Eabna igra o denarju in finan\u010Dni svobodi za 1\u20134 igralce",shortDescEn:"Financial literacy board game to escape the rat race (1\u20134 players)",url:`${t}/ratescape/`,badge:"IGRA",accent:"#46c98b",category:"igre",status:"live",matchTokens:["/ratescape/"],keywords:["ratescape","podgan","rat race","dru\u017Eabn","druzabn","finan\u010Dn","financn","denar","pasivn"]},{id:"chefdice",name:"ChefDice",shortDescSl:"Pove\u0161, kaj ima\u0161 doma, in dobi\u0161 recepte iz teh sestavin",shortDescEn:"Suggests recipes from the ingredients you have at home",url:`${t}/chefdice/`,badge:"ORODJE",accent:"#5b9df5",category:"programi",status:"live",matchTokens:["/chefdice"],keywords:["chefdice","kuh","recept","kosilo","ve\u010Derj","vecerj","jesti","cook","recipe","food"]},{id:"casino-tycoon",name:"Casino Tycoon",shortDescSl:"Od treh avtomatov do velikega Las Vegas resorta s hotelom",shortDescEn:"Build your own casino resort empire from three slot machines",url:`${t}/casinotycoon/`,badge:"IGRA",accent:"#46c98b",category:"igre",status:"live",matchTokens:["/casinotycoon","/casino-tycoon"],keywords:["casino","tycoon","resort","hotel","avtomat","igralnic"]},{id:"rakagame",name:"Animata",shortDescSl:"\u017Divi 3D \u0161ah: kamnite figure premika\u0161 z glasom",shortDescEn:"Living 3D chess: move stone pieces with your voice",url:`${t}/animata/`,badge:"3D",accent:"#46c98b",category:"igre",status:"live",matchTokens:["/animata","/rakagame"],keywords:["animata","rakagame","\u0161ah","sah","chess"]},{id:"alpinewood",name:"Alpinewood",shortDescSl:"Velika lesna tovarna v alpski dolini, od prvega hloda do mesta",shortDescEn:"A giant timber factory in an Alpine valley, from the first log to a town",url:`${t}/alpinewood/`,badge:"2.5D",accent:"#e9a648",category:"igre",status:"live",matchTokens:["/alpinewood"],keywords:["alpinewood","lesna tovarna","\u017Eaga","zaga","les","wood","sawmill","factory"]},{id:"cubeinfinity",name:"CubeInfinity",shortDescSl:"Zlagaj kocke, podvajaj 2, 4, 8 in pridi iz ene kocke do vesolja",shortDescEn:"Merge cubes, double 2, 4, 8 and grow one cube into a universe",url:`${t}/cubeinfinity/`,badge:"3D",accent:"#47d37c",category:"igre",status:"live",matchTokens:["/cubeinfinity"],keywords:["cubeinfinity","cube infinity","neskon\u010Dna kocka","neskoncna kocka","2048","merge"]},{id:"skizvon",name:"SkiZvon",shortDescSl:"Zgradi smu\u010Di\u0161\u010De na pravem hribu in ga odsmu\u010Daj sam",shortDescEn:"Build a ski resort on a real mountain, then ski it yourself",url:`${t}/skizvon/`,badge:"3D",accent:"#e0a63c",category:"igre",status:"live",matchTokens:["/skizvon"],keywords:["skizvon","ski zvon","zvon","smu\u010Di\u0161\u010De","smucisce","ski resort","tycoon"]},{id:"botevolve",name:"BotEvolve",shortDescSl:"Sestavi robote in zgradi tovarno, ki dela sama",shortDescEn:"Build robots and a factory that runs itself",url:`${t}/botevolve/`,badge:"3D",accent:"#3ddc84",category:"igre",status:"live",matchTokens:["/botevolve"],keywords:["botevolve","bot evolve","roboti","tovarna robotov","robot factory"]},{id:"sproxi",name:"Sproxi",shortDescSl:"3D ljubljen\u010Dek iz jaj\u010Dka, ki raste, ko skrbi\u0161 zase",shortDescEn:"A 3D pet that hatches from an egg and grows as you care for yourself",url:`${t}/sproxi/`,badge:"3D",accent:"#8bc34a",category:"igre",status:"live",matchTokens:["/sproxi"],keywords:["sproxi","kal\u010Dek","kalcek","ljubljen\u010Dek","ljubljencek","tamago\u010Di","tamagochi","virtual pet"]},{id:"vaultok",name:"Vaultok",shortDescSl:"Ra\u010Duni, naro\u010Dnine, termini in \u0161ifriran trezor",shortDescEn:"Bills, subscriptions, appointments and an encrypted vault",url:`${t}/vaultok/`,badge:"ORODJE",accent:"#4fdc7f",category:"programi",status:"live",matchTokens:["/vaultok"],keywords:["vaultok","trezor","naro\u010Dnin","narocnin","opomnik","polo\u017Enic","stro\u0161k","vault","subscription","bills"]},{id:"life-path",name:"Life Path",shortDescSl:"Simulacija \u017Eivljenja in kariere od 15. leta do finan\u010Dne svobode",shortDescEn:"Warm life-and-money simulation from age 15 to financial freedom",url:`${t}/lifepath/`,badge:"IGRA",accent:"#46c98b",category:"igre",status:"live",matchTokens:["/lifepath","life-path"],keywords:["life path","lifepath","\u017Eivljenj","zivljenj","karier","simulacij"]},{id:"ratescape-academy",name:"Ratescape Academy",shortDescSl:"Finan\u010Dna akademija, Deal ROI laboratorij in kalkulator svobode",shortDescEn:"Financial academy, cash-flow tracker & Deal ROI lab",url:`${t}/ratescapeacademy/`,badge:"ORODJE",accent:"#5b9df5",category:"programi",status:"live",matchTokens:["/ratescapeacademy","ratescape-academy"],keywords:["akademij","academy","roi","cashflow","denarni tok","investic","u\u010Denje","ucenje"]},{id:"cutreceipt",name:"CutReceipt",shortDescSl:"Razre\u017Eite ra\u010Dun iz fotografije in vsak dobi SEPA QR za pla\u010Dilo",shortDescEn:"Split restaurant & shop bills from a photo with SEPA payment QR",url:`${t}/cutreceipt/`,badge:"ORODJE",accent:"#5b9df5",category:"programi",status:"live",matchTokens:["/cutreceipt"],keywords:["cutreceipt","ra\u010Dun","racun","razdeli","restavracij","sepa","bill","receipt","split"]},{id:"cleanscan-studio",name:"CleanScan",shortDescSl:"Skenirajte sestavine s kamero za takoj\u0161en OK / NOT OK pregled",shortDescEn:"Scan product ingredients with your camera for instant allergen checks",url:`${t}/CleanScan/`,badge:"ORODJE",accent:"#5b9df5",category:"programi",status:"live",matchTokens:["/cleanscan"],keywords:["cleanscan","sestavin","alergen","aditiv","skenir","kamer","hrana","ingredient","allergen"]},{id:"goalcompound",name:"GoalCompound",shortDescSl:"Disciplinirane stave na gole s Poisson modelom in 1R vlo\u017Ekom",shortDescEn:"Disciplined single goal bets with Poisson model & 1R bankroll",url:`${t}/goalcompound/`,badge:"SPORT",accent:"#5b9df5",category:"programi",status:"live",matchTokens:["/goalcompound"],keywords:["goalcompound","goli","gole","poisson","bankroll","nogomet","goal"]},{id:"edge1x2",name:"Edge 1X2",shortDescSl:"Statisti\u010Dni 1X2 in dvojna prilo\u017Enost skener z Edge Scorom",shortDescEn:"Statistical 1X2 & Double Chance value scanner with Edge Score",url:`${t}/edge1x2/`,badge:"SPORT",accent:"#5b9df5",category:"programi",status:"live",matchTokens:["/edge1x2"],keywords:["edge1x2","1x2","skener","stav","nogomet","odds","bookmaker","value"]},{id:"dailyfold",name:"DailyFold",shortDescSl:"Dnevni nogometni tiket (2\u20133 nizke kvote) s tr\u017Enim modelom",shortDescEn:"Daily football accumulator ticket (2\u20133 low-odds picks) & score",url:`${t}/dailyfold/`,badge:"SPORT",accent:"#5b9df5",category:"programi",status:"live",matchTokens:["/dailyfold"],keywords:["dailyfold","tiket","listek","nogomet","stave","kvot","accumulator","football","bet"]},{id:"welcomi360",name:"Welcomi360",shortDescSl:"360\xB0 digitalna recepcija za apartmaje, sobe in hotele (7 jezikov)",shortDescEn:"360\xB0 digital reception for holiday rentals, rooms & hotels",url:`${t}/welcomi360/`,badge:"360\xB0",accent:"#5b9df5",category:"programi",status:"live",matchTokens:["/welcomi360"],keywords:["welcomi","apartma","hotel","soba","gost","recepcij","booking","airbnb","rental"]},{id:"welcomi3d",name:"Welcomi3D",shortDescSl:"3D stran za va\u0161e apartmaje, v treh slogih",shortDescEn:"A 3D website for your apartments, in three styles",url:`${t}/welcomi3d/`,badge:"3D",accent:"#7fb2ff",category:"programi",status:"live",matchTokens:["/welcomi3d"],keywords:["welcomi3d","3d stran","oddajam","apartmaji v 3d","spletna stran za apartmaje","3d website"]},{id:"breath",name:"Breath",shortDescSl:"Dihalne vaje in \u0161tetje \u010Dasa brez cigaret z nivoji za plju\u010Da",shortDescEn:"Breathing exercises & smoke-free tracker with lung milestones",url:`${t}/izdelki/breath/`,badge:"KMALU",accent:"#94a3b8",category:"programi",status:"soon",matchTokens:["/breath"],keywords:["breath","dih","cigaret","kajenj","plju\u010D","smoke","breathing"]},{id:"looloot",name:"LooLoot",shortDescSl:"Koliko zaslu\u017Eite na strani\u0161\u010Du med pla\u010Danim delovnim \u010Dasom",shortDescEn:"Fun live earnings meter for paid toilet breaks + 29 achievements",url:`${t}/looloot/`,badge:"ZABAVA",accent:"#e8c547",category:"zabava",status:"live",matchTokens:["/looloot"],keywords:["looloot","wc","strani\u0161\u010D","stranisc","toilet","sme\u0161n","smesn","zabav"]},{id:"mavricni-prijatelji",name:"Mavri\u010Dni prijatelji",shortDescSl:"10 zvo\u010Dnih zgodbic, pobarvanke in dru\u017Eabna igra za otroke",shortDescEn:"10 audio stories, colouring pages & board game for young kids",url:`${t}/rainbowfriends/`,badge:"OTROCI",accent:"#e8c547",category:"zabava",status:"live",matchTokens:["/rainbowfriends","mavricni-prijatelji"],keywords:["mavri\u010D","mavric","otrok","otro\u0161","zgodbic","pobarvank","kids","stories","rainbow"]},{id:"recovr",name:"Recovr",shortDescSl:"Regeneracija po treningu, obroki po meri in asistentka Maria",shortDescEn:"Post-workout recovery, custom meals & rest protocol",url:`${t}/izdelki/recovr/`,badge:"KMALU",accent:"#94a3b8",category:"programi",status:"soon",matchTokens:["/recovr"],keywords:["recovr","trening","regeneracij","\u0161port","fitnes","workout","recovery"]}],v=null;function u(){return v??k}var m={RAXDEV:{code:"RAXDEV",mRx:250,rx:1,replySl:"Uradna koda RAXDEV potrjena! Dodal sem +250 mRX in +1 redki RX na tvoj ra\u010Dun.",replyEn:"Official RAXDEV code verified! Added +250 mRX and +1 scarce RX to your wallet."},ASTRO:{code:"ASTRO",mRx:200,replySl:"RX Astro je navdu\u0161en! Odklenil si skriti bonus +200 mRX.",replyEn:"RX Astro approves! Unlocked hidden bonus +200 mRX."},KAVA:{code:"KAVA",energy:35,mRx:150,replySl:"Sve\u017Ea skodelica espressa! +35 \u26A1 Energije in +150 mRX za tvoje pisarne.",replyEn:"Fresh espresso cup! +35 \u26A1 Energy and +150 mRX for your offices."},"3AM":{code:"3AM",mRx:300,replySl:"No\u010Dna izmena ob 3:00! Pono\u010Di sem na\u0161el \u0161e +300 mRX v skritem predalu.",replyEn:"3:00 AM night shift! Found +300 mRX during my nightly scout patrol."},VRTINEC:{code:"VRTINEC",mRx:180,replySl:"Vrtinec kock aktiviran! U\u017Eival sem v vrtenju \u2014 evo +180 mRX!",replyEn:"Cube vortex engaged! That spin felt awesome \u2014 here is +180 mRX!"},BOTHQ:{code:"BOTHQ",mRx:250,energy:20,replySl:"Dobrodo\u0161el v strojnici RXHQ! +250 mRX in +20 \u26A1 Energije.",replyEn:"Welcome to the RXHQ engine room! +250 mRX and +20 \u26A1 Energy."},ZELENI:{code:"ZELENI",mRx:160,replySl:"Zelena je edina prava barva za pomo\u010Dnika! +160 mRX zate.",replyEn:"Emerald green is the best bot color! +160 mRX for you."},DIAMANT:{code:"DIAMANT",rx:100,replySl:"Redka najdba! V trezor sem shranil +100 RX, kar je ravno dovolj za 1 \u{1F48E}.",replyEn:"Rare find! Stored +100 RX in your vault, exactly enough for 1 \u{1F48E}."},POCKETOS:{code:"POCKETOS",mRx:220,energy:25,replySl:"Pocket OS sinhroniziran! Prejel si +220 mRX in +25 \u26A1 Energije.",replyEn:"Pocket OS synced! You received +220 mRX and +25 \u26A1 Energy."},SLOVENIJA:{code:"SLOVENIJA",mRx:400,rx:1,replySl:"Pozdrav doma\u010Di ekipi! Skriti paket +400 mRX in +1 redki RX je tvoj!",replyEn:"Cheers to the home crew! Secret bundle +400 mRX & +1 scarce RX unlocked!"}};function b(l,r=3){let o=l.toLowerCase(),c=u().filter(e=>e.id!=="portal"&&e.status==="live"),i=[];for(let e of c){let n=0;if((o.includes(e.name.toLowerCase())||o.includes(e.id.toLowerCase()))&&(n+=5),e.keywords)for(let a of e.keywords)o.includes(a)&&(n+=3);n>0&&i.push({app:e,score:n})}return i.sort((e,n)=>n.score-e.score),i.slice(0,r).map(e=>e.app)}var f=["Zakaj robotek v RXHQ vedno pije espresso? Ker brez kave te\u010De samo na 15 FPS!",'Kaj re\u010De zeleni RXDEV1, ko najde bug ob 3:00 zjutraj? "Ni bug, to je pred\u010Dasna funkcija!"',"Zakaj se kocke pri meni rade zavrtijo v vrtinec? Ker sem po du\u0161i \u0161e vedno majhen tornado!","Koliko robotkov je potrebnih za menjavo \u017Earnice? Nobenega \u2014 Sparky samo pri\u017Ege 2\xD7 Overdrive!"],R=["Why does RX Astro drink espresso all day? Without coffee I only render at 15 FPS!",'What does RXDEV1 say when finding a bug at 3:00 AM? "Not a bug, it is an early feature!"',"Why do my cubes love spinning into a vortex? Because deep down I am a tiny green tornado!","How many robots does it take to change a bulb? Zero \u2014 we just trigger 2\xD7 Overdrive!"],g=0;function h(l,r,o){let c=l.trim(),i=c.toUpperCase().replace(/[^A-Z0-9]/g,""),e=c.toLowerCase();if(i&&m[i]){let a=m[i];return o.alreadyRedeemed.includes(a.code)?{text:r==="sl"?`Kodo ${a.code} si \u017Ee unov\u010Dil! Poskusi najti \u0161e kak\u0161no drugo skrito besedo.`:`You already redeemed ${a.code}! Try discovering another hidden word.`,effect:"pop3x"}:{text:r==="sl"?a.replySl:a.replyEn,effect:"vortex",rewardCode:a}}if(e.includes("vrtin")||e.includes("spin")||e.includes("vortex")||e.includes("zavrti"))return{text:r==="sl"?"Dr\u017Ei se \u2014 zaganjam polni 360\xB0 vrtinec kock! (Namig: deluje tudi na dvojni klik na mene.)":"Hold on \u2014 launching a full 360\xB0 cube vortex! (Tip: double-clicking me triggers this too.)",effect:"vortex"};if(e.includes("sal")||e.includes("\u0161al")||e.includes("joke")||e.includes("vic")){let a=r==="sl"?f:R,s=a[g%a.length];return g+=1,{text:s,effect:"pop3x"}}if(e.includes("energ")||e.includes("goriv")||e.includes("turbo")||e.includes("\u26A1"))return{text:r==="sl"?`Trenutno ima\u0161 ${o.energy} \u26A1 Energije. Dobi\u0161 jo z obiskom razli\u010Dnih RAXDEV aplikacij v zavihku Aplikacije (do 3\xD7 na dan po +35 \u26A1), v RXHQ pa z njo aktivira\u0161 2\xD7 Turbo na\u010Din!`:`You currently have ${o.energy} \u26A1 Energy. Earn +35 \u26A1 by opening different RAXDEV apps in the Apps tab (up to 3\xD7/day), then spend it in RXHQ for 2\xD7 Turbo mode!`,openPocketTab:!0};if(e.includes("3:00")||e.includes("3am")||e.includes("pohod")||e.includes("pono")||e.includes("scout"))return{text:r==="sl"?"Vsako no\u010D ob 03:00 opravim avtomatski pohod po RAXDEV ekosistemu in prinesem sve\u017E dnevni izziv, popravke ter ideje za Arhitekta v RXHQ \u2014 popolnoma brez stro\u0161kov!":"Every night at 03:00 I patrol the RAXDEV ecosystem and bring back a fresh daily challenge, bugfix ideas, and prompts for the Architect in RXHQ \u2014 completely free!"};if(e.includes("valut")||e.includes("rx kovanc")||e.includes("mrx")||e.includes("diamant")||e.includes("denar")||e.includes("currenc")||e.includes("wallet")){let a=typeof o.mRxCoins=="number"?`${Math.floor(o.mRxCoins).toLocaleString("en-US")} mRX \xB7 `:"";return{text:r==="sl"?`Tvoje stanje: ${a}${Number(o.rxCoins).toLocaleString("en-US",{maximumFractionDigits:1})} redkih RX \xB7 ${o.diamonds} \u{1F48E} \xB7 ${o.energy} \u26A1. Delovne mRX pretvarja\u0161 v redke RX po fiksnem te\u010Daju 1.000 mRX = 1 RX; v Trgovini veljajo samo redki RX in \u{1F48E}!`:`Your wallet: ${a}${Number(o.rxCoins).toLocaleString("en-US",{maximumFractionDigits:1})} scarce RX \xB7 ${o.diamonds} \u{1F48E} \xB7 ${o.energy} \u26A1. Convert working mRX into scarce RX at 1,000 mRX = 1 RX; Shop items require scarce RX or \u{1F48E}!`,openPocketTab:!0}}if(e.includes("google")||e.includes("prijav")||e.includes("sync")||e.includes("pocket")||e.includes("oblak"))return{text:r==="sl"?o.signedIn?"Prijavljen si z Google ra\u010Dunom! Tvoji RX kovanci, Diamanti in Energija se samodejno prena\u0161ajo med vsemi 15 \u017Eivimi RAXDEV aplikacijami.":"Preklopi na zavihek Aplikacije in klikni Google prijava \u2014 tako se tvoj napredek varno sinhronizira v oblak (Supabase) po celotnem RAXDEV portalu!":o.signedIn?"You are signed in with Google! Your RX coins, Diamonds, and Energy sync across all 15 live RAXDEV apps automatically.":"Switch to the Apps tab and tap Google Sign-In to sync your wallet and progress across the entire RAXDEV portal!",openPocketTab:!0};if(e.includes("kod")||e.includes("namig")||e.includes("hint")||e.includes("secret")||e.includes("easter")){let a=Object.keys(m).length-o.alreadyRedeemed.length;return{text:r==="sl"?`V moji bazi je skritih 10 kod (\u0161e ${Math.max(0,a)} neodkritih). Namig: poskusi vpisati besedo kot je KAVA, VRTINEC ali RAXDEV!`:`There are 10 hidden codes in my memory (${Math.max(0,a)} left). Hint: try typing KAVA, VRTINEC, or RAXDEV!`}}if(e.includes("priporo\u010Di mi igro")||e.includes("priporoci mi igro")||e.includes("recommend a game")){let s=u().filter(p=>p.category==="igre"&&p.status==="live"&&p.id!==o.appId).slice(0,4),d=s.map(p=>p.name).join(", ");return{text:r==="sl"?`V RAXDEV zbirki imamo ve\u010D odli\u010Dnih iger brez reklam: ${d}. Vsak obisk nove aplikacije ti prinese tudi +35 \u26A1 Energije za RXHQ!`:`The RAXDEV collection has several ad-free browser games: ${d}. Visiting a new app also awards +35 \u26A1 Energy for RXHQ!`,recommendedApps:s,openPocketTab:!0}}if(e.includes("katere aplikacije")||e.includes("vse aplikacije")||e.includes("which apps")||e.includes("all apps")){let a=u().filter(d=>d.id!=="portal"&&d.status==="live"),s=a.filter(d=>d.id!==o.appId).slice(0,4);return{text:r==="sl"?`V ekosistemu RAXDEV je trenutno ${a.length} \u017Eivih aplikacij in iger (od ChefDice in CutReceipt do Casino Tycoon, Ratescape, Animata in Welcomi360). Vse najde\u0161 v zavihku Aplikacije!`:`The RAXDEV ecosystem currently has ${a.length} live apps and games (from ChefDice and CutReceipt to Casino Tycoon, Ratescape, Animata, and Welcomi360). Browse all of them in the Apps tab!`,recommendedApps:s,openPocketTab:!0}}let n=b(c,3).filter(a=>a.id!==o.appId);if(n.length>0&&!e.includes("rxhq")&&!e.includes("bothq")){let a=n.map(s=>`\u2022 ${s.name} \u2014 ${r==="sl"?s.shortDescSl:s.shortDescEn}`).join(`
`);return{text:r==="sl"?`Za to imamo v RAXDEV ekosistemu pravo aplikacijo:
${a}`:`We have the right RAXDEV app for that:
${a}`,recommendedApps:n,openPocketTab:!0}}return e.includes("bothq")||e.includes("rxhq")||e.includes("rx hq")||e.includes("pisarn")||e.includes("robot")?{text:r==="sl"?"RXHQ je 3D strojnica RAXDEV ekosistema: v njej 6 \u017Eivih robotkov dela v pisarnah, pije kavo in proizvaja RX kovance za celoten portal. Odpre\u0161 ga lahko v zavihku Aplikacije!":"RXHQ is the 3D engine room of RAXDEV: 6 living robots work in offices, grab espresso, and generate RX coins for the entire portal. Launch it from the Apps tab!",openPocketTab:!0}:{text:r==="sl"?"\u017Divjo! Sem zeleni RXDEV1 \u2014 tvoj stalni pomo\u010Dnik vseh 17 RAXDEV aplikacij. Vpra\u0161aj me za priporo\u010Dilo igre ali orodja, o Energiji \u26A1, valutah ali vpi\u0161i skrito kodo!":"Hi! I am green RXDEV1 \u2014 your permanent helper across all 17 RAXDEV apps. Ask me to recommend a game or tool, explain Energy \u26A1 or currencies, or enter a secret code!",generic:!0}}window.raxPamet=async(l,r,o)=>{let c=window;try{await Promise.race([c.RAXDEV_BRAIN_READY,new Promise(e=>setTimeout(e,900))])}catch{}let i=h(l,r,{appId:"raxdev-home",mRxCoins:o.mrx,rxCoins:o.rx,diamonds:o.dia,energy:35,seasonalRxp:0,signedIn:!o.guest,alreadyRedeemed:o.codes||[]});if(i.rewardCode&&o.live)return i;if(i.rewardCode)return{text:r==="sl"?"Prava koda! Na testni strani je ne unov\u010Dim, na pravi pa dobi\u0161 nagrado.":"That is a real code! I do not redeem it on the test page, but on the real site you get the reward."};if(i.effect==="vortex")return i;try{let e=c.RAXDEV_CORE?.reply?.(l,r);if(typeof e=="string"&&e)return{text:e}}catch{}if(i.generic){let e="";try{e=c.RAXDEV_ENGINE.resolveReply(l,r,c.RAXDEV_BRAIN)}catch{}let n=c.RAXDEV_BRAIN?.[r]?.fallback;if(!(!e||(Array.isArray(n)?n:[n]).includes(e)))return{text:e};try{let s=c.RAXDEV_CORE?.fallback?.(l,r);if(s)return{text:s}}catch{}}return i};})();
