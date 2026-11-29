/* =========================================================================
   Home: servizi, prima e dopo, passi, punti di forza, zone, domande
   (tutti i contenuti arrivano da config.js)
   ========================================================================= */
(function () {
  'use strict';
  const C = window.CONFIG, SL = window.SL;
  const { $, $$, esc, icona, ridotto } = SL;

  /* ---------- Servizi ---------- */
  function servizi() {
    const ul = $('[data-servizi]');
    if (!ul) return;
    ul.innerHTML = C.servizi.map((s, i) => {
      const base = `assets/img/servizi/${s.id}`;
      return `<li class="servizio">
        <a href="preventivo.html?lavori=${encodeURIComponent(s.lavori.join(','))}" aria-label="${esc(s.nome)}: calcola il preventivo">
          <span class="servizio__foto" data-scopri><img src="${base}-640.webp" srcset="${base}-640.webp 640w, ${base}-1280.webp 1280w, ${base}-1920.webp 1920w" sizes="(min-width: 1024px) 300px, (min-width: 768px) 44vw, 80vw" width="640" height="480" alt="" loading="lazy" style="object-position:${esc(s.pos || '50% 50%')}"></span>
          <span class="servizio__num">${String(i + 1).padStart(2, '0')}</span>
          <span class="servizio__nome">${esc(s.nome)}</span>
          <span class="servizio__testo">${esc(s.testo)}</span>
          <span class="servizio__cta"><span>Calcola il prezzo</span>${icona('freccia', 'ic-freccia')}</span>
        </a>
      </li>`;
    }).join('');

    // guida del carosello (solo quando scorre in orizzontale)
    const barra = $('[data-guida-barra]'), prec = $('[data-guida-prec]'), succ = $('[data-guida-succ]');
    let attesa = false;
    const aggiorna = () => {
      attesa = false;
      const max = ul.scrollWidth - ul.clientWidth;
      if (max <= 1) return;
      const vis = ul.clientWidth / ul.scrollWidth;
      const pos = ul.scrollLeft / max;
      barra.style.transform = `translate3d(${(pos * (1 - vis) * 100).toFixed(2)}%,0,0) scaleX(${vis.toFixed(3)})`;
      barra.style.transformOrigin = 'left';
      prec.disabled = ul.scrollLeft < 4;
      succ.disabled = ul.scrollLeft > max - 4;
    };
    ul.addEventListener('scroll', () => { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } }, { passive: true });
    const passo = dir => {
      const card = ul.querySelector('.servizio');
      const w = card ? card.getBoundingClientRect().width + 14 : ul.clientWidth * .8;
      ul.scrollBy({ left: dir * w, behavior: ridotto() ? 'auto' : 'smooth' });
    };
    prec.addEventListener('click', () => passo(-1));
    succ.addEventListener('click', () => passo(1));
    SL.alCambioLarghezza(aggiorna);
    aggiorna();
  }

  /* ---------- Prima e dopo con le schede ---------- */
  function primaDopo() {
    const tabs = $('[data-pd-tabs]'), scena = $('[data-pd-scena]');
    if (!tabs || !scena) return;
    const lista = C.progetti.filter(p => p.home);
    const nomeTab = p => ({ bagno: 'Bagno', cucina: 'Cucina', completa: 'Casa intera' }[p.id] || C.tipiProgetto[p.tipi[0]] || p.titolo);
    tabs.innerHTML = lista.map((p, i) => `<button type="button" role="tab" id="tab-${p.id}" aria-controls="pd-pannello" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">${esc(nomeTab(p))}</button>`).join('');
    const mostra = (i, primaVolta) => {
      const p = lista[i];
      scena.setAttribute('aria-labelledby', 'tab-' + p.id);
      scena.innerHTML = `${SL.htmlPrimaDopo(p, { sizes: '(min-width: 1024px) 760px, 100vw', suggerisci: primaVolta, lazy: true })}
        <div class="pd-didascalia">
          <h3>${esc(p.titolo)}</h3>
          <p class="pd-meta"><span>${icona('pin')}${esc(p.luogo)}</span><span>${icona('calendario')}${esc(p.durata)}</span></p>
          <p>${esc(p.testo)}</p>
          <p class="pd-aiuto">${icona('info')}Trascina il cursore o usa le frecce della tastiera.</p>
          <a class="link-freccia" href="lavori.html">Guarda tutti i lavori ${icona('freccia', 'ic-freccia')}</a>
        </div>`;
      SL.primaDopo($('[data-pd]', scena));
      $$('[role="tab"]', tabs).forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    };
    tabs.addEventListener('click', e => { const b = e.target.closest('[role="tab"]'); if (b) mostra(+b.dataset.i); });
    tabs.addEventListener('keydown', e => {
      const b = e.target.closest('[role="tab"]'); if (!b) return;
      let i = +b.dataset.i;
      if (e.key === 'ArrowRight') i = (i + 1) % lista.length;
      else if (e.key === 'ArrowLeft') i = (i - 1 + lista.length) % lista.length;
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = lista.length - 1;
      else return;
      e.preventDefault(); mostra(i); tabs.children[i].focus();
    });
    mostra(0, true);
  }

  /* ---------- Come lavoriamo: la linea si disegna con lo scorrimento ---------- */
  function passi() {
    const ol = $('[data-passi]');
    if (!ol) return;
    ol.insertAdjacentHTML('beforeend', C.passi.map((p, i) => `<li class="passo" data-rivela>
      <span class="passo__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <div><h3><span class="vh">Passo ${i + 1}: </span>${esc(p.titolo)}</h3><p>${esc(p.testo)}</p></div>
    </li>`).join(''));
    const voci = $$('.passo', ol);
    // la linea finisce al centro dell'ultimo numero (ricalcolata solo se cambia la larghezza)
    const fine = () => { const u = voci[voci.length - 1].querySelector('.passo__num'); ol.style.setProperty('--fine', (ol.offsetHeight - (u.offsetTop + voci[voci.length - 1].offsetTop + 24)) + 'px'); };
    fine();
    SL.alCambioLarghezza(fine);
    if (ridotto()) { ol.style.setProperty('--p', 1); voci.forEach(v => v.classList.add('fatto')); return; }
    let attesa = false;
    const aggiorna = () => {
      attesa = false;
      const r = ol.getBoundingClientRect();
      const meta = window.innerHeight * .62;
      const alto = r.top + 24, basso = r.bottom - (parseFloat(ol.style.getPropertyValue('--fine')) || 64);
      const p = Math.min(1, Math.max(0, (meta - alto) / Math.max(1, basso - alto)));
      ol.style.setProperty('--p', p.toFixed(4));
      voci.forEach(v => { const n = v.querySelector('.passo__num').getBoundingClientRect(); v.classList.toggle('fatto', n.top + n.height / 2 <= meta); });
    };
    window.addEventListener('scroll', () => { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } }, { passive: true });
    SL.alCambioLarghezza(aggiorna);
    aggiorna();
  }

  /* ---------- Perché sceglierci, zone, domande ---------- */
  function testi() {
    const punti = $('[data-punti]');
    if (punti) punti.innerHTML = C.puntiForza.map(p => `<li class="punto" data-rivela>${icona(p.icona)}<h3>${esc(p.titolo)}</h3><p>${esc(p.testo)}</p></li>`).join('');
    const zone = $('[data-zone]');
    if (zone) zone.innerHTML = C.comuni.map(c => `<li>${esc(c)}</li>`).join('');
    const faq = $('[data-faq]');
    if (faq) faq.innerHTML = C.faq.map(f => `<details><summary>${esc(f.domanda)}${icona('piu')}</summary><div class="faq__risposta"><p>${esc(f.risposta)}</p></div></details>`).join('');
  }

  servizi();
  primaDopo();
  testi();
  passi();
  SL.rivela();
})();
