/**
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
          text: 'Če iščeš upravljanje in rast imperija, izberi Casino Tycoon; če te zanima finančna logika izhoda iz podganje dirke, izberi Ratescape; za vodenje AI agentov pa BotHQ.',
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
          text: 'Kaj reče AI agent ob 3:00 zjutraj v BotHQ? "Šef spi, jaz pa sem pravkar našel tri nove ideje in nobenega hrošča — vsaj dokler ne odpre brskalnika."',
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
