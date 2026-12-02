/* =========================================================================
   Home: servizi, prima e dopo, materiali, lavori, perché, zone (solo se ci sono comuni), domande
   (tutti i contenuti arrivano da config.js; le animazioni sono in movimento.js)
   ========================================================================= */
(function () {
  'use strict';
  const C = window.CONFIG, SL = window.SL;
  const { $, $$, esc, icona, ridotto } = SL;
  const due = n => String(n).padStart(2, '0');
  const computer = window.matchMedia('(min-width: 1024px)');

  /* ---------- 01 Servizi: righe editoriali + foto grande fissa (computer) ---------- */
  function servizi() {
    const ul = $('[data-servizi]');
    if (!ul) return;
    ul.innerHTML = C.servizi.map((s, i) => {
      const base = `assets/img/servizi/${s.id}`;
      return `<li class="servizio" data-i="${i}">
        <a class="servizio__link" href="preventivo.html?lavori=${encodeURIComponent(s.lavori.join(','))}" aria-label="${esc(s.nome)}: calcola il preventivo">
          <span class="servizio__num">${due(i + 1)}</span>
          <span class="servizio__nome">${esc(s.nome)}</span>
          <span class="servizio__testo">${esc(s.testo)}</span>
          <span class="servizio__foto" data-tenda><img src="${base}-640.webp" width="640" height="800" alt="" loading="lazy" style="object-position:${esc(s.pos || '50% 50%')}"></span>
          ${icona('freccia-lunga', 'servizio__freccia')}
        </a>
      </li>`;
    }).join('');

    const pannello = $('[data-servizi-pannello]');
    if (!pannello) return;
    let costruito = false, attiva = -1, z = 1;
    const voci = $$('.servizio', ul);
    function costruisci() {
      if (costruito || !computer.matches) return;
      costruito = true;
      pannello.innerHTML = C.servizi.map((s, i) => `<figure data-i="${i}"><img data-src="assets/img/servizi/${s.id}-1280.webp" width="1280" height="1600" alt="" style="object-position:${esc(s.pos || '50% 50%')}"></figure>`).join('') +
        `<p class="servizi__didascalia"><span data-pann-num>01 / ${due(C.servizi.length)}</span><span data-pann-nome></span></p>`;
      attiva = -1;
      attiva_(0);
    }
    const carica = i => { const img = pannello.querySelector(`figure[data-i="${i}"] img`); if (img && !img.src) img.src = img.dataset.src; };
    function attiva_(i) {
      if (!costruito || i === attiva) return;
      attiva = i;
      carica(i); carica(i + 1);
      const fig = pannello.querySelector(`figure[data-i="${i}"]`);
      $$('figure', pannello).forEach(f => f.classList.toggle('attiva', f === fig));
      fig.style.zIndex = String(++z);
      voci.forEach((v, k) => v.classList.toggle('attivo', k === i));
      const n = $('[data-pann-num]', pannello), nome = $('[data-pann-nome]', pannello);
      if (n) n.textContent = `${due(i + 1)} / ${due(C.servizi.length)}`;
      if (nome) nome.textContent = C.servizi[i].nome;
    }
    let sopra = false;
    voci.forEach((v, i) => {
      v.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { sopra = true; attiva_(i); } });
      v.addEventListener('focusin', () => attiva_(i));
    });
    ul.addEventListener('pointerleave', () => { sopra = false; });
    // allo scorrimento: la riga al centro dello schermo
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(el => {
        el.forEach(x => { if (x.isIntersecting && !sopra) attiva_(+x.target.dataset.i); });
      }, { rootMargin: '-48% 0px -48% 0px' });
      voci.forEach(v => io.observe(v));
    }
    costruisci();
    computer.addEventListener('change', costruisci);
  }

  /* ---------- 03 Prima e dopo con le schede ---------- */
  function primaDopo() {
    const tabs = $('[data-pd-tabs]'), scena = $('[data-pd-scena]');
    if (!tabs || !scena) return;
    const lista = C.progetti.filter(p => p.home);
    const nomeTab = p => p.scheda || p.titolo;
    tabs.innerHTML = lista.map((p, i) => `<button type="button" role="tab" id="tab-${p.id}" aria-controls="pd-pannello" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">${esc(nomeTab(p))}</button>`).join('');
    const mostra = (i, primaVolta) => {
      const p = lista[i];
      scena.setAttribute('aria-labelledby', 'tab-' + p.id);
      scena.innerHTML = `${SL.htmlPrimaDopo(p, { sizes: '(min-width: 1024px) 66vw, 100vw', suggerisci: primaVolta, lazy: true })}
        <div class="pd-didascalia">
          <h3>${esc(p.titolo)}</h3>
          <p class="pd-meta"><span>${esc(p.luogo)}</span><span>${esc(p.lavoro)}</span></p>
          <p>${esc(p.testo)}</p>
          <a class="link-freccia" href="lavori.html">Tutti i lavori ${icona('freccia-lunga')}</a>
        </div>`;
      const pd = $('[data-pd]', scena);
      SL.primaDopo(pd);
      $$('[role="tab"]', tabs).forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      if (!primaVolta && window.gsap && !ridotto()) {
        window.gsap.fromTo(pd, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut', clearProps: 'clipPath' });
        window.gsap.fromTo($$('img', pd), { scale: 1.1 }, { scale: 1, duration: 1.6, ease: 'expo.out', clearProps: 'transform' });
        window.gsap.from($('.pd-didascalia', scena).children, { autoAlpha: 0, y: 18, duration: .9, ease: 'expo.out', stagger: .06, delay: .25 });
      }
    };
    tabs.addEventListener('click', e => { const b = e.target.closest('[role="tab"]'); if (b && b.getAttribute('aria-selected') !== 'true') mostra(+b.dataset.i); });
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

  /* ---------- 04 Materiali e striscia che scorre ---------- */
  function materiali() {
    const g = $('[data-materiali]');
    if (g && C.materiali) {
      g.innerHTML = C.materiali.map(m => {
        const b = `assets/img/materiali/${m.id}`;
        return `<figure class="materiale">
          <div class="materiale__foto" data-tenda><img src="${b}-1280.webp" srcset="${b}-640.webp 640w, ${b}-1280.webp 1280w, ${b}-1920.webp 1920w" sizes="(min-width: 1024px) 40vw, (min-width: 640px) 44vw, 72vw" width="1280" height="1600" alt="${esc(m.nome)}, primo piano" loading="lazy" style="object-position:${esc(m.pos || '50% 50%')}" data-parallasse></div>
          <figcaption><span class="materiale__nome">${esc(m.nome)}</span><span class="materiale__uso">${esc(m.uso)}</span></figcaption>
        </figure>`;
      }).join('');
    }
    const n = $('[data-nastro]');
    if (n && C.nastroMateriali) {
      const gruppo = C.nastroMateriali.map(p => `<span>${esc(p)}</span><i></i>`).join('');
      n.innerHTML = `<div class="nastro__traccia"><div class="nastro__gruppo">${gruppo}</div><div class="nastro__gruppo">${gruppo}</div></div>`;
      // ferma la striscia quando non si vede (risparmia batteria)
      if ('IntersectionObserver' in window) new IntersectionObserver(v => n.classList.toggle('fermo', !v[0].isIntersecting)).observe(n);
    }
  }

  /* ---------- 05 Lavori: anteprima orizzontale (frecce e swipe) ---------- */
  function lavori() {
    const ul = $('[data-scorri-lavori]');
    if (!ul) return;
    ul.innerHTML = C.progetti.map(p => {
      const b = `assets/img/lavori/${p.id}-dopo`;
      return `<li class="lavoro-card"><a href="lavori.html#${esc(p.id)}">
        <div class="lavoro-card__foto" data-tenda><img src="${b}-640.webp" srcset="${b}-640.webp 640w, ${b}-1280.webp 1280w" sizes="(min-width: 1024px) 34vw, (min-width: 640px) 48vw, 80vw" width="640" height="800" alt="${esc(p.titolo)} (immagine dimostrativa)" loading="lazy"></div>
        <h3>${esc(p.titolo)}</h3>
        <p>${esc(p.luogo)} · ${esc(p.lavoro)}</p>
      </a></li>`;
    }).join('') + `<li class="lavoro-card lavoro-card--tutti"><a href="lavori.html"><strong>Tutti i <em>lavori</em></strong>${icona('freccia-lunga')}</a></li>`;

    const barra = $('[data-guida-barra]'), prec = $('[data-guida-prec]'), succ = $('[data-guida-succ]');
    let attesa = false;
    const aggiorna = () => {
      attesa = false;
      const max = ul.scrollWidth - ul.clientWidth;
      const vis = Math.min(1, ul.clientWidth / Math.max(1, ul.scrollWidth));
      const pos = max > 1 ? ul.scrollLeft / max : 0;
      barra.style.transform = `translate3d(${(pos * (1 - vis) * 100).toFixed(2)}%,0,0) scaleX(${vis.toFixed(3)})`;
      prec.disabled = ul.scrollLeft < 4;
      succ.disabled = max <= 1 || ul.scrollLeft > max - 4;
    };
    barra.style.transformOrigin = 'left';
    ul.addEventListener('scroll', () => { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } }, { passive: true });
    const passo = dir => {
      const card = ul.querySelector('.lavoro-card');
      const w = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(ul).columnGap || 16) : ul.clientWidth * .8;
      ul.scrollBy({ left: dir * w, behavior: ridotto() ? 'auto' : 'smooth' });
    };
    prec.addEventListener('click', () => passo(-1));
    succ.addEventListener('click', () => passo(1));
    SL.alCambioLarghezza(aggiorna);
    window.addEventListener('load', aggiorna);
    aggiorna();
  }

  /* ---------- 06 Perché, 07 domande ---------- */
  function testi() {
    const punti = $('[data-punti]');
    if (punti) punti.innerHTML = C.puntiForza.map((p, i) => `<li class="punto" data-sale><span class="punto__num">${due(i + 1)}</span><h3>${esc(p.titolo)}</h3><p>${esc(p.testo)}</p></li>`).join('');
    const faq = $('[data-faq]');
    if (faq) faq.innerHTML = C.faq.map(f => `<details data-sale><summary>${esc(f.domanda)}<span class="faq__segno" aria-hidden="true"></span></summary><div class="faq__risposta"><p>${esc(f.risposta)}</p></div></details>`).join('');
  }

  /* ---------- Zone servite: esiste solo se "comuni" in config.js ha dei nomi ---------- */
  function zone() {
    const dopo = $('#domande');
    if (!dopo || !(C.comuni || []).length) return;
    dopo.insertAdjacentHTML('beforebegin', `<section class="sez" id="zone" aria-labelledby="zone-titolo" data-fondo="cemento"><div class="contenitore">
      <div class="sez-testa sez-testa--riga">
        <p class="etichetta"><span></span><span class="etichetta__linea" data-linea></span><span>Zone servite</span></p>
        <h2 id="zone-titolo" data-titolo>${SL.ricco(C.testi.zoneTitolo)}</h2>
        ${C.impresa.zona ? `<p class="intro" data-sale>${esc(C.impresa.zona)}</p>` : ''}
      </div>
      <ul class="zone__lista" role="list">${C.comuni.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div></section>`);
    // numerazione continua
    $$('main .etichetta').filter(e => e.querySelector('.etichetta__linea')).forEach((e, i) => { e.firstElementChild.textContent = due(i + 1); });
  }

  servizi();
  primaDopo();
  materiali();
  lavori();
  zone();
  testi();
  SL.magneti();
})();
