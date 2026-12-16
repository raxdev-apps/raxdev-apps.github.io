/**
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
