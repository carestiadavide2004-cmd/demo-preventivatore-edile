# Decisioni prese — Progetto 3 · Preventivatore per imprese edili (Squadra & Livella)

## Nome
- Candidati: **Filo a Piombo**, **Squadra e Livella**, **Cantiere Gentile**.
- Ricerca web: "Filo a Piombo" esiste già in Abruzzo (Costruzioni e Restauri Filo a Piombo Srl, Teramo) → scartato. "Squadra e Livella" e "Cantiere Gentile": nessuna impresa trovata a Pescara o in Abruzzo.
- Scelto **Squadra & Livella**: la squadra (l'attrezzo e il gruppo di lavoro, un solo referente) e la livella (precisione). "Cantiere Gentile" scartato perché Gentile è un cognome diffuso in zona e potrebbe confondersi con imprese vere.

## Foto
- Le coppie prima/dopo non sono lo stesso ambiente (su Pexels non esistono coppie vere): sono scelte con inquadrature simili e hanno sempre l'etichetta "Immagini dimostrative", come chiede il brief.
- Scartate le foto di cantieri con pareti in legno (tipiche delle case americane): in zona si costruisce in muratura.

## Il calcolo della stima (js/calcolo.js, prezzi in config.js)
Tutti i prezzi sono **valori di esempio** (IVA esclusa, materiali e posa compresi, livello di finitura "Medio").

### La formula
1. **Ogni lavoro**: `costo = formula del lavoro × fattore della finitura`, ma **mai meno del minimo** del lavoro.
   - Bagno: `3.800 + 650 × m²` (+ 900 se si spostano i sanitari, + 350 se vasca) · minimo 4.500
   - Cucina: `1.300 × metri lineari` (+ 1.800 se si rifanno gli impianti) · minimo 3.000
   - Pavimenti: `m² × prezzo del tipo` (gres 60, parquet 90, resina 120) · minimo 900
   - Imbiancatura: `m² × (10 + 3,50 se anche i soffitti)` oppure `stanze × (300 + 90 se anche i soffitti)` · minimo 450
   - Impianto elettrico: `60 × m²` oppure `85 × punti luce e prese` · minimo 1.200
   - Impianto idraulico: `2.600 × bagni + 1.300 se anche la cucina` · minimo 1.000. **Niente doppioni**: se è scelto anche "Bagno completo", un bagno è già compreso lì; se è scelta la "Cucina" con gli impianti, la cucina è già compresa lì (se resta zero, la riga dice "già compreso" e vale 0).
   - Infissi: `750 × finestre + 1.100 × porte-finestre` · minimo 700
   - Cartongesso: `48 × m²` · minimo 600
   - Ristrutturazione completa: `520 × m² + 5.000 × bagni` · minimo 25.000 (esclude gli altri lavori, che sono compresi)
2. **Finitura**: Base × 0,85 · Medio × 1 · Premium × 1,35 (si applica solo ai lavori, non agli extra).
3. **Extra** (non moltiplicati dalla finitura): smaltimento macerie = 6% del totale dei lavori, minimo 400 · progettazione e pratiche 1.600 · arredo bagno 1.100 a bagno (i bagni dei lavori scelti, almeno 1) · condizionatori 950 l'uno · pulizia finale 350.
4. **Totale** = lavori + extra (× coefficiente del tipo di immobile, che nella demo vale 1 per tutti: il tipo serve all'impresa come informazione).
5. **Fascia** = totale − 15% arrotondato **per difetto** alle centinaia, totale + 15% arrotondato **per eccesso** alle centinaia. La stessa regola vale per la fascia di ogni singola voce del dettaglio.
6. **Durata indicativa**: giorni lavorativi di ogni lavoro (bagno `8 + 0,8 × m²`, +2 se si spostano i sanitari; imbiancatura `1 + m² / 35`; le altre formule sono scritte in config.js accanto a ogni lavoro). Il lavoro più lungo conta per intero, gli altri al 60% perché in parte si sovrappongono. Sotto i 5 giorni si mostra in giorni, altrimenti in settimane (5 giorni = 1 settimana): da "valore arrotondato" a "+30% arrotondato per eccesso".

### Esempio fatto a mano (è anche il controllo automatico)
**Bagno 6 m², finitura Medio + imbiancatura 80 m² + smaltimento delle macerie.**
Per le domande non indicate valgono le risposte già proposte: sanitari al loro posto, doccia, soffitti compresi.

| Voce | Conto | Costo |
|---|---|---|
| Bagno | 3.800 + 650 × 6 = 3.800 + 3.900 = 7.700 × 1 (Medio) — sopra il minimo di 4.500 | 7.700,00 € |
| Imbiancatura | 80 × (10 + 3,50) = 80 × 13,50 = 1.080 × 1 (Medio) — sopra il minimo di 450 | 1.080,00 € |
| Totale lavori | 7.700 + 1.080 | 8.780,00 € |
| Smaltimento | 6% di 8.780 = 526,80 — sopra il minimo di 400 | 526,80 € |
| **Totale** | 8.780 + 526,80 | **9.306,80 €** |

- Minimo: 9.306,80 × 0,85 = 7.910,78 → per difetto alle centinaia = **7.900 €**
- Massimo: 9.306,80 × 1,15 = 10.702,82 → per eccesso alle centinaia = **10.800 €**
- **Risultato: da 7.900 € a 10.800 €.**
- Durata: bagno 8 + 0,8 × 6 = 12,8 giorni; imbiancatura 1 + 80 / 35 = 3,29 giorni → 12,8 + 0,6 × 3,29 = 14,77 giorni = 2,95 settimane → **3–4 settimane**.

### Perché così
- Prezzi "a corpo" per bagno e cucina (una parte fissa + al m² o al metro) perché un bagno piccolo costa comunque molto (sanitari, impianti, demolizione): è come ragionano le imprese vere.
- Fascia ±15% e arrotondamento "verso l'esterno": la stima non promette mai meno di quanto è stato calcolato.
- Niente IVA nel calcolo e niente bonus, detrazioni o agevolazioni da nessuna parte (come chiede il brief). La pagina dice che il prezzo definitivo arriva dopo il sopralluogo gratuito.

## Regole in conflitto (brief della notte contro regole generali)
- Credito dell'autore: le regole generali chiedono "Sito realizzato da…", il brief lo vieta. Vince il brief: nessun credito.
- GSAP da cdnjs: il brief vieta richieste esterne al caricamento. Animazioni scritte a mano (IntersectionObserver e Web Animations), solo transform, opacity e clip-path, con prefers-reduced-motion rispettato.
- Foto: le regole generali dicono due misure, il brief 640/1280/1920. Vince il brief: tre misure.

## Home
- Telefono: foto in alto e testo sotto, così il titolo non copre mai l'ambiente. Computer: testo a sinistra e foto a destra.
- La barra fissa del telefono compare dopo i pulsanti dell'apertura. Lo spazio per la barra sta dentro il footer: sotto la barra si vede il fondo scuro, non una striscia chiara.
- Niente social: l'impresa di fantasia non ha profili (config.social vuoto).

## Preventivatore
- I link dei servizi (preventivo.html?lavori=bagno) iniziano una stima nuova con quel lavoro già scelto, ma tengono nome e telefono se erano già scritti.
- Livello Medio già scelto e segnato "Consigliato" (è il più comune).
- Il tipo di immobile non cambia il prezzo (coefficiente 1 in config.js): serve all'impresa come informazione. Si può cambiare in config.
- Sul telefono, mentre si scrive in un campo, la barra Avanti/Indietro si nasconde (con la tastiera aperta coprirebbe il campo). Il tasto Invio della tastiera passa al campo successivo e sull'ultimo va avanti.
- Sul risultato la barra in basso diventa "Invia la richiesta su WhatsApp" e compare solo quando il pulsante grande non si vede.
- Prezzi IVA esclusa, scritto accanto alla stima e nel messaggio (config.notaIva). Nessuna aliquota agevolata, bonus o detrazione.

## Lavori
- Il filtro resta nell'indirizzo (lavori.html?tipo=bagni): ricaricando o condividendo il link si vede lo stesso filtro.
- Foto a tutto schermo: frecce e contatore sotto la foto, non sopra, così la foto non è mai coperta. Scorrere col dito cambia lavoro, toccare la foto passa da prima a dopo, dopo l'ultimo lavoro si torna al primo.

## Privacy e pagine tecniche
- Conservazione scritta nella privacy: al massimo 12 mesi per le richieste che non diventano un lavoro, 10 anni per i documenti dei lavori (obblighi fiscali). Da confermare con l'impresa vera.
- Nessun cookie, quindi nessun banner. Il preventivatore usa solo localStorage, necessario al servizio richiesto.
- 404.html usa base href "/demo-preventivatore-edile/" perché GitHub Pages la mostra a qualsiasi indirizzo sbagliato.

## Numero di telefono e WhatsApp (aggiornamento)
- Telefono e WhatsApp usano il numero vero 324 080 6426 (config.js: `telefono`, `telefonoLink`, `whatsapp`) al posto dei numeri finti.

---

# Versione "lusso" (richiesta in BRIEF-LUSSO.md, 30/11/2026)

## Organizzazione
- La richiesta è salvata parola per parola in BRIEF-LUSSO.md. Il diario del lavoro è PROGRESSO.md **in questa cartella** (la richiesta dice di lavorare solo qui, quindi non tocco il PROGRESSO.md comune in "demo servizi").

## Caratteri
- Titoli: **Bodoni Moda** (Didone italiana, variabile con dimensione ottica): non è usato in nessun'altra demo (Fiammalenta usa Fraunces, Ottone usa Instrument Serif). Testi: **Jost**, della stessa fonderia, pulito e leggero. Tutti e due in fonts/ (licenza SIL OFL), sottoinsieme latino.

## Animazioni "livello alto"
- La skill per il livello 3 usa GSAP + ScrollTrigger + Lenis da CDN. Il brief vieta richieste esterne al caricamento, quindi **GSAP 3.15.1, ScrollTrigger e SplitText sono scaricati nel sito** (js/vendor/, licenza GSAP gratuita "Standard No Charge").
- **Niente Lenis**: lo scorrimento "morbido" sostituisce quello del telefono e le regole vietano lo scroll-jacking. Lo scorrimento resta nativo.
- GSAP si carica solo nella home e nella pagina Lavori; il preventivatore usa solo CSS e poche righe di JavaScript (è una pagina con moduli: deve essere leggerissima).

## Foto
- Rifatte quasi tutte, scelte tra decine di candidate guardandole una per una: interni con marmo, noce, travertino, luce calda. Scartate le cucine "americane", i soggiorni da agenzia immobiliare e i rendering finti.
- Apertura: la stessa casa fotografata in orizzontale (computer) e in verticale (telefono), così il taglio è sempre giusto.
- Le foto "prima" dei lavori restano quelle di prima (case vere da ristrutturare); le foto "dopo" sono nuove, tutte di pregio.
- Le foto dei servizi si mostrano al massimo a ~640px di larghezza, quindi usano le misure 640 e 1280.

## Preventivatore "cantiere animato" (30/11/2026)
- Le scene sono SVG isometriche scritte nel codice (js/cantiere.js): niente immagini, nitide a ogni misura, leggere. Si animano solo transform, opacità e il tratto dei tubi (stroke-dashoffset). I materiali cambiano con variabili CSS (Base bianchi, Medio legno chiaro e grigi, Premium marmo, ottone e LED) nel momento stesso della scelta, con un breve respiro della scena.
- Ogni passo ha la sua fase: 1 stato di partenza, 2 stanze scelte con i vecchi arredi, 3 demolizione e impianti (con polvere), 4 posa e finiture, 5 extra (condizionatore, arredo bagno, bagliore della pulizia), 6 linea del tempo (sopralluogo, inizio, consegna con la durata calcolata), 7 luci accese, risultato con la galleria.
- Con più lavori, il pannello ha le schede delle stanze; al passo 3 la scena segue la scheda di dettaglio che si sta guardando (o il campo toccato).
- Pavimenti e infissi non toccano le pareti: lì i muri restano puliti e cambia solo quello che si rifà. Per l'idraulico, a lavori finiti i tubi restano visibili "in trasparenza" per far capire il lavoro.
- Al passo 1 senza lavori scelti si vede una stanza vecchia generica ("La tua casa").
- Telefono: fascia scura fissa sotto la testata (31% dello schermo), si riduce a una striscia di 52px con un tocco (la scelta resta per la sessione) e si nasconde mentre si scrive, come la barra in basso. Nel risultato la fascia sparisce: le stanze finite sono nella galleria. Computer: pannello scuro a destra, fisso, a tutta altezza; la barra con Indietro/Avanti copre solo la colonna delle domande.
- Testata del preventivatore scura e sempre ferma (data-testata-fissa), cursore personalizzato spento (data-senza-cursore): è un modulo.
- Sopralluogo: facoltativo, nei 14 giorni di apertura dopo oggi; esclusi domeniche, festivi nazionali (in config.js) e Pasquetta (calcolata); il sabato solo mattina perché lo studio chiude alle 12:30. Il giorno scelto entra subito nel messaggio WhatsApp ("Sopralluogo richiesto: mercoledì 2 dicembre, pomeriggio"); se il giorno salvato è passato, la scelta si azzera.
- Riepilogo PDF: si stampa dal browser con un CSS da documento (logo, contatti, data, cifra, voci, risposte, sopralluogo, avviso "stima indicativa", dati legali). Le illustrazioni nel PDF sono di giorno (senza la sera) per non sprecare inchiostro.
- Testi delle finiture riscritti per coincidere con le scene; prezzi e calcolo non toccati.

## Pulizia file (30/11/2026)
- Tolti solo file verificati come non usati (cercati in tutti gli HTML, CSS, JS e config.js): i vecchi loghi in SVG (ora il logo è testo in Bodoni), il carattere Archivo della versione precedente, la vecchia foto d'apertura cucina-living e la foto studio/scala mai usata. Le immagini casa/stato-* restano: le usa js/casa.js.

## Lavori, privacy e 404 (30/11/2026)
- Testi dei 6 lavori riscritti per coincidere con le foto "dopo" nuove (marmo grigio, isola in marmo, terracotta, spina di pesce, luci a binario, attico): i titoli compaiono anche nella home.
- Lavori: griglia editoriale alternata (foto a sinistra, poi a destra), filtri a testo con il numero; dalla home "lavori.html#id" porta dritti al lavoro, segnato con "il lavoro che hai scelto". Le foto a tutto schermo restano come prima (X grande, frecce, contatore, swipe, Esc, tocco per prima/dopo).
- Privacy e 404 senza animazioni allo scorrimento (pagine leggere). Privacy: aggiunto il giorno e la fascia del sopralluogo tra i dati; data di aggiornamento 30 novembre 2026 in config.js. 404 scura, "Questa stanza non esiste", con base del repository per funzionare a ogni profondità.

## Revisione da art director (30/11/2026)
- Primo giro: sul fondo chiaro la sezione scura che sta uscendo sparisce del tutto (prima restava al 10% e le foto sembravano sbiadite per errore); sul fondo scuro la sezione chiara resta in penombra al 10%, che è elegante. Un elemento con il focus da tastiera resta sempre visibile.
- Tablet in verticale (640–1023 px, alto almeno 860): in "Come lavoriamo" casa più grande e testi più ampi, senza il vuoto in basso.
- Computer: i fogli "Approvato" del passo Pratiche spostati verso la casa, staccati dal testo.
- Secondo giro: elenco dei comuni con il rombo solo tra due nomi sulla stessa riga (nessuna riga comincia o finisce con un separatore); apostrofi tipografici (’) nei testi visibili.
- Anteprima social e icone rifatte con i caratteri del sito: "&" in Bodoni corsivo color ottone su grafite.

## Pubblicazione (30/11/2026)
- I file di lavoro (BRIEF-LUSSO, DECISIONI, DIREZIONE, PROGRESSO) venivano pubblicati da GitHub Pages come pagine leggibili (per esempio /BRIEF-LUSSO.md). Aggiunto _config.yml che li esclude dal sito: restano nel repository per riprendere il lavoro. I crediti delle foto (credits.md) restano pubblici.

# Versione "imprese" (richiesta in BRIEF-IMPRESE.md, 2/12/2026)
La versione precedente resta nel tag git `versione-lusso`.

## Stile
- Caratteri: Bodoni sostituito da **Besley** (grazie robuste, da insegna e da costruzione), testi in **Hanken Grotesk**. Nessuna altra demo li usa.
- Accento: l'ottone è diventato **ocra**, il colore di terra, mattone e intonaco. Contrasti in DIREZIONE.md.
- Firma: la **linea di quota** del disegno tecnico accanto a ogni etichetta. Fondo nuovo "cemento" con grana leggera.

## Preventivatore: lavori nuovi
Prezzi di esempio, IVA esclusa, livello Medio. Poi valgono le regole di sempre: finitura × costo, mai sotto il minimo, fascia −15/+15% arrotondata.

| Lavoro | Formula | Minimo | Giorni lavorativi |
|---|---|---|---|
| Facciata, solo intonaco e tinta | 58 × m² | 4.500 | 6 + m²/18 |
| Facciata, cappotto termico | 118 × m² | 4.500 | 8 + m²/12 |
| Intonaco civile / rasatura / decorativa | (24 / 15 / 42, +7 se esterno) × m² | 800 | 2 + m² / (30 / 40 / 16) |
| Tetto, manto | 95 × m² | 4.000 | 5 + m²/15 |
| Tetto completo con isolamento | 210 × m² | 4.000 | 8 + m²/9 |
| Cartongesso pareti / controsoffitti / contropareti | (48 / 46 / 52) × m² | 600 | 1 + m²/12 |
| Cartongesso con veletta e LED | + 350 + 9 × m² | — | + 2 |
| Nuova costruzione | nessun prezzo | — | — |

- Perché: sono cifre medie, plausibili per l'Abruzzo, da sostituire con quelle dell'impresa in config.js. Il ponteggio è già dentro la facciata (lo chiede il brief) ed escluso negli intonaci esterni (scritto nella domanda). La finitura decorativa rende meno metri al giorno, quindi dura di più. Il minimo serve per i lavori piccoli: ponteggio e trasporto costano comunque.
- Le pareti divisorie di cartongesso tengono il prezzo di prima (48).
- **Nuova costruzione**: 5 passi invece di 7 (si saltano Finiture ed Extra, che servono solo al prezzo). Alla fine: spiegazione, sopralluogo, WhatsApp. È un lavoro "esclusivo" come la casa intera: se lo scegli gli altri si disattivano con la scritta "Si valuta sul progetto".
- Ogni lavoro con `senzaPrezzo: true` in config.js funziona allo stesso modo.
- Scenario di controllo invariato: 7.900–10.800 €. Esempi: facciata 180 m² con cappotto + macerie = 19.100–25.900 €; controsoffitto 35 m² con LED = 1.900–2.700 €; tetto 120 m² manto = 9.600–13.200 €; intonaco civile 120 m² = 2.400–3.400 €.
- Scene nuove: facciata, tetto, casa nuova e intonaco esterno sono viste da fuori, su un pezzo di terreno, con lo stesso angolo delle stanze.
- `preventivo.html?esempio=bagno|facciata|cartongesso` apre il passo 3 con le risposte già messe (dati in config.js → esempi). Mancano solo nome e telefono.

## Testi
- Non si dice mai se il sopralluogo è gratuito o a pagamento.
- Nei lavori di esempio niente durate (sarebbero numeri inventati). Nel preventivo le durate restano: sono una stima calcolata.

## Foto
- La facciata "prima" mostra il ponteggio con le lastre di isolamento: serve a far vedere il cappotto.
- L'operaio nella fascia di per-imprese ha mascherina e caschetto: il viso non si riconosce.
- Le foto delle finiture (tre bagni) restano: mostrano lo stesso ambiente a tre livelli. I testi valgono per tutti i lavori.
- Tolti 57 file del vecchio stile dopo averne controllato l'uso in HTML, CSS, JS e config.js.

## Per le imprese
- Il messaggio di esempio e i prezzi dei tre esempi si calcolano da config.js: se cambia il listino cambiano da soli.
- Il codice QR si vede solo da computer e tablet: sul telefono non serve.
- `?v=3` su css, js, icone e favicon: al prossimo cambio si alza il numero.

## Nessun limite di zona (02/12/2026)
- Tolta la sezione "Zone servite". `zona` e `comuni` in config.js sono vuoti. Se `comuni` ha dei nomi, js/home.js ricrea la sezione (titolo in `testi.zoneTitolo`) e rinumera le altre: per questo resta il CSS dell'elenco.
- Con `comuni` vuoto, al passo 6 del preventivatore il comune si scrive a mano (il menù avrebbe avuto solo "Altro comune"). Calcoli invariati.
- Titoli e descrizioni proprie di Lavori, Preventivo, Per le imprese, Privacy e 404 lasciati: non nominavano zone e descrivono la loro pagina.
- og.jpg rifatta senza "Chieti e Pescara". Restano l'indirizzo segnaposto dell'ufficio e i paesi dei lavori ed esempi.
- 404: "non esiste" in ocra chiara, prima si leggeva male.

## Come lavoriamo: video al posto della casa 3D (03/12/2026)
- **Ricerca**: Pexels blocca le visite automatiche alle pagine di ricerca (controllo anti-robot). Non l'ho aggirato: clip trovate con un motore di ricerca e file scaricati dal server pubblico dei video. Le clip recenti non erano scaricabili così: la scelta è tra circa 100 clip più vecchie, viste in anteprima.
- **01 Sopralluogo** (7842372): drone su una casa antica in pietra, inquadrata da vicino. Paesaggio più nordico che abruzzese, verde abbassato. Scartate le case di legno americane.
- **02 Progetto** (4457865): mani con matita e righello su una planimetria.
- **03 Pratiche e permessi** (3584628): facciata grande coperta dal ponteggio, camera ferma e nuvole che scorrono. Il montaggio con operai era senza casco; l'escavatore da drone (13438918) mostrava il marchio CAT.
- **04 Cantiere** (10810481): drone su un cantiere basso in cemento con gru e parapetti. Operai lontani, non riconoscibili. Originale a 1280 px.
- **05 Consegna** (7578541): villa chiara con grandi vetrate e giardino, sole basso. La camera si avvicina, non gira intorno, e non c'è la piscina: le ville con piscina trovate avevano palme o erano lontane. Il piano alto ha un rivestimento rossastro.
- **Video del telefono quadrati (720×720)**: la cornice sul telefono è quasi quadrata, così restano nitidi e il soggetto è al centro.
- **7 secondi senza stacco**: la fine sfuma sull'inizio. Stesso trattamento di colore (meno saturo, più caldo). Nessun audio.
- **Aggancio**: la cornice e il testo restano fermi e i passi si danno il cambio, come con la casa. La clip cambia insieme al testo.
- **Un solo video alla volta**: la clip che esce si ferma durante la dissolvenza. Safari prende l'MP4, gli altri browser il WebM (più leggero). Con il risparmio dati attivo si vedono solo i poster.
- **Passo 04**: `fuoco: 'left'` in config.js tiene in vista la gru quando la cornice taglia i bordi.
- **Fluidità**: in Chromium, con la simulazione del telefono, la sezione va a 60 fotogrammi al secondo e scende a 30 costanti dopo il primo cambio di clip. Lo stesso accade in una pagina vuota con due soli video, senza il codice del sito: è il browser di prova. Nessun fotogramma oltre 50 ms nelle ultime prove (uno da 67 ms nella prima). Da guardare su un telefono vero.
- **CNAME**: nel progetto non c'è nessun file CNAME, quindi non c'era niente da toccare.
- Tolti js/casa.js e le 10 immagini di assets/img/casa, dopo averne controllato l'uso.

## Come lavoriamo: rendering Blender al posto dei video (04/12/2026)
- 5 rendering della stessa villa (stessa inquadratura) al posto delle 5 clip Pexels. WebP a 640/1280/1800 px, scelti dal browser con srcset.
- Cornice, aggancio e dissolvenza (0,6 s) invariati. L'immagine attiva fa uno zoom 1 → 1,06 in 8 s (Web Animations, solo transform), solo mentre la cornice è visibile; chi esce resta fermo, chi viene nascosto riparte da 1.
- Punto di zoom e inquadratura sul 45% orizzontale: la villa è un po' a sinistra del centro. Tolto `fuoco: 'left'` del passo 04.
- Credito CC BY 4.0 sotto la cornice (al posto della targhetta "Immagini dimostrative"). Sul telefono la cornice è 36 px più bassa per fargli posto.
- Tolti i 30 file di assets/video e il codice dei video (poster, play/pausa, scelta MP4/WebM).
