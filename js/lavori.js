/* =========================================================================
   Pagina Lavori: griglia editoriale, filtri, prima/dopo e foto a tutto schermo
   (i progetti arrivano da config.js → progetti e tipiProgetto)
   ========================================================================= */
(function () {
  'use strict';
  const C = window.CONFIG, SL = window.SL;
  const { $, $$, esc, icona, ridotto } = SL;
  const ul = $('[data-progetti]');
  if (!ul) return;
  const P = C.progetti;
  const due = n => String(n).padStart(2, '0');
  const g = window.gsap, ST = window.ScrollTrigger;
  const conGsap = !!(g && ST && !ridotto());
  if (conGsap) g.registerPlugin(ST);
  let filtro = 'tutti';

  /* ---------- Griglia ---------- */
  ul.innerHTML = P.map((p, i) => `<li class="progetto" id="${esc(p.id)}" data-progetto="${i}">
      <div class="progetto__foto">${SL.htmlPrimaDopo(p, { sizes: '(min-width: 900px) 62vw, 100vw', lazy: i > 0 })}</div>
      <div class="progetto__corpo">
        <p class="progetto__num">${due(i + 1)}</p>
        <ul class="progetto__tipi" role="list" aria-label="Tipo di lavoro">${p.tipi.map(t => `<li>${esc(C.tipiProgetto[t] || t)}</li>`).join('')}</ul>
        <h2>${esc(p.titolo)}</h2>
        <p class="progetto__meta"><span>${esc(p.luogo)}</span><span>${esc(p.durata)}</span></p>
        <p class="progetto__testo">${esc(p.testo)}</p>
        <button class="link-freccia progetto__apri" type="button" data-apri="${i}" aria-haspopup="dialog" aria-label="Apri le foto a tutto schermo: ${esc(p.titolo)}">Apri le foto${icona('freccia-lunga')}</button>
      </div>
    </li>`).join('');
  $$('[data-pd]', ul).forEach(SL.primaDopo);
  const carte = $$('.progetto', ul);

  /* ---------- Foto che si rivelano (tendina dal basso + leggero ritorno di scala) ---------- */
  const rivelate = new Set();
  function rivela(c, subito) {
    if (rivelate.has(c)) return;
    rivelate.add(c);
    if (!conGsap) return;
    const f = $('.progetto__foto', c), imgs = $$('.pd img', c), testi = $('.progetto__corpo', c).children;
    if (subito) { g.set(f, { clearProps: 'clipPath' }); g.set(imgs, { clearProps: 'transform' }); g.set(testi, { clearProps: 'all' }); return; }
    g.to(f, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.35, ease: 'power4.inOut', clearProps: 'clipPath' });
    g.to(imgs, { scale: 1, duration: 2, ease: 'expo.out', delay: .1, clearProps: 'transform' });
    g.to(testi, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .06, delay: .35, clearProps: 'all' });
  }
  function prepara(c) {
    if (!conGsap) return;
    g.set($('.progetto__foto', c), { clipPath: 'inset(100% 0% 0% 0%)' });
    g.set($$('.pd img', c), { scale: 1.12 });
    g.set($('.progetto__corpo', c).children, { autoAlpha: 0, y: 22 });
    ST.create({ trigger: c, start: 'top 86%', once: true, onEnter: () => rivela(c) });
  }

  /* ---------- Filtri ---------- */
  const box = $('[data-filtri]');
  const conteggio = $('[data-conteggio]');
  const tipi = Object.keys(C.tipiProgetto).filter(t => P.some(p => p.tipi.includes(t)));
  const quanti = t => (t === 'tutti' ? P.length : P.filter(p => p.tipi.includes(t)).length);
  const nomeTipo = t => (t === 'tutti' ? 'Tutti' : C.tipiProgetto[t]);
  box.innerHTML = ['tutti'].concat(tipi).map(t => `<button type="button" data-filtro="${t}" aria-pressed="false">${esc(nomeTipo(t))}<small>${due(quanti(t))}</small></button>`).join('');
  const visibili = () => P.map((p, i) => i).filter(i => filtro === 'tutti' || P[i].tipi.includes(filtro));

  function applica(t, anima) {
    filtro = t;
    $$('[data-filtro]', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filtro === t)));
    const vis = visibili();
    carte.forEach((c, i) => {
      const k = vis.indexOf(i);
      c.hidden = k < 0;
      c.classList.toggle('progetto--destra', k % 2 === 1);
      c.classList.remove('entra');
      c.style.animationDelay = '';
    });
    if (anima) {
      // i lavori mostrati dal filtro compaiono subito (senza aspettare lo scorrimento)
      vis.forEach(i => rivela(carte[i], true));
      if (!ridotto()) {
        void ul.offsetWidth; // riparte l'animazione di entrata
        vis.forEach((i, k) => { carte[i].style.animationDelay = Math.min(k, 4) * 70 + 'ms'; carte[i].classList.add('entra'); });
      }
      if (conGsap) ST.refresh();
    }
    const n = vis.length;
    conteggio.textContent = t === 'tutti' ? `${n} lavori di esempio` : `${n} ${n === 1 ? 'lavoro' : 'lavori'} su ${P.length} · ${nomeTipo(t)}`;
    // il filtro resta nell'indirizzo (utile per ricaricare o condividere)
    try {
      const u = new URL(location.href);
      if (t === 'tutti') u.searchParams.delete('tipo'); else u.searchParams.set('tipo', t);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) { /* niente */ }
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-filtro]');
    if (b && b.dataset.filtro !== filtro) applica(b.dataset.filtro, true);
  });

  // lavoro aperto dalla home (lavori.html#bagno): si va dritti lì, senza tendine
  let arrivo = null;
  try { arrivo = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch (e) { arrivo = null; }
  if (arrivo && !carte.includes(arrivo)) arrivo = null;
  let iniziale = 'tutti';
  try { const q = new URLSearchParams(location.search).get('tipo'); if (q && tipi.includes(q)) iniziale = q; } catch (e) { /* niente */ }
  if (arrivo && iniziale !== 'tutti' && !P[+arrivo.dataset.progetto].tipi.includes(iniziale)) iniziale = 'tutti';
  applica(iniziale, false);
  if (arrivo) {
    carte.forEach(c => rivela(c, true));
    arrivo.classList.add('progetto--arrivo');
    const vai = () => arrivo.scrollIntoView({ block: 'start' });
    requestAnimationFrame(vai);
    window.addEventListener('load', vai, { once: true });
  } else carte.forEach(prepara);

  /* ---------- Foto a tutto schermo ---------- */
  const lb = $('#lightbox');
  if (!lb || !lb.showModal) {
    // senza <dialog>: il pulsante porta alla foto grande
    $$('[data-apri]', ul).forEach(b => b.addEventListener('click', () => { location.href = `assets/img/lavori/${P[+b.dataset.apri].id}-dopo-1920.webp`; }));
    return;
  }
  // le due foto entrano nella pagina solo alla prima apertura
  const img = {};
  ['prima', 'dopo'].forEach(q => {
    const i = document.createElement('img');
    i.width = 1280; i.height = 853; i.alt = ''; i.draggable = false; i.decoding = 'async';
    if (q === 'prima') i.className = 'nascosta';
    img[q] = i;
  });
  const figura = $('[data-lb-figura]', lb), palco = $('[data-lb-palco]', lb);
  const prec = $('[data-lb-prec]', lb), succ = $('[data-lb-succ]', lb), naviga = $('[data-lb-naviga]', lb);
  const annuncio = $('[data-lb-annuncio]', lb);
  let lista = [], pos = 0, vista = 'dopo', apritore = null;

  function mostraVista(v, annuncia) {
    vista = v;
    ['prima', 'dopo'].forEach(q => { img[q].classList.toggle('nascosta', v !== q); img[q].setAttribute('aria-hidden', String(v !== q)); });
    $$('[data-lb-vista]', lb).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lbVista === v)));
    if (annuncia) annuncio.textContent = v === 'prima' ? 'Foto prima dei lavori' : 'Foto dopo i lavori';
  }
  function carica(annuncia) {
    const p = P[lista[pos]];
    ['prima', 'dopo'].forEach(q => {
      const b = `assets/img/lavori/${p.id}-${q}`;
      img[q].srcset = `${b}-640.webp 640w, ${b}-1280.webp 1280w, ${b}-1920.webp 1920w`;
      img[q].sizes = '(min-width: 1440px) 1400px, 100vw';
      img[q].src = `${b}-1280.webp`;
      img[q].alt = q === 'prima' ? `Prima dei lavori: ${p.titolo} (immagine dimostrativa)` : `Dopo i lavori: ${p.titolo} (immagine dimostrativa)`;
    });
    if (!img.dopo.isConnected) figura.append(img.prima, img.dopo);
    $('#lb-titolo', lb).textContent = p.titolo;
    $('[data-lb-meta]', lb).textContent = `${p.luogo} · ${p.durata} · ${p.tipi.map(t => C.tipiProgetto[t] || t).join(', ')}`;
    $('[data-lb-conta]', lb).textContent = `${due(pos + 1)} / ${due(lista.length)}`;
    const uno = lista.length < 2;
    naviga.hidden = uno;
    mostraVista(vista, false);
    if (annuncia) annuncio.textContent = `${p.titolo}, ${pos + 1} di ${lista.length}, foto ${vista} i lavori`;
    // prepara le foto del lavoro successivo
    if (!uno) { const n = P[lista[(pos + 1) % lista.length]]; const pre = new Image(); pre.src = `assets/img/lavori/${n.id}-dopo-1280.webp`; }
  }
  function cambia(d) {
    if (lista.length < 2) return;
    pos = (pos + d + lista.length) % lista.length;
    if (figura.getAnimations) figura.getAnimations().forEach(a => a.cancel());
    if (ridotto() || !figura.animate) { carica(true); return; }
    const x = d > 0 ? -32 : 32;
    const via = figura.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(${x}px,0,0)` }], { duration: 180, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    via.finished.then(() => {
      carica(true);
      figura.animate([{ opacity: 0, transform: `translate3d(${-x}px,0,0) scale(1.02)` }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
      via.cancel();
    }, () => { /* annullata da un cambio più rapido */ });
  }
  function apri(i, da) {
    lista = visibili();
    pos = Math.max(0, lista.indexOf(i));
    vista = 'dopo';
    apritore = da || null;
    carica(false);
    document.documentElement.classList.add('lb-aperta');
    lb.showModal();
    $('[data-lb-chiudi]', lb).focus();
  }
  ul.addEventListener('click', e => { const b = e.target.closest('[data-apri]'); if (b) apri(+b.dataset.apri, b); });
  $('[data-lb-chiudi]', lb).addEventListener('click', () => lb.close());
  prec.addEventListener('click', () => cambia(-1));
  succ.addEventListener('click', () => cambia(1));
  $$('[data-lb-vista]', lb).forEach(b => b.addEventListener('click', () => mostraVista(b.dataset.lbVista, true)));
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); cambia(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); cambia(1); }
  });
  lb.addEventListener('close', () => {
    document.documentElement.classList.remove('lb-aperta');
    if (apritore) apritore.focus({ preventScroll: true });
  });
  // dito: scorri a destra o a sinistra per cambiare lavoro, tocca la foto per passare da prima a dopo
  let x0 = null, y0 = 0;
  palco.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || (e.button !== undefined && e.button !== 0)) return;
    x0 = e.clientX; y0 = e.clientY;
  });
  palco.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) cambia(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && e.target.closest('[data-lb-figura]')) mostraVista(vista === 'dopo' ? 'prima' : 'dopo', true);
  });
  palco.addEventListener('pointercancel', () => { x0 = null; });
})();
