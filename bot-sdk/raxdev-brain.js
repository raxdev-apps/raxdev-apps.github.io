/**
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
