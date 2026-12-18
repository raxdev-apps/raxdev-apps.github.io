/**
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
