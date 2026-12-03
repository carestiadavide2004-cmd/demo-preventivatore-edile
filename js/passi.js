/* =========================================================================
   "Come lavoriamo": una cornice video agganciata accanto ai 5 passi.
   - Lo scorrimento resta quello del telefono: qui si LEGGE solo la posizione.
   - Le 5 clip sono impilate: al cambio di passo si muove solo l'opacità (0,6 s).
   - Si caricano solo la clip attuale e la successiva, quando la sezione è vicina.
   - Un solo video in riproduzione alla volta. Se non parte, resta il poster.
   - Con "riduci movimento" (o risparmio dati): solo i poster, senza animazione.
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

  const mq = q => window.matchMedia(q).matches;
  const ridotto = mq('(prefers-reduced-motion: reduce)');
  const soloPoster = ridotto || !!(navigator.connection && navigator.connection.saveData);
  // Safari legge meglio l'MP4; gli altri browser prendono il WebM, più leggero
  const apple = /apple/i.test(navigator.vendor || '');
  const taglia = () => (mq('(max-width: 639px)') ? 720 : 1280);

  /* ---------- I 5 passi e la cornice (testi e clip dal config) ---------- */
  lista.innerHTML = C.passi.map((p, i) => `<li class="metodo-passo">
      <p class="metodo-passo__num" aria-hidden="true">${due(i + 1)}</p>
      <h3><span class="vh">Passo ${i + 1}: </span>${esc(p.titolo)}</h3>
      <p class="metodo-passo__testo">${esc(p.testo)}</p>
    </li>`).join('');
  const cornice = document.createElement('div');
  cornice.className = 'clip';
  cornice.innerHTML = `<div class="clip__quadro" aria-hidden="true">${C.passi.map(p => '<div class="clip__strato via"' + (p.fuoco ? ` style="--fuoco:${esc(p.fuoco)}"` : '') + '><img alt="" width="1280" height="720" decoding="async"></div>').join('')}</div>
    <span class="clip__quota" aria-hidden="true"></span>
    <p class="clip__nota">Immagini dimostrative</p>`;
  palco.insertBefore(cornice, palco.firstChild);
  sez.classList.add('metodo--video');

  const passi = $$('.metodo-passo', lista);
  const strati = $$('.clip__strato', cornice);
  const n = passi.length;
  const video = new Array(n).fill(null);
  let attivo = -1, pulizia = 0, vicina = false, visibile = false;

  /* ---------- Caricamento ---------- */
  function carica(i) {
    if (i < 0 || i >= n || !C.passi[i].clip) return;
    const strato = strati[i], base = C.passi[i].clip + '-' + taglia(), img = strato.firstElementChild;
    if (!img.getAttribute('src')) img.src = base + '.webp';
    if (soloPoster || video[i]) return;
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true;
    ['muted', 'loop', 'playsinline', 'disablepictureinpicture'].forEach(a => v.setAttribute(a, ''));
    v.tabIndex = -1;
    v.preload = 'auto';
    const tipi = [['webm', 'video/webm; codecs="vp9"'], ['mp4', 'video/mp4']];
    if (apple) tipi.reverse();
    v.innerHTML = tipi.map(t => `<source src="${base}.${t[0]}" type='${t[1]}'>`).join('');
    // il video copre il poster solo quando scorre davvero
    v.addEventListener('playing', () => v.classList.add('gira'), { once: true });
    strato.appendChild(v);
    video[i] = v;
  }

  function riproduci() {
    video.forEach((v, i) => {
      if (!v) return;
      if (i === attivo && visibile && !document.hidden) {
        if (v.paused) { const p = v.play(); if (p) p.catch(() => { /* resta il poster */ }); }
      } else if (!v.paused) v.pause();
    });
  }

  function vai(a) {
    if (a === attivo) return;
    const prima = attivo;
    attivo = a;
    // durante la dissolvenza servono solo la clip di prima e quella nuova; poi resta solo la nuova
    [prima, a].forEach(i => { if (i >= 0) strati[i].classList.remove('via'); });
    clearTimeout(pulizia);
    pulizia = setTimeout(() => strati.forEach((s, i) => s.classList.toggle('via', i !== attivo)), ridotto ? 0 : 700);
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
    riproduci();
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
  new IntersectionObserver(v => { visibile = v[v.length - 1].isIntersecting; riproduci(); }).observe(cornice);
  document.addEventListener('visibilitychange', riproduci);
  // iPhone con risparmio energetico: dopo un tocco il video può partire
  document.addEventListener('touchend', () => { if (visibile) riproduci(); }, { passive: true });

  leggi();
  window.SL = window.SL || {};
  window.SL.passi = { attivo: () => attivo, video: () => video }; // per i controlli automatici
})();
