/* =========================================================================
   Pagina "Per le imprese": esempi e messaggio calcolati con i prezzi veri di config.js
   ========================================================================= */
(function () {
  'use strict';
  const C = window.CONFIG, SL = window.SL;
  if (!C || !SL || !SL.calcola) return;
  const { $, esc, icona, euro, migliaia } = SL;
  const fascia = f => `${migliaia(f[0])}–${migliaia(f[1])}\u00A0€`;
  const dati = e => ({ immobile: e.immobile, lavori: e.lavori, dettagli: e.risposte, finitura: e.finitura, extra: e.extra, quanti: {} });

  // il messaggio di esempio in alto usa il primo esempio
  const e0 = C.esempi[0], R0 = SL.calcola(dati(e0), C);
  const scrivi = (s, t) => { const el = $(s); if (el) el.textContent = t; };
  scrivi('[data-es-min]', euro(R0.min));
  scrivi('[data-es-max]', euro(R0.max));
  if (R0.durata) scrivi('[data-es-durata]', R0.durata.testo);
  const righe = $('[data-es-righe]'), extra = $('[data-es-extra]');
  if (righe) righe.innerHTML = R0.righe.map(x => `• ${esc(x.nome)}: ${esc(x.dettaglio)} – ${fascia(x.fascia)}`).join('<br>');
  if (extra) extra.innerHTML = R0.extra.map(x => `• ${esc(x.nome)} – ${fascia(x.fascia)}`).join('<br>');

  // i tre esempi, con la loro scena finita
  const box = $('[data-esempi]');
  if (box) box.innerHTML = C.esempi.map(e => {
    const R = SL.calcola(dati(e), C);
    const scena = SL.cantiereGalleria({ lavori: [e.lavori[0]], finitura: e.finitura, extra: [], nomi: {}, valori: id => SL.valori(C, dati(e), id) });
    const t = document.createElement('template');
    t.innerHTML = scena;
    const svg = t.content.querySelector('svg');
    if (svg) svg.classList.remove('luci'); // di giorno, più chiara
    return `<li><a class="imp-esempio" href="preventivo.html?esempio=${esc(e.id)}"><div class="imp-esempio__scena">${svg ? svg.outerHTML : ''}</div>
      <div class="imp-esempio__testo"><h3>${esc(e.titolo)}</h3><p>${esc(e.testo)}</p><p class="imp-esempio__prezzo">${euro(R.min)} – ${euro(R.max)}</p><span class="imp-esempio__apri">Prova questo esempio${icona('freccia-lunga')}</span></div></a></li>`;
  }).join('');
})();
