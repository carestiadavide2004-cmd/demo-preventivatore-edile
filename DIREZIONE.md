# Direzione artistica — Squadra & Livella · versione "imprese"

## In una frase
**Solido, curato e di pregio**: un cantiere fatto bene che trasforma la casa in qualcosa di esclusivo. Calce, pietra e cemento caldo, sezioni piene color grafite, titoli robusti come un'iscrizione sulla facciata, e un solo accento: l'ocra, il pigmento degli intonaci a calce.

## Caratteri (in fonts/, woff2, font-display: swap)
- **Besley** (variabile 400–900, più il corsivo) per i titoli. È un Clarendon: il carattere delle insegne e delle targhe di metà Ottocento, con grazie spesse e angoli pieni. Elegante ma costruito, non "di moda" come il Bodoni. Peso 500, interlinea 1,02–1,1, spaziatura −0,03em sui titoli grandi. Il **corsivo in ocra** solo per una parola d'accento per titolo ("all'ultima *finitura*").
- **Hanken Grotesk** (variabile 100–900) per i testi: 400 a 17px; 600 per pulsanti ed etichette. I pulsanti sono in minuscolo normale (il maiuscolo molto spaziato sapeva di moda).
- Nessuno dei due è usato nelle altre demo (Fraunces, Figtree, Instrument Serif/Sans, Archivo).

## Palette (contrasto WCAG AA verificato con la formula ufficiale)
| Nome | Hex | Uso | Contrasto |
|---|---|---|---|
| Avorio | #F2EDE4 | fondo principale | grafite sopra 13,8:1 |
| Calce | #FAF8F4 | schede e campi | grafite sopra 15,2:1 |
| Travertino | #E4DBCC | sezioni chiare alternate | grafite sopra 11,7:1 |
| Cemento caldo | #C9C1B5 | sezioni piene | grafite sopra 9,0:1 |
| Pietra | #B9AF9F | solo decorazione, mai testo | – |
| Grafite | #22211F | testo e sezioni piene | avorio sopra 13,8:1 |
| Grafite chiara | #2D2B28 | schede su grafite | avorio sopra 12,1:1 |
| Fumo | #57514A | testo secondario su chiaro | 6,7:1 avorio · 5,7:1 travertino (su cemento diventa #453F39: 5,8:1) |
| Nebbia | #BDB4A7 | testo secondario su grafite | 7,9:1 |
| **Ocra** | #C98A3A | l'accento: pulsante principale, linee | testo grafite sopra 5,5:1. Mai testo su chiaro |
| Ocra chiara | #E0A458 | accento su fondo scuro | 7,4:1 su grafite |
| Ocra bruciata | #7E4C14 | accento scritto su fondo chiaro | 6,1:1 avorio · 5,2:1 travertino (su cemento diventa #643B0D: 5,4:1) |
| Verde WhatsApp | #1E7A4C | solo il pulsante WhatsApp | testo bianco 5,3:1 |

Perché l'ocra e non l'ottone: l'ottone parla di arredo di lusso; l'ocra è una terra vera, colora gli intonaci delle case abruzzesi ed è parente del giallo di cantiere.

## Impaginazione
- Sezioni piene che si alternano: avorio → grafite → cemento → grafite → avorio → grafite → cemento → avorio → travertino → grafite. Grafite e cemento hanno una grana leggerissima, come un intonaco fine (assets/img/grana.webp).
- Griglia a 12 colonne, margini clamp(20px, 5.5vw, 88px). Angoli vivi, nessuna ombra pesante.
- Linee piene da 2px dove comincia un elenco, da 1px tra le righe.
- Hero: la casa occupa la parte alta, il titolo sta sulla fascia piena di grafite in basso. Il testo non copre mai il soggetto.

## Firma visiva
- **La linea di quota** del disegno tecnico (con le due tacche oblique) in ogni etichetta di sezione.
- **La cornice video** in "Come lavoriamo": 5 riprese vere, con filo esterno, angoli vivi e linea di quota ocra.
- **Il cantiere animato** nel preventivatore: 13 scene isometriche SVG che avanzano a ogni risposta.
- Logo: "Squadra & Livella" in Besley, con la "&" in corsivo ocra.

## Foto
Metà "lavoro" (mattone in mano, ponteggio, frattazzo, livella sulla lastra, tegole in posa, colla stesa) e metà "risultato" (villa in muratura, facciate chiare, interni caldi). Toni scaldati e saturazione abbassata con lo stesso trattamento, così sembrano della stessa mano. Mai visi riconoscibili, loghi, case di legno o cantieri sporchi.

## Movimento (livello 3: GSAP + ScrollTrigger + SplitText scaricati nel sito)
- Solo transform, opacity e clip-path. Nessuno scroll-jacking.
- Titoli che salgono dietro una maschera, foto a tendina, fondo che cambia colore tra le sezioni, video dei 5 passi in dissolvenza, cantiere animato, cursore discreto e pulsanti magnetici solo sul computer.
- Con prefers-reduced-motion: niente movimento, tutto subito visibile.

## Regole da non violare
- Un solo accento. Ocra per pulsante principale, linee e parola in corsivo.
- Nessun numero inventato, niente bonus o detrazioni, mai scrivere se il sopralluogo è gratuito o a pagamento.
- Prima/dopo sempre con "Immagini dimostrative".
