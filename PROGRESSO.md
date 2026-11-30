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
- [ ] 6. Preventivatore: pannello/fascia con le scene SVG isometriche (9 lavori), avanzamento con i passi, finiture che cambiano i materiali
- [ ] 7. Preventivatore: prenota il sopralluogo (giorno + fascia) nel messaggio WhatsApp, riepilogo PDF elegante
- [ ] 8. Lavori: restyling
- [ ] 9. Privacy e 404 nello stile nuovo
- [ ] 10. Revisione da art director (390/768/1440), due giri di rifinitura
- [ ] 11. Controlli Playwright (Chromium, max 5 minuti) + fluidità
- [ ] 12. Commit, push, verifica online, riassunto finale

## Dove sono arrivato
(aggiornato a ogni passo)
- 30/11/2026 — Home finita (punti 0–5): apertura con cornice allo scorrimento, servizi a righe con foto, casa 3D in 5 passi (js/casa.js), prima e dopo, materiali + nastro, lavori orizzontali, perché, zone, domande, contatti, footer. Immagini fisse della casa in assets/img/casa (rifarle con ?casa=1…5 se cambia la casa).
- ATTENZIONE: css/sito.css è nuovo; preventivo.html, lavori.html, privacy.html e 404.html usano ancora le classi vecchie (il vecchio CSS è nel commit 7b0b5a7). NON fare push finché il preventivatore non è rifatto (punto 6).
- Prossimo: punto 6 (preventivatore con le scene SVG).
