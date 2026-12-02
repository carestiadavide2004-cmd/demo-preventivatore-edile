Rispondimi in italiano e in modo semplice. Usa la skill carestia-web-design.

Lavoriamo su preventivatore-edile ("Squadra & Livella", https://carestiadavide2004-cmd.github.io/demo-preventivatore-edile/). Prima leggi ../BRIEF-NOTTE.md, DECISIONI.md e DIREZIONE.md: le regole comuni valgono ancora tutte. Lavora solo in questa cartella. Salva questa richiesta parola per parola in BRIEF-IMPRESE.md e tieni aggiornato PROGRESSO.md. Fai un commit a ogni passo e il push solo alla fine, quando tutto è finito e controllato. Non farmi domande: se hai dubbi decidi tu e scrivilo in DECISIONI.md. Livello di cura: il più alto. Il numero WhatsApp/telefono resta il mio: 393240806426.

PASSO 0: prima di cambiare qualsiasi cosa, crea il tag git "versione-lusso" sull'ultimo commit e fai il push del solo tag, così la versione di oggi resta recuperabile.

OBIETTIVO: oggi la demo parla a un'impresa di ristrutturazioni di LUSSO. Deve diventare la demo giusta da mostrare a imprese edili locali (zona Chieti, Pescara e Val Pescara) di questi tipi:
- imprese generali: nuove costruzioni, ampliamenti e grandi ristrutturazioni;
- ristrutturazioni d'interni di case e appartamenti, anche nei centri storici;
- intonaci e finiture;
- cartongesso: pareti, controsoffitti, divisori.
Un solo sito per tutti: chi lo apre, qualunque sia il suo mestiere, deve pensare "questo è il sito che vorrei per la mia impresa". Il marchio resta "Squadra & Livella" (inventato), con "Progetto dimostrativo" ben visibile, noindex e robots.txt con Disallow. Nessun nome di imprese vere.

═══ 1) DIREZIONE ARTISTICA: "SOLIDO, CURATO E DI PREGIO" (riscrivi DIREZIONE.md) ═══
- Via di mezzo tra il lusso di oggi e un'impresa concreta e affidabile: si deve vedere un cantiere fatto bene E la sensazione che il lavoro trasformi la casa in qualcosa di esclusivo.
- Palette: tieni la base calda (avorio, travertino) ma dai più peso a toni pieni e materici (grafite/antracite, calce, pietra, cemento caldo). Un solo accento, caldo e deciso, che sappia di materiale vero; puoi tenere l'ottone se resta il migliore. Contrasto WCAG AA verificato e scritto nella tabella.
- Caratteri: titoli in un serif elegante ma più robusto e architettonico del Bodoni (meno moda, più costruzione), testi in un sans pulito; tutto in woff2 nel sito e diverso dalle altre demo. Se il Bodoni resta la scelta migliore, spiega perché in DECISIONI.md.
- Foto (Pexels, scaricate, WebP 640/1280/1920, credits.md aggiornato): metà "lavoro" e metà "risultato".
  • Lavoro: cantieri in muratura come si fanno in Italia (niente case di legno americane), ponteggi su facciate, intonaco steso a mano, posa di cartongesso e controsoffitti, posa di pavimenti, mani e attrezzi; sempre ordinati e puliti.
  • Risultato: interni finiti caldi e di pregio, facciate rifatte, case nuove in muratura con intonaco chiaro.
  • Niente persone riconoscibili in viso, niente loghi, niente foto che sembrino economiche o sporche.
- Movimento: tieni il livello alto di oggi (GSAP già nel sito, casa 3D che ruota, cantiere animato, foto a tendina, titoli a maschera). Solo transform, opacity e clip-path, prefers-reduced-motion, niente scroll-jacking, fluido su iPhone.

