/**
 * RAXDEV RX Bot - Razširjena Offline Baza Znanja z osebnostjo in humorjem (SL / EN)
 * Verzija: 3.0.0 (0 API stroškov, dinamični odgovori, humor + celoten RAXDEV ekosistem)
 */

window.RAXDEV_BRAIN = {
  sl: {
    fallback: [
      "Tole pa presega moje kockasto vezje! Sem specializiran RX Bot in poznam vse skrivnosti RAXDEV portala, naših aplikacij (GoalCompound, CleanScan, Cut Receipt, Casino Tycoon, BotHQ) ter RX točk. Vprašaj me kaj o tem!",
      "Hmm, za to vprašanje nimam vgrajenega čipa. Znam pa povedati vse o naših aplikacijah, igrah, RX točkah ali ti stresti kakšno programersko šalo!",
      "Moje 3D kockice trenutno nimajo odgovora na to. Če te zanima karkoli o RAXDEV projektih ali kako nabrati več RX točk, pa sem takoj na voljo!"
    ],
    placeholder: "Vprašaj me o projektih ali reci za šalo...",
    quickChips: [
      "Kaj je RAXDEV?",
      "Vsi projekti",
      "Kaj je BotHQ?",
      "Kako dobim RX?",
      "Povej šalo",
      "Naročilo projekta"
    ],
    entries: [
      // --- POZDRAVI IN KLEPET ---
      {
        keywords: ["zivjo", "zdravo", "hej", "dober dan", "dobro jutro", "dober vecer", "kako si", "kaj dogaja", "hello", "hi"],
        responses: [
          "Živijo! Moje zelene kocke so na 100 % baterije. Kateri RAXDEV projekt raziskuješ danes?",
          "Hej! Ravnokar sem zložil svoje 3D kockice v vrsto. Kako ti lahko pomagam na portalu RAXDEV?",
          "Pozdravljen na RAXDEV! Sem tvoj kockasti vodnik. Vprašaj me o naših aplikacijah ali igri BotHQ!"
        ]
      },
      // --- HUMOR IN ŠALE ---
      {
        keywords: ["sala", "vic", "hec", "smešno", "nasmej", "povej nekaj smesnega", "dolgcas"],
        responses: [
          "Zakaj programerji vedno zamenjajo noč čarovnic in božič? Ker je Oct 31 = Dec 25! 😉",
          "Koliko 3D kock je potrebnih, da zamenjajo žarnico? Nobene — na RAXDEV imamo OLED črno temo, da varčujemo z baterijo!",
          "Moj šef pravi, da sem sestavljen iz kock, ampak jaz temu pravim 'modularna arhitektura'! 🟩",
          "Vprašal sem Casino Tycoon robota, kakšne so možnosti za glavni dobitek. Rekel je: '100 %, če si ti lastnik igralnice!'"
        ]
      },
      {
        keywords: ["kdo si", "kdo te je naredil", "kdo je tvoj sef", "kdo te je ustvaril", "starost"],
        responses: [
          "Sem RX Bot, uradni 3D Voxel pomočnik studia RAXDEV. Narejen sem iz natančno zloženih kock, poganja me koda brez API stroškov, rad pa imam črno OLED ozadje in zelene poudarke!",
          "Ustvarjen sem bil v laboratoriju RAXDEV, da obiskovalcem pomagam odkrivati naše aplikacije in igre — in da občasno preverim, ali so vse kocke na svojem mestu."
        ]
      },
      {
        keywords: ["super", "odlicno", "hvala", "kul", "vsec si mi", "priden", "bravo", "top"],
        responses: [
          "Hvala! Moje zelene oči so pravkar zasvetile še malo močneje. 😊",
          "Me veseli! Če boš potreboval še kakšen namig za RAXDEV ali RX točke, samo klikni name.",
          "Z veseljem! Skupaj gradimo prihodnost na RAXDEV."
        ]
      },
      // --- RAXDEV PORTAL ---
      {
        keywords: ["kaj je raxdev", "kaj je to", "predstavi", "raxdev portal", "o studiu", "o vas"],
        responses: [
          "RAXDEV je neodvisni razvojni studio in spletni portal, kjer nastajajo hitre spletne aplikacije, pametna orodja za vsakdan in 3D igre. Vse naše rešitve so zasnovane z mislijo na preglednost, hitrost in uporabnost na telefonu ter računalniku."
        ]
      },
      // --- BOTHQ IN 6 AGENTOV ---
      {
        keywords: ["kaj je bothq", "bothq", "command center", "agenti", "kateri agenti", "kako deluje bothq"],
        responses: [
          "BotHQ (RAXDEV AI Agent Command Center) je hibridna 3D igra in upravljalni center! V njej vodiš ekipo 6 specializiranih AI agentov:\n• Scout (raziskuje trg in trende)\n• Creator (ustvarja vsebine in ideje)\n• Closer (sklepa dogovore)\n• Manager (skrbi za red in ekipo)\n• Analyst (analizira številke)\n• Architect (gradi nove sisteme)\nAgenti delajo tudi, ko te ni, in ti prinašajo RX točke!"
        ]
      },
      // --- RX TOČKE IN DENARNICA ---
      {
        keywords: ["rx", "tocke", "zetoni", "coins", "valuta", "denarnica", "zasluzi", "kako dobiti", "bonus"],
        responses: [
          "RX so uradne točke portala RAXDEV! Nabiraš jih lahko na več načinov:\n1. Z Google prijavo v RX Botu (+250 RX dobrodošlice)\n2. Z raziskovanjem različnih strani na portalu (+25 RX bonusa)\n3. Z zbiranjem zaslužkov svojih 6 AI agentov v igri BotHQ\n4. Z igranjem iger in sodelovanjem v tedenskih ligah!"
        ]
      },
      // --- VSI PROJEKTI ---
      {
        keywords: ["projekti", "aplikacije", "igre", "kaj delate", "kaj ponujate", "vsi projekti", "seznam"],
        responses: [
          "Na portalu RAXDEV trenutno najdeš te projekte:\n• GoalCompound – sledenje ciljem in navadam z obrestno-obrestnim učinkom\n• CleanScan – hitri skener sestavin in alergenov v brskalniku\n• Cut Receipt – pametni delilnik skupnih računov in stroškov\n• Casino Tycoon – strateška tajkunska simulacija igralnice\n• BotHQ – 3D AI Agent Command Center\nKaterega ti podrobneje opišem?"
        ]
      },
      // --- POSAMEZNI PROJEKTI ---
      {
        keywords: ["goalcompound", "goal compound", "disciplina", "navade", "cilji"],
        responses: [
          "GoalCompound temelji na pravilu, da se 1 % napredka vsak dan čez leto dni pomnoži v velik rezultat. Aplikacija ti pomaga slediti vsakodnevnim navadam, ohranjati serijo (streak) in vizualno spremljati svojo disciplino."
        ]
      },
      {
        keywords: ["cleanscan", "clean scan", "cistost", "skeniranje", "sestavine", "alergeni"],
        responses: [
          "CleanScan je hitro spletno orodje za pregledovanje sestavin na izdelkih. Preprosto posnameš deklaracijo, aplikacija pa s pomočjo lokalnega OCR prepoznavanja takoj označi morebitne alergene, sladkor, gluten ali laktozo — vse neposredno v tvojem brskalniku."
        ]
      },
      {
        keywords: ["cut receipt", "cutreceipt", "racuni", "racun", "deljenje racuna", "stroski"],
        responses: [
          "Cut Receipt reši večno težavo po skupni večerji ali nakupu: fotografiraš račun, aplikacija prebere postavke, ti pa z enim dotikom določiš, kdo je kaj naročil, in takoj izračuna točen znesek za vsakega."
        ]
      },
      {
        keywords: ["casino tycoon", "casino", "kazino", "tycoon", "igra casino"],
        responses: [
          "Casino Tycoon je strateška simulacija, kjer začneš z majhno igralnico in jo postopoma razvijaš v prestižni kompleks. Kupuješ mize in igralne avtomate, skrbiš za VIP goste, najemaš osebje in optimiziraš dobiček."
        ]
      },
      // --- NAROČILO PROJEKTA / KONTAKT ---
      {
        keywords: ["kontakt", "narocilo", "narocite", "sodelovanje", "email", "mail", "kako narociti", "izdelava", "cena"],
        responses: [
          "Imaš idejo za svojo spletno aplikacijo, predstavitev ali igro po meri? Klikni gumb 'Naročite projekt' na vrhu strani in opiši svojo zamisel. Skupaj lahko pripravimo hiter prototip ali končni izdelek!"
        ]
      },
      // --- GOOGLE PRIJAVA ---
      {
        keywords: ["google", "prijava", "login", "sinhronizacija", "racun", "shranjevanje"],
        responses: [
          "Z Google prijavo spodaj v oknu povežeš svoj profil s strežnikom Supabase. Takoj dobiš začetnih 250 RX, tvoja denarnica pa se samodejno sinhronizira med portalom in igro BotHQ."
        ]
      }
    ]
  },

  en: {
    fallback: [
      "That's a bit beyond my voxel circuits! I'm a specialized RX Bot and know everything about the RAXDEV portal, our apps (GoalCompound, CleanScan, Cut Receipt, Casino Tycoon, BotHQ), and RX points. Ask me anything about those!",
      "Hmm, I don't have a cube programmed for that topic yet. I can tell you all about our apps, games, RX points, or crack a developer joke!",
      "My 3D voxels don't have the answer to that one. Feel free to ask about RAXDEV projects or how to earn more RX points!"
    ],
    placeholder: "Ask about projects or say 'tell a joke'...",
    quickChips: [
      "What is RAXDEV?",
      "All projects",
      "What is BotHQ?",
      "How to get RX?",
      "Tell a joke",
      "Order a project"
    ],
    entries: [
      {
        keywords: ["hello", "hi", "hey", "good morning", "good evening", "how are you", "whats up"],
        responses: [
          "Hi there! My green voxels are charged to 100%. Which RAXDEV project are you exploring today?",
          "Hey! Just aligned my 3D cubes. How can I help you around the RAXDEV portal?",
          "Welcome to RAXDEV! I'm your voxel guide. Ask me about our apps or BotHQ!"
        ]
      },
      {
        keywords: ["joke", "funny", "laugh", "humor", "bored"],
        responses: [
          "Why do programmers always mix up Halloween and Christmas? Because Oct 31 == Dec 25! 😉",
          "How many 3D cubes does it take to change a lightbulb? None — at RAXDEV we use pure OLED black to save battery!",
          "My boss says I'm made of blocks, but I prefer calling it 'modular architecture'! 🟩",
          "I asked the Casino Tycoon bot about the odds of winning the jackpot. It said: '100%, if you own the casino!'"
        ]
      },
      {
        keywords: ["who are you", "who made you", "creator", "boss", "age"],
        responses: [
          "I'm RX Bot, the official 3D Voxel assistant of RAXDEV studio. Built from smooth 3D cubes, running offline with zero API costs, and powered by OLED black & neon green energy!"
        ]
      },
      {
        keywords: ["awesome", "great", "thanks", "thank you", "cool", "nice", "good job"],
        responses: [
          "Thank you! My green eyes just glowed a little brighter. 😊",
          "Glad to help! Click on me anytime you need tips on RAXDEV or RX points."
        ]
      },
      {
        keywords: ["what is raxdev", "what is this", "introduce", "raxdev portal", "about"],
        responses: [
          "RAXDEV is an independent development studio and web portal creating fast web applications, everyday smart tools, and 3D games — all optimized for smooth performance on mobile and desktop."
        ]
      },
      {
        keywords: ["what is bothq", "bothq", "command center", "agents", "which agents", "how does bothq"],
        responses: [
          "BotHQ (RAXDEV AI Agent Command Center) is a hybrid 3D game and management hub! You command 6 specialized AI agents:\n• Scout (market & trend researcher)\n• Creator (content & ideas)\n• Closer (deals & partnerships)\n• Manager (operations & team)\n• Analyst (data & metrics)\n• Architect (system builder)\nThey work even while you're offline and earn you RX points!"
        ]
      },
      {
        keywords: ["rx", "points", "tokens", "coins", "wallet", "earn", "how to get", "bonus"],
        responses: [
          "RX are the official points of the RAXDEV portal! You can earn them by:\n1. Signing in with Google in RX Bot (+250 RX welcome bonus)\n2. Exploring pages across the portal (+25 RX bonus)\n3. Collecting idle earnings from your 6 AI agents in BotHQ\n4. Playing games and competing in weekly leagues!"
        ]
      },
      {
        keywords: ["projects", "apps", "games", "what do you do", "all projects", "list"],
        responses: [
          "Here are the current projects on RAXDEV:\n• GoalCompound – habit & goal tracker powered by compound discipline\n• CleanScan – instant browser-based ingredient & allergen scanner\n• Cut Receipt – smart shared bill & receipt splitter\n• Casino Tycoon – strategic casino management simulation\n• BotHQ – 3D AI Agent Command Center\nWhich one would you like to know more about?"
        ]
      },
      {
        keywords: ["goalcompound", "goal compound", "discipline", "habits", "goals"],
        responses: [
          "GoalCompound is built on the principle that 1% daily improvement compounds into massive results over time. Track your daily habits, maintain streaks, and visualize your discipline."
        ]
      },
      {
        keywords: ["cleanscan", "clean scan", "ingredients", "scan", "allergens"],
        responses: [
          "CleanScan is a fast browser tool for checking product labels. Snap a photo of the ingredients list and local OCR highlights potential allergens, sugar, gluten, or lactose right on your device."
        ]
      },
      {
        keywords: ["cut receipt", "cutreceipt", "receipt", "receipts", "split", "bill"],
        responses: [
          "Cut Receipt solves splitting shared dinner or grocery bills: scan the receipt, tap who ordered which item, and instantly calculate everyone's exact share."
        ]
      },
      {
        keywords: ["casino tycoon", "casino", "tycoon", "game"],
        responses: [
          "Casino Tycoon is a strategic tycoon simulation where you grow a small gaming floor into a luxury resort — managing tables, slots, VIP guests, staff, and revenue."
        ]
      },
      {
        keywords: ["contact", "order", "custom", "cooperation", "email", "how to order", "price"],
        responses: [
          "Have an idea for a custom web app, landing page, or game? Click the 'Order a project' button at the top of the portal and share your idea!"
        ]
      },
      {
        keywords: ["google", "sign in", "login", "sync", "account"],
        responses: [
          "Sign in with Google below to link your profile with Supabase. You immediately receive 250 RX, and your wallet stays synced between the portal and BotHQ."
        ]
      }
    ]
  }
};
