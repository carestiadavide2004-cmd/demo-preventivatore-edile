# Direzione artistica — Squadra & Livella (impresa di ristrutturazioni, Pescara)

## In una frase
**Disegno tecnico su calce**: pareti chiare, luce del giorno, linee di quota come in un progetto, un solo giallo "livella" per le azioni. Deve comunicare precisione, pulizia e costi chiari.

## Carattere
- **Archivo** (variabile, scaricato in fonts/: larghezza 62–125, peso 100–900). Una sola famiglia, usata in tre modi:
  - Titoli: larghezza 115–125, peso 640, interlinea 0,98–1,05, spaziatura −0,015em.
  - Etichette e numeri tecnici: larghezza 80, maiuscolo, peso 620, spaziatura 0,12em.
  - Testo: larghezza 100, peso 400, 17px, interlinea 1,6. Cifre tabellari per prezzi e misure.

## Palette (contrasto WCAG AA verificato)
| Nome | Hex | Uso |
|---|---|---|
| Calce | #F4F2ED | fondo principale |
| Carta | #FFFFFF | schede, campi |
| Inchiostro | #16191C | testo (16:1 su calce) |
| Grafite | #4F575E | testo secondario (6,5:1 su calce) |
| Ardesia | #1F2A30 | sezioni scure, barra in basso |
| Giallo livella | #F2C230 | pulsante principale e bolla del logo, sempre con testo inchiostro (10,5:1) |
| Ocra | #7A5A00 | piccoli testi d'accento su calce (5,7:1) |
| Linea | #D9D4CA | linee sottili e quote |
| Verde WhatsApp | #1E7A4C | pulsante WhatsApp, testo bianco (5,3:1) |
| Errore | #B3261E | messaggi di errore |

## Forme e spazi
- Angoli quasi vivi: raggio 6px su schede e pulsanti (rigore da cantiere). Foto con raggio 4px.
- Griglia a 12 colonne su computer, margini laterali clamp(20px, 5vw, 56px), sezioni clamp(80px, 11vw, 144px).
- Molto spazio bianco, linee sottili da 1px color Linea.

## Firma visiva
- **Linee di quota**: titoli di sezione con una quota tecnica (|—— 01 ——|), e la fascia di prezzo del risultato disegnata come una quota tra due tacche ("da 7.900 € |———| a 10.800 €").
- **Logo**: "Squadra & Livella" in Archivo largo, con la fiala della livella (rettangolo arrotondato con la bolla gialla al centro).

## Movimento (livello 1–2)
- Solo transform, opacity e clip-path. Entrate con opacità + 16px di spostamento (600 ms, ease-out).
- Foto che si scoprono dal basso (clip-path) nella sezione servizi.
- Linea dei 5 passi che si disegna allo scorrimento (scaleY legata alla posizione, nessuno scroll-jacking).
- Numero della fascia di prezzo che sale; barre del dettaglio che crescono (scaleX).
- Con prefers-reduced-motion: tutto fermo e già visibile.

## Regole da non violare
- Il giallo solo per l'azione principale (Calcola il preventivo / Avanti) e per la bolla: mai per i testi su fondo chiaro.
- Nessun numero inventato (anni, lavori fatti, clienti). Prima/dopo sempre con l'etichetta "Immagini dimostrative".
- Niente bonus edilizi o detrazioni, da nessuna parte.
