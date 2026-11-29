# Direzione artistica — Squadra & Livella · versione "lusso"

## In una frase
**Rivista di architettura**: avorio e travertino, grafite profonda, un filo d'ottone spazzolato. Titoli Bodoni enormi, foto grandi a tutto campo, numeri di sezione ("01 —") e linee sottilissime. Il movimento è lento e preciso, come una porta di pregio che si chiude bene.

## Caratteri (in fonts/, woff2, font-display: swap)
- **Bodoni Moda** (variabile: peso 400–900, dimensione ottica 6–96, più il corsivo) per i titoli. Didone italiana, alto contrasto: lusso da rivista. Peso 400–500, interlinea 0,98–1,05, spaziatura −0,02em sui titoli grandi. Il **corsivo** solo per una parola d'accento per titolo ("Spazi che *durano* nel tempo").
- **Jost** (variabile, peso 100–900) per i testi: 400 a 17px (interlinea 1,65), 300 per le introduzioni grandi, 500 maiuscolo con spaziatura 0,2em per le etichette (12–13px). Stessa fonderia del Bodoni Moda: stanno bene insieme.
- Mai altri caratteri. Numeri dei prezzi con cifre tabellari.

## Palette (contrasto WCAG AA verificato)
| Nome | Hex | Uso |
|---|---|---|
| Avorio | #F4EFE7 | fondo principale |
| Travertino | #E9E0D2 | sezioni alternate, schede |
| Pietra | #CFC4B3 | linee e bordi (solo decorazione, mai testo) |
| Grafite | #1D1C1A | testo (14,9:1 su avorio), sezioni scure |
| Grafite chiara | #5B554D | testo secondario (6,4:1 su avorio) |
| Ottone | #B08D57 | pulsante principale (testo grafite 5,5:1), linee, dettagli; su fondo scuro anche testo (5,5:1). **Mai testo su fondo chiaro** |
| Bronzo | #73582F | piccoli testi d'accento su fondo chiaro (5,8:1 su avorio, 5,1:1 su travertino) |
| Nebbia | #B9B0A3 | testo secondario su grafite (7,9:1) |
| Verde WhatsApp | #1E7A4C | solo il pulsante WhatsApp, testo bianco (5,3:1) |

## Impaginazione
- Griglia a 12 colonne sul computer, margini laterali clamp(20px, 5.5vw, 88px), sezioni clamp(96px, 14vw, 200px).
- Numero di sezione in ogni testata: "01 — Servizi" in Jost maiuscolo, con una linea sottile (1px Pietra) che si disegna.
- Titoli enormi (fino a 9rem sul computer), foto grandi che sbordano, tanto spazio vuoto.
- Angoli vivi (raggio 0) su foto e pulsanti; l'unico raggio è quello della cornice della foto d'apertura mentre si chiude.
- Linee da 1px, mai ombre pesanti.

## Firma visiva
- **La casa che ruota** in "Come lavoriamo": un plastico 3D in CSS che fa un giro completo (72° a passo) e passa da vecchia a nuova.
- **Il cantiere animato** nel preventivatore: illustrazioni isometriche SVG della stanza che avanzano a ogni risposta.
- Logo: "Squadra & Livella" in Bodoni maiuscoletto spaziato, con la "&" in corsivo d'ottone.

## Movimento (livello 3: GSAP + ScrollTrigger + SplitText scaricati nel sito)
- Solo transform, opacity e clip-path. Nessuno scroll-jacking (niente Lenis, lo scorrimento resta quello del telefono).
- Apertura: logo e una linea che si disegna, 1,1 s, solo alla prima visita della sessione.
- Titoli che salgono riga per riga dietro una maschera (0,9–1,1 s, sfalsati di 0,08 s).
- Foto che si rivelano a tendina (clip-path dal basso) con un ritorno di scala da 1,15 a 1.
- Fondo che cambia colore con una dissolvenza di 0,9 s (avorio → grafite → travertino) quando cambia sezione.
- Sul computer: cursore discreto (cerchio di 10px che diventa 64px su link e foto) e pulsanti principali magnetici. Disattivati su touch.
- Con prefers-reduced-motion: niente movimento, tutto subito visibile; la casa diventa 5 immagini fisse.

## Regole da non violare
- L'ottone si usa poco: pulsante principale, linee, dettagli. Mai due accenti.
- Nessun numero inventato (anni, cantieri, clienti). Prima/dopo sempre "Immagini dimostrative".
- Niente bonus, detrazioni o agevolazioni, da nessuna parte.
- Foto solo calde e di pregio (marmo, legno, pietra, luce calda). Niente che sembri economico.
