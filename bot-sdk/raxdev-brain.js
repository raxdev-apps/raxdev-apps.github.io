/**
 * RAXDEV RX Bot - Lokalna Offline Baza Znanja (SL / EN)
 * Verzija: 2.0.0 (Celoletni RX Bot, 0 API stroškov)
 */

window.RAXDEV_BRAIN = {
  sl: {
    fallback:
      "Žal za to vprašanje nimam podatkov. Sem specializiran RX Bot in znam odgovarjati le na vprašanja o portalu RAXDEV, naših projektih (GoalCompound, CleanScan, Cut Receipt, Casino Tycoon, BotHQ) ter RX točkah.",
    placeholder: "Vprašaj me kaj o RAXDEV...",
    quickChips: ["Kaj je RAXDEV?", "Projekti", "Kaj je BotHQ?", "Kako dobim RX?", "Naročilo projekta"],
    entries: [
      {
        keywords: ["kaj je raxdev", "kdo ste", "kaj je to", "predstavi", "raxdev portal"],
        response:
          "RAXDEV je spletni portal in razvojni studio za inovativne spletne aplikacije, hibridne rešitve in igre. Naš cilj je ustvarjati uporabne, hitre in zabavne digitalne produkte."
      },
      {
        keywords: ["kaj je bothq", "bothq", "igra", "roboti", "agenti", "command center"],
        response:
          "BotHQ (RAXDEV AI Agent Command Center) je hibridna 3D igra in simulacija na portalu RAXDEV! Upravljate ekipo 6 AI agentov (Scout, Creator, Closer, Manager, Analyst, Architect), ki zbirajo podatke, opravljajo naloge in prinašajo RX točke."
      },
      {
        keywords: ["rx", "tocke", "zetoni", "coins", "valuta", "denarnica", "zasluzi", "kako dobiti"],
        response:
          "RX so uradne točke portala RAXDEV! Prislužite si jih z raziskovanjem portala (+25 RX ob obisku), z Google prijavo (+250 RX), z zbiranjem zaslužkov svojih AI agentov v BotHQ ter z igranjem naših iger."
      },
      {
        keywords: ["projekti", "aplikacije", "igre", "kaj delate", "kaj ponujate", "vsi projekti"],
        response:
          "Naši glavni projekti so:\n1. GoalCompound (disciplina, ki se obrestuje)\n2. CleanScan (analiza sestavin in čistosti)\n3. Cut Receipt (pametno deljenje in skeniranje računov)\n4. Casino Tycoon (strateška simulacija)\n5. BotHQ (AI Agent Command Center)"
      },
      {
        keywords: ["goalcompound", "goal compound", "disciplina", "navade", "cilji"],
        response:
          "GoalCompound je naša aplikacija za sledenje ciljem in navadam na principu sestavljenih obresti. Pomaga graditi vsakodnevno disciplino, ki se čez čas eksponentno obrestuje."
      },
      {
        keywords: ["cleanscan", "clean scan", "cistost", "skeniranje", "sestavine"],
        response:
          "CleanScan je hitro orodje za lokalno OCR skeniranje in preverjanje sestavin ter alergenov na izdelkih neposredno v brskalniku."
      },
      {
        keywords: ["cut receipt", "cutreceipt", "racuni", "racun", "deljenje racuna"],
        response:
          "Cut Receipt je pametno orodje za hitro skeniranje in pravično deljenje skupnih računov ter stroškov med prijatelji."
      },
      {
        keywords: ["casino tycoon", "casino", "kazino", "tycoon", "igra casino"],
        response:
          "Casino Tycoon je strateška tajkunska simulacija vodenja igralnice! Gradite igralnico, upravljate goste in optimizirate zaslužke."
      },
      {
        keywords: ["kontakt", "narocilo", "narocite", "sodelovanje", "email", "mail", "kako narociti", "izdelava"],
        response:
          "Želite spletno aplikacijo ali igro po vaši meri? Kliknite gumb 'Naročite projekt' na portalu in pošljite svoje povpraševanje."
      },
      {
        keywords: ["google", "prijava", "login", "sinhronizacija", "racun"],
        response:
          "Z Google prijavo v RX Botu povežete svojo denarnico in shranite napredek. Takoj prejmete začetnih 250 RX, stanje pa se varno sinhronizira."
      }
    ]
  },
  en: {
    fallback:
      "Sorry, I don't have information on that topic. I am a specialized RX Bot and can only answer questions about the RAXDEV portal, our projects (GoalCompound, CleanScan, Cut Receipt, Casino Tycoon, BotHQ), and RX points.",
    placeholder: "Ask me anything about RAXDEV...",
    quickChips: ["What is RAXDEV?", "Projects", "What is BotHQ?", "How to get RX?", "Order a project"],
    entries: [
      {
        keywords: ["what is raxdev", "who are you", "what is this", "introduce", "raxdev portal"],
        response:
          "RAXDEV is a web portal and development studio for innovative web applications, hybrid solutions, and games. Our mission is to build fast, useful, and engaging digital products."
      },
      {
        keywords: ["what is bothq", "bothq", "game", "robots", "agents", "command center"],
        response:
          "BotHQ (RAXDEV AI Agent Command Center) is a hybrid 3D game and simulation on the RAXDEV portal! Manage a team of 6 AI agents (Scout, Creator, Closer, Manager, Analyst, Architect) that gather data, complete tasks, and earn RX points."
      },
      {
        keywords: ["rx", "points", "tokens", "coins", "wallet", "earn", "how to get"],
        response:
          "RX are the official points of the RAXDEV portal! Earn them by exploring the portal (+25 RX per visit), signing in with Google (+250 RX), collecting idle earnings from your BotHQ agents, and playing our games."
      },
      {
        keywords: ["projects", "apps", "games", "what do you do", "all projects"],
        response:
          "Our main projects are:\n1. GoalCompound (discipline that compounds)\n2. CleanScan (ingredient & allergen scanner)\n3. Cut Receipt (smart bill & receipt splitter)\n4. Casino Tycoon (strategic simulation)\n5. BotHQ (AI Agent Command Center)"
      },
      {
        keywords: ["goalcompound", "goal compound", "discipline", "habits", "goals"],
        response:
          "GoalCompound is our habit and goal tracking app built on the principle of compound interest, helping you build daily discipline that pays off exponentially."
      },
      {
        keywords: ["cleanscan", "clean scan", "ingredients", "scan"],
        response:
          "CleanScan is a fast browser-based OCR tool for scanning and checking product ingredients and allergens instantly."
      },
      {
        keywords: ["cut receipt", "cutreceipt", "receipt", "receipts", "split"],
        response:
          "Cut Receipt is a smart tool for scanning and splitting shared bills and grocery receipts fairly among friends."
      },
      {
        keywords: ["casino tycoon", "casino", "tycoon", "game"],
        response:
          "Casino Tycoon is our strategic casino management simulation! Build your casino, manage guests, and optimize revenue."
      },
      {
        keywords: ["contact", "order", "custom", "cooperation", "email", "how to order"],
        response:
          "Want a custom web app or game? Click the 'Order a project' button on the portal to send us your inquiry."
      },
      {
        keywords: ["google", "sign in", "login", "sync", "account"],
        response:
          "By signing in with Google in RX Bot, you connect your wallet and save your progress. You immediately receive 250 RX."
      }
    ]
  }
};
