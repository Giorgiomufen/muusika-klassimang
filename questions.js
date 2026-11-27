// Content: worksheets "Arengusuunad 20. saj I poolel USA-s, Euroopas, Venemaal" (3 pages) + eKool homework.
// Kinds: mc {q,o:[correct,...],e}, tf {q,a,e}, pic {p:picKey,o:[correct,...]}, ear {a:audioKey,o:[correct,...]}
const TF = ["Õige", "Vale"]

const PIECES = {
  rhapsody: "Gershwin – „Rhapsody in Blue“",
  plenty: "Gershwin – „I Got Plenty o' Nuttin'“ („Porgy ja Bess“)",
  rhythm: "Gershwin – „I Got Rhythm“ („Ameeriklane Pariisis“)",
  barbaro: "Bartók – „Allegro barbaro“",
  mandarin: "Bartók – „Võlumandariin“",
  fortuna: "Orff – „O Fortuna“ („Carmina Burana“)",
  britten: "Britten – „Teejuht noortele orkestri juurde“",
  classical: "Prokofjev – Sümfoonia nr 1 „Klassikaline“",
  knights: "Prokofjev – „Romeo ja Julia“ (Montecchid ja Capuletid)",
  petja: "Prokofjev – „Petja ja hunt“",
  waltz: "Šostakovitš – Valss nr 2",
}
const PIECE_NAMES = PIECES
const COMPOSER = { rhapsody: "g", plenty: "g", rhythm: "g", barbaro: "b", mandarin: "b", fortuna: "o", britten: "br", classical: "p", knights: "p", petja: "p", waltz: "s" }

// listening questions: correct + 3 distractors, one from the same composer when possible
function earQs() {
  const keys = Object.keys(PIECES)
  return keys.map((k) => {
    const same = keys.filter((x) => x !== k && COMPOSER[x] === COMPOSER[k])
    const other = keys.filter((x) => x !== k && COMPOSER[x] !== COMPOSER[k])
    const pickN = (a, n) => a.slice().sort(() => Math.random() - 0.5).slice(0, n)
    const d = [...pickN(same, 1), ...pickN(other, 3)].slice(0, 3)
    return { k: "ear", a: k, q: "Mis teos see on?", o: [PIECES[k], ...d.map((x) => PIECES[x])], e: "" }
  })
}

const NAMES = ["George Gershwin", "Béla Bartók", "Carl Orff", "Benjamin Britten", "Sergei Prokofjev", "Dmitri Šostakovitš"]
const PICK = { gershwin: 0, bartok: 1, orff: 2, britten: 3, prokofjev: 4, sostakovits: 5 }
function picQs() {
  return Object.entries(PICK).map(([p, i]) => {
    const others = NAMES.filter((_, j) => j !== i).sort(() => Math.random() - 0.5).slice(0, 3)
    return { k: "pic", p, q: "Kes on pildil?", o: [NAMES[i], ...others], e: "" }
  })
}

