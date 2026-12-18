# RAXDEV · načrt nadgradenj

Stanje: **v2.0.0** (11. 12. 2026) · stran: https://raxdev-apps.github.io/

## ✅ v1.8 · Mozaik iz kock v ozadju (narejeno, testiramo)
- Ob premikanju miške mreža kock rahlo zasveti okoli kazalca (»odsev«), močnejši svetlobni sij.
- Ob kliku ali dotiku se iz točke valovito zgradijo kocke, iste kot pri intru RX (srebrne + poudarjena barva teme),
  za trenutek stojijo in se nato podrejo (padejo, se zasukajo, zbledijo).
- Barve sledijo temi (temna, svetla, oranžna, zelena). Pri »zmanjšaj gibanje« izklopljeno.
- Nastavitve so na vrhu `assets/js/mosaic.js`: velikost kocke `CELL`, polmer `HOVER_R` / `BURST_R`, časi `BUILD`, `HOLD`, `FALL`.
- **Za test:** moč odseva, velikost kock, hitrost podiranja; po želji še gradnja črk RX ob dvojnem kliku.

## ✅ v1.9 · Digitalna 360° vizitka (narejeno, testiramo)
- Razdelek »Digitalna vizitka« pred obrazcem za naročilo. Trije slogi za izbiro: **Kovina**, **Steklo**, **Minimal**
  (izbira se zapomni; ko izberemo najboljšega, ostale lahko skrijemo z enim CSS pravilom).
- Vrtenje za 360°: vlečenje z miško ali prstom (hiter potisk zavrti naprej), gumb »Obrnite«, tipke ← →, Enter.
  Nagib in sij sledita miški, na telefonu nagibu naprave. Pri »zmanjšaj gibanje« brez animacije.
- **Koda QR** za `https://raxdev-apps.github.io/` v slogu strani: kvadratni moduli kot mozaik, rahlo zaobljena očesa,
  RX iz kock v sredini. Popravljanje napak H (30 %), temno na svetlem, mirna cona 4 moduli.
  Preverjeno z ZXing (bralnik večine telefonov Android) od 1200 do 80 px, zamegljeno in pod kotom, ter neposredno
  z zaslona vizitke na telefonu v temni in svetli temi.
- Gumbi: »Shranite stik« (`assets/qr/raxdev.vcf`), »Delite« (sistemsko deljenje ali kopiranje povezave),
  »Koda QR za tisk« (`assets/qr/raxdev-qr.png`, 2000 px).
- Orodji: `python3 tools/make-qr.py [URL]` ustvari kodo, `python3 tools/check-qr.py assets/qr/raxdev-qr.png` jo preveri.
- **Za test:** skeniranje s kamero iPhone in Android, izbira sloga, obračanje na telefonu.

## ✅ v1.9.1 · CleanScan 4.0
- CleanScan (prej CleanScan Studio) v4.0.0, LIVE (brez oznake BETA), lastna zelena barva.
- Predstavitvena slika (SL in EN): trije telefoni z novimi posnetki, ikona, slogan; na kartici in na vrhu podstrani.
  Predloga: `tools/keyart-cleanscan.html`.
- Podstran: opis z opozorilom za alergije, 6 funkcij, podatki (filtri, jeziki, cena), galerija 6 posnetkov
  (temna in svetla tema), ki se zamenjajo z jezikom strani.

## ✅ v1.9.2 · Razreži.si 2.0, Ratescape 2.0, zatemnitev neobjavljenega
- Razreži.si **2.0** (LIVE): predstavitvena slika SL/EN (`tools/keyart-razrezi.html`), podstran z opisom, 6 funkcijami in galerijo 6 posnetkov
  (svetla in temna tema). Opomba: prejšnja »4.3.3« je bila verzija knjižnice Tailwind v datoteki, ne aplikacije.
- Ratescape **2.0** (LIVE): oznaka različice in status.
- Neobjavljeni izdelki (Alpine Tycoon, RAKAGAME, Recovr, Breath, LooLoot): posnetek je zamegljen in zatemnjen,
  čez njega oznaka »KMALU« in fin vzorec kock iz logotipa. Slog `.soon` / `.veil` na koncu `main.css`; deluje v vseh štirih temah.
  Ko izdelek dobi `status: live`, se zatemnitev sama odstrani.
- Pravilo za vse nadgradnje: ohranimo zasnovo, teme (temna, svetla, oranžna, zelena) in animacije kock iz logotipa.

