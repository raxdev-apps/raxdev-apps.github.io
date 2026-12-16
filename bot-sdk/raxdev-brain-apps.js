/**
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
