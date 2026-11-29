Rispondimi in italiano e in modo semplice. Usa la skill carestia-web-design.

Lavoriamo su preventivatore-edile ("Squadra & Livella"). Prima leggi BRIEF-NOTTE.md, il DECISIONI.md e il DIREZIONE.md di questo progetto: le regole comuni del brief valgono ancora tutte. Lavora solo nella cartella preventivatore-edile. Fai commit spesso. Non farmi domande: se hai dubbi decidi tu e scrivilo in DECISIONI.md. Livello di cura: il più alto. Animazioni: livello alto della skill. Il numero WhatsApp/telefono resta il mio: 393240806426.

OBIETTIVO: trasformare la demo in un sito da impresa di ristrutturazioni di LUSSO. Chi lo apre deve pensare "questi lavorano solo su case esclusive". Molto più scenografico, molte più animazioni allo scorrimento, ma sempre ELEGANTE, fluido e veloce anche su iPhone.

═══ 1) NUOVA DIREZIONE ARTISTICA (riscrivi DIREZIONE.md) ═══
- Mood: studio di architettura di alta gamma, rivista di interior design.
- Palette: avorio/travertino caldo, nero grafite, un solo accento metallico (ottone/bronzo spazzolato), più eventuali toni pietra. Contrasto WCAG AA.
- Tipografia: un serif da titolo molto elegante e di grande carattere (diverso da quelli già usati nelle altre demo) e un sans pulito e leggero per i testi. Font in woff2 nel sito.
- Impaginazione editoriale: tanto spazio bianco, numeri di sezione ("01 —"), linee sottilissime, titoli enormi, foto grandi.
- Dettagli di lusso:
  • breve introduzione all'apertura (logo e una linea che si disegna, massimo 1,2 s, solo alla prima visita della sessione);
  • sul computer: cursore personalizzato discreto (un cerchio che si ingrandisce su link e foto; disattivato su touch) e pulsanti principali "magnetici";
  • foto che si rivelano a tendina (clip-path) con un leggero ritorno di scala;
  • titoli che salgono riga per riga dietro una maschera;
  • cambi di colore morbidi dello sfondo tra una sezione e l'altra.
- Foto: tutte da rivedere e scegliere con cura, di altissima qualità e coerenti col lusso (marmo, legno, pietra, luce calda, ambienti di design). Scarta tutto ciò che sembra economico.

═══ 2) HOME (index.html) ═══

HERO A TUTTA PAGINA (100svh)
- Una sola foto di altissima qualità a tutto schermo (interno di lusso ristrutturato, luce calda). Taglio orizzontale per computer e verticale per telefono con <picture>, object-position scelto con cura.
- Sopra: titolo enorme in serif elegante (es. "Spazi che durano nel tempo"), sottotitolo breve, pulsante principale "Calcola il preventivo" e secondario "Guarda i lavori". Testo sempre leggibile (sfumatura scura graduale, niente blur).
- ENTRATA: la foto parte leggermente ingrandita e torna a 1, il titolo si rivela riga per riga, poi compaiono sottotitolo e pulsanti.
- ALLO SCORRIMENTO (scenografico): la foto scende più lentamente (parallasse) e si scurisce leggermente, il titolo sale e sfuma, e la foto si "chiude" in una cornice con gli angoli che si arrotondano mentre entra la sezione successiva. Solo transform, opacity e clip-path; niente scroll-jacking.

SERVIZI
- Righe grandi in stile editoriale (non card piccole): numero, nome del servizio, una riga di testo e una foto che si rivela allo scorrimento (sul computer anche al passaggio del mouse). Ogni riga porta al preventivatore con quel lavoro già scelto.

"COME LAVORIAMO" CON LA CASA CHE RUOTA E SI RISTRUTTURA (il pezzo forte)
- Sezione "agganciata" (position: sticky) alta come 5 schermate: una per ognuno dei 5 passi (1 sopralluogo, 2 progetto, 3 pratiche, 4 lavori, 5 consegna).
- Al centro (computer: a sinistra; telefono: nella metà alta) una CASA in 3D costruita in CSS 3D con elementi veri (pareti, tetto a due falde, finestre, porta, eventuali texture come <img>), NON in WebGL.
- Mentre si scorre la casa ENTRA nella schermata, poi RUOTA su se stessa: 72° per ogni passo, così in 5 passi fa un giro completo (360°). La rotazione segue lo scorrimento in modo fluido (rAF, solo transform), con un leggero rallentamento all'arrivo di ogni passo.
- La casa passa da VECCHIA a NUOVA, un passo alla volta:
  1. Sopralluogo: casa vecchia e trascurata (intonaco scrostato, crepe, persiane vecchie, colori spenti), più linee di misura che compaiono.
  2. Progetto: sopra la casa si disegna un progetto in linee sottili (stile blueprint), che poi sfuma.
  3. Pratiche: piccoli elementi grafici eleganti (un documento con il timbro) che compaiono e spariscono.
  4. Lavori: compaiono i ponteggi, le facciate si rifanno (intonaco nuovo, colori nuovi), arrivano le finestre nuove.
  5. Consegna: ponteggi via, casa nuova di zecca, luci calde accese alle finestre, un po' di verde intorno.
- Accanto (telefono: sotto) i 5 testi dei passi, che si alternano allo scorrimento con il numero grande e la linea di avanzamento.
- Con prefers-reduced-motion: niente rotazione, 5 immagini fisse della casa nei 5 stati.
- Deve essere fluido su iPhone: niente calcoli pesanti allo scorrimento, niente animazioni di larghezza o altezza.

