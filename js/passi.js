/* =========================================================================
   "Come lavoriamo": una cornice agganciata accanto ai 5 passi, con 5 rendering
   della stessa villa nelle 5 fasi del cantiere.
   - Lo scorrimento resta quello del telefono: qui si LEGGE solo la posizione.
   - Le 5 immagini sono impilate: al cambio di passo si muove solo l'opacità (0,6 s).
   - L'immagine attiva fa uno zoom lentissimo (1 → 1,06 in 8 s), come un drone che
     si avvicina. Solo transform, e solo mentre la cornice è sullo schermo.
   - Si caricano solo l'immagine attuale e la successiva, quando la sezione è vicina.
   - Con "riduci movimento": niente zoom, cambio immediato.
   ========================================================================= */
(function () {
  'use strict';
  const C = window.CONFIG;
  const sez = document.querySelector('[data-metodo]');
  if (!sez || !C || !C.passi || !('IntersectionObserver' in window)) return;
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const due = n => String(n).padStart(2, '0');

  const lista = sez.querySelector('[data-passi]');
  const pista = sez.querySelector('[data-metodo-pista]');
  const palco = sez.querySelector('[data-metodo-palco]');
  const barra = sez.querySelector('[data-metodo-barra]');
  const conta = sez.querySelector('[data-metodo-conta]');
  if (!lista || !pista || !palco) return;

  const ridotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ZOOM = [{ transform: 'translate3d(0,0,0) scale(1)' }, { transform: 'translate3d(0,0,0) scale(1.06)' }];

  /* ---------- I 5 passi e la cornice (testi, immagini e credito dal config) ---------- */
  lista.innerHTML = C.passi.map((p, i) => `<li class="metodo-passo">
      <p class="metodo-passo__num" aria-hidden="true">${due(i + 1)}</p>
      <h3><span class="vh">Passo ${i + 1}: </span>${esc(p.titolo)}</h3>
      <p class="metodo-passo__testo">${esc(p.testo)}</p>
    </li>`).join('');
  const cr = C.passiCredito;
  const credito = cr ? `<p class="clip__credito">Rendering dimostrativo · Modello 3D «<a href="${esc(cr.url)}" target="_blank" rel="noopener">${esc(cr.modello)}</a>» di ${esc(cr.autore)}, <a href="${esc(cr.licenzaUrl)}" target="_blank" rel="noopener">${esc(cr.licenza)}</a>, modificato</p>` : '';
  const cornice = document.createElement('div');
  cornice.className = 'clip';
  cornice.innerHTML = `<div class="clip__quadro" aria-hidden="true">${C.passi.map(p => '<div class="clip__strato via"' + (p.fuoco ? ` style="--fuoco:${esc(p.fuoco)}"` : '') + '><img alt="" width="1800" height="1200" decoding="async"></div>').join('')}</div>
    <span class="clip__quota" aria-hidden="true"></span>${credito}`;
  palco.insertBefore(cornice, palco.firstChild);
  sez.classList.add('metodo--video');

  const passi = $$('.metodo-passo', lista);
  const strati = $$('.clip__strato', cornice);
  const img = strati.map(s => s.firstElementChild);
  const n = passi.length;
  const zoom = new Array(n).fill(null);
  let attivo = -1, pulizia = 0, vicina = false, visibile = false;

  /* ---------- Caricamento: 640, 1280 o 1800 px secondo lo schermo ---------- */
  function carica(i) {
    if (i < 0 || i >= n || !C.passi[i].foto || img[i].getAttribute('src')) return;
    const b = C.passi[i].foto;
    img[i].sizes = '(min-width: 1024px) 55vw, 92vw';
    img[i].srcset = `${b}-640.webp 640w, ${b}-1280.webp 1280w, ${b}-1800.webp 1800w`;
    img[i].src = b + '-1280.webp';
  }

  /* ---------- Zoom "drone": parte solo sull'immagine attiva e visibile ---------- */
  function muovi() {
    if (ridotto || !img[0].animate) return;
    zoom.forEach((z, i) => { if (z && i !== attivo) z.pause(); }); // chi esce resta fermo dov'è, niente scatti
    if (attivo < 0) return;
    if (visibile && !document.hidden) {
      if (!zoom[attivo]) zoom[attivo] = img[attivo].animate(ZOOM, { duration: 8000, easing: 'cubic-bezier(.33, 0, .4, 1)', fill: 'forwards' });
      else if (zoom[attivo].playState === 'paused') zoom[attivo].play();
    } else if (zoom[attivo]) zoom[attivo].pause();
  }

  function vai(a) {
    if (a === attivo) return;
    const prima = attivo;
    attivo = a;
    // durante la dissolvenza servono solo l'immagine di prima e quella nuova; poi resta solo la nuova
    [prima, a].forEach(i => { if (i >= 0) strati[i].classList.remove('via'); });
    clearTimeout(pulizia);
    pulizia = setTimeout(() => strati.forEach((s, i) => {
      const via = i !== attivo;
      s.classList.toggle('via', via);
      // nascosta: lo zoom riparte da 1 la prossima volta
      if (via && zoom[i]) { zoom[i].cancel(); zoom[i] = null; }
    }), ridotto ? 0 : 700);
    // strati sovrapposti: si vedono tutti quelli fino al passo attuale, quindi mai un lampo scuro
    strati.forEach((s, i) => s.classList.toggle('su', i <= a));
    passi.forEach((p, i) => {
      p.classList.toggle('attivo', i === a);
      p.classList.toggle('passato', i < a);
      if (i === a) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
    });
    if (conta) conta.textContent = due(a + 1);
    if (ridotto && barra) barra.style.transform = `scaleX(${(a + 1) / n})`;
    if (vicina) { carica(a); carica(a + 1); }
    muovi();
  }

  /* ---------- Scorrimento: una sola lettura per fotogramma ---------- */
  let attesa = false;
  function leggi() {
    attesa = false;
    const r = pista.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - palco.offsetHeight)));
    if (barra && !ridotto) barra.style.transform = `scaleX(${t.toFixed(4)})`;
    vai(Math.min(n - 1, Math.floor(t * n)));
  }
  const chiedi = () => { if (!attesa) { attesa = true; requestAnimationFrame(leggi); } };
  window.addEventListener('scroll', () => { if (vicina) chiedi(); }, { passive: true });
  if (window.SL && window.SL.alCambioLarghezza) window.SL.alCambioLarghezza(chiedi);

  // vicina = entro uno schermo: si comincia a caricare
  new IntersectionObserver(v => {
    vicina = v[v.length - 1].isIntersecting;
    if (vicina && attivo >= 0) { carica(attivo); carica(attivo + 1); }
    chiedi();
  }, { rootMargin: '100% 0px' }).observe(pista);
  new IntersectionObserver(v => { visibile = v[v.length - 1].isIntersecting; muovi(); }).observe(cornice);
  document.addEventListener('visibilitychange', muovi);

  leggi();
  window.SL = window.SL || {};
  window.SL.passi = { attivo: () => attivo, zoom: () => zoom }; // per i controlli automatici
})();
