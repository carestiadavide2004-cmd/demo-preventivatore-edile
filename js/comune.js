/* =========================================================================
   Squadra & Livella — funzioni comuni a tutte le pagine
   ========================================================================= */
(function () {
  'use strict';
  const C = window.CONFIG;
  const SL = window.SL = window.SL || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const ridotto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icona = (nome, classe) => `<svg class="ic${classe ? ' ' + classe : ''}" aria-hidden="true"><use href="img/icone.svg#i-${nome}"/></svg>`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Object.assign(SL, { $, $$, ridotto, icona, esc });

  /* ---------- Salvataggio locale (sempre dentro try/catch) ---------- */
  SL.leggi = function (chiave) { try { const v = localStorage.getItem(chiave); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  SL.scrivi = function (chiave, valore) { try { localStorage.setItem(chiave, JSON.stringify(valore)); return true; } catch (e) { return false; } };
  SL.cancella = function (chiave) { try { localStorage.removeItem(chiave); } catch (e) { /* niente */ } };

  /* ---------- Ricalcoli solo quando cambia la larghezza (non con la tastiera) ---------- */
  const alCambioLarghezza = [];
  let larghezza = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === larghezza) return;
    larghezza = window.innerWidth;
    alCambioLarghezza.forEach(f => f());
  });
  SL.alCambioLarghezza = f => alCambioLarghezza.push(f);

  /* ---------- Link ---------- */
  SL.linkWhatsApp = testo => 'https://wa.me/' + C.impresa.whatsapp + '?text=' + encodeURIComponent(testo);
  function valore(percorso) { return percorso.split('.').reduce((o, k) => (o == null ? o : o[k]), C); }

  function riempi() {
    $$('[data-cfg]').forEach(el => { const v = valore(el.getAttribute('data-cfg')); if (v) el.textContent = v; });
    $$('[data-testo]').forEach(el => { const v = C.testi && C.testi[el.getAttribute('data-testo')]; if (v) el.textContent = v; });
    $$('[data-tel]').forEach(el => { el.href = 'tel:' + C.impresa.telefonoLink; });
    $$('[data-mail]').forEach(el => { el.href = 'mailto:' + C.impresa.email; });
    $$('[data-mail-privacy]').forEach(el => { el.href = 'mailto:' + C.legale.emailPrivacy; el.textContent = C.legale.emailPrivacy; });
    $$('[data-wa]').forEach(el => {
      if (el.hasAttribute('data-wa-fisso')) return;
      el.href = SL.linkWhatsApp(el.getAttribute('data-wa') || (C.testi && C.testi.messaggioWhatsApp) || 'Buongiorno');
    });
    const l = C.legale;
    $$('[data-legale]').forEach(el => { el.textContent = `${l.ragioneSociale} – P.IVA ${l.piva} – ${l.sede}`; });
    $$('[data-mappa-link]').forEach(el => { el.href = C.impresa.mappaLink; });
    const punti = $('[data-hero-punti]');
    if (punti && C.testi && C.testi.heroPunti) punti.innerHTML = C.testi.heroPunti.map(p => `<li>${icona('check')}${esc(p)}</li>`).join('');
  }

  /* ---------- Orari e "Aperto ora" ---------- */
  const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  const BREVI = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
  const min = hhmm => { const p = String(hhmm).split(':'); return +p[0] * 60 + +p[1]; };
  const ora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const fasce = g => (C.orari[g] || []).map(f => [min(f[0]), min(f[1])]);

  SL.statoApertura = function (adesso) {
    adesso = adesso || new Date();
    const m = adesso.getHours() * 60 + adesso.getMinutes();
    const oggi = fasce(adesso.getDay());
    for (const f of oggi) if (m >= f[0] && m < f[1]) return { aperto: true, testo: `Aperto ora · fino alle ${ora(f[1])}` };
    for (const f of oggi) if (f[0] > m) return { aperto: false, testo: `Chiuso · apre alle ${ora(f[0])}` };
    for (let k = 1; k <= 7; k++) {
      const g = (adesso.getDay() + k) % 7;
      const f = fasce(g);
      if (f.length) return { aperto: false, testo: `Chiuso · apre ${k === 1 ? 'domani' : GIORNI[g]} alle ${ora(f[0][0])}` };
    }
    return { aperto: false, testo: 'Chiuso' };
  };

  // Righe degli orari, raggruppando i giorni uguali: "Lun–Ven 8:30–13:00, 14:30–18:30"
  SL.righeOrari = function () {
    const ordine = [1, 2, 3, 4, 5, 6, 0];
    const testo = g => { const f = C.orari[g] || []; return f.length ? f.map(x => `${x[0].replace(/^0/, '')}–${x[1].replace(/^0/, '')}`).join(', ') : 'Chiuso'; };
    const righe = [];
    ordine.forEach(g => {
      const t = testo(g), ult = righe[righe.length - 1];
      if (ult && ult.t === t) ult.a = g; else righe.push({ da: g, a: g, t });
    });
    return righe.map(r => ({ giorni: r.da === r.a ? BREVI[r.da] : `${BREVI[r.da]}–${BREVI[r.a]}`, orari: r.t }));
  };

  function orari() {
    const righe = SL.righeOrari();
    $$('[data-orari]').forEach(el => { el.innerHTML = righe.map(r => `<li><span>${r.giorni}</span><span>${esc(r.orari)}</span></li>`).join(''); });
    const aggiorna = () => {
      const s = SL.statoApertura();
      $$('[data-stato]').forEach(el => { el.textContent = s.testo; el.classList.toggle('aperto', s.aperto); });
    };
    aggiorna();
    setInterval(aggiorna, 60000);
  }

  /* ---------- Testata e menu del telefono ---------- */
  function testata() {
    const t = $('[data-testata]');
    if (t) {
      let attesa = false;
      const su = () => { t.classList.toggle('scorsa', window.scrollY > 8); attesa = false; };
      window.addEventListener('scroll', () => { if (!attesa) { attesa = true; requestAnimationFrame(su); } }, { passive: true });
      su();
    }
    const menu = $('#menu-mobile');
    const apri = $('[data-apri-menu]');
    if (menu && apri && menu.showModal) {
      apri.addEventListener('click', () => { menu.showModal(); });
      menu.addEventListener('click', e => {
        if (e.target === menu || e.target.closest('[data-chiudi]') || e.target.closest('nav a')) menu.close();
      });
      menu.addEventListener('close', () => apri.focus({ preventScroll: true }));
    }
  }

  /* ---------- Barra fissa del telefono: compare dopo i pulsanti dell'apertura ---------- */
  function barra() {
    const b = $('[data-barra]');
    if (!b) return;
    const ancora = $('[data-hero-azioni]');
    if (!ancora || !('IntersectionObserver' in window)) { b.classList.remove('nascosta'); return; }
    new IntersectionObserver(voci => {
      const v = voci[0];
      const sopra = v.boundingClientRect.top < 0; // i pulsanti sono già passati sopra
      b.classList.toggle('nascosta', v.isIntersecting || !sopra);
    }).observe(ancora);
  }

  /* ---------- Comparsa allo scorrimento ---------- */
  let osservatore = null;
  SL.rivela = function (radice) {
    const el = $$('[data-rivela], [data-scopri]', radice || document).filter(x => !x.classList.contains('visto'));
    if (ridotto() || !('IntersectionObserver' in window)) { el.forEach(x => x.classList.add('visto')); return; }
    if (!osservatore) {
      osservatore = new IntersectionObserver(voci => {
        voci.forEach(v => { if (v.isIntersecting) { v.target.classList.add('visto'); osservatore.unobserve(v.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    }
    el.forEach(x => osservatore.observe(x));
  };

  /* ---------- Mappa: solo dopo il clic ---------- */
  function mappa() {
    $$('[data-mappa]').forEach(m => {
      const b = $('[data-mappa-mostra]', m);
      if (!b) return;
      b.addEventListener('click', () => {
        const f = document.createElement('iframe');
        f.src = C.impresa.mappaIframe;
        f.title = 'Mappa: ' + C.impresa.indirizzo;
        f.loading = 'lazy';
        f.referrerPolicy = 'no-referrer-when-downgrade';
        m.appendChild(f);
        b.disabled = true;
      });
    });
  }

  /* ---------- Cursore prima/dopo (dito, mouse e tastiera) ---------- */
  SL.primaDopo = function (pd) {
    if (pd._pronto) return;
    pd._pronto = true;
    const pomello = $('.pd__pomello', pd);
    let pct = 50, trascina = false;
    const disegna = () => {
      const w = pd.clientWidth;
      pd.style.setProperty('--x', (w * pct / 100).toFixed(1) + 'px');
      pomello.setAttribute('aria-valuenow', String(Math.round(pct)));
      pomello.setAttribute('aria-valuetext', `${Math.round(pct)}% · a sinistra prima, a destra dopo`);
    };
    const daPuntatore = x => { const r = pd.getBoundingClientRect(); pct = Math.min(100, Math.max(0, (x - r.left) / r.width * 100)); disegna(); };
    pd.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button !== 0) return;
      trascina = true; pd.setPointerCapture(e.pointerId); daPuntatore(e.clientX); pd.classList.add('tocca');
    });
    pd.addEventListener('pointermove', e => { if (trascina) daPuntatore(e.clientX); });
    const fine = e => { if (!trascina) return; trascina = false; pd.classList.remove('tocca'); try { pd.releasePointerCapture(e.pointerId); } catch (x) { /* niente */ } };
    pd.addEventListener('pointerup', fine);
    pd.addEventListener('pointercancel', fine);
    pomello.addEventListener('keydown', e => {
      const passi = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -20, PageUp: 20 };
      if (e.key in passi) pct += passi[e.key] * (e.shiftKey ? 2 : 1);
      else if (e.key === 'Home') pct = 0;
      else if (e.key === 'End') pct = 100;
      else return;
      e.preventDefault();
      pct = Math.min(100, Math.max(0, pct));
      disegna();
    });
    SL.alCambioLarghezza(disegna);
    if ('ResizeObserver' in window) new ResizeObserver(disegna).observe(pd);
    disegna();
    pd.classList.add('pronto');
    // piccolo suggerimento animato la prima volta che si vede (solo transform/clip-path)
    if (!ridotto() && 'IntersectionObserver' in window && pd.hasAttribute('data-pd-suggerisci')) {
      const io = new IntersectionObserver(v => {
        if (!v[0].isIntersecting) return;
        io.disconnect();
        const t0 = performance.now(), dur = 1500;
        const passo = t => {
          if (trascina) return;
          const k = Math.min(1, (t - t0) / dur);
          pct = 50 + Math.sin(k * Math.PI * 2) * 14 * (1 - k);
          disegna();
          if (k < 1) requestAnimationFrame(passo);
        };
        setTimeout(() => requestAnimationFrame(passo), 350);
      }, { threshold: .6 });
      io.observe(pd);
    }
    pd._imposta = v => { pct = v; disegna(); };
  };

  SL.htmlPrimaDopo = function (p, opz) {
    opz = opz || {};
    const src = (id, q) => `assets/img/lavori/${id}-${q}`;
    const set = (id, q) => `${src(id, q)}-640.webp 640w, ${src(id, q)}-1280.webp 1280w, ${src(id, q)}-1920.webp 1920w`;
    const sizes = opz.sizes || '100vw';
    const lazy = opz.lazy === false ? '' : ' loading="lazy"';
    return `<div class="pd" data-pd${opz.suggerisci ? ' data-pd-suggerisci' : ''}>
      <img class="pd__prima" src="${src(p.id, 'prima')}-1280.webp" srcset="${set(p.id, 'prima')}" sizes="${sizes}" width="1280" height="853" alt="Prima dei lavori (immagine dimostrativa)"${lazy}>
      <img class="pd__dopo" src="${src(p.id, 'dopo')}-1280.webp" srcset="${set(p.id, 'dopo')}" sizes="${sizes}" width="1280" height="853" alt="Dopo i lavori: ${esc(p.titolo)} (immagine dimostrativa)"${lazy}>
      <span class="pd__etichetta pd__etichetta--prima" aria-hidden="true">Prima</span>
      <span class="pd__etichetta pd__etichetta--dopo" aria-hidden="true">Dopo</span>
      <span class="pd__nota">Immagini dimostrative</span>
      <span class="pd__maniglia"><span class="pd__pomello" role="slider" tabindex="0" aria-label="Confronto prima e dopo: ${esc(p.titolo)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">${icona('indietro')}${icona('freccia')}</span></span>
    </div>`;
  };

  /* ---------- Avvio ---------- */
  function avvia() {
    riempi();
    orari();
    testata();
    barra();
    mappa();
    $$('[data-pd]').forEach(SL.primaDopo);
    SL.rivela();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