## ✅ v1.9.3 · CutReceipt 2.0, filter Objavljeno / V izdelavi
- Razreži.si se zdaj imenuje **CutReceipt** (v2.0, LIVE, pot `/cutreceipt/`, podstran `izdelki/cutreceipt/`).
  Nova predstavitvena slika SL/EN (`tools/keyart-cutreceipt.html`) in galerija 6 posnetkov v SL in EN (svetla + temna tema).
  Stara podstran `izdelki/razrezi-si/` samo preusmeri na novo.
- Pasica »Vse, kar smo ustvarili«: stikalo **Objavljeno** (privzeto, samo live) / **V izdelavi** (vsi ostali), s številom izdelkov;
  deluje skupaj s filtri Igre / Aplikacije / Programi.
- **Alpine Tycoon** odstranjen s strani (vnos v katalogu in podstran; stara povezava preusmeri na domačo stran).
  Ko bo igralen, ga vrnemo kot nov vnos v `catalog.json`.

## ✅ v1.9.4 · Barve po vrsti izdelka, popravki podstrani
- Ena vrsta izdelkov = ena barva po vsej strani (pasica, kategorije, izpostavljeno, podstran):
  **Programi & orodja modra** `#5B9DF5`, **Igre zelena** `#46C98B`, **Zabavne aplikacije rumena** `#E8C547`.
  Barve so v `catalog.json → categories`; `catalog.js` jih ob nalaganju prepiše na vse izdelke kategorije.
- V vsaki kategoriji (in v pasici) so najprej objavljeni izdelki, nato tisti v izdelavi.
- Gumb »Odprite aplikacijo / Igrajte« vodi na polni naslov (`site URL + path`), npr. https://raxdev-apps.github.io/cutreceipt/.
- »Več od RAXDEV« na podstraneh: samo objavljeni izdelki, vsak enkrat, v mreži.

## ✅ v1.9.5 · Casino Tycoon posnetki
- Casino Tycoon: novi posnetki (12 računalnik + 12 telefon, SL in EN) v galeriji s preklopom Računalnik/Telefon,
  nova naslovnica in kartica, prenovljen opis, 6 funkcij in podatki (javna beta 5.4.1).
- Stikalo v pasici: »V izdelavi« → **»Prihaja kmalu«** / »Coming soon«.
- Vrstni red objavljenih: Casino Tycoon, Ratescape, CutReceipt, CleanScan (vrstni red v `catalog.json`).

## ✅ v1.9.6 · Ozadje »AI arhitektura«, barvne oznake
- Ozadje celotne strani (razen vrha z mozaikom): tiskano vezje z vozlišči in svetlobnimi impulzi v barvah skupin
  (`assets/js/circuit.js`). Sledi miški in dotiku: paralaksa, vozlišča blizu kazalca zažarijo in se povežejo s kazalcem.
  Prilagodi se temi; pri »zmanjšanem gibanju« je mirujoče.
- Oznaka LIVE/BETA z verzijo je v barvi skupine (igre zelena, aplikacije modra, zabava rumena); NOVO ostane toplo oranžno.
- Hero: brskalnik pokaže cel posnetek (16:9), napis Casino Tycoon ni več na robu.

## ✅ v1.9.7 · Barvni podatki po vezjih
- Ozadje: vozlišča imajo svoje barve (oranžna, modra, zelena, rumena). Povezava do kazalca se preliva v barvo vozlišča,
  po njej tečeta paketka podatkov v obe smeri; vozlišča tik ob kazalcu oddajajo utripajoč obroček.

## ✅ v1.9.9 · GoalCompound 1.0
- Nov izdelek **GoalCompound** (v1.0.0, LIVE) v skupini Programi & orodja (modra), filter Aplikacije; povezava
  https://raxdev-apps.github.io/goalcompound/, podstran `izdelki/goalcompound/`.
- Predstavitvena slika SL/EN (`tools/keyart-goalcompound.html`), kartica in mobilni posnetek v `assets/screens/`,
  opis, 6 funkcij, podatki (naprave, jezika, 18+, cena, različica), galerija 3 računalnik + 9 telefon.
- Posnetki so trenutno samo v slovenščini (demo podatki); ko bodo angleški, jih dodamo kot `{ "sl", "en" }`.

## ✅ v2.0.0 · LooLoot 1.0, popravki kataloga (11. 12. 2026)
- **LooLoot** (v1.0.0) je LIVE: povezava https://raxdev-apps.github.io/looloot/, skupina Zabavne aplikacije.
  Predstavitvena slika SL/EN, kartica (`assets/screens/looloot.webp`, `looloot-m.webp`), podstran z opisom,
  6 funkcijami, podatki (naprave, 34 valut, jezika, cena, različica) in galerijo 6 računalnik + 7 telefon v SL in EN
  (`assets/products/looloot/`).
