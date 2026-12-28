// The buyer's side of a house page in the maker's languages (Eva 16.12). English is in demo/client.js (texts, labels, option names).
// { lang: { labels: {group: 'Label'}, texts: {key: 'text'}, options: {group: {id: 'Name'}}, houses: {id: 'Name'} } } — anything missing stays English.
// Estonian names and texts are the Homeview ones Eva approved (engine/options.js); the rest are written for each market.
export default {
 "et": {
  "labels": {
   "size": "Maja suurus",
   "facadeMat": "Fassaadi materjal",
   "facadeColor": "Fassaadi värv",
   "roofMat": "Katusekate",
   "roofColor": "Katuse värv",
   "frame": "Aknaraamid",
   "muntins": "Aknaruudud",
   "door": "Välisuks",
   "garage": "Garaažiuks",
   "fascia": "Otsalauad",
   "deck": "Terrassilaud"
  },
  "options": {
   "facadeMat": {
    "boards_v": "Laudis, vertikaalne",
    "boards_h": "Laudis, horisontaalne",
    "plaster": "Krohv",
    "palk": "Palk",
    "tellis": "Tellis",
    "kiudtsement": "Kiudtsementplaat"
   },
   "facadeColor": {
    "tormisinine": "Tormisinine",
    "grafiit": "Grafiit",
    "sysimust": "Süsimust",
    "metsaroheline": "Metsaroheline",
    "sinihall": "Sinakashall",
    "graniit": "Graniithall",
    "liivakivi": "Liivakivi",
    "kriit": "Kriit",
    "lumivalge": "Lumivalge",
    "punamuld": "Punamuld",
    "ooker": "Ooker",
    "puit": "Naturaalne puit",
    "meepruun": "Meepruun"
   },
   "roofMat": {
    "sindel": "Bituumensindel",
    "valts": "Valtsplekk",
    "profiil": "Kivikattepleki profiil",
    "betoon": "Betoonkivi",
    "savi": "Savikivi",
    "laast": "Puitlaast",
    "membraan": "Lamekatuse kate"
   },
   "roofColor": {
    "tumesinine": "Tumesinine",
    "must": "Must",
    "grafiit": "Grafiit",
    "tumehall": "Tumehall",
    "hall": "Hall",
    "hobe": "Hõbe",
    "tumepruun": "Tumepruun",
    "punane": "Punane",
    "telliskivi": "Telliskivi",
    "roheline": "Tumeroheline",
    "laast": "Naturaalne laast"
   },
   "frame": {
    "valge": "Valge",
    "kreem": "Kreemjas",
    "helehall": "Helehall",
    "tumehall": "Tumehall",
    "must": "Must",
    "pruun": "Pruun"
   },
   "muntins": {
    "jah": "Ruutudega",
    "ei": "Ilma ruutudeta"
   },
   "fascia": {
    "valge": "Valge",
    "fassaad": "Fassaadiga sama",
    "tume": "Tume"
   },
   "door": {
    "tamm": "Tamm",
    "pahkel": "Pähkel",
    "must": "Must",
    "grafiit": "Grafiit",
    "valge": "Valge",
    "punane": "Punane",
    "fassaad": "Fassaadiga sama"
   },
   "garage": {
    "fassaad": "Fassaadiga sama",
    "valge": "Valge",
    "helehall": "Helehall",
    "grafiit": "Grafiit",
    "must": "Must",
    "tamm": "Tamm"
   },
   "deck": {
    "lehis": "Lehis",
    "kuldne": "Kuldne mänd",
    "hallpuit": "Hallikas puit",
    "pahkel": "Pähkel",
    "komposiit": "Grafiit komposiit"
   }
  },
  "houses": {
   "sade": "Sade",
   "hobe": "Hõbe"
  },
  "texts": {
   "addons": "Lisad",
   "onRequest": "hind päringul",
   "vatIncl": "sh KM",
   "vatExcl": "+ KM",
   "askOne": "+ hind päringul: 1 asi",
   "askN": "+ hind päringul: {n} asja",
   "priceTotal": "Kokku",
   "priceNote": "Soovituslik hind. Lõpliku pakkumise teeb {maker}.",
   "demoInq": "Päring läheb sinu sisestatud e-posti aadressile.",
   "arNo": "See telefon AR-vaadet ei toeta. Maja saad vaadata 3D-s.",
   "view3d": "Vaata 3D-s",
   "tagline": "proovi oma krundil",
   "arButton": "Vaata oma krundil",
   "lock": "Mõõdud lukus · 1:1",
   "qrTitle": "Vaata seda maja oma krundil",
   "qrSub": "Skaneeri telefoniga – maja avaneb sinu valikutega päris suuruses.",
   "arDist": "Maja esikülg sinust AR-is",
   "extras": "Lisad",
   "areaA": "brutopind",
   "areaB": "netopind",
   "yourChoice": "Sinu valik",
   "askQuote": "Küsi pakkumist",
   "copyLink": "Kopeeri link nende valikutega",
   "copied": "Kopeeritud ✓",
   "modelAlt": "Maja 3D-mudel",
   "navPrev": "Eelmine maja",
   "navNext": "Järgmine maja",
   "customColour": "Oma värvikood",
   "ownTone": "oma toon",
   "houseRow": "Maja",
   "withGarage": ", garaažiga",
   "none": "ei",
   "mood": "Valgus",
   "moods": [
    "Päev",
    "Õhtu"
   ],
   "choose": "Vali…",
   "fName": "Nimi",
   "fEmail": "E-post",
   "fPhone": "Telefon (soovi korral)",
   "fPlot": "Krundi asukoht",
   "fPlotPh": "aadress või katastritunnus",
   "fStage": "Valmidusaste",
   "fWhen": "Millal soovid ehitada?",
   "fPhotos": "Pildid krundilt",
   "fAddPhotos": "+ Lisa pildid",
   "fInfo": "Lisainfo",
   "fInfoPh": "nt soovin saunat, laiemat terrassi …",
   "stages": [
    "Tehasepakett",
    "Valge karp",
    "Võtmed kätte",
    "Ei tea veel"
   ],
   "timings": [
    "0–6 kuu jooksul",
    "6–12 kuu jooksul",
    "1–2 aasta jooksul",
    "Uurin alles"
   ],
   "sent": "Aitäh! Müüja võtab sinuga ühendust.",
   "sending": "Saadan…",
   "sentBtn": "Päring saadetud ✓",
   "sendFail": "Saatmine ebaõnnestus. Proovi uuesti.",
   "sendFailNet": "Saatmine ebaõnnestus – kontrolli internetiühendust ja proovi uuesti.",
   "inqNote": "Proovi – selle lehe päringud lähevad aadressile {email}",
   "madeWith": "Tehtud Try a House’iga",
   "planTab": "Põhiplaan",
   "floorN": "{n}. korrus",
   "floorGround": "1. korrus",
   "floorUpper": "2. korrus",
   "floorBasement": "Kelder"
  }
 },
 "fi": {
  "labels": {
   "size": "Talon koko",
   "facadeMat": "Julkisivumateriaali",
   "facadeColor": "Julkisivun väri",
   "roofMat": "Kattomateriaali",
   "roofColor": "Katon väri",
   "frame": "Ikkunanpuitteet",
   "muntins": "Ikkunoiden ruutujako",
   "door": "Ulko-ovi",
   "garage": "Autotallin ovi",
   "fascia": "Otsalaudat",
   "deck": "Terassilauta"
  },
  "options": {
   "facadeMat": {
    "boards_v": "Pystylaudoitus",
    "boards_h": "Vaakalaudoitus",
    "plaster": "Rappaus",
    "palk": "Hirsi",
    "tellis": "Tiili",
    "kiudtsement": "Kuitusementtilevy"
   },
   "facadeColor": {
    "tormisinine": "Myrskynsininen",
    "grafiit": "Grafiitti",
    "sysimust": "Hiilenmusta",
    "metsaroheline": "Metsänvihreä",
    "sinihall": "Siniharmaa",
    "graniit": "Graniitinharmaa",
    "liivakivi": "Hiekkakivi",
    "kriit": "Liidunvalkoinen",
    "lumivalge": "Lumivalkoinen",
    "punamuld": "Punamulta",
    "ooker": "Okra",
    "puit": "Luonnonpuu",
    "meepruun": "Hunajanruskea"
   },
   "roofMat": {
    "sindel": "Bitumipaanu",
    "valts": "Konesaumapelti",
    "profiil": "Tiilikuviopelti",
    "betoon": "Betonitiili",
    "savi": "Savitiili",
    "laast": "Puupaanu",
    "membraan": "Bitumikermi"
   },
   "roofColor": {
    "tumesinine": "Tummansininen",
    "must": "Musta",
    "grafiit": "Grafiitti",
    "tumehall": "Tummanharmaa",
    "hall": "Harmaa",
    "hobe": "Hopea",
    "tumepruun": "Tummanruskea",
    "punane": "Punainen",
    "telliskivi": "Tiilenpunainen",
    "roheline": "Tummanvihreä",
    "laast": "Luonnonpuu"
   },
   "frame": {
    "valge": "Valkoinen",
    "kreem": "Kermanvalkoinen",
    "helehall": "Vaaleanharmaa",
    "tumehall": "Tummanharmaa",
    "must": "Musta",
    "pruun": "Ruskea"
   },
   "muntins": {
    "jah": "Ruutujaolla",
    "ei": "Ilman ruutujakoa"
   },
   "fascia": {
    "valge": "Valkoinen",
    "fassaad": "Sama kuin julkisivu",
    "tume": "Tumma"
   },
   "door": {
    "tamm": "Tammi",
    "pahkel": "Pähkinä",
    "must": "Musta",
    "grafiit": "Grafiitti",
    "valge": "Valkoinen",
    "punane": "Punainen",
    "fassaad": "Sama kuin julkisivu"
   },
   "garage": {
    "fassaad": "Sama kuin julkisivu",
    "valge": "Valkoinen",
    "helehall": "Vaaleanharmaa",
    "grafiit": "Grafiitti",
    "must": "Musta",
    "tamm": "Tammi"
   },
   "deck": {
    "lehis": "Lehtikuusi",
    "kuldne": "Kullanruskea mänty",
    "hallpuit": "Harmaantunut puu",
    "pahkel": "Pähkinä",
    "komposiit": "Grafiitinharmaa komposiitti"
   }
  },
  "houses": {
   "sade": "Usva",
   "hobe": "Kuu"
  },
  "texts": {
   "addons": "Lisävarusteet ja -palvelut",
   "onRequest": "hinta pyynnöstä",
   "vatIncl": "sis. alv",
   "vatExcl": "+ alv",
   "askOne": "+ hinta pyynnöstä: 1 kohde",
   "askN": "+ hinta pyynnöstä: {n} kohdetta",
   "priceTotal": "Yhteensä",
   "priceNote": "Suuntaa-antava hinta. Lopullisen tarjouksen tekee {maker}.",
   "demoInq": "Tarjouspyyntö lähtee antamaasi sähköpostiosoitteeseen.",
   "arNo": "Tämä puhelin ei tue AR-näkymää. Voit katsoa taloa 3D:nä.",
   "view3d": "Katso 3D:nä",
   "tagline": "kokeile omalla tontillasi",
   "arButton": "Katso omalla tontilla",
   "lock": "Oikea koko · 1:1",
   "qrTitle": "Kokeile tätä taloa omalla tontillasi",
   "qrSub": "Skannaa puhelimella. Talo avautuu valinnoillasi, oikeassa koossa.",
   "arDist": "Etäisyys talon etuseinään AR:ssä",
   "extras": "Lisävarusteet",
   "areaA": "kerrosala",
   "areaB": "asuinpinta-ala",
   "yourChoice": "Valintasi",
   "askQuote": "Pyydä tarjous",
   "copyLink": "Kopioi linkki näillä valinnoilla",
   "copied": "Kopioitu ✓",
   "modelAlt": "Talon 3D-malli",
   "navPrev": "Edellinen talo",
   "navNext": "Seuraava talo",
   "customColour": "Oma värikoodi",
   "ownTone": "oma väri",
   "houseRow": "Talo",
   "withGarage": ", autotallilla",
   "none": "ei",
   "mood": "Valaistus",
   "moods": [
    "Päivä",
    "Ilta"
   ],
   "choose": "Valitse…",
   "fName": "Nimi",
   "fEmail": "Sähköposti",
   "fPhone": "Puhelin (vapaaehtoinen)",
   "fPlot": "Tontin sijainti",
   "fPlotPh": "osoite tai kiinteistötunnus",
   "fStage": "Valmiusaste",
   "fWhen": "Milloin haluat rakentaa?",
   "fPhotos": "Kuvia tontilta",
   "fAddPhotos": "+ Lisää kuvia",
   "fInfo": "Lisätietoja",
   "fInfoPh": "esim. sauna, leveämpi terassi …",
   "stages": [
    "Talopaketti",
    "Ulkovalmis",
    "Avaimet käteen",
    "En tiedä vielä"
   ],
   "timings": [
    "6 kuukauden sisällä",
    "6–12 kuukauden päästä",
    "1–2 vuoden päästä",
    "Vasta tutustun"
   ],
   "sent": "Kiitos! Otamme sinuun pian yhteyttä.",
   "sending": "Lähetetään…",
   "sentBtn": "Lähetetty ✓",
   "sendFail": "Lähetys epäonnistui. Yritä uudelleen.",
   "sendFailNet": "Lähetys epäonnistui. Tarkista verkkoyhteys.",
   "inqNote": "Kokeile – tämän sivun tarjouspyynnöt menevät osoitteeseen {email}",
   "madeWith": "Tehty Try a Housella",
   "planTab": "Pohjapiirustus",
   "floorN": "{n}. kerros",
   "floorGround": "1. kerros",
   "floorUpper": "2. kerros",
   "floorBasement": "Kellari"
  }
 },
 "sv": {
  "labels": {
   "size": "Husets storlek",
   "facadeMat": "Fasadmaterial",
   "facadeColor": "Fasadfärg",
   "roofMat": "Taktäckning",
   "roofColor": "Takfärg",
   "frame": "Fönsterkarmar",
   "muntins": "Spröjs",
   "door": "Ytterdörr",
   "garage": "Garageport",
   "fascia": "Vindskivor",
   "deck": "Trall"
  },
  "options": {
   "facadeMat": {
    "boards_v": "Stående panel",
    "boards_h": "Liggande panel",
    "plaster": "Puts",
    "palk": "Timmer",
    "tellis": "Tegel",
    "kiudtsement": "Fibercementskivor"
   },
   "facadeColor": {
    "tormisinine": "Stormblå",
    "grafiit": "Grafit",
    "sysimust": "Kolsvart",
    "metsaroheline": "Skogsgrön",
    "sinihall": "Skiffergrå",
    "graniit": "Granitgrå",
    "liivakivi": "Sandsten",
    "kriit": "Kritvit",
    "lumivalge": "Snövit",
    "punamuld": "Faluröd",
    "ooker": "Ockra",
    "puit": "Naturträ",
    "meepruun": "Honungsbrun"
   },
   "roofMat": {
    "sindel": "Asfaltshingel",
    "valts": "Falsat plåttak",
    "profiil": "Plåtpannor",
    "betoon": "Betongpannor",
    "savi": "Tegelpannor",
    "laast": "Takspån",
    "membraan": "Takduk (platt tak)"
   },
   "roofColor": {
    "tumesinine": "Mörkblå",
    "must": "Svart",
    "grafiit": "Grafit",
    "tumehall": "Mörkgrå",
    "hall": "Grå",
    "hobe": "Silver",
    "tumepruun": "Mörkbrun",
    "punane": "Röd",
    "telliskivi": "Tegelröd",
    "roheline": "Mörkgrön",
    "laast": "Naturträ"
   },
   "frame": {
    "valge": "Vit",
    "kreem": "Krämvit",
    "helehall": "Ljusgrå",
    "tumehall": "Mörkgrå",
    "must": "Svart",
    "pruun": "Brun"
   },
   "muntins": {
    "jah": "Med spröjs",
    "ei": "Utan spröjs"
   },
   "fascia": {
    "valge": "Vit",
    "fassaad": "Som fasaden",
    "tume": "Mörk"
   },
   "door": {
    "tamm": "Ek",
    "pahkel": "Valnöt",
    "must": "Svart",
    "grafiit": "Grafit",
    "valge": "Vit",
    "punane": "Röd",
    "fassaad": "Som fasaden"
   },
   "garage": {
    "fassaad": "Som fasaden",
    "valge": "Vit",
    "helehall": "Ljusgrå",
    "grafiit": "Grafit",
    "must": "Svart",
    "tamm": "Ek"
   },
   "deck": {
    "lehis": "Lärk",
    "kuldne": "Gyllene furu",
    "hallpuit": "Grånat trä",
    "pahkel": "Valnöt",
    "komposiit": "Grafitgrå komposit"
   }
  },
  "houses": {
   "sade": "Dimma",
   "hobe": "Måne"
  },
  "texts": {
   "addons": "Tillägg",
   "onRequest": "pris på förfrågan",
   "vatIncl": "inkl. moms",
   "vatExcl": "exkl. moms",
   "askOne": "+ pris på förfrågan: 1 post",
   "askN": "+ pris på förfrågan: {n} poster",
   "priceTotal": "Totalt",
   "priceNote": "Riktpris. {maker} lämnar den slutliga offerten.",
   "demoInq": "Förfrågan skickas till e-postadressen du anger.",
   "arNo": "Den här telefonen stöder inte AR. Du kan fortfarande se huset i 3D.",
   "view3d": "Visa i 3D",
   "tagline": "prova på din tomt",
   "arButton": "Se på din tomt",
   "lock": "Verklig storlek · 1:1",
   "qrTitle": "Prova huset på din tomt",
   "qrSub": "Skanna med telefonen. Huset öppnas med dina val, i verklig storlek.",
   "arDist": "Avstånd till husets framsida i AR",
   "extras": "Tillval",
   "areaA": "BTA",
   "areaB": "BOA",
   "yourChoice": "Dina val",
   "askQuote": "Begär offert",
   "copyLink": "Kopiera länk med dessa val",
   "copied": "Kopierad ✓",
   "modelAlt": "3D-modell av huset",
   "navPrev": "Föregående hus",
   "navNext": "Nästa hus",
   "customColour": "Egen färgkod",
   "ownTone": "egen kulör",
   "houseRow": "Hus",
   "withGarage": ", med garage",
   "none": "inga",
   "mood": "Ljus",
   "moods": [
    "Dag",
    "Kväll"
   ],
   "choose": "Välj…",
   "fName": "Namn",
   "fEmail": "E-post",
   "fPhone": "Telefon (valfritt)",
   "fPlot": "Tomtens läge",
   "fPlotPh": "adress eller fastighetsbeteckning",
   "fStage": "Utförande",
   "fWhen": "När vill du bygga?",
   "fPhotos": "Bilder på tomten",
   "fAddPhotos": "+ Lägg till bilder",
   "fInfo": "Övrigt",
   "fInfoPh": "t.ex. bastu, större altan …",
   "stages": [
    "Byggsats",
    "Tätt hus",
    "Nyckelfärdigt",
    "Vet inte än"
   ],
   "timings": [
    "Inom 6 månader",
    "Om 6–12 månader",
    "Om 1–2 år",
    "Vill bara titta"
   ],
   "sent": "Tack! Vi hör av oss snart.",
   "sending": "Skickar…",
   "sentBtn": "Skickat ✓",
   "sendFail": "Kunde inte skicka. Försök igen.",
   "sendFailNet": "Kunde inte skicka. Kontrollera din uppkoppling.",
   "inqNote": "Provperiod – förfrågningar från den här sidan går till {email}",
   "madeWith": "Gjort med Try a House",
   "planTab": "Planritning",
   "floorN": "Plan {n}",
   "floorGround": "Entréplan",
   "floorUpper": "Övre plan",
   "floorBasement": "Källare"
  }
 },
 "no": {
  "labels": {
   "size": "Husets størrelse",
   "facadeMat": "Fasademateriale",
   "facadeColor": "Fasadefarge",
   "roofMat": "Taktekking",
   "roofColor": "Takfarge",
   "frame": "Vinduskarmer",
   "muntins": "Sprosser",
   "door": "Ytterdør",
   "garage": "Garasjeport",
   "fascia": "Vindskier",
   "deck": "Terrassebord"
  },
  "options": {
   "facadeMat": {
    "boards_v": "Stående kledning",
    "boards_h": "Liggende kledning",
    "plaster": "Puss",
    "palk": "Laft",
    "tellis": "Tegl",
    "kiudtsement": "Fibersementplater"
   },
   "facadeColor": {
    "tormisinine": "Stormblå",
    "grafiit": "Grafitt",
    "sysimust": "Kullsvart",
    "metsaroheline": "Skoggrønn",
    "sinihall": "Skifergrå",
    "graniit": "Granittgrå",
    "liivakivi": "Sandstein",
    "kriit": "Kritt",
    "lumivalge": "Snøhvit",
    "punamuld": "Rødoker",
    "ooker": "Oker",
    "puit": "Naturtre",
    "meepruun": "Honningbrun"
   },
   "roofMat": {
    "sindel": "Asfaltshingel",
    "valts": "Falset tak",
    "profiil": "Stålplater med takstensprofil",
    "betoon": "Betongtakstein",
    "savi": "Tegltakstein",
    "laast": "Treshingel",
    "membraan": "Takfolie (flatt tak)"
   },
   "roofColor": {
    "tumesinine": "Mørkeblå",
    "must": "Svart",
    "grafiit": "Grafitt",
    "tumehall": "Mørkegrå",
    "hall": "Grå",
    "hobe": "Sølv",
    "tumepruun": "Mørkebrun",
    "punane": "Rød",
    "telliskivi": "Teglrød",
    "roheline": "Mørkegrønn",
    "laast": "Naturtre"
   },
   "frame": {
    "valge": "Hvit",
    "kreem": "Kremhvit",
    "helehall": "Lysegrå",
    "tumehall": "Mørkegrå",
    "must": "Svart",
    "pruun": "Brun"
   },
   "muntins": {
    "jah": "Med sprosser",
    "ei": "Uten sprosser"
   },
   "fascia": {
    "valge": "Hvit",
    "fassaad": "Som fasaden",
    "tume": "Mørk"
   },
   "door": {
    "tamm": "Eik",
    "pahkel": "Valnøtt",
    "must": "Svart",
    "grafiit": "Grafitt",
    "valge": "Hvit",
    "punane": "Rød",
    "fassaad": "Som fasaden"
   },
   "garage": {
    "fassaad": "Som fasaden",
    "valge": "Hvit",
    "helehall": "Lysegrå",
    "grafiit": "Grafitt",
    "must": "Svart",
    "tamm": "Eik"
   },
   "deck": {
    "lehis": "Lerk",
    "kuldne": "Gyllen furu",
    "hallpuit": "Grånet tre",
    "pahkel": "Valnøtt",
    "komposiit": "Grafittgrå kompositt"
   }
  },
  "houses": {
   "sade": "Tåke",
   "hobe": "Måne"
  },
  "texts": {
   "addons": "Tillegg",
   "onRequest": "pris på forespørsel",
   "vatIncl": "inkl. mva",
   "vatExcl": "eks. mva",
   "askOne": "+ pris på forespørsel: 1 post",
   "askN": "+ pris på forespørsel: {n} poster",
   "priceTotal": "Totalt",
   "priceNote": "Veiledende pris. {maker} gir det endelige tilbudet.",
   "demoInq": "Forespørselen sendes til e-postadressen du oppgir.",
   "arNo": "Denne telefonen støtter ikke AR. Du kan fortsatt se huset i 3D.",
   "view3d": "Vis i 3D",
   "tagline": "prøv på din tomt",
   "arButton": "Se huset på din tomt",
   "lock": "Full størrelse · 1:1",
   "qrTitle": "Prøv huset på din tomt",
   "qrSub": "Skann med telefonen. Huset åpnes med valgene dine, i full størrelse.",
   "arDist": "Avstand til husets forside i AR",
   "extras": "Tilvalg",
   "areaA": "BTA",
   "areaB": "BRA",
   "yourChoice": "Dine valg",
   "askQuote": "Be om tilbud",
   "copyLink": "Kopier lenke med disse valgene",
   "copied": "Kopiert ✓",
   "modelAlt": "3D-modell av huset",
   "navPrev": "Forrige hus",
   "navNext": "Neste hus",
   "customColour": "Egen fargekode",
   "ownTone": "egen farge",
   "houseRow": "Hus",
   "withGarage": ", med garasje",
   "none": "ingen",
   "mood": "Lys",
   "moods": [
    "Dag",
    "Kveld"
   ],
   "choose": "Velg…",
   "fName": "Navn",
   "fEmail": "E-post",
   "fPhone": "Telefon (valgfritt)",
   "fPlot": "Tomtens beliggenhet",
   "fPlotPh": "adresse eller gnr./bnr.",
   "fStage": "Leveransenivå",
   "fWhen": "Når vil du bygge?",
   "fPhotos": "Bilder av tomten",
   "fAddPhotos": "+ Legg til bilder",
   "fInfo": "Annet",
   "fInfoPh": "f.eks. badstue, større terrasse …",
   "stages": [
    "Byggesett",
    "Tett hus",
    "Nøkkelferdig",
    "Vet ikke ennå"
   ],
   "timings": [
    "Innen 6 måneder",
    "Om 6–12 måneder",
    "Om 1–2 år",
    "Bare ser meg rundt"
   ],
   "sent": "Takk! Vi tar kontakt snart.",
   "sending": "Sender…",
   "sentBtn": "Sendt ✓",
   "sendFail": "Kunne ikke sende. Prøv igjen.",
   "sendFailNet": "Kunne ikke sende. Sjekk internettforbindelsen.",
   "inqNote": "Prøveperiode – forespørsler fra denne siden går til {email}",
   "madeWith": "Laget med Try a House",
   "planTab": "Plantegning",
   "floorN": "{n}. etasje",
   "floorGround": "1. etasje",
   "floorUpper": "2. etasje",
   "floorBasement": "Kjeller"
  }
 },
 "de": {
  "labels": {
   "size": "Hausgröße",
   "facadeMat": "Fassadenmaterial",
   "facadeColor": "Fassadenfarbe",
   "roofMat": "Dacheindeckung",
   "roofColor": "Dachfarbe",
   "frame": "Fensterrahmen",
   "muntins": "Sprossen",
   "door": "Haustür",
   "garage": "Garagentor",
   "fascia": "Ortgang und Traufe",
   "deck": "Terrassendielen"
  },
  "options": {
   "facadeMat": {
    "boards_v": "Vertikale Schalung",
    "boards_h": "Horizontale Schalung",
    "plaster": "Putz",
    "palk": "Blockbohlen",
    "tellis": "Klinker",
    "kiudtsement": "Faserzementplatten"
   },
   "facadeColor": {
    "tormisinine": "Sturmblau",
    "grafiit": "Graphit",
    "sysimust": "Kohlschwarz",
    "metsaroheline": "Waldgrün",
    "sinihall": "Schiefergrau",
    "graniit": "Granitgrau",
    "liivakivi": "Sandstein",
    "kriit": "Kreide",
    "lumivalge": "Schneeweiß",
    "punamuld": "Schwedenrot",
    "ooker": "Ocker",
    "puit": "Naturholz",
    "meepruun": "Honigbraun"
   },
   "roofMat": {
    "sindel": "Bitumenschindeln",
    "valts": "Stehfalzdach",
    "profiil": "Pfannenblech",
    "betoon": "Betondachsteine",
    "savi": "Tondachziegel",
    "laast": "Holzschindeln",
    "membraan": "Dachbahn (Flachdach)"
   },
   "roofColor": {
    "tumesinine": "Dunkelblau",
    "must": "Schwarz",
    "grafiit": "Graphit",
    "tumehall": "Dunkelgrau",
    "hall": "Grau",
    "hobe": "Silber",
    "tumepruun": "Dunkelbraun",
    "punane": "Rot",
    "telliskivi": "Ziegelrot",
    "roheline": "Dunkelgrün",
    "laast": "Naturholz"
   },
   "frame": {
    "valge": "Weiß",
    "kreem": "Cremeweiß",
    "helehall": "Hellgrau",
    "tumehall": "Dunkelgrau",
    "must": "Schwarz",
    "pruun": "Braun"
   },
   "muntins": {
    "jah": "Mit Sprossen",
    "ei": "Ohne Sprossen"
   },
   "fascia": {
    "valge": "Weiß",
    "fassaad": "Wie die Fassade",
    "tume": "Dunkel"
   },
   "door": {
    "tamm": "Eiche",
    "pahkel": "Nussbaum",
    "must": "Schwarz",
    "grafiit": "Graphit",
    "valge": "Weiß",
    "punane": "Rot",
    "fassaad": "Wie die Fassade"
   },
   "garage": {
    "fassaad": "Wie die Fassade",
    "valge": "Weiß",
    "helehall": "Hellgrau",
    "grafiit": "Graphit",
    "must": "Schwarz",
    "tamm": "Eiche"
   },
   "deck": {
    "lehis": "Lärche",
    "kuldne": "Goldkiefer",
    "hallpuit": "Vergrautes Holz",
    "pahkel": "Nussbaum",
    "komposiit": "WPC Graphit"
   }
  },
  "houses": {
   "sade": "Nebel",
   "hobe": "Mond"
  },
  "texts": {
   "addons": "Zusatzleistungen",
   "onRequest": "Preis auf Anfrage",
   "vatIncl": "inkl. MwSt.",
   "vatExcl": "zzgl. MwSt.",
   "askOne": "+ Preis auf Anfrage: 1 Position",
   "askN": "+ Preis auf Anfrage: {n} Positionen",
   "priceTotal": "Gesamt",
   "priceNote": "Unverbindlicher Richtpreis. Das endgültige Angebot erstellt {maker}.",
   "demoInq": "Die Anfrage geht an die von Ihnen angegebene E-Mail-Adresse.",
   "arNo": "Dieses Smartphone unterstützt kein AR. Sie können das Haus aber in 3D ansehen.",
   "view3d": "In 3D ansehen",
   "tagline": "auf Ihrem Grundstück testen",
   "arButton": "Auf meinem Grundstück ansehen",
   "lock": "Originalgröße · 1:1",
   "qrTitle": "Dieses Haus auf Ihrem Grundstück testen",
   "qrSub": "Mit dem Handy scannen. Das Haus öffnet sich mit Ihrer Auswahl, in Originalgröße.",
   "arDist": "Abstand zur Hausfront in AR",
   "extras": "Extras",
   "areaA": "Bruttogrundfläche",
   "areaB": "Wohnfläche",
   "yourChoice": "Ihre Auswahl",
   "askQuote": "Angebot anfragen",
   "copyLink": "Link mit dieser Auswahl kopieren",
   "copied": "Kopiert ✓",
   "modelAlt": "3D-Modell des Hauses",
   "navPrev": "Vorheriges Haus",
   "navNext": "Nächstes Haus",
   "customColour": "Eigener Farbcode",
   "ownTone": "eigene Farbe",
   "houseRow": "Haus",
   "withGarage": ", mit Garage",
   "none": "keine",
   "mood": "Licht",
   "moods": [
    "Tag",
    "Abend"
   ],
   "choose": "Bitte wählen…",
   "fName": "Name",
   "fEmail": "E-Mail",
   "fPhone": "Telefon (optional)",
   "fPlot": "Lage des Grundstücks",
   "fPlotPh": "Adresse oder Flurstücksnummer",
   "fStage": "Ausbaustufe",
   "fWhen": "Wann möchten Sie bauen?",
   "fPhotos": "Fotos vom Grundstück",
   "fAddPhotos": "+ Fotos hinzufügen",
   "fInfo": "Sonstiges",
   "fInfoPh": "z. B. Sauna, größere Terrasse …",
   "stages": [
    "Bausatzhaus",
    "Ausbauhaus",
    "Schlüsselfertig",
    "Noch offen"
   ],
   "timings": [
    "Innerhalb von 6 Monaten",
    "In 6–12 Monaten",
    "In 1–2 Jahren",
    "Ich informiere mich nur"
   ],
   "sent": "Vielen Dank! Wir melden uns in Kürze.",
   "sending": "Wird gesendet…",
   "sentBtn": "Gesendet ✓",
   "sendFail": "Senden fehlgeschlagen. Bitte versuchen Sie es erneut.",
   "sendFailNet": "Senden fehlgeschlagen. Bitte prüfen Sie Ihre Verbindung.",
   "inqNote": "Testen Sie es – Anfragen von dieser Seite gehen an {email}",
   "madeWith": "Erstellt mit Try a House",
   "planTab": "Grundriss",
   "floorN": "{n}. Geschoss",
   "floorGround": "Erdgeschoss",
   "floorUpper": "Obergeschoss",
   "floorBasement": "Keller"
  }
 }
};