ALTRE SEZIONI (tutte più scenografiche)
- Prima e dopo: confronti con il cursore da trascinare, in grande, con entrata elegante.
- MATERIALI (nuova): primissimi piani di marmo, legno di rovere, pietra naturale, ottone e gres, con un leggero parallasse e i nomi dei materiali in serif. Una striscia che scorre lentamente con i nomi dei materiali.
- Lavori: anteprima a scorrimento orizzontale (con frecce e swipe, non agganciato allo scorrimento verticale) che porta a lavori.html.
- Perché sceglierci, zone, domande frequenti, contatti: restyling nello stesso stile di lusso. Sempre niente numeri inventati.
- Footer con una grande chiamata finale ("Raccontaci la tua casa") e il pulsante del preventivo.

═══ 3) PREVENTIVATORE (preventivo.html): IL CANTIERE ANIMATO ═══
- Accanto alle domande (computer: pannello grande a destra, fisso mentre si scorre; telefono: FASCIA fissa in alto alta circa il 30% dello schermo, che si può ridurre con un tocco; mai come sfondo dietro alle domande) c'è un'ILLUSTRAZIONE ANIMATA della stanza scelta, che a ogni risposta va avanti con i lavori fino a diventare finita.
- Stile: illustrazioni isometriche in SVG, eleganti e coerenti con il lusso del sito (linee pulite, palette del sito). Fatte da te in codice, a strati, animate con transform, opacity e stroke-dashoffset.
- Una scena per OGNI lavoro:
  • Bagno: piastrelle vecchie e rotte, macchie, sanitari vecchi → demolizione → tubi nuovi che si disegnano → massetto → pavimento posato piastrella dopo piastrella → rivestimenti → sanitari nuovi, doccia in vetro, mobile → finiture e luci.
  • Cucina: vecchi mobili → smontaggio → impianti → pavimento → nuovi mobili che scivolano al loro posto → piano di lavoro, cappa, luci.
  • Pavimenti: stanza con pavimento vecchio → rimozione → posa del nuovo, a file, nel materiale scelto (gres, parquet, resina).
  • Imbiancatura: pareti sporche → un rullo che passa e colora le pareti → soffitto se scelto.
  • Impianto elettrico: tracce sui muri → cavi che si disegnano → prese e punti luce che compaiono → luci che si accendono.
  • Impianto idraulico: tubi che si disegnano dal contatore a bagno e cucina.
  • Infissi: parete con la finestra vecchia → rimozione → finestra nuova che entra al suo posto.
  • Cartongesso: struttura metallica che si monta → lastre → controsoffitto con faretti.
  • Ristrutturazione completa: spaccato di un appartamento con più stanze che si rifanno una dopo l'altra.
- COME AVANZA: passo 1 (tipo di immobile) → compare l'ambiente vuoto e vecchio; passo 2 (lavori) → compaiono le stanze scelte, attiva la prima; passo 3 (dettagli) → demolizione e impianti (con più lavori, a ogni scheda di dettaglio si vede la stanza di quel lavoro); passo 4 (finiture) → posa e finiture, e i MATERIALI CAMBIANO SUBITO in base al livello: Base (bianco, semplice), Medio (legno chiaro e grigi), Premium (marmo, ottone, luci LED); passo 5 (extra) → dettagli in più (condizionatore, arredo bagno, pulizia con un piccolo bagliore); passo 6 (tempi) → piccola timeline animata; passo 7 (dati) → stanza finita con le luci accese. Nel risultato finale: una piccola galleria con tutte le stanze scelte finite.
- Tornando indietro con "Indietro", la scena torna allo stato giusto.
- Animazioni brevi (0,4–0,9 s), mai bloccanti. Con prefers-reduced-motion: cambi di stato con semplice dissolvenza.
- Il calcolo dei prezzi NON cambia: lo scenario di prova (bagno 6 m² Medio + imbiancatura 80 m² + smaltimento) deve dare ancora 7.900–10.800 €.

NUOVE FUNZIONI
- "Prenota il sopralluogo": dopo il risultato, scelta di un giorno (prossimi 14 giorni lavorativi) e di una fascia (mattina/pomeriggio), aggiunti al messaggio WhatsApp.
- Riepilogo PDF più elegante: intestazione con il logo, dati, lavori, fascia di prezzo, avviso "stima indicativa", impaginazione da documento di lusso (CSS di stampa).

═══ 4) LAVORI (lavori.html) ═══
Restyling nello stesso stile: griglia editoriale, foto che si rivelano, filtri eleganti, lightbox come prima (X grande, frecce, contatore, swipe, Esc).

═══ 5) CONTROLLI E PUBBLICAZIONE ═══
- Revisione da art director con screenshot a 390px, 768px e 1440px di: hero (prima e dopo lo scorrimento), "Come lavoriamo" in tutti e 5 i passi, materiali, preventivatore a ogni passo per bagno e cucina, con i 3 livelli di finiture, risultato. Due giri di rifinitura: deve sembrare un sito da agenzia di lusso.
- Playwright su Chromium (massimo 5 minuti): console senza errori, nessuno scorrimento laterale, scenario di prova = 7.900–10.800 €, Avanti/Indietro conservano risposte e stato della scena, link WhatsApp con tutte le risposte e il giorno del sopralluogo (numero 393240806426), la casa ruota di 72° per passo (controlla la trasformazione a metà di ogni passo).
- Fluidità: controlla che durante lo scorrimento non ci siano ricalcoli pesanti (solo transform e opacity).
- Aggiorna PROGRESSO.md a ogni parte finita, così se il lavoro si ferma si riprende dal punto giusto.
- Commit e push, verifica online.
- Riassunto finale semplice: cosa è cambiato e cosa devo provare dal telefono.
