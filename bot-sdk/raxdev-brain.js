/**
 * RAXDEV BotHQ - Lokalna Offline Baza Znanja (SL / EN)
 * Verzija: 1.0.0 (0 API stroškov, takojšnje offline iskanje)
 */

window.RAXDEV_BRAIN = {
  sl: {
    fallback: "Oprostite, za to vprašanje nimam podatkov. Sem specializiran RAXDEV pomočnik in znam odgovarjati le na vprašanja o portalu RAXDEV, naših projektih (GoalCompound, CleanScan, Cut Receipt, Casino Tycoon, BotHQ) ter RX točkah. Lahko me vprašate o katerem od teh projektov!",
    typing: "Razmišljam...",
    placeholder: "Vprašaj me kaj o RAXDEV...",
    quickChips: ["Kaj je RAXDEV?", "Projekti", "Kaj je BotHQ?", "Kako dobim RX?", "Naročilo projekta"],
    entries: [
      {
        keywords: ["kaj je raxdev", "kdo ste", "kaj je to", "predstavi", "raxdev portal"],
        response: "RAXDEV je slovenski spletni portal in razvojni studio za inovativne spletne aplikacije, hibridne rešitve in 3D igre. Naš cilj je ustvarjati uporabne, hitre in zabavne digitalne produkte, ki rešujejo vsakdanje izzive."
      },
      {
        keywords: ["kaj je bothq", "bothq", "igra", "roboti", "agenti", "command center"],
        response: "BotHQ (RAXDEV AI Agent Command Center) je hibridna 3D igra in simulacija na portalu RAXDEV! Upravljate ekipo 6 AI agentov (Scout, Creator, Closer, Manager, Analyst, Architect), ki v ozadju zbirajo podatke, opravljajo naloge in vam prinašajo RX točke ter sodelujejo v tedenskih ligah."
      },
      {
        keywords: ["rx", "tocke", "zetoni", "coins", "valuta", "denarnica", "zasluzi", "kako dobiti"],
        response: "RX so uradne točke portala RAXDEV! Prislužite si jih z raziskovanjem portala (+25 RX ob obisku), z Google prijavo (+250 RX), z zbiranjem offline zaslužkov svojih AI agentov v BotHQ ter z igranjem naših iger. Kmalu jih bo mogoče uporabiti za ugodnosti in nadgradnje!"
      },
      {
        keywords: ["projekti", "aplikacije", "igre", "kaj delate", "kaj ponujate", "vsi projekti"],
        response: "Naši glavni projekti so: \n1. GoalCompound (disciplina, ki se obrestuje)\n2. CleanScan (analiza čistosti)\n3. Cut Receipt (pametno rezanje računov)\n4. Casino Tycoon (strateška simulacija)\n5. BotHQ (3D AI Agent Command Center)\nVse najdete na raxdev-apps.github.io!"
      },
      {
        keywords: ["goalcompound", "goal compound", "disciplina", "navade", "cilji"],
        response: "GoalCompound je naša aplikacija za sledenje ciljem in navadam na principu sestavljenih obresti (Compound Interest). Pomaga vam graditi vsakodnevno disciplino, ki se čez čas eksponentno obrestuje."
      },
      {
        keywords: ["cleanscan", "clean scan", "cistost", "skeniranje"],
        response: "CleanScan je inovativno orodje za hitro analizo in preverjanje čistosti ter kakovosti v okolju, prilagojeno za hitro uporabo na mobilnih napravah in namizju."
      },
      {
        keywords: ["cut receipt", "cutreceipt", "racuni", "racun", "skeniranje racunov"],
        response: "Cut Receipt je pametno orodje za hitro skeniranje, obrezovanje in digitalizacijo računov. Pomaga vam urediti finance in shraniti račune brez nepotrebne navlake."
      },
      {
        keywords: ["casino tycoon", "casino", "kazino", "tycoon", "igra casino"],
        response: "Casino Tycoon je naša strateška tajkunska simulacija vodenja igralnice! Gradite igralnico, upravljate goste, optimizirate zaslužke in tekmujete za najboljšega upravitelja."
      },
      {
        keywords: ["kontakt", "narocilo", "narocite", "sodelovanje", "email", "mail", "kako narociti", "izdelava"],
        response: "Želite aplikacijo ali igro po vaši meri? Pišite nam preko gumba 'Naročite projekt' na vrhu strani ali neposredno na naš kontakt. Z veseljem bomo pretvorili vašo idejo v delujoč izdelek!"
      },
      {
        keywords: ["google", "prijava", "login", "sinhronizacija", "racun"],
        response: "Z Google prijavo v BotHQ povežete svojo denarnico in shranite svoj napredek. Takoj prejmete začetnih 250 RX, vaši AI agenti pa bodo varno shranjevali točke v Supabase bazi."
      }
    ]
  },
  en: {
    fallback: "Sorry, I don't have information on that topic. I am a specialized RAXDEV assistant and can only answer questions about the RAXDEV portal, our projects (GoalCompound, CleanScan, Cut Receipt, Casino Tycoon, BotHQ), and RX points. Feel free to ask me about any of these!",
    typing: "Thinking...",
    placeholder: "Ask me anything about RAXDEV...",
    quickChips: ["What is RAXDEV?", "Projects", "What is BotHQ?", "How to get RX?", "Order a project"],
    entries: [
      {
        keywords: ["what is raxdev", "who are you", "what is this", "introduce", "raxdev portal"],
        response: "RAXDEV is a development studio and web portal for innovative web applications, hybrid solutions, and 3D games. Our mission is to create fast, useful, and engaging digital products that solve real-world problems."
      },
      {
        keywords: ["what is bothq", "bothq", "game", "robots", "agents", "command center"],
        response: "BotHQ (RAXDEV AI Agent Command Center) is a hybrid 3D game and simulation on the RAXDEV portal! Manage a team of 6 AI agents (Scout, Creator, Closer, Manager, Analyst, Architect) that gather data, complete tasks, earn RX points, and compete in weekly leagues."
      },
      {
        keywords: ["rx", "points", "tokens", "coins", "wallet", "earn", "how to get"],
        response: "RX are the official points of the RAXDEV portal! Earn them by exploring the portal (+25 RX per visit), signing in with Google (+250 RX), collecting idle offline earnings from your BotHQ agents, and playing our games."
      },
      {
        keywords: ["projects", "apps", "games", "what do you do", "all projects"],
        response: "Our main projects are: \n1. GoalCompound (discipline that compounds)\n2. CleanScan (cleanliness analysis)\n3. Cut Receipt (smart receipt cropping)\n4. Casino Tycoon (strategic simulation)\n5. BotHQ (3D AI Agent Command Center)\nFind them all at raxdev-apps.github.io!"
      },
      {
        keywords: ["goalcompound", "goal compound", "discipline", "habits", "goals"],
        response: "GoalCompound is our habit and goal tracking app built on the principle of compound interest. It helps you build daily discipline that pays off exponentially over time."
      },
      {
        keywords: ["cleanscan", "clean scan", "cleanliness", "scan"],
        response: "CleanScan is an innovative tool for rapid environmental cleanliness and quality analysis, fully optimized for both mobile and desktop use."
      },
      {
        keywords: ["cut receipt", "cutreceipt", "receipt", "receipts", "crop"],
        response: "Cut Receipt is a smart tool for quickly scanning, cropping, and digitizing physical receipts. Organize your expenses and save receipts digitally without clutter."
      },
      {
        keywords: ["casino tycoon", "casino", "tycoon", "game"],
        response: "Casino Tycoon is our strategic casino management simulation! Build your casino, manage guests, optimize revenue, and compete to become the top tycoon."
      },
      {
        keywords: ["contact", "order", "custom", "cooperation", "email", "how to order"],
        response: "Want a custom app or game? Contact us via the 'Order a project' button at the top of the page or reach out directly. We'd love to turn your idea into a working product!"
      },
      {
        keywords: ["google", "sign in", "login", "sync", "account"],
        response: "By signing in with Google, you connect your BotHQ wallet and save your progress. You immediately receive 250 RX, and your AI agents safely store your earnings in the Supabase database."
      }
    ]
  }
};