═══ 2) HOME (index.html, config.js) ═══
- Hero: titolo "Dal primo mattone all'ultima finitura" (corsivo d'accento su "finitura"); sottotitolo "Nuove costruzioni, ristrutturazioni, intonaci e cartongesso tra Chieti e Pescara. Un solo referente, un preventivo chiaro, un cantiere in ordine."; pulsanti "Calcola il preventivo" e "Guarda i lavori". Foto: casa o interno appena finito di grande effetto, con un taglio per il computer e uno per il telefono.
- Servizi (righe editoriali come ora; ognuna porta al preventivatore con quel lavoro già scelto): Nuove costruzioni e ampliamenti · Ristrutturazioni complete · Bagni e cucine · Facciate e cappotto termico · Intonaci, rasature e finiture · Cartongesso e controsoffitti · Pavimenti e rivestimenti · Tetti e coperture · Impianti elettrici e idraulici. Testi brevi e concreti, senza promesse inventate.
- "Come lavoriamo" con la casa 3D: tienila (racconta già ponteggi, facciate e consegna). Rivedi solo i testi dei 5 passi perché valgano sia per una casa nuova sia per una ristrutturazione.
- Prima e dopo: almeno un esterno (facciata) e un interno, sempre con "Immagini dimostrative".
- Materiali: calce, pietra, legno, gres, cartongesso (o altri più adatti), stesso stile.
- Zone servite: Chieti, Chieti Scalo, Pescara, Cepagatti, Rosciano, Manoppello, Scafa, Alanno, Torre de' Passeri, San Giovanni Teatino, Spoltore, Francavilla al Mare, Montesilvano.
- "Perché sceglierci" e "Domande": riscrivili per un'impresa edile vera (tempi, ordine del cantiere, un solo referente, preventivo scritto, smaltimento a norma). Non scrivere se il sopralluogo è gratuito o a pagamento. Niente numeri inventati (anni, cantieri, clienti), niente bonus, detrazioni o agevolazioni.

═══ 3) PREVENTIVATORE (preventivo.html, js/preventivo.js, js/calcolo.js, js/cantiere.js, config.js) ═══
- Tieni i 9 lavori di oggi e il loro calcolo: lo scenario bagno 6 m² Medio + imbiancatura 80 m² + smaltimento deve dare ancora 7.900–10.800 €.
- Aggiungi questi lavori, ognuno con domande, formula, minimo, durata e una scena isometrica nel cantiere animato (stesso stile delle 9 di oggi):
  • "Facciata e cappotto termico": m² di facciata; "Solo intonaco e tinteggiatura" oppure "Cappotto termico"; ponteggio compreso.
  • "Intonaci e rasature": m²; interno o esterno; intonaco civile, rasatura o finitura decorativa.
  • "Tetto e coperture": m² di tetto; "Rifacimento del manto" oppure "Tetto completo con isolamento".
  • "Nuova costruzione o ampliamento": m² e tipo (casa nuova, ampliamento, sopraelevazione). Qui NON mostrare un prezzo: spiega che per le nuove costruzioni il prezzo si fa dopo progetto e sopralluogo, e porta subito alla prenotazione del sopralluogo.
- Cartongesso: aggiungi la scelta "Pareti divisorie", "Controsoffitti" o "Contropareti isolanti" e l'opzione "Con veletta e luci LED".
- Tutti i prezzi sono valori di esempio (IVA esclusa), plausibili per l'Abruzzo: scrivi formule e motivi in DECISIONI.md. La nota "stima indicativa, il prezzo vero dopo il sopralluogo" resta visibile.
- Finiture Base/Medio/Premium: riscrivi i testi perché valgano anche per facciate, intonaci, tetti e cartongesso.
- Restano: sopralluogo prenotabile nel messaggio WhatsApp, riepilogo PDF, Avanti/Indietro che conservano risposte e scena.

═══ 4) LAVORI (lavori.html, config.js) ═══
- 8 lavori dimostrativi, coerenti con le foto: villetta nuova in muratura (Cepagatti), facciata con cappotto termico (Pescara), appartamento nel centro storico ristrutturato (Chieti), intonaci e rasature di una casa (Alanno), controsoffitto in cartongesso con luci (Manoppello), bagno (Chieti Scalo), tetto rifatto con isolamento (Rosciano), pavimenti (Spoltore). Filtri per tipo di lavoro. Sempre "Immagini dimostrative".

═══ 5) NUOVA PAGINA "PER LE IMPRESE" (per-imprese.html) ═══
- Una pagina che parla al titolare dell'impresa, come per-ristoratori.html della demo Fiammalenta (nella sua cartella, qui accanto in "demo servizi"): cosa riceve con questo sito. Richieste già filtrate con lavori, misure, finitura e fascia di prezzo; messaggio WhatsApp con tutti i dati e il giorno del sopralluogo; riepilogo PDF per il cliente; lavori in vetrina con prima e dopo; sito veloce sul telefono, senza cookie né pubblicità; prezzi e testi personalizzati con i suoi lavori, le sue foto e il suo logo.
- Una sezione "Prova tu": tre esempi da provare nel preventivatore (bagno, facciata, cartongesso), con link che aprono il preventivatore già impostato.
- Niente prezzi del servizio, niente numeri inventati. Link nel footer: "Come funziona per l'impresa".

═══ 6) DA TENERE ═══
WhatsApp 393240806426, noindex, robots.txt con Disallow, "Progetto dimostrativo", privacy.html e 404.html aggiornate nello stile nuovo, nessun cookie e nessuna richiesta esterna al caricamento, font e librerie in locale, ?v= aggiornati, nessun credito "Sito realizzato da…" (crediti delle foto in credits.md). Togli con un commit i file del vecchio stile che non servono più.

═══ 7) CONTROLLI FINALI ═══
- Revisione da art director a 390/768/1440 su tutte le pagine, almeno due giri di rifinitura.
- Playwright: console pulita, nessuno scorrimento laterale, nessuna richiesta esterna né cookie, scenario 7.900–10.800 €, almeno uno scenario per ogni lavoro nuovo, nuova costruzione senza prezzo e con sopralluogo, Avanti/Indietro, messaggio WhatsApp completo, fluidità dello scorrimento.
- Poi push, verifica online e riassunto finale semplice: cosa hai fatto, cosa devo controllare io dal telefono, cosa manca, e il link della pagina "Per le imprese".