- **Life Path**: povezava popravljena na https://raxdev-apps.github.io/lifepath/ (prej napačno `/life-path/`).
  Slike in podstran ostanejo pod id `life-path`.
- Značka NOVO odstranjena pri CutReceipt (`added` → 2026-11-01). NOVO imata zdaj Life Path in GoalCompound.
- Opomba: na strani je bila objavljena še v1.9.7, zato v1.9.8 (Life Path) in v1.9.9 (GoalCompound) obiskovalci niso videli.
  Po objavi v nogi preverite »verzija 2.0.0«.
- **Celoten paket** `raxdev-v2.0.0.zip` je sestavljen iz v1.9.7 + v1.9.8 (Life Path) + v1.9.9 (GoalCompound) + LooLoot; podstrani znova ustvarjene z `tools/make-pages.py`.
- GoalCompound s slikami (iz v1.9.9) je v paketu; `tools/keyart-goalcompound.html` dodan.

## ✅ v2.0.1 · GoalCompound 1.2 – nove slike (11. 12. 2026)
- GoalCompound posodobljen na **v1.2.0** (skupina Programi & orodja, modra; filter Aplikacije), barva kartice nogometno zelena `#2FBF5B`.
- Nova predstavitvena slika SL/EN v dizajnu Mat črna (`tools/keyart-goalcompound.html`, zajem 1600×1000 s `?l=sl` / `?l=en`).
- Kartica in mobilni posnetek (`assets/screens/goalcompound.webp`, `goalcompound-m.webp`) iz v1.2.
- Galerija 3 računalnik + 10 telefon, zdaj v **SL in EN** (`assets/products/goalcompound/d01–d03-*`, `m01–m10-*`).
- Opis, 6 funkcij (svetleče kvote, igrano/spremljano, namestitev in obvestila, 4 dizajni) in različica 1.2.0 v `catalog.json`.
- Stari posnetki brez jezika (`d01.webp`, `m01.webp` …) in `tools/goalcompound-slike.json` odstranjeni.

## ✅ v4.11.0 · Mavrični prijatelji 1.3.9 (18. 12. 2026)
- **Mavrični prijatelji** (v1.3.9) so LIVE: https://raxdev-apps.github.io/rainbowfriends/, skupina Zabavne aplikacije.
  Digitalna knjigica z 10 zgodbicami za otroke do 5 let, barvanje, družabna igra, tisk, deluje brez povezave.
- Predstavitvena slika in hrbet 3D škatle SL/EN (predlogi `tools/keyart-mavricni-prijatelji.html`, `tools/back-mavricni-prijatelji.html`),
  galerija 6 + 6 posnetkov (računalnik, telefon) v `assets/products/mavricni-prijatelji/`, ikona v Google oknu, podstran z opisom.
- RXDEV1 pomočnik pozna imena »Mavrični prijatelji«, »Rainbow Friends«, »zgodbice«, »pobarvanke«.

## ⏭ v1.10 · Dodelava po testu
- Ostane izbrani slog vizitke (ali vsi trije kot izbira za obiskovalca).
- Natisljiva vizitka in nalepka (PDF 85 × 55 mm, s kodo QR) za tisk.
- Fino nastavljanje mozaika v ozadju (velikost kock, moč, hitrost) po vaših opažanjih.
- Kratka povezava za kodo QR na stojalih in letakih (npr. `?ref=qr`), da vidimo, koliko obiskov pride s kode.

## ⏭ v2.1 · Predstavitvene slike za vse izdelke
- Za vsak izdelek 3D predstavitvena slika (kot Ratescape): `tools/keyart-ratescape.html` je predloga.
- Ko so slike pripravljene: `cover` v `catalog.json` (kartice + tablica na prvem zaslonu) in `page` (podstran z galerijo).
- Najprej: Casino Tycoon, Razreži.si (+ angleško ime), Life Path (objavljeno v1.9.8), RAKAGAME.
- Pogoj: nove zaslonske slike iz končnih verzij aplikacij (Janez pripravi).

## Kasneje
- **F4 · Supabase:** prijava z Google, shranjevanje napredka, naročila, priporočila, kuponi. Ko bo več aplikacij pripravljenih, za vse naenkrat.
- **Znamke:** Ratescape (SIPO, razredi 9, 28, 41; v 6 mesecih odločitev o EU), angleško ime za Razreži.si.
- **Domena:** po želji `raxdev.si` za glavno stran in vse aplikacije.
- **Ostalo:** GOLDENLEAVES (18+ ali izpustimo), Vodič & Pot (lasten projekt ali stranka), besedilo »O nas«.
