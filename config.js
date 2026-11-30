/* =========================================================================
   SQUADRA & LIVELLA — tutti i dati del sito in un solo file.
   Per un'impresa vera si cambia SOLO questo file: nomi, contatti, orari,
   comuni, servizi, lavori di esempio e soprattutto il LISTINO.
   ========================================================================= */
window.CONFIG = {

  /* ---------- L'impresa ---------- */
  impresa: {
    nome: 'Squadra & Livella',
    attivita: 'Ristrutturazioni chiavi in mano',
    zona: 'Pescara e provincia',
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
    aggiornamentoPrivacy: '29 novembre 2026'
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
    heroEtichetta: 'Ristrutturazioni di pregio · Pescara',
    // tra *asterischi* la parola in corsivo
    heroTitolo: 'Spazi che *durano* nel tempo',
    heroSotto: 'Case e appartamenti di pregio, dal progetto alla consegna delle chiavi, con un solo referente.',
    // messaggio già scritto dei pulsanti "Scrivici su WhatsApp"
    messaggioWhatsApp: 'Buongiorno, vorrei informazioni per un lavoro di ristrutturazione.'
  },

  /* Come lavoriamo (5 passi) */
  passi: [
    { titolo: 'Sopralluogo gratuito', testo: 'Veniamo a vedere casa tua, prendiamo le misure e ascoltiamo cosa ti serve. Senza impegno.' },
    { titolo: 'Progetto e preventivo dettagliato', testo: 'Ricevi un preventivo scritto voce per voce, con materiali, tempi e costi. Niente sorprese a lavori iniziati.' },
    { titolo: 'Pratiche', testo: 'Il nostro tecnico prepara il progetto e presenta le pratiche in Comune, quando servono.' },
    { titolo: 'Lavori con un unico referente', testo: 'Un solo responsabile coordina muratori, idraulici ed elettricisti e ti aggiorna ogni settimana.' },
    { titolo: 'Consegna e pulizia finale', testo: 'Ti consegniamo la casa pulita e pronta da abitare, con le certificazioni degli impianti.' }
  ],

  /* Perché sceglierci: punti di forza SENZA numeri inventati (icona = nome in img/icone.svg) */
  puntiForza: [
    { icona: 'referente', titolo: 'Un solo referente', testo: 'Parli sempre con la stessa persona, dal sopralluogo alla consegna delle chiavi.' },
    { icona: 'documento', titolo: 'Preventivo voce per voce', testo: 'Sai cosa paghi e perché: materiali, lavorazioni e tempi scritti nero su bianco.' },
    { icona: 'calendario', titolo: 'Tempi scritti nel contratto', testo: 'Concordiamo un calendario dei lavori. Se qualcosa cambia, lo sai subito, non a fine mese.' },
    { icona: 'squadra', titolo: 'Squadre nostre', testo: 'Muratori, idraulici ed elettricisti abituati a lavorare insieme, senza rimpalli tra ditte.' },
    { icona: 'pulito', titolo: 'Cantiere pulito e protetto', testo: 'Proteggiamo pavimenti e mobili e a fine giornata lasciamo tutto in ordine.' },
    { icona: 'scudo', titolo: 'Lavori garantiti', testo: 'Impianti a norma con le dichiarazioni di conformità e la garanzia di legge sui lavori.' }
  ],

  /* Domande frequenti */
  faq: [
    { domanda: 'Il prezzo del preventivatore è quello finale?', risposta: 'No: è una stima indicativa basata su prezzi medi. Il prezzo definitivo arriva dopo il sopralluogo gratuito, scritto voce per voce.' },
    { domanda: 'Il sopralluogo è davvero gratuito?', risposta: 'Sì. Veniamo a vedere casa tua, prendiamo le misure e ti lasciamo un preventivo scritto, senza impegno.' },
    { domanda: 'Quanto durano i lavori?', risposta: 'Dipende dal lavoro: un bagno richiede di solito 3–4 settimane, una casa intera qualche mese. Nel preventivo trovi il calendario con le date di inizio e fine.' },
    { domanda: 'Posso vivere in casa durante i lavori?', risposta: 'Per i lavori in una stanza, di solito sì: chiudiamo e proteggiamo la zona del cantiere. Per una ristrutturazione completa conviene trasferirsi per qualche settimana: lo valutiamo insieme al sopralluogo.' },
    { domanda: 'Come si paga?', risposta: 'Con bonifico, a stati di avanzamento: un acconto alla firma, poi rate legate ai lavori fatti e il saldo alla consegna. Tutto scritto nel contratto.' },
    { domanda: 'I lavori sono garantiti?', risposta: 'Sì: i lavori hanno la garanzia di legge e per gli impianti ricevi le dichiarazioni di conformità.' },
    { domanda: 'Vi occupate voi delle pratiche?', risposta: 'Sì, se scegli "Progettazione e pratiche": il nostro tecnico prepara il progetto e presenta le pratiche in Comune.' }
  ],

  /* Social (lasciare vuoto se l'impresa non li usa). Esempio: [{ nome: 'Instagram', url: 'https://www.instagram.com/…' }] */
  social: [],

  /* ---------- Comuni serviti (anche nel preventivatore, più "Altro") ---------- */
  comuni: ['Pescara', 'Montesilvano', 'Spoltore', 'Francavilla al Mare', 'Chieti', 'San Giovanni Teatino',
    'Città Sant\'Angelo', 'Silvi', 'Cepagatti', 'Pianella', 'Moscufo', 'Loreto Aprutino', 'Penne', 'Ortona'],

  /* ---------- Servizi in home page (la foto è in assets/img/servizi/) ----------
     "lavori" = quali lavori vengono già scelti nel preventivatore aprendo la scheda. */
  servizi: [
    { id: 'bagno', nome: 'Bagni', testo: 'Marmi, rubinetteria di design e docce a filo pavimento.', lavori: ['bagno'], pos: '50% 50%' },
    { id: 'cucina', nome: 'Cucine', testo: 'Su misura, con piani in pietra e impianti rifatti.', lavori: ['cucina'], pos: '50% 55%' },
    { id: 'pavimenti', nome: 'Pavimenti', testo: 'Parquet, pietra naturale, gres in grandi lastre e resina.', lavori: ['pavimenti'], pos: '50% 60%' },
    { id: 'imbiancatura', nome: 'Pareti e finiture', testo: 'Rasature, stucchi, calce e pitture minerali.', lavori: ['imbiancatura'], pos: '50% 45%' },
    { id: 'impianti', nome: 'Impianti', testo: 'Elettrico e idraulico nuovi, a norma e certificati.', lavori: ['elettrico', 'idraulico'], pos: '50% 45%' },
    { id: 'infissi', nome: 'Infissi', testo: 'Serramenti nuovi, posati senza rovinare le pareti.', lavori: ['infissi'], pos: '50% 50%' },
    { id: 'cartongesso', nome: 'Controsoffitti', testo: 'Cartongesso, nicchie e luci incassate.', lavori: ['cartongesso'], pos: '55% 45%' },
    { id: 'completa', nome: 'Case intere', testo: 'Tutta la casa, dal progetto alla consegna delle chiavi.', lavori: ['completa'], pos: '50% 55%' }
  ],

  /* ---------- Materiali (home): primi piani in assets/img/materiali/ ---------- */
  materiali: [
    { id: 'marmo', nome: 'Marmo', uso: 'Bagni e piani', pos: '50% 50%' },
    { id: 'rovere', nome: 'Rovere', uso: 'Pavimenti e porte', pos: '50% 50%' },
    { id: 'pietra', nome: 'Pietra naturale', uso: 'Soglie e rivestimenti', pos: '50% 50%' },
    { id: 'ottone', nome: 'Ottone', uso: 'Rubinetti e dettagli', pos: '50% 40%' },
    { id: 'gres', nome: 'Gres', uso: 'Grandi lastre', pos: '50% 50%' }
  ],
  // la striscia che scorre sotto i materiali
  nastroMateriali: ['Marmo', 'Rovere', 'Travertino', 'Ottone spazzolato', 'Gres', 'Noce', 'Calce', 'Pietra'],

  /* ---------- Lavori di esempio (lavori.html e "Prima e dopo" in home) ----------
     Foto in assets/img/lavori/<id>-prima e <id>-dopo. Immagini dimostrative.
     "tipi" = in quali filtri compare il lavoro; "home: true" = compare nel "Prima e dopo" della home. */
  progetti: [
    { id: 'bagno', tipi: ['bagni', 'impianti'], titolo: 'Bagno in marmo grigio venato', luogo: 'Pescara centro', durata: '4 settimane', testo: 'Lastre di marmo grigio dal pavimento al soffitto, piano sospeso con lavabo d’appoggio, specchio tondo e luce ad anello.', home: true },
    { id: 'cucina', tipi: ['cucine', 'impianti'], titolo: 'Cucina con isola in marmo bianco', luogo: 'Montesilvano', durata: '5 settimane', testo: 'Isola in marmo Calacatta, colonne scure con elettrodomestici a scomparsa, pavimento in pietra e impianti rifatti.', home: true },
    { id: 'completa', tipi: ['case', 'pavimenti', 'impianti', 'imbiancature'], titolo: 'Attico di 140 m², chiavi in mano', luogo: 'Spoltore', durata: '14 settimane', testo: 'Impianti, pavimenti e infissi nuovi, parete in pietra naturale nel soggiorno e controsoffitto a cornice con luce a binario.', home: true },
    { id: 'imbiancatura', tipi: ['imbiancature'], titolo: 'Sala da pranzo color terracotta', luogo: 'Francavilla al Mare', durata: '6 giorni', testo: 'Pareti rasate e dipinte a calce color terracotta, soffitto bianco e una sospensione a sfera al centro della stanza.' },
    { id: 'pavimenti', tipi: ['pavimenti', 'imbiancature'], titolo: 'Parquet a spina di pesce', luogo: 'Chieti', durata: '3 settimane', testo: 'Rovere a spina di pesce in tutta la zona giorno, battiscopa nuovi e archi riportati al bianco.' },
    { id: 'impianti', tipi: ['impianti'], titolo: 'Impianto elettrico e luci a binario', luogo: 'Pescara', durata: '4 settimane', testo: 'Impianto rifatto a norma e certificato, con binari LED incassati nel soffitto e luce regolabile in ogni stanza.' }
  ],
  tipiProgetto: { bagni: 'Bagni', cucine: 'Cucine', case: 'Case intere', pavimenti: 'Pavimenti', imbiancature: 'Imbiancature', impianti: 'Impianti' },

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
      testo: 'Pareti, nicchie e controsoffitti',
      // costo = alMq × m²
      prezzi: { alMq: 48, minimo: 600 },
      // giorni = 1 + m² / 12
      domande: [
        { id: 'mq', tipo: 'numero', etichetta: 'Superficie di cartongesso', unita: 'm²', min: 2, max: 300, passo: 1, predefinito: 20 }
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
    }
  ],

  /* Passo 4 — finiture: moltiplicano il costo di ogni lavoro (non gli extra). */
  finiture: [
    { id: 'base', nome: 'Base', fattore: 0.85, testo: 'Bianchi puliti, materiali di buona qualità e scelte essenziali.', pos: '40% 55%' },
    { id: 'medio', nome: 'Medio', fattore: 1, testo: 'Legno chiaro, grigi caldi e grandi formati di marca.', pos: '50% 50%' },
    { id: 'premium', nome: 'Premium', fattore: 1.35, testo: 'Marmo, ottone e luci LED, con lavorazioni su misura.', pos: '50% 60%' }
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
    { id: 'condizionatori', nome: 'Condizionatori', testo: 'Fornitura e installazione', aPezzo: 950, prezzoTesto: '950 € l\'uno', quanti: { min: 1, max: 8, predefinito: 2 } },
    // costo = fisso
    { id: 'pulizia', nome: 'Pulizia finale professionale', testo: 'Casa pronta da abitare', fisso: 350, prezzoTesto: '350 €' }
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
  avviso: 'Stima indicativa basata su prezzi medi. Il preventivo definitivo viene fatto dopo il sopralluogo gratuito.',

  /* Nota sui prezzi, accanto alla stima e nel messaggio WhatsApp.
     I prezzi del listino qui sopra sono IVA esclusa: se l'impresa li scrive IVA inclusa, cambiare in 'IVA inclusa'. */
  notaIva: 'IVA esclusa'
};
