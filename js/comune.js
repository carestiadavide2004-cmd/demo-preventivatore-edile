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
  const mouse = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const icona = (nome, classe) => `<svg class="ic${classe ? ' ' + classe : ''}" aria-hidden="true"><use href="img/icone.svg?v=3#i-${nome}"/></svg>`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // testo con *parola* in corsivo (titoli dal config)
  const ricco = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  Object.assign(SL, { $, $$, ridotto, mouse, icona, esc, ricco });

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

  /* ---------- Link e testi dal config ---------- */
  SL.linkWhatsApp = testo => 'https://wa.me/' + C.impresa.whatsapp + '?text=' + encodeURIComponent(testo);
  function valore(percorso) { return percorso.split('.').reduce((o, k) => (o == null ? o : o[k]), C); }

  function riempi() {
    $$('[data-cfg]').forEach(el => { const v = valore(el.getAttribute('data-cfg')); if (v) el.textContent = v; });
    $$('[data-testo]').forEach(el => { const v = C.testi && C.testi[el.getAttribute('data-testo')]; if (v) el.textContent = v; });
    $$('[data-testo-ricco]').forEach(el => { const v = C.testi && C.testi[el.getAttribute('data-testo-ricco')]; if (v) el.innerHTML = ricco(v); });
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

  /* ---------- Testata: sparisce scendendo, ricompare risalendo ---------- */
  function testata() {
    const t = $('[data-testata]');
    if (!t) return;
    const h = document.documentElement;
    const hero = $('[data-hero]');
    const menu = $('#menu');
    const fissa = t.hasAttribute('data-testata-fissa'); // preventivatore: la testata resta sempre al suo posto
    let fineHero = 0, ultimo = window.scrollY, attesa = false;
    const misura = () => { fineHero = hero ? hero.offsetHeight - t.offsetHeight : 0; };
    const aggiorna = () => {
      attesa = false;
      const y = window.scrollY;
      t.classList.toggle('scorsa', y > 10);
      if (hero) t.classList.toggle('su-foto', y < fineHero);
      if (!fissa && y > ultimo + 4 && y > 180 && !(menu && menu.open) && !t.contains(document.activeElement)) t.classList.add('via');
      else if (y < ultimo - 4 || y < 180) t.classList.remove('via');
      ultimo = y;
    };
    misura();
    SL.alCambioLarghezza(() => { misura(); aggiorna(); });
    window.addEventListener('scroll', () => { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } }, { passive: true });
    t.addEventListener('focusin', () => t.classList.remove('via'));
    aggiorna();

    // colore della testata: quello della sezione che le passa sotto
    h.dataset.tema = 'chiaro';
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(voci => {
        voci.forEach(v => { if (v.isIntersecting) h.dataset.tema = v.target.getAttribute('data-fondo') === 'grafite' ? 'scuro' : 'chiaro'; });
      }, { rootMargin: '0px 0px -94% 0px' });
      $$('[data-fondo]').forEach(s => io.observe(s));
    }

    const apri = $('[data-apri-menu]');
    if (menu && apri && menu.showModal) {
      apri.addEventListener('click', () => { t.classList.remove('via'); menu.showModal(); });
      menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('[data-chiudi]')) menu.close(); });
      menu.addEventListener('close', () => apri.focus({ preventScroll: true }));
    }
  }

  /* ---------- Collegamenti interni: scorrimento morbido (mai bloccato) ---------- */
  function ancore() {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      const id = decodeURIComponent(a.getAttribute('href').slice(1));
      const dest = id && document.getElementById(id);
      if (!dest) return;
      e.preventDefault();
      const menu = $('#menu');
      if (menu && menu.open) menu.close();
      dest.scrollIntoView({ behavior: ridotto() ? 'auto' : 'smooth', block: 'start' });
      if (!dest.hasAttribute('tabindex')) dest.setAttribute('tabindex', '-1');
      dest.focus({ preventScroll: true });
      try { history.pushState(null, '', '#' + id); } catch (x) { /* niente */ }
    });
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

  /* ---------- Cursore (solo computer con mouse, mai su moduli) ---------- */
  function cursore() {
    if (ridotto() || !mouse() || document.body.hasAttribute('data-senza-cursore')) return;
    const h = document.documentElement;
    const punto = document.createElement('div');
    const anello = document.createElement('div');
    punto.className = 'cursore-punto'; punto.innerHTML = '<i></i>';
    anello.className = 'cursore-anello'; anello.innerHTML = '<i><b></b></i>';
    punto.setAttribute('aria-hidden', 'true'); anello.setAttribute('aria-hidden', 'true');
    document.body.append(punto, anello);
    const scritta = anello.querySelector('b');
    let x = -100, y = -100, ax = -100, ay = -100, attivo = false, corre = false;
    const giro = () => {
      ax += (x - ax) * .18; ay += (y - ay) * .18;
      anello.style.transform = `translate3d(${ax.toFixed(1)}px,${ay.toFixed(1)}px,0)`;
      if (Math.abs(x - ax) > .2 || Math.abs(y - ay) > .2) requestAnimationFrame(giro); else corre = false;
    };
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!attivo) { attivo = true; ax = x; ay = y; h.classList.add('cursore-attivo'); }
      punto.style.transform = `translate3d(${x}px,${y}px,0)`;
      h.classList.remove('cursore-fuori');
      if (!corre) { corre = true; requestAnimationFrame(giro); }
    }, { passive: true });
    document.addEventListener('mouseout', e => { if (!e.relatedTarget) h.classList.add('cursore-fuori'); });
    const SOPRA = 'a, button, summary, label, [data-cursore], .servizio__link img, figure img, .lavoro-card img';
    document.addEventListener('pointerover', e => {
      const conTesto = e.target.closest('[data-cursore-testo]');
      h.classList.toggle('cursore-testo', !!conTesto);
      if (conTesto) scritta.textContent = conTesto.getAttribute('data-cursore-testo');
      h.classList.toggle('cursore-sopra', !conTesto && !!e.target.closest(SOPRA));
    });
  }

  /* ---------- Pulsanti principali "magnetici" (solo mouse) ---------- */
  SL.magneti = function (radice) {
    if (ridotto() || !mouse()) return;
    $$('[data-magnete]', radice).forEach(b => {
      if (b._magnete) return;
      b._magnete = true;
      const dentro = b.querySelector('.btn__in');
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.style.transform = `translate3d(${(dx * .2).toFixed(1)}px,${(dy * .3).toFixed(1)}px,0)`;
        if (dentro) dentro.style.transform = `translate3d(${(dx * .08).toFixed(1)}px,${(dy * .12).toFixed(1)}px,0)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; if (dentro) dentro.style.transform = ''; });
    });
  };

  /* ---------- Comparsa semplice allo scorrimento (pagine senza GSAP) ---------- */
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
    pd._suggerisci = () => {
      if (ridotto() || trascina) return;
      const t0 = performance.now(), dur = 1600;
      const passo = t => {
        if (trascina) return;
        const k = Math.min(1, (t - t0) / dur);
        pct = 50 + Math.sin(k * Math.PI * 2) * 13 * (1 - k);
        disegna();
        if (k < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };
    if (!ridotto() && 'IntersectionObserver' in window && pd.hasAttribute('data-pd-suggerisci')) {
      const io = new IntersectionObserver(v => {
        if (!v[0].isIntersecting) return;
        io.disconnect();
        setTimeout(pd._suggerisci, 900);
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
    return `<div class="pd" data-pd${opz.suggerisci ? ' data-pd-suggerisci' : ''} data-cursore-testo="Trascina">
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
    ancore();
    barra();
    mappa();
    cursore();
    SL.magneti();
    $$('[data-pd]').forEach(SL.primaDopo);
    SL.rivela();
    // rete di sicurezza: se le animazioni non partono, l'apertura si vede comunque
    const h = document.documentElement;
    if (h.classList.contains('movimento')) setTimeout(() => h.classList.add('entrata'), 3200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
