# PROGRESSO — Come lavoriamo con i video (03/12/2026)
- [x] 1. Clip scelte su Pexels e preparate (assets/video/come-lavoriamo)
- [x] 2. Crediti
- [x] 3. Sezione: cornice video agganciata, dissolvenza 0,6 s, caricamento a due a due
- [x] 4. Movimento ridotto e poster di riserva
- [x] 5. Pulizia: js/casa.js e assets/img/casa, ?v
- [x] 6. Controlli 390/768/1440
- [x] 7. Push e verifica online

- 03/12/2026: 180 controlli su 180, in locale e online (390, 768, 1440 px, telefono basso e movimento ridotto). Online la prima prova si era interrotta: una pagina non si è caricata entro 30 secondi. Non si è ripetuto in 8 aperture (0,4-1,3 s).

---

# PROGRESSO — Squadra & Livella versione "imprese"

Richiesta completa: BRIEF-IMPRESE.md (rileggerla dopo ogni pausa), più le regole comuni di ../BRIEF-NOTTE.md.
Scelte fatte: DECISIONI.md · Stile: DIREZIONE.md.

## Piano
- [x] 0. Tag versione-lusso pubblicato
- [x] 1. Direzione artistica, caratteri, palette, foto
- [x] 2. Home
- [x] 3. Preventivatore: lavori e scene nuove, nuova costruzione senza prezzo, esempi
- [x] 4. Lavori (8, filtri)
- [x] 5. per-imprese.html
- [x] 6. Privacy, 404, anteprima, icone, ?v, crediti, pulizia file vecchi
- [x] 7a. Revisione da art director, primo giro
- [x] 7b. Revisione da art director, secondo giro
- [x] 7c. Controlli Playwright
- [x] 7d. Push, verifica online, riassunto

- 02/12/2026 — Controlli Playwright (Chromium, 390/768/1440): 244 su 244 in 114 secondi, nessun fotogramma lento. Poi push e verifica online.

---
(versione precedente)

# PROGRESSO — Squadra & Livella versione "lusso"

Richiesta completa: BRIEF-LUSSO.md (rileggerla dopo ogni pausa), più le regole comuni di ../BRIEF-NOTTE.md.
Scelte fatte: DECISIONI.md · Stile: DIREZIONE.md.

## Piano (spuntare a ogni parte finita, con il commit)
- [x] 0. Brief salvato, piano scritto
- [x] 1. Direzione artistica (DIREZIONE.md), font, GSAP scaricato nel sito
- [x] 2. Foto nuove (Pexels, scaricate, WebP 640/1280/1920) + credits.md
- [x] 3. Base CSS nuova + testata, intro, cursore, pulsanti magnetici
- [x] 4. Home: hero scenografica, servizi a righe, prima e dopo, materiali, lavori, perché, zone, domande, contatti, footer
- [x] 5. Home: "Come lavoriamo" con la casa 3D che ruota (72° a passo) e si ristruttura + 5 immagini fisse per movimento ridotto
- [x] 6. Preventivatore: pannello/fascia con le scene SVG isometriche (9 lavori), avanzamento con i passi, finiture che cambiano i materiali
- [x] 7. Preventivatore: prenota il sopralluogo (giorno + fascia) nel messaggio WhatsApp, riepilogo PDF elegante
- [x] 8. Lavori: restyling
- [x] 9. Privacy e 404 nello stile nuovo
- [x] 10. Revisione da art director (390/768/1440), due giri di rifinitura
- [x] 11. Controlli Playwright (Chromium, max 5 minuti) + fluidità
- [x] 12. Commit, push, verifica online, riassunto finale

## Dove sono arrivato
(aggiornato a ogni passo)
- 30/11/2026 — Home finita (punti 0–5): apertura con cornice allo scorrimento, servizi a righe con foto, casa 3D in 5 passi (js/casa.js), prima e dopo, materiali + nastro, lavori orizzontali, perché, zone, domande, contatti, footer. Immagini fisse della casa in assets/img/casa (rifarle con ?casa=1…5 se cambia la casa).
- ATTENZIONE: css/sito.css è nuovo; preventivo.html, lavori.html, privacy.html e 404.html usano ancora le classi vecchie (il vecchio CSS è nel commit 7b0b5a7). NON fare push finché il preventivatore non è rifatto (punto 6).
- 30/11/2026 — Preventivatore finito (punti 6–7): js/cantiere.js disegna 9 scene isometriche in SVG (bagno, cucina, pavimenti, imbiancatura, elettrico, idraulico, infissi, cartongesso, casa intera) che avanzano a ogni passo; telefono = fascia scura fissa in alto (30% dello schermo, si riduce con un tocco, si nasconde mentre si scrive); computer = pannello a destra fisso. Sopralluogo prenotabile (14 giorni di apertura, festivi esclusi, sabato solo mattina) nel messaggio WhatsApp; galleria delle stanze finite; riepilogo PDF sobrio. Prove: 7.900–10.800 € ok, Indietro ripristina scena e risposte, nessun errore in console.
- 30/11/2026 — Lavori finita (punto 8): titolo grande, filtri a testo con i numeri, griglia editoriale alternata con foto prima/dopo che si rivelano, arrivo diretto da lavori.html#id (dalla home), foto a tutto schermo con X grande, frecce, contatore 01 / 06, Prima/Dopo, swipe ed Esc. Testi dei 6 lavori riscritti in config.js per coincidere con le nuove foto.
- 30/11/2026 — Privacy e 404 nello stile nuovo (punto 9); file vecchi non usati tolti.
- 30/11/2026 — og.jpg e icone nuove; revisione da art director a 390/768/1440 (home, Come lavoriamo 5 passi, materiali, preventivo bagno e cucina con le 3 finiture, risultato) con due giri di rifinitura (punto 10).
- 30/11/2026 — Controlli Playwright (punto 11), 62 su 62 in 79 secondi, Chromium a 390 e 1440: console pulita e nessuno scorrimento laterale su tutte le 5 pagine, nessuna richiesta esterna e nessun cookie, scenario di prova 7.900–10.800 €, Avanti/Indietro conservano risposte e scena, WhatsApp 393240806426 con tutte le risposte e il giorno del sopralluogo, casa a 36°/108°/180°/252°/324° a metà dei passi (72° per passo), scorrendo tutta la home 0 fotogrammi oltre 50 ms e solo 8–12 ms di impaginazione in tutto (animazioni solo transform, opacity, clip-path).
- 30/11/2026 — Push fatto, GitHub Pages aggiornato; online gli stessi 62 controlli passano tutti (88 secondi). File di lavoro esclusi dal sito con _config.yml (punto 12). Lavoro del brief LUSSO completato. Ancora niente push finché privacy, lavori e 404 non sono nello stile nuovo.

- 02/12/2026 — Tolto ogni limite di zona: 283 controlli su 283 in locale.
