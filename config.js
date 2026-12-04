/* =========================================================================
   SQUADRA & LIVELLA — tutti i dati del sito in un solo file.
   Per un'impresa vera si cambia SOLO questo file: nomi, contatti, orari,
   comuni, servizi, lavori di esempio e soprattutto il LISTINO.
   ========================================================================= */
window.CONFIG = {

  /* ---------- L'impresa ---------- */
  impresa: {
    nome: 'Squadra & Livella',
    attivita: 'Impresa edile',
    zona: '',                            // vuota = nessun limite di zona
    indirizzo: 'Via Esempio 12, 65121 Pescara',
    telefono: '324 080 6426',
    telefonoLink: '+393240806426',
    whatsapp: '393240806426',            // per wa.me: 39 + numero, senza "+" e senza spazi
    email: 'info@esempio.it',
    urlSito: 'https://carestiadavide2004-cmd.github.io/demo-preventivatore-edile/',
    // La mappa si carica SOLO dopo il clic su "Mostra la mappa"
    mappaIframe: 'https://www.google.com/maps?q=Pescara&output=embed',
    mappaLink: 'https://www.google.com/maps/search/?api=1&query=Pescara'
  },

  /* ---------- Dati legali (segnaposto da sostituire) ---------- */
  legale: {
    ragioneSociale: 'Nome impresa S.r.l.',
    piva: '00000000000',
    sede: 'Sede legale di esempio, Pescara',
    emailPrivacy: 'privacy@esempio.it',
    aggiornamentoPrivacy: '2 dicembre 2026'
  },

  /* ---------- Orari dell'ufficio ----------
     Per ogni giorno (0 = domenica … 6 = sabato) una o più fasce [apertura, chiusura].
     Lista vuota = chiuso. */
  orari: {
    0: [],
    1: [['08:30', '13:00'], ['14:30', '18:30']],
    2: [['08:30', '13:00'], ['14:30', '18:30']],
    3: [['08:30', '13:00'], ['14:30', '18:30']],
    4: [['08:30', '13:00'], ['14:30', '18:30']],
    5: [['08:30', '13:00'], ['14:30', '18:30']],
    6: [['09:00', '12:30']]
  },

  /* ---------- Testi della home ---------- */
  testi: {
    heroEtichetta: 'Impresa edile',
    // tra *asterischi* la parola in corsivo
    heroTitolo: 'Dal primo mattone all’ultima *finitura*',
    heroSotto: 'Nuove costruzioni, ristrutturazioni, intonaci e cartongesso. Un solo referente, un preventivo chiaro, un cantiere in ordine.',
    // titolo della sezione con i comuni: si vede solo se "comuni" (più sotto) ha dei nomi
    zoneTitolo: 'Dove *lavoriamo*',
    // messaggio già scritto dei pulsanti "Scrivici su WhatsApp"
    messaggioWhatsApp: 'Buongiorno, vorrei informazioni per un lavoro edile.'
  },

  /* Come lavoriamo (5 passi): valgono per una casa nuova e per una ristrutturazione.
     foto = percorso senza misura: servono i file -640, -1280 e -1800 in .webp.
     fuoco = quale punto tenere in vista quando la cornice taglia i bordi (facoltativo, p.es. 'left' o '40%') */
  passi: [
    { foto: 'assets/img/come-lavoriamo/fase-1-sopralluogo', titolo: 'Sopralluogo', testo: 'Veniamo sul posto, che sia un terreno, una casa abitata o un rustico. Prendiamo le misure e ascoltiamo cosa ti serve.' },
    { foto: 'assets/img/come-lavoriamo/fase-2-progetto', titolo: 'Progetto e preventivo scritto', testo: 'Ricevi il preventivo voce per voce: lavorazioni, materiali, tempi e costi. Lo leggi con calma e lo capisci.' },
    { foto: 'assets/img/come-lavoriamo/fase-3-permessi', titolo: 'Pratiche e permessi', testo: 'Prima si mettono a posto i documenti in Comune, poi si monta il ponteggio. Ti diciamo noi cosa serve.' },
    { foto: 'assets/img/come-lavoriamo/fase-4-cantiere', titolo: 'Cantiere con un solo referente', testo: 'Muratori, intonacatori, cartongessisti e impiantisti li coordina una persona sola. Tu hai un numero da chiamare.' },
    { foto: 'assets/img/come-lavoriamo/fase-5-consegna', titolo: 'Consegna', testo: 'Finiture controllate insieme, cantiere smontato, tutto pulito. Le chiavi e i documenti sono tuoi.' }
  ],
  /* Credito obbligatorio delle immagini dei passi (licenza CC BY 4.0): compare sotto la cornice */
  passiCredito: {
    modello: 'Modern Coastal Hillside Villa', autore: 'Visthétique',
    url: 'https://sketchfab.com/3d-models/modern-coastal-hillside-villa-7aa1124e2f0a4013a16f61404deb8259',
    licenza: 'CC BY 4.0', licenzaUrl: 'https://creativecommons.org/licenses/by/4.0/'
  },

  /* Perché sceglierci: punti di forza SENZA numeri inventati (icona = nome in img/icone.svg) */
  puntiForza: [
    { icona: 'referente', titolo: 'Un solo referente', testo: 'Dal sopralluogo alla consegna parli con la stessa persona. Niente rimpalli tra ditte.' },
    { icona: 'documento', titolo: 'Preventivo scritto', testo: 'Voce per voce, con materiali e quantità. Se in cantiere cambia qualcosa, prima si scrive e poi si fa.' },
    { icona: 'calendario', titolo: 'Tempi messi nero su bianco', testo: 'Nel contratto ci sono la data di inizio e quella di fine. Se il meteo ci ferma, lo sai subito.' },
    { icona: 'pulito', titolo: 'Cantiere in ordine', testo: 'Pavimenti e mobili protetti, attrezzi raccolti, passaggi liberi. A fine giornata si pulisce.' },
    { icona: 'scudo', titolo: 'Smaltimento a norma', testo: 'Le macerie vanno in un impianto autorizzato e ricevi i documenti del trasporto.' },
    { icona: 'squadra', titolo: 'Tutti i mestieri insieme', testo: 'Muratura, intonaci, cartongesso, pavimenti e impianti seguono un solo calendario.' }
  ],

  /* Domande frequenti */
  faq: [
    { domanda: 'Il prezzo del preventivatore è quello finale?', risposta: 'No, è una stima indicativa con prezzi medi. Il prezzo vero arriva dopo il sopralluogo, scritto voce per voce.' },
    { domanda: 'Perché per una casa nuova non vedo il prezzo?', risposta: 'Perché dipende dal terreno, dal progetto e dalle strutture. Nel preventivatore ci dici metri e tipo di costruzione e prenoti il sopralluogo: il prezzo si fa sul progetto.' },
    { domanda: 'Quanto durano i lavori?', risposta: 'Dipende dal lavoro e, per facciate e tetti, anche dal meteo. Il preventivatore ti dà una durata indicativa. Nel contratto trovi la data di inizio e quella di fine.' },
    { domanda: 'Posso restare in casa durante i lavori?', risposta: 'Per una stanza, una facciata o un tetto di solito sì: chiudiamo e proteggiamo la zona del cantiere. Per una ristrutturazione completa conviene spostarsi: lo decidiamo insieme al sopralluogo.' },
    { domanda: 'Chi porta via le macerie?', risposta: 'Noi. Le portiamo in un impianto autorizzato. Nel preventivo lo smaltimento è una voce a parte, così vedi quanto pesa.' },
    { domanda: 'Il ponteggio è compreso?', risposta: 'Nella voce «Facciata e cappotto termico» sì. Per gli altri lavori esterni lo valutiamo al sopralluogo e lo scriviamo nel preventivo.' },
    { domanda: 'Fate anche lavori piccoli?', risposta: 'Sì: una parete in cartongesso, una rasatura, un bagno. Con il preventivatore vedi subito un ordine di prezzo.' }
  ],

  /* Social (lasciare vuoto se l'impresa non li usa). Esempio: [{ nome: 'Instagram', url: 'https://www.instagram.com/…' }] */
  social: [],

  /* ---------- Comuni (facoltativi) ----------
     Vuoto = nessun limite di zona: in home la sezione non esiste e nel preventivatore il comune si scrive a mano.
     Con dei nomi, p.es. ['Roma', 'Tivoli'], in home torna la sezione "Zone servite" (titolo in testi.zoneTitolo,
     riga sotto da impresa.zona) e nel preventivatore torna il menù, con "Altro comune". */
  comuni: [],

  /* ---------- Servizi in home page (la foto è in assets/img/servizi/) ----------
     "lavori" = quali lavori vengono già scelti nel preventivatore aprendo la scheda. */
  servizi: [
    { id: 'nuova', nome: 'Nuove costruzioni e ampliamenti', testo: 'Case in muratura, stanze in più e sopraelevazioni, dalle fondazioni alle chiavi.', lavori: ['nuova'], pos: '50% 60%' },
    { id: 'completa', nome: 'Ristrutturazioni complete', testo: 'Appartamenti, case singole e centri storici: tutto il cantiere con un solo responsabile.', lavori: ['completa'], pos: '50% 60%' },
    { id: 'bagno', nome: 'Bagni e cucine', testo: 'Demolizione, impianti, massetti e rivestimenti, fino all’ultimo rubinetto.', lavori: ['bagno', 'cucina'], pos: '50% 50%' },
    { id: 'facciata', nome: 'Facciate e cappotto termico', testo: 'Ponteggio, ripristino dell’intonaco, pannelli isolanti e tinta.', lavori: ['facciata'], pos: '50% 50%' },
    { id: 'intonaci', nome: 'Intonaci, rasature e finiture', testo: 'Intonaco civile, pareti lisce e finiture decorative, dentro e fuori.', lavori: ['intonaci'], pos: '50% 50%' },
    { id: 'cartongesso', nome: 'Cartongesso e controsoffitti', testo: 'Pareti divisorie, contropareti isolanti, velette e luci nascoste.', lavori: ['cartongesso'], pos: '50% 50%' },
    { id: 'pavimenti', nome: 'Pavimenti e rivestimenti', testo: 'Massetti in piano, gres, parquet e resina.', lavori: ['pavimenti'], pos: '50% 50%' },
    { id: 'tetto', nome: 'Tetti e coperture', testo: 'Manto nuovo, isolamento e gronde, con le tegole giuste per la casa.', lavori: ['tetto'], pos: '50% 50%' },
    { id: 'impianti', nome: 'Impianti elettrici e idraulici', testo: 'Impianti nuovi con dichiarazione di conformità.', lavori: ['elettrico', 'idraulico'], pos: '50% 50%' }
  ],

  /* ---------- Materiali (home): primi piani in assets/img/materiali/ ---------- */
  materiali: [
    { id: 'calce', nome: 'Calce', uso: 'Intonaci e rasature', pos: '50% 45%' },
    { id: 'rovere', nome: 'Legno', uso: 'Pavimenti e travi', pos: '50% 50%' },
    { id: 'pietra', nome: 'Pietra', uso: 'Muri, soglie, zoccoli', pos: '50% 30%' },
    { id: 'gres', nome: 'Gres', uso: 'Pavimenti e bagni', pos: '50% 50%' },
    { id: 'cartongesso', nome: 'Cartongesso', uso: 'Pareti e controsoffitti', pos: '50% 60%' }
  ],
  // la striscia che scorre sotto i materiali
  nastroMateriali: ['Mattone', 'Calce', 'Pietra', 'Cartongesso', 'Rovere', 'Gres', 'Coppi', 'Cemento'],

  /* ---------- Lavori di esempio (lavori.html e "Prima e dopo" in home) ----------
     Foto in assets/img/lavori/<id>-prima e <id>-dopo. Immagini dimostrative.
     "tipi" = in quali filtri compare il lavoro; "home: true" = compare nel "Prima e dopo" della home. */
  progetti: [
    { id: 'villetta', scheda: 'Villetta', tipi: ['nuove'], titolo: 'Villetta nuova in muratura', luogo: 'Cepagatti', lavoro: 'Nuova costruzione', testo: 'Struttura, tetto, intonaco chiaro e muri esterni in pietra. Un solo cantiere, dalle fondazioni alla consegna.' },
    { id: 'facciata', scheda: 'Facciata', tipi: ['facciate'], titolo: 'Facciata con cappotto termico', luogo: 'Pescara', lavoro: 'Facciata e cappotto', testo: 'Ponteggio su tutto il palazzo, pannelli isolanti, rasatura armata e finitura chiara che riflette il sole.', home: true },
    { id: 'centro', scheda: 'Centro storico', tipi: ['ristrutturazioni'], titolo: 'Appartamento nel centro storico', luogo: 'Chieti', lavoro: 'Ristrutturazione completa', testo: 'Impianti rifatti, pareti a calce e vecchi infissi recuperati. La casa è tornata comoda senza perdere il suo carattere.', home: true },
    { id: 'intonaci', scheda: 'Intonaci', tipi: ['intonaci'], titolo: 'Intonaci e rasature di una casa', luogo: 'Alanno', lavoro: 'Intonaci e finiture', testo: 'Intonaco civile in tutte le stanze, rasatura liscia e una finitura decorativa a calce nella zona giorno.' },
    { id: 'controsoffitto', scheda: 'Controsoffitto', tipi: ['cartongesso'], titolo: 'Controsoffitto con luci nascoste', luogo: 'Manoppello', lavoro: 'Cartongesso', testo: 'Lastre posate con il laser, veletta con strisce LED e faretti. La luce scende morbida sulle pareti.', home: true },
    { id: 'bagno', scheda: 'Bagno', tipi: ['ristrutturazioni'], titolo: 'Bagno in gres effetto marmo', luogo: 'Chieti Scalo', lavoro: 'Bagno completo', testo: 'Demolizione, scarichi nuovi, grandi lastre scure dal pavimento al soffitto e lavabo d’appoggio.', home: true },
    { id: 'tetto', scheda: 'Tetto', tipi: ['tetti'], titolo: 'Tetto rifatto con isolamento', luogo: 'Rosciano', lavoro: 'Tetto completo', testo: 'Via il vecchio manto, strato isolante, guaina traspirante e coppi nuovi su tutte le falde.' },
    { id: 'pavimenti', scheda: 'Pavimenti', tipi: ['pavimenti'], titolo: 'Parquet a spina di pesce', luogo: 'Spoltore', lavoro: 'Pavimenti', testo: 'Massetto in piano, rovere a spina di pesce in tutta la zona giorno e battiscopa nuovi.' }
  ],
  tipiProgetto: { nuove: 'Nuove costruzioni', facciate: 'Facciate', ristrutturazioni: 'Ristrutturazioni', intonaci: 'Intonaci', cartongesso: 'Cartongesso', tetti: 'Tetti', pavimenti: 'Pavimenti' },

  /* =======================================================================
     PREVENTIVATORE
     ======================================================================= */

  /* Passo 1 — tipo di immobile.
     "coefficiente" moltiplica il totale (1 = nessun effetto: nella demo il tipo serve solo come informazione). */
  immobili: [
    { id: 'appartamento', nome: 'Appartamento', coefficiente: 1 },
    { id: 'casa', nome: 'Casa indipendente o villa', coefficiente: 1 },
    { id: 'ufficio', nome: 'Ufficio', coefficiente: 1 },
    { id: 'negozio', nome: 'Negozio', coefficiente: 1 }
  ],

  /* Passo 2 e 3 — i lavori, le loro domande e i PREZZI.
     ┌──────────────────────────────────────────────────────────────────┐
     │ VALORI DI ESEMPIO – da sostituire con i prezzi reali dell'impresa │
     └──────────────────────────────────────────────────────────────────┘
     Prezzi in euro al livello di finitura "Medio" (IVA esclusa), materiali e posa compresi.
     Ogni lavoro: costo = formula qui sotto × finitura, e mai meno del suo "minimo".
     Le formule sono scritte accanto a ogni lavoro e in js/calcolo.js. */
  lavori: [
    {
      id: 'bagno', nome: 'Bagno completo', breve: 'Bagno',
      testo: 'Demolizione, impianti, rivestimenti e sanitari',
      // costo = fisso + alMq × m² + spostareSanitari (se sì) + vasca (se vasca)
      prezzi: { fisso: 3800, alMq: 650, spostareSanitari: 900, vasca: 350, minimo: 4500 },
      // giorni lavorativi = 8 + 0,8 × m² (+ 2 se si spostano i sanitari)
      domande: [
        { id: 'mq', tipo: 'numero', etichetta: 'Superficie del bagno', unita: 'm²', min: 2, max: 25, passo: 0.5, predefinito: 5 },
        { id: 'sanitari', tipo: 'scelta', etichetta: 'Vuoi spostare i sanitari?', opzioni: [['no', 'No, restano dove sono'], ['si', 'Sì, cambio la disposizione']], predefinito: 'no' },
        { id: 'tipo', tipo: 'scelta', etichetta: 'Doccia o vasca?', opzioni: [['doccia', 'Doccia'], ['vasca', 'Vasca']], predefinito: 'doccia' }
      ]
    },
    {
      id: 'cucina', nome: 'Cucina', breve: 'Cucina',
      testo: 'Mobili su misura, piano e rivestimenti (elettrodomestici esclusi)',
      // costo = alMetro × metri lineari + impianti (se sì)
      prezzi: { alMetro: 1300, impianti: 1800, minimo: 3000 },
      // giorni = 4 + 1 × metri (+ 3 se si rifanno gli impianti)
      domande: [
        { id: 'metri', tipo: 'numero', etichetta: 'Lunghezza della cucina', unita: 'metri lineari', min: 1.5, max: 12, passo: 0.5, predefinito: 3.5 },
        { id: 'impianti', tipo: 'scelta', etichetta: 'Rifare gli impianti (acqua, scarichi, prese)?', opzioni: [['si', 'Sì'], ['no', 'No']], predefinito: 'si' }
      ]
    },
    {
      id: 'pavimenti', nome: 'Pavimenti', breve: 'Pavimenti',
      testo: 'Rimozione del vecchio e posa del nuovo',
      // costo = prezzo al m² del tipo scelto × m²
      prezzi: { gres: 60, parquet: 90, resina: 120, minimo: 900 },
      // giorni = 1 + m² / 20 (+ 2 per la resina, che deve asciugare)
      domande: [
        { id: 'mq', tipo: 'numero', etichetta: 'Superficie da pavimentare', unita: 'm²', min: 5, max: 400, passo: 1, predefinito: 60 },
        { id: 'tipo', tipo: 'scelta', etichetta: 'Che pavimento vuoi?', opzioni: [['gres', 'Gres porcellanato'], ['parquet', 'Parquet'], ['resina', 'Resina']], predefinito: 'gres' }
      ]
    },
    {
      id: 'imbiancatura', nome: 'Imbiancatura', breve: 'Imbiancatura',
      testo: 'Pareti, soffitti e piccole stuccature',
      // con i m²:     costo = m² × (alMq + soffittiAlMq se sì)
      // con le stanze: costo = stanze × (aStanza + soffittiAStanza se sì)
      prezzi: { alMq: 10, soffittiAlMq: 3.5, aStanza: 300, soffittiAStanza: 90, minimo: 450 },
      // giorni = 1 + m² / 35   oppure   1 + 0,7 × stanze
      domande: [
        { id: 'misura', tipo: 'scelta', etichetta: 'Come preferisci indicarlo?', opzioni: [['mq', 'Metri quadri della casa'], ['stanze', 'Numero di stanze']], predefinito: 'mq' },
        { id: 'mq', tipo: 'numero', etichetta: 'Metri quadri della casa', unita: 'm²', min: 10, max: 500, passo: 1, predefinito: 80, se: ['misura', 'mq'] },
        { id: 'stanze', tipo: 'numero', etichetta: 'Numero di stanze', unita: 'stanze', min: 1, max: 20, passo: 1, predefinito: 4, se: ['misura', 'stanze'] },
        { id: 'soffitti', tipo: 'scelta', etichetta: 'Anche i soffitti?', opzioni: [['si', 'Sì'], ['no', 'No']], predefinito: 'si' }
      ]
    },
    {
      id: 'elettrico', nome: 'Impianto elettrico', breve: 'Elettrico',
      testo: 'Impianto nuovo e a norma, con certificazione',
      // costo = alMq × m²   oppure   aPunto × punti luce e prese
      prezzi: { alMq: 60, aPunto: 85, minimo: 1200 },
      // giorni = 2 + m² / 18   oppure   2 + punti / 10
      domande: [
        { id: 'misura', tipo: 'scelta', etichetta: 'Come preferisci indicarlo?', opzioni: [['mq', 'Metri quadri della casa'], ['punti', 'Punti luce e prese']], predefinito: 'mq' },
        { id: 'mq', tipo: 'numero', etichetta: 'Metri quadri della casa', unita: 'm²', min: 15, max: 500, passo: 1, predefinito: 80, se: ['misura', 'mq'] },
        { id: 'punti', tipo: 'numero', etichetta: 'Punti luce e prese', unita: 'punti', min: 5, max: 200, passo: 1, predefinito: 40, se: ['misura', 'punti'] }
      ]
    },
    {
      id: 'idraulico', nome: 'Impianto idraulico', breve: 'Idraulico',
      testo: 'Tubazioni e scarichi nuovi per bagni e cucina',
      // costo = aBagno × bagni + cucina (se sì)
      // Per non contare due volte: se scegli anche "Bagno completo", un bagno è già compreso lì;
      // se scegli "Cucina" con gli impianti, la cucina è già compresa lì.
      prezzi: { aBagno: 2600, cucina: 1300, minimo: 1000 },
      // giorni = 3 × bagni + 2 (se cucina)
      domande: [
        { id: 'bagni', tipo: 'numero', etichetta: 'Quanti bagni?', unita: 'bagni', min: 0, max: 5, passo: 1, predefinito: 1 },
        { id: 'cucina', tipo: 'scelta', etichetta: 'Anche la cucina?', opzioni: [['si', 'Sì'], ['no', 'No']], predefinito: 'si' }
      ]
    },
    {
      id: 'infissi', nome: 'Infissi', breve: 'Infissi',
      testo: 'Finestre e porte-finestre con posa',
      // costo = finestra × finestre + portafinestra × porte-finestre
      prezzi: { finestra: 750, portafinestra: 1100, minimo: 700 },
      // giorni = 1 + pezzi / 4
      domande: [
        { id: 'finestre', tipo: 'numero', etichetta: 'Finestre', unita: 'pezzi', min: 0, max: 30, passo: 1, predefinito: 4 },
        { id: 'portefinestre', tipo: 'numero', etichetta: 'Porte-finestre', unita: 'pezzi', min: 0, max: 20, passo: 1, predefinito: 2 }
      ]
    },
    {
      id: 'cartongesso', nome: 'Cartongesso e controsoffitti', breve: 'Cartongesso',
      testo: 'Pareti, controsoffitti e contropareti',
      // costo = prezzo al m² del tipo scelto × m²  (+ ledFisso + ledAlMq × m² con veletta e luci LED)
      prezzi: { pareti: 48, controsoffitti: 46, contropareti: 52, ledFisso: 350, ledAlMq: 9, minimo: 600 },
      // giorni = 1 + m² / 12 (+ 2 con veletta e luci LED)
      domande: [
        { id: 'tipo', tipo: 'scelta', etichetta: 'Cosa vuoi realizzare?', opzioni: [['pareti', 'Pareti divisorie'], ['controsoffitti', 'Controsoffitti'], ['contropareti', 'Contropareti isolanti']], predefinito: 'pareti' },
        { id: 'mq', tipo: 'numero', etichetta: 'Superficie di cartongesso', unita: 'm²', min: 2, max: 300, passo: 1, predefinito: 20 },
        { id: 'led', tipo: 'scelta', etichetta: 'Con veletta e luci LED?', opzioni: [['no', 'No'], ['si', 'Sì, con veletta e LED']], predefinito: 'no' }
      ]
    },
    {
      id: 'intonaci', nome: 'Intonaci e rasature', breve: 'Intonaci',
      testo: 'Intonaco civile, rasatura o finitura decorativa',
      // costo = m² × (prezzo al m² del tipo scelto + esterno se fuori casa)
      prezzi: { civile: 24, rasatura: 15, decorativa: 42, esterno: 7, minimo: 800 },
      // giorni = 2 + m² / resa al giorno (civile 30, rasatura 40, decorativa 16)
      resa: { civile: 30, rasatura: 40, decorativa: 16 },
      domande: [
        { id: 'mq', tipo: 'numero', etichetta: 'Superficie delle pareti', unita: 'm²', min: 10, max: 2000, passo: 5, predefinito: 120 },
        { id: 'dove', tipo: 'scelta', etichetta: 'Dentro o fuori?', opzioni: [['interno', 'Interno'], ['esterno', 'Esterno (ponteggio escluso)']], predefinito: 'interno' },
        { id: 'tipo', tipo: 'scelta', etichetta: 'Che lavorazione ti serve?', opzioni: [['civile', 'Intonaco civile'], ['rasatura', 'Rasatura'], ['decorativa', 'Finitura decorativa']], predefinito: 'civile' }
      ]
    },
    {
      id: 'facciata', nome: 'Facciata e cappotto termico', breve: 'Facciata',
      testo: 'Ponteggio compreso',
      // costo = prezzo al m² del tipo scelto × m² di facciata (ponteggio già dentro)
      prezzi: { intonaco: 58, cappotto: 118, minimo: 4500 },
      // giorni = intonaco 6 + m² / 18   oppure   cappotto 8 + m² / 12
      domande: [
        { id: 'mq', tipo: 'numero', etichetta: 'Superficie della facciata', unita: 'm²', min: 20, max: 2000, passo: 5, predefinito: 150 },
        { id: 'tipo', tipo: 'scelta', etichetta: 'Cosa vuoi fare?', opzioni: [['intonaco', 'Solo intonaco e tinteggiatura'], ['cappotto', 'Cappotto termico']], predefinito: 'cappotto' }
      ]
    },
    {
      id: 'tetto', nome: 'Tetto e coperture', breve: 'Tetto',
      testo: 'Manto nuovo o tetto completo con isolamento',
      // costo = prezzo al m² del tipo scelto × m² di tetto
      prezzi: { manto: 95, completo: 210, minimo: 4000 },
      // giorni = manto 5 + m² / 15   oppure   completo 8 + m² / 9
      domande: [
        { id: 'mq', tipo: 'numero', etichetta: 'Superficie del tetto', unita: 'm²', min: 15, max: 1000, passo: 5, predefinito: 120 },
        { id: 'tipo', tipo: 'scelta', etichetta: 'Cosa vuoi fare?', opzioni: [['manto', 'Rifacimento del manto'], ['completo', 'Tetto completo con isolamento']], predefinito: 'manto' }
      ]
    },
    {
      id: 'completa', nome: 'Ristrutturazione completa', breve: 'Casa intera',
      testo: 'Tutta la casa chiavi in mano: comprende tutti gli altri lavori',
      esclusivo: true,   // se scelto, gli altri lavori si disattivano (sono già compresi)
      // costo = alMq × m² della casa + aBagno × bagni
      prezzi: { alMq: 520, aBagno: 5000, minimo: 25000 },
      // giorni = 5 + m² / 2,2 + 5 × bagni
      domande: [
        { id: 'mq', tipo: 'numero', etichetta: 'Metri quadri della casa', unita: 'm²', min: 30, max: 500, passo: 1, predefinito: 90 },
        { id: 'bagni', tipo: 'numero', etichetta: 'Numero di bagni', unita: 'bagni', min: 1, max: 5, passo: 1, predefinito: 1 }
      ]
    },
    {
      id: 'nuova', nome: 'Nuova costruzione o ampliamento', breve: 'Casa nuova',
      testo: 'Casa nuova, stanza in più o sopraelevazione: il prezzo si fa sul progetto',
      esclusivo: true,      // se scelto, gli altri lavori si disattivano
      senzaPrezzo: true,    // niente prezzo e niente durata: si passa subito al sopralluogo
      domande: [
        { id: 'tipo', tipo: 'scelta', etichetta: 'Cosa vuoi costruire?', opzioni: [['casa', 'Casa nuova'], ['ampliamento', 'Ampliamento'], ['sopraelevazione', 'Sopraelevazione']], predefinito: 'casa' },
        { id: 'mq', tipo: 'numero', etichetta: 'Superficie da costruire', unita: 'm²', min: 10, max: 1000, passo: 5, predefinito: 120 }
      ]
    }
  ],

  /* Passo 4 — finiture: moltiplicano il costo di ogni lavoro (non gli extra). */
  finiture: [
    { id: 'base', nome: 'Base', fattore: 0.85, testo: 'Materiali di buona qualità e lavorazioni essenziali: tinte chiare, formati standard.', pos: '40% 55%' },
    { id: 'medio', nome: 'Medio', fattore: 1, testo: 'Materiali di marca, superfici più curate e più scelta di colori, formati e spessori.', pos: '50% 50%' },
    { id: 'premium', nome: 'Premium', fattore: 1.35, testo: 'Materiali di pregio e posa su misura: calce, pietra, legno, dettagli e luci integrate.', pos: '50% 60%' }
  ],

  /* Passo 5 — extra (non moltiplicati dalla finitura) */
  extra: [
    // costo = percentuale × totale dei lavori, ma almeno "minimo"
    { id: 'smaltimento', nome: 'Smaltimento delle macerie', testo: 'Trasporto in discarica autorizzata', percentuale: 6, minimo: 400, prezzoTesto: '6% dei lavori, minimo 400 €' },
    // costo = fisso
    { id: 'progettazione', nome: 'Progettazione e pratiche', testo: 'Progetto, pratiche in Comune e direzione lavori', fisso: 1600, prezzoTesto: '1.600 €' },
    // costo = aBagno × bagni dei lavori scelti (almeno 1)
    { id: 'arredoBagno', nome: 'Arredo bagno', testo: 'Mobile, specchio e accessori', aBagno: 1100, prezzoTesto: '1.100 € a bagno' },
    // costo = aPezzo × quanti
    { id: 'condizionatori', nome: 'Condizionatori', testo: 'Fornitura e installazione', aPezzo: 950, prezzoTesto: '950 € l’uno', quanti: { min: 1, max: 8, predefinito: 2 } },
    // costo = fisso
    { id: 'pulizia', nome: 'Pulizia finale professionale', testo: 'Spazi pronti da usare', fisso: 350, prezzoTesto: '350 €' }
  ],

  /* Fascia di prezzo: totale −/+ oscillazione, arrotondata alle centinaia
     (il minimo per difetto, il massimo per eccesso). */
  oscillazione: 0.15,
  arrotondamento: 100,

  /* Durata: il lavoro più lungo conta per intero, gli altri al 60% (in parte si sovrappongono). */
  sovrapposizione: 0.6,

  /* Passo 6 */
  tempistiche: [['subito', 'Prima possibile'], ['3mesi', 'Entro 3 mesi'], ['avanti', 'Più avanti']],

  /* Passo 7 */
  fasceRichiamo: [['mattina', 'Mattina (9–13)'], ['pomeriggio', 'Pomeriggio (14–18)'], ['indifferente', 'Indifferente']],
  limiti: { nome: 60, note: 300 },

  /* Sopralluogo: si prenota nei prossimi 14 giorni di apertura (domeniche, giorni di chiusura e festivi esclusi).
     Mattina e pomeriggio seguono gli orari qui sopra: il sabato, per esempio, solo mattina. */
  sopralluogo: { giorni: 14, fasce: [['mattina', 'Mattina'], ['pomeriggio', 'Pomeriggio']] },
  // festivi nazionali (mese-giorno); la Pasquetta si calcola da sola
  festivi: ['01-01', '01-06', '04-25', '05-01', '06-02', '08-15', '11-01', '12-08', '12-25', '12-26'],

  /* Avviso sotto la fascia di prezzo */
  avviso: 'Stima indicativa basata su prezzi medi. Il prezzo vero si fa dopo il sopralluogo.',

  /* Nuova costruzione: al posto del prezzo si legge questo */
  senzaPrezzo: {
    titolo: 'Qui il prezzo si fa sul progetto',
    testo: 'Una costruzione nuova dipende dal terreno, dalle strutture e dai permessi. Darti una cifra adesso non sarebbe serio: prima guardiamo il posto e il progetto, poi ricevi un preventivo scritto voce per voce.',
    avviso: 'Nessuna stima automatica per le nuove costruzioni: il prezzo si fa dopo progetto e sopralluogo.'
  },

  /* "Prova tu" nella pagina per-imprese.html: preventivo.html?esempio=<id> apre il preventivatore già impostato */
  esempi: [
    { id: 'bagno', titolo: 'Un bagno da rifare', testo: 'Bagno di 6 m², pareti imbiancate e macerie portate via.', immobile: 'appartamento', comune: 'Chieti Scalo', lavori: ['bagno', 'imbiancatura'], risposte: { bagno: { mq: 6, sanitari: 'no', tipo: 'doccia' }, imbiancatura: { misura: 'mq', mq: 80, soffitti: 'si' } }, finitura: 'medio', extra: ['smaltimento'], tempi: '3mesi' },
    { id: 'facciata', titolo: 'Una facciata con cappotto', testo: 'Casa singola, 180 m² di facciata, ponteggio compreso.', immobile: 'casa', comune: 'Cepagatti', lavori: ['facciata'], risposte: { facciata: { mq: 180, tipo: 'cappotto' } }, finitura: 'medio', extra: ['smaltimento'], tempi: '3mesi' },
    { id: 'cartongesso', titolo: 'Un controsoffitto con i LED', testo: 'Soggiorno di 35 m², veletta e luci nascoste.', immobile: 'appartamento', comune: 'Manoppello', lavori: ['cartongesso'], risposte: { cartongesso: { tipo: 'controsoffitti', mq: 35, led: 'si' } }, finitura: 'medio', extra: [], tempi: 'subito' }
  ],

  /* Nota sui prezzi, accanto alla stima e nel messaggio WhatsApp.
     I prezzi del listino qui sopra sono IVA esclusa: se l'impresa li scrive IVA inclusa, cambiare in 'IVA inclusa'. */
  notaIva: 'IVA esclusa'
};