const TEXT = [
  // USA, jazz
  { k: "mc", q: "Mis tõusis 20. saj alguses Ameerika muusikas esiplaanile?", o: ["Jazz", "Ooper", "Gregooriuse laul", "Polka"], e: "Jazz võeti kiiresti omaks ka üle maailma." },
  { k: "mc", q: "Tänu millisele uuele tööstusharule levis jazz kiiresti üle maailma?", o: ["Heliplaaditööstus", "Filmitööstus", "Raudteetööstus", "Raamatutrükk"], e: "Heliplaadid viisid muusika igasse koju." },
  { k: "mc", q: "Mis muusika valitses 1930. aastatel tantsu- ja bigbändide repertuaari?", o: ["Sving", "Rock'n'roll", "Disko", "Hiphop"], e: "1930. a: sving; 1950. a alates rütmibluusist tulenev rock'n'roll jne." },
  { k: "mc", q: "Kes ütles: „Elu on paljuski nagu jazz: selle parim osa on improvisatsioon“?", o: ["George Gershwin", "Irving Berlin", "Carl Orff", "Béla Bartók"], e: "Töölehe moto." },
  { k: "mc", q: "Mida ühendab sümfooniline jazz?", o: ["Jazzi ja sümfoonilise (klassikalise) muusika", "Rahvamuusika ja kirikumuusika", "Ooperi ja balleti", "Rocki ja elektroonika"], e: "Jazzi rütmid ja harmoonia + sümfooniaorkester." },
  { k: "mc", q: "Millal elas George Gershwin?", o: ["1898–1937", "1881–1945", "1895–1982", "1906–1975"], e: "Suri vaid 38-aastaselt ajukasvajasse." },
  { k: "mc", q: "Mis koosseisule on kirjutatud „Rhapsody in Blue“?", o: ["Klaver ja sümfooniaorkester", "Viiul ja klaver", "Koor ja orel", "Keelpillikvartett"], e: "1924; algab kuulsa klarneti glissandoga." },
  { k: "mc", q: "Milline teos algab kuulsa klarneti glissandoga?", o: ["„Rhapsody in Blue“", "„Allegro barbaro“", "„O Fortuna“", "Valss nr 2"], e: "Gershwin, 1924." },
  { k: "mc", q: "Mis žanris on „Porgy ja Bess“?", o: ["Ooper", "Ballett", "Sümfoonia", "Kantaat"], e: "Gershwini ooper (1935), sealt laul „I Got Plenty o' Nuttin'“." },
  { k: "mc", q: "Miks on „Porgy ja Bessil“ Ameerika muusikaajaloos eriline koht?", o: ["Esimene suur ooper mustanahaliste elust, mustanahaliste lauljatega", "Esimene ooper, mis kirjutati inglise keeles", "Esimene ooper, mida mängiti raadios", "Esimene ooper ilma orkestrita"], e: "„Ameerika rahvaooper“: afroameeriklaste elu, jazzi ja spirituaalide mõjud." },
  { k: "mc", q: "Millisest muusikafilmist on laul „I Got Rhythm“ (Gene Kelly)?", o: ["„Ameeriklane Pariisis“", "„Porgy ja Bess“", "„Romeo ja Julia“", "„Carmina Burana“"], e: "Film 1951, inspireeritud Gershwini sümfoonilisest poeemist." },
  { k: "mc", q: "Mis on „Ameeriklane Pariisis“ algselt Gershwinilt?", o: ["Jazzimõjutustega sümfooniline poeem", "Ooper kolmes vaatuses", "Klaverisonaat", "Missa"], e: "1928; hiljem sai nimest muusikafilm (1951)." },
  { k: "mc", q: "Kelle looming oli Gershwinile eeskujuks?", o: ["Irving Berlin", "Henry Purcell", "Zoltán Kodály", "Carl Orff"], e: "Kergema rahvaliku muusika rajaja." },
  { k: "mc", q: "Mis on Irving Berlini tuntud teos?", o: ["„White Christmas“", "„Rhapsody in Blue“", "„Summertime“", "„Bolero“"], e: "Ka „God Bless America“, „Alexander's Ragtime Band“." },
  { k: "tf", q: "Gershwinit ja Irving Berlinit ühendas see, et mõlemad olid Ameerika immigrantide pere lapsed ja kirjutasid populaarseid laule.", a: true, e: "Mõlemad juudi immigrantide taustaga, Tin Pan Alley laulukirjutajad." },
  // Bartók, Kodály
  { k: "mc", q: "Mida ühendasid Euroopas Béla Bartók ja Zoltán Kodály?", o: ["Rahvamuusika kunstmuusikaga", "Jazzi ooperiga", "Kirikumuusika balletiga", "Elektroonika orkestriga"], e: "Kogusid ungari rahvalaule ja kasutasid neid oma teostes." },
  { k: "mc", q: "Mis rahvusest oli Béla Bartók?", o: ["Ungarlane", "Sakslane", "Venelane", "Inglane"], e: "1881–1945." },
  { k: "mc", q: "Kes töötas välja muusikaõpetuse süsteemi JO-LE-MI, mida kasutatakse ka Eesti koolides?", o: ["Zoltán Kodály", "Béla Bartók", "Carl Orff", "Benjamin Britten"], e: "Kodály meetod (relatiivne solmisatsioon)." },
  { k: "mc", q: "Mis žanris on Bartóki „Allegro barbaro“?", o: ["Klaveripala", "Ooper", "Koorilaul", "Sümfoonia"], e: "Löövad, rütmikad, „barbaarsed“ akordid." },
  { k: "mc", q: "Mis žanris on Bartóki „Võlumandariin“?", o: ["Pantomiim-ballett", "Ooper", "Klaverikontsert", "Kantaat"], e: "Pantomiim-ballett, 1918–1919." },
  { k: "mc", q: "Mis riigis ja linnas toimub Bartóki nimeline koorikonkurss?", o: ["Ungari, Debrecen", "Austria, Viin", "Ungari, Szeged", "Saksamaa, München"], e: "Eesti koorid käivad seal sageli võistlemas." },
  { k: "tf", q: "Bartók elas oma elu lõpus USA-s.", a: true, e: "Emigreerus 1940, suri New Yorgis 1945." },
  // Orff
  { k: "mc", q: "Mis rahvusest oli Carl Orff?", o: ["Sakslane", "Ungarlane", "Inglane", "Venelane"], e: "1895–1982, München." },
  { k: "mc", q: "Mis žanris on „Carmina Burana“?", o: ["Lavakantaat", "Ooper", "Ballett", "Sümfoonia"], e: "Orff, 1937." },
  { k: "mc", q: "Mis on „Carmina Burana“ aluseks?", o: ["Keskaegsed luuletused kloostri käsikirjast", "Shakespeare'i näidend", "Vene muinasjutt", "Piibli psalmid"], e: "13. saj käsikiri Benediktbeuerni kloostrist (ladina ja keskaja saksa keeles)." },
  { k: "mc", q: "Mis on „O Fortuna“ teema?", o: ["Saatus (õnneratas)", "Kevad ja armastus", "Sõda ja võit", "Meri ja torm"], e: "„Oo, saatus“, avab ja lõpetab teose." },
  { k: "tf", q: "„Carmina Burana“ teemad on saatus, kevad, kõrts ja armastus.", a: true, e: "Neli teemaplokki." },
  { k: "mc", q: "Mille poolest on Orff tähtis ka koolimuusikas?", o: ["Orffi pillid ja laste muusikaõpetuse süsteem", "JO-LE-MI süsteem", "Klaveriõpikud algajatele", "Kooride laulupeod"], e: "Orff-Schulwerk: ksülofonid, metallofonid, rütmipillid." },
  // Britten
  { k: "mc", q: "Mis rahvusest oli Benjamin Britten?", o: ["Inglane", "Ameeriklane", "Sakslane", "Ungarlane"], e: "1913–1976." },
  { k: "mc", q: "Kelle teemale on kirjutatud Britteni „Teejuht noortele orkestri juurde“?", o: ["Henry Purcelli", "Johann Sebastian Bachi", "Joseph Haydni", "Irving Berlini"], e: "„Variatsioonid ja fuuga Purcelli teemale“." },
  { k: "mc", q: "Mis on Britteni „Teejuhi noortele orkestri juurde“ eesmärk?", o: ["Tutvustada orkestri pille ja pillirühmi", "Jutustada muinasjuttu", "Kujutada sõda", "Saata tummfilmi"], e: "Iga variatsioon näitab eri pilli; lõpus fuuga." },
  { k: "mc", q: "Kes oli Henry Purcell?", o: ["Inglise barokkhelilooja", "Saksa romantik", "Vene dirigent", "Ameerika jazzpianist"], e: "1659–1695; Brittenit peeti suurimaks inglise heliloojaks pärast Purcelli." },
  { k: "mc", q: "Millega lõpeb Britteni „Teejuht“ pärast variatsioone?", o: ["Fuuga", "Valss", "Marss", "Aaria"], e: "Variatsioonid ja fuuga." },
  // Prokofjev
  { k: "mc", q: "Millal elas Sergei Prokofjev?", o: ["1891–1953", "1906–1975", "1898–1937", "1913–1976"], e: "Suri samal päeval kui Stalin (5.03.1953)." },
  { k: "mc", q: "Keda jäljendab Prokofjev Sümfoonias nr 1 „Klassikaline“?", o: ["Joseph Haydni", "Richard Wagneri", "George Gershwini", "Johann Straussi"], e: "Kirjutatud „nagu Haydn oleks kirjutanud tänapäeval“ (1917)." },
  { k: "mc", q: "Mis žanris on Prokofjevi „Romeo ja Julia“?", o: ["Ballett", "Ooper", "Sümfoonia", "Kantaat"], e: "Kuulus osa: Montecchid ja Capuletid (Rüütlite tants)." },
  { k: "mc", q: "Mis on „Petja ja hunt“?", o: ["Sümfooniline muinasjutt orkestrile", "Ooper lastele", "Ballett kahes vaatuses", "Klaveritsükkel"], e: "1936, Moskva Laste Keskteatri tellimusel." },
  { k: "mc", q: "Mis aastal kirjutas Prokofjev „Petja ja hundi“?", o: ["1936", "1917", "1945", "1924"], e: "Kui ta naasis USA-st kodumaale." },
  { k: "mc", q: "Kelle tellimusel kirjutati „Petja ja hunt“?", o: ["Moskva Laste Keskteatri", "Bolšoi teatri", "Nõukogude armee", "Leningradi raadio"], e: "Eesmärk: tutvustada lastele orkestri pille." },
  { k: "mc", q: "Milline teine 20. saj helilooja kirjutas klaverikontserdi ainult vasakule käele?", o: ["Maurice Ravel", "Carl Orff", "George Gershwin", "Béla Bartók"], e: "Paul Wittgensteinile, kes kaotas I maailmasõjas parema käe." },
  { k: "mc", q: "Miks kirjutati klaverikontserdid ainult vasakule käele?", o: ["Pianist Paul Wittgenstein kaotas sõjas parema käe", "Helilooja ise oli vasakukäeline", "Konkursi reegel nõudis seda", "Paremat kätt kasutati dirigeerimiseks"], e: "Tellisid nii Ravel kui ka Prokofjev." },
  { k: "mc", q: "Milline neist on veel Shakespeare'i põhjal kirjutatud?", o: ["Tšaikovski avamäng-fantaasia „Romeo ja Julia“", "Orffi „Carmina Burana“", "Gershwini „Rhapsody in Blue“", "Bartóki „Allegro barbaro“"], e: "Ka Verdi „Otello“, Mendelssohni „Suveöö unenägu“, Bernsteini „West Side Story“." },
  { k: "mc", q: "Bernsteini „West Side Story“ (1957) põhineb millisel Shakespeare'i teosel?", o: ["„Romeo ja Julia“", "„Hamlet“", "„Macbeth“", "„Othello“"], e: "Muusikal." },
  // Petja ja hunt: tegelased ja pillid
  { k: "mc", q: "„Petja ja hunt“: milline pill on Petja?", o: ["Keelpillid", "Flööt", "Fagott", "Metsasarved"], e: "Petja = keelpillikvartett." },
  { k: "mc", q: "„Petja ja hunt“: milline pill on lind?", o: ["Flööt", "Oboe", "Klarnet", "Viiul"], e: "Kõrge, kiire ja lendlev." },
  { k: "mc", q: "„Petja ja hunt“: milline pill on part?", o: ["Oboe", "Flööt", "Fagott", "Trompet"], e: "Kraaksuv, kõikuv viis." },
  { k: "mc", q: "„Petja ja hunt“: milline pill on kass?", o: ["Klarnet", "Oboe", "Flööt", "Tuuba"], e: "Hiilib madalas registris, staccato." },
  { k: "mc", q: "„Petja ja hunt“: milline pill on vanaisa?", o: ["Fagott", "Kontrabass", "Klarnet", "Metsasarv"], e: "Madal, torisev." },
  { k: "mc", q: "„Petja ja hunt“: milline pill on hunt?", o: ["Kolm metsasarve", "Fagott", "Timpanid", "Trompet"], e: "Tume, ähvardav akord." },
  { k: "mc", q: "„Petja ja hunt“: mis pillid on jahimehed ja nende püssipaugud?", o: ["Puupuhkpillid; paugud timpanid ja suur trummel", "Keelpillid; paugud taldrikud", "Metsasarved; paugud klaver", "Harf; paugud kolmnurk"], e: "Jahimeeste marss + timpanid." },
  // Šostakovitš, Venemaa
  { k: "mc", q: "Millal elas Dmitri Šostakovitš?", o: ["1906–1975", "1891–1953", "1913–1976", "1895–1982"], e: "Vene/Nõukogude helilooja." },
  { k: "mc", q: "Milliste vahenditega väljendas Šostakovitš suhtumist totalitarismi?", o: ["Iroonia, sarkasm, groteskne paroodia", "Ainult rõõmsad marsid", "Kirikulaulud", "Jazzi improvisatsioon"], e: "Varjatud tähendused, mehaanilised marsid, grotesk." },
  { k: "mc", q: "Mis taktimõõdus on Šostakovitši Valss nr 2?", o: ["3/4", "2/4", "4/4", "6/8"], e: "Valss = kolmeosaline taktimõõt; melanhoolne, saksofoni viis." },
  { k: "mc", q: "Mis juhtus vene muusikakultuuriga pärast 1917. a revolutsiooni?", o: ["Muusika pidi teenima kommunistlikku propagandat", "Riik toetas lääne jazzi", "Kõik heliloojad said vabalt reisida", "Kirikumuusika muutus populaarseks"], e: "„Kunst kuulub rahvale!“ (Lenin)." },
  { k: "mc", q: "Kelle loosung oli „Kunst kuulub rahvale!“?", o: ["V. I. Lenin", "J. Stalin", "D. Šostakovitš", "S. Prokofjev"], e: "Kõik kunstid pidid teenima riiki." },
  { k: "mc", q: "Mis juhtus heliloojaga, kes ei läinud valitseva ideoloogiaga kaasa?", o: ["Ta tembeldati rahvavaenlaseks", "Ta sai riikliku preemia", "Ta saadeti õppima Pariisi", "Ta pidi kirjutama jazzi"], e: "Tema teoseid ei tohtinud esitada." },
  { k: "tf", q: "Nõukogude Venemaal olid Lääne-Euroopa ja Ameerika uued muusikastiilid keelatud.", a: true, e: "Massikultuur levis loeng-kontsertide kaudu tehastes ja väeosades." },
  { k: "tf", q: "Pärast 1917. a revolutsiooni arenes vene muusika tihedas koostöös muu maailmaga.", a: false, e: "Areng oli pool sajandit muust maailmast isoleeritud." },
  { k: "mc", q: "Kellele kirjutasid paljud Nõukogude heliloojad oode (kiidulaule)?", o: ["Leninile, Stalinile ja parteile", "Tsaarile ja kirikule", "Ameerika presidendile", "Rahvusooperile"], e: "Patriootilise sõnumiga massilaulud." },
  // match-style as mc
  { k: "mc", q: "Kes on „Allegro barbaro“ autor?", o: ["Béla Bartók", "Carl Orff", "Sergei Prokofjev", "George Gershwin"], e: "Ungari helilooja, klaveripala." },
  { k: "mc", q: "Kes on „Carmina Burana“ autor?", o: ["Carl Orff", "Benjamin Britten", "Béla Bartók", "Dmitri Šostakovitš"], e: "Lavakantaat, 1937." },
  { k: "mc", q: "Kes on Valss nr 2 autor?", o: ["Dmitri Šostakovitš", "Sergei Prokofjev", "George Gershwin", "Carl Orff"], e: "" },
  { k: "mc", q: "Kes on „Teejuhi noortele orkestri juurde“ autor?", o: ["Benjamin Britten", "Sergei Prokofjev", "Henry Purcell", "Carl Orff"], e: "Purcelli teemale." },
  { k: "mc", q: "Mis rahvusest oli Dmitri Šostakovitš?", o: ["Venelane", "Ungarlane", "Sakslane", "Inglane"], e: "" },
  { k: "mc", q: "Mis rahvusest oli George Gershwin?", o: ["Ameeriklane", "Inglane", "Prantslane", "Venelane"], e: "Brooklyn, New York." },
]

function buildPool() {
  return [...TEXT, ...picQs(), ...earQs(), ...picQs(), ...earQs()]
}
