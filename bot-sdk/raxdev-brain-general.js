/**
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
