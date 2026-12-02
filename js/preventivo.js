/* =========================================================================
   Preventivatore a 7 passi + risultato
   - le risposte si salvano in localStorage a ogni modifica: ricaricando si riprende dal passo giusto
   - il calcolo è in js/calcolo.js, i prezzi in config.js
   ========================================================================= */
(function () {
  'use strict';
  const C = window.CONFIG, SL = window.SL;
  const { $, $$, esc, icona, ridotto, euro, migliaia } = SL;
  const CHIAVE = 'sl-preventivo-v1';
  const NOMI = ['Immobile', 'Lavori', 'Dettagli', 'Finiture', 'Extra', 'Tempi', 'I tuoi dati'];
  const TOT = 7, RISULTATO = 8;

  const form = $('[data-passo]'), annuncio = $('[data-annuncio]'), colonna = $('[data-colonna]'), pannello = $('[data-cantiere]');
  const nav = $('[data-nav]'), bIndietro = $('[data-indietro]'), bAvanti = $('[data-avanti]'), tAvanti = $('[data-avanti-testo]'), navWa = $('[data-nav-wa]');
  const dlg = $('#dlg-ricomincia');

  /* ---------- Stato ---------- */
  const elenco = C.comuni || []; // vuoto = il comune si scrive a mano
  const vuoto = () => ({ passo: 1, massimo: 1, immobile: '', lavori: [], dettagli: {}, finitura: 'medio', extra: [], quanti: {}, tempi: '', comune: elenco.length ? '' : 'altro', comuneAltro: '', nome: '', telefono: '', contatto: 'whatsapp', fascia: 'indifferente', note: '', sopralluogo: { giorno: '', fascia: '' } });
  let S = Object.assign(vuoto(), SL.leggi(CHIAVE) || {});
  const salva = () => SL.scrivi(CHIAVE, S);
  const comuneLibero = () => { if (!elenco.length && S.comune !== 'altro') { S.comuneAltro = S.comune; S.comune = 'altro'; } };
  comuneLibero();

  const lavoro = id => C.lavori.find(l => l.id === id);
  const fmt = n => String(n).replace('.', ',');
  const numero = raw => { const t = String(raw).trim().replace(/\s/g, '').replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };
  const fasciaTesto = f => `${migliaia(f[0])}–${migliaia(f[1])} €`;
  const testoDi = (lista, v) => { const x = lista.find(o => o[0] === v); return x ? x[1] : ''; };
  const comuneScelto = () => S.comune === 'altro' ? S.comuneAltro.trim() : S.comune;

  function inizializza(id) {
    const l = lavoro(id);
    if (!l) return;
    S.dettagli[id] = S.dettagli[id] || {};
    l.domande.forEach(q => { if (S.dettagli[id][q.id] === undefined) S.dettagli[id][q.id] = q.tipo === 'numero' ? fmt(q.predefinito) : q.predefinito; });
  }
  const visibile = (l, q) => !q.se || (S.dettagli[l.id] || {})[q.se[0]] === q.se[1];

  // pulizia dello stato salvato (es. config cambiato)
  // un lavoro "esclusivo" (casa intera, nuova costruzione) resta da solo
  const esclusivo = () => S.lavori.find(id => lavoro(id).esclusivo) || '';
  const soloEsclusivo = () => { const e = esclusivo(); if (e) S.lavori = [e]; };
  // nuova costruzione: niente prezzo, quindi niente finiture ed extra
  const senzaPrezzo = () => S.lavori.some(id => lavoro(id).senzaPrezzo);
  const sequenza = () => senzaPrezzo() ? [1, 2, 3, 6, 7] : [1, 2, 3, 4, 5, 6, 7];
  S.lavori = (Array.isArray(S.lavori) ? S.lavori : []).filter(id => lavoro(id));
  soloEsclusivo();
  S.extra = (Array.isArray(S.extra) ? S.extra : []).filter(id => C.extra.some(e => e.id === id));
  S.lavori.forEach(inizializza);
  if (!C.finiture.some(f => f.id === S.finitura)) S.finitura = 'medio';
  const ICONE = { arredoBagno: 'bagno' };
  const NOMI_STANZE = {};
  C.lavori.forEach(l => { NOMI_STANZE[l.id] = l.id === 'completa' ? 'Tutta la casa' : (l.breve || l.nome); });

  /* ---------- Sopralluogo: i prossimi giorni di apertura (festivi esclusi) ---------- */
  const due = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
  function pasqua(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1, 12);
  }
  function giorniSopralluogo() {
    const cfg = C.sopralluogo || { giorni: 14 }, fest = new Set(C.festivi || []), out = [];
    const d = new Date(); d.setHours(12, 0, 0, 0);
    for (let guardia = 0; out.length < cfg.giorni && guardia < 60; guardia++) {
      d.setDate(d.getDate() + 1);
      const ore = (C.orari || {})[d.getDay()] || [];
      const pq = pasqua(d.getFullYear()); pq.setDate(pq.getDate() + 1);
      if (!ore.length || fest.has(iso(d).slice(5)) || iso(d) === iso(pq)) continue;
      out.push({ id: iso(d), data: new Date(d), mattina: ore.some(o => o[0] < '13:00'), pomeriggio: ore.some(o => o[1] > '14:00') });
    }
    return out;
  }
  const GIORNI = giorniSopralluogo();
  const giornoDi = id => GIORNI.find(g => g.id === id);
  S.sopralluogo = Object.assign({ giorno: '', fascia: '' }, S.sopralluogo || {});
  if (S.sopralluogo.giorno && !giornoDi(S.sopralluogo.giorno)) S.sopralluogo = { giorno: '', fascia: '' };
  function sopralluogoTesto() {
    const g = giornoDi(S.sopralluogo.giorno);
    if (!g) return '';
    const f = testoDi((C.sopralluogo || {}).fasce || [], S.sopralluogo.fascia);
    return g.data.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) + (f ? ', ' + f.toLowerCase() : '');
  }

  /* ---------- Lavori già scelti dalla home (preventivo.html?lavori=bagno) ---------- */
  let avvisoPre = '', esempioAttivo = false;
  const qs = new URLSearchParams(location.search);
  const pre = (qs.get('lavori') || qs.get('lavoro') || '').split(',').filter(id => lavoro(id));
  if (pre.length) {
    const tieni = { nome: S.nome, telefono: S.telefono, contatto: S.contatto, fascia: S.fascia };
    S = Object.assign(vuoto(), tieni);
    S.lavori = pre;
    soloEsclusivo();
    S.lavori.forEach(inizializza);
    avvisoPre = 'Abbiamo già selezionato: ' + S.lavori.map(id => lavoro(id).nome).join(', ') + '. Puoi cambiarlo al passo 2.';
    salva();
  }
  /* ---------- Esempi già compilati (preventivo.html?esempio=bagno, dalla pagina "Per le imprese") ---------- */
  const es = (C.esempi || []).find(x => x.id === qs.get('esempio'));
  if (es) {
    S = Object.assign(vuoto(), { immobile: es.immobile, lavori: es.lavori.slice(), finitura: es.finitura, extra: es.extra.slice(), tempi: es.tempi, comune: es.comune, passo: 3, massimo: 6 });
    comuneLibero();
    S.lavori.forEach(id => {
      S.dettagli[id] = {};
      Object.keys(es.risposte[id] || {}).forEach(k => { const v = es.risposte[id][k]; S.dettagli[id][k] = typeof v === 'number' ? fmt(v) : v; });
      inizializza(id);
    });
    esempioAttivo = true;
    avvisoPre = `Esempio già compilato: ${es.titolo.toLowerCase()}. Premi Avanti fino alla stima, o cambia quello che vuoi.`;
    salva();
  }
  if (pre.length || es) { try { history.replaceState(null, '', location.pathname); } catch (e) { /* niente */ } }

  /* =======================================================================
     CONTROLLI DI OGNI PASSO → lista di [id del campo, messaggio]
     ======================================================================= */
  function telefonoValido(v) {
    let d = String(v || '').replace(/[\s.\-\/()]/g, '');
    d = d.replace(/^(\+39|0039)/, '');
    return /^3\d{8,9}$/.test(d) || /^0\d{5,10}$/.test(d);
  }
  function controlla(n) {
    const e = [];
    if (n === 1 && !S.immobile) e.push(['g-immobile', 'Scegli il tipo di immobile.']);
    if (n === 2 && !S.lavori.length) e.push(['g-lavori', 'Scegli almeno un lavoro.']);
    if (n === 3) {
      S.lavori.forEach(id => {
        const l = lavoro(id), d = S.dettagli[id] || {};
        let ok = true;
        l.domande.forEach(q => {
          if (q.tipo !== 'numero' || !visibile(l, q)) return;
          const nid = `d-${id}-${q.id}`, raw = String(d[q.id] == null ? '' : d[q.id]).trim(), v = numero(raw);
          let m = '';
          if (raw === '') m = 'Questo campo serve: scrivi un numero.';
          else if (isNaN(v)) m = `Scrivi solo un numero, per esempio ${fmt(q.predefinito)}.`;
          else if (q.passo >= 1 && v % 1 !== 0) m = 'Scrivi un numero intero, senza virgola.';
          else if (v < q.min || v > q.max) m = `Scrivi un numero tra ${fmt(q.min)} e ${fmt(q.max)} (${q.unita}).`;
          if (m) { e.push([nid, m]); ok = false; }
        });
        if (!ok) return;
        const v = SL.valori(C, S, id);
        if (id === 'idraulico' && v.bagni === 0 && v.cucina !== 'si') e.push([`g-${id}`, 'Indica almeno un bagno oppure la cucina.']);
        if (id === 'infissi' && v.finestre + v.portefinestre === 0) e.push([`g-${id}`, 'Indica almeno una finestra o una porta-finestra.']);
      });
    }
    if (n === 4 && !S.finitura) e.push(['g-finitura', 'Scegli un livello di finiture.']);
    if (n === 5) {
      C.extra.filter(x => x.quanti && S.extra.includes(x.id)).forEach(x => {
        const v = numero((S.quanti || {})[x.id] == null ? x.quanti.predefinito : S.quanti[x.id]);
        if (isNaN(v) || v % 1 !== 0 || v < x.quanti.min || v > x.quanti.max) e.push([`q-${x.id}`, `Scrivi un numero intero tra ${x.quanti.min} e ${x.quanti.max}.`]);
      });
    }
    if (n === 6) {
      if (!S.tempi) e.push(['g-tempi', 'Scegli quando vorresti iniziare.']);
      if (!S.comune) e.push(['comune', 'Scegli il comune.']);
      else if (S.comune === 'altro' && S.comuneAltro.trim().length < 2) e.push(['comune-altro', 'Scrivi il nome del comune.']);
    }
    if (n === 7) {
      if (S.nome.trim().length < 2) e.push(['nome', 'Scrivi il tuo nome.']);
      if (!S.telefono.trim()) e.push(['telefono', 'Scrivi il tuo numero di telefono.']);
      else if (!telefonoValido(S.telefono)) e.push(['telefono', 'Il numero non sembra italiano: scrivilo così, 333 123 4567 oppure 085 123456.']);
    }
    return e;
  }
  const primoNonValido = () => { for (let n = 1; n <= TOT; n++) if (controlla(n).length) return n; return RISULTATO; };

  // ripresa: mai oltre il primo passo con risposte mancanti
  S.passo = Math.min(Math.max(1, +S.passo || 1), RISULTATO, primoNonValido());
  if (S.passo < RISULTATO && !sequenza().includes(S.passo)) S.passo = 3;
  S.massimo = Math.max(S.passo, Math.min(+S.massimo || 1, RISULTATO));

  /* ---------- Messaggi di errore ---------- */
  const erroreHtml = id => `<p class="campo__errore" id="${id}-e" hidden>${icona('info')}<span></span></p>`;
  function pulisciErrori() {
    $$('.campo__errore', form).forEach(p => { p.hidden = true; });
    $$('[aria-invalid]', form).forEach(x => x.removeAttribute('aria-invalid'));
    $$('[data-errore]', form).forEach(x => x.removeAttribute('data-errore'));
    const r = $('.riepilogo-errori', form); if (r) r.remove();
  }
  function togliErrore(id) {
    const p = $(`#${CSS.escape(id)}-e`); if (p) p.hidden = true;
    const c = document.getElementById(id);
    if (c) { c.removeAttribute('aria-invalid'); const n = c.closest('.numero'); if (n) n.removeAttribute('data-errore'); }
  }
  function mostraErrori(lista) {
    pulisciErrori();
    lista.forEach(([id, msg]) => {
      const p = $(`#${CSS.escape(id)}-e`);
      if (p) { p.querySelector('span').textContent = msg; p.hidden = false; }
      const c = document.getElementById(id);
      if (c && c.matches('input, select, textarea')) {
        c.setAttribute('aria-invalid', 'true');
        const n = c.closest('.numero'); if (n) n.setAttribute('data-errore', '');
      }
    });
    const primo = document.getElementById(lista[0][0]);
    const bersaglio = primo && (primo.matches('input, select, textarea') ? primo : $('input:not(:disabled)', primo));
    annuncia(lista.length === 1 ? lista[0][1] : `Ci sono ${lista.length} cose da sistemare. ${lista[0][1]}`);
    if (bersaglio) {
      bersaglio.focus({ preventScroll: true });
      const r = (primo.closest('.campo, .gruppo, fieldset') || primo).getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 100) window.scrollBy({ top: r.top - 110, behavior: ridotto() ? 'auto' : 'smooth' });
    }
  }
  function annuncia(t) { annuncio.textContent = ''; setTimeout(() => { annuncio.textContent = t; }, 60); }

  /* =======================================================================
     PASSI (HTML)
     ======================================================================= */
  const testa = (titolo, aiuto) => `<h1 class="passo-wiz__titolo" tabindex="-1" data-titolo>${titolo}</h1>${aiuto ? `<p class="passo-wiz__aiuto">${aiuto}</p>` : ''}`;
  const segno = icona('check');

  const preHtml = () => avvisoPre ? `<p class="avviso-pre">${icona('info')}<span>${esc(avvisoPre)}</span></p>` : '';
  function passo1() {
    return testa('Che immobile è?', 'Scegli il tipo di immobile su cui lavorare.')
      + preHtml()
      + `<div class="passo-wiz__corpo"><fieldset class="scelte scelte--4" id="g-immobile"><legend class="vh">Tipo di immobile</legend>
        ${C.immobili.map(i => `<label class="scelta"><input type="radio" name="immobile" value="${i.id}"${S.immobile === i.id ? ' checked' : ''}>
          <span class="scelta__corpo">${icona(i.id)}<span class="scelta__nome">${esc(i.nome)}</span><span class="scelta__segno">${segno}</span></span></label>`).join('')}
      </fieldset>${erroreHtml('g-immobile')}</div>`;
  }

  const compresoTesto = () => senzaPrezzo() ? 'Si valuta sul progetto' : 'Già compreso';
  function passo2() {
    const escl = esclusivo();
    const normali = C.lavori.filter(l => !l.esclusivo);
    const ultimaSola = normali.length % 2 ? normali[normali.length - 1].id : '';
    const card = l => {
      const larga = !!l.esclusivo, sel = S.lavori.includes(l.id), off = !l.esclusivo && !!escl;
      return `<label class="scelta scelta--multi${larga ? ' scelta--larga' : ''}${ultimaSola === l.id ? ' scelta--piena' : ''}"><input type="checkbox" name="lavori" value="${l.id}"${sel ? ' checked' : ''}${off ? ' disabled' : ''}>
        <span class="scelta__corpo">${icona(l.id)}${larga ? '<div>' : ''}<span class="scelta__nome">${esc(l.nome)}</span>
        <span class="scelta__testo${larga ? '' : ' scelta__testo--breve'}">${esc(l.testo)}</span>${larga ? '</div>' : ''}
        <span class="scelta__compreso">${compresoTesto()}</span><span class="scelta__segno">${segno}</span></span></label>`;
    };
    return testa('Quali lavori vuoi fare?', 'Puoi sceglierne più di uno. La ristrutturazione completa li comprende tutti; per le nuove costruzioni si parte dal sopralluogo.')
      + `<div class="passo-wiz__corpo"><fieldset class="scelte" id="g-lavori"><legend class="vh">Lavori da fare (scelta multipla)</legend>
        ${C.lavori.filter(l => !l.esclusivo).map(card).join('')}${C.lavori.filter(l => l.esclusivo).map(card).join('')}
      </fieldset>${erroreHtml('g-lavori')}</div>`;
  }

  function campoNumero(nid, q, valore, dati, nascosto) {
    return `<div class="campo"${nascosto ? ' hidden' : ''}${dati}>
      <label class="campo__etichetta" for="${nid}">${esc(q.etichetta)}</label>
      <div class="numero">
        <button type="button" class="numero__btn" data-meno aria-label="Diminuisci di ${fmt(q.passo)}">${icona('meno')}</button>
        <input id="${nid}" type="text" inputmode="${q.passo % 1 ? 'decimal' : 'numeric'}" autocomplete="off" enterkeyhint="next" value="${esc(valore)}" data-min="${q.min}" data-max="${q.max}" data-passo="${q.passo}" aria-describedby="${nid}-u ${nid}-a ${nid}-e">
        <span class="numero__unita" id="${nid}-u">${esc(q.unita)}</span>
        <button type="button" class="numero__btn" data-piu aria-label="Aumenta di ${fmt(q.passo)}">${icona('piu')}</button>
      </div>
      <p class="campo__aiuto" id="${nid}-a">Da ${fmt(q.min)} a ${fmt(q.max)}</p>${erroreHtml(nid)}
    </div>`;
  }

  function passo3() {
    const gruppi = S.lavori.map(id => {
      const l = lavoro(id), d = S.dettagli[id] || {};
      const campi = l.domande.map(q => {
        const nid = `d-${id}-${q.id}`, nascosto = !visibile(l, q);
        const dati = ` data-lavoro="${id}" data-domanda="${q.id}"`;
        if (q.tipo === 'numero') return campoNumero(nid, q, d[q.id], dati, nascosto);
        return `<fieldset class="segmenti"${nascosto ? ' hidden' : ''}${dati}><legend>${esc(q.etichetta)}</legend><div class="segmenti__opzioni">
          ${q.opzioni.map(([v, t]) => `<label><input type="radio" name="${nid}" value="${v}"${d[q.id] === v ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}
        </div></fieldset>`;
      }).join('');
      return `<fieldset class="gruppo" id="g-${id}"><legend>${icona(id)}${esc(l.nome)}</legend>${campi}${erroreHtml('g-' + id)}</fieldset>`;
    }).join('');
    return testa('Qualche dettaglio', 'Abbiamo già scritto dei valori tipici: cambiali con le tue misure, anche approssimative.') + (esempioAttivo ? preHtml() : '') + `<div class="passo-wiz__corpo">${senzaPrezzo() ? `<p class="avviso">${icona('info')}<span>${esc(C.senzaPrezzo.avviso)}</span></p>` : ''}${gruppi}</div>`;
  }

  function passo4() {
    return testa('Che finiture preferisci?', 'Le finiture cambiano il prezzo dei materiali e delle lavorazioni.')
      + `<div class="passo-wiz__corpo"><fieldset class="scelte scelte--finiture" id="g-finitura"><legend class="vh">Livello di finiture</legend>
        ${C.finiture.map(f => {
          const b = `assets/img/finiture/${f.id}`;
          return `<label class="scelta"><input type="radio" name="finitura" value="${f.id}"${S.finitura === f.id ? ' checked' : ''}>
            <span class="scelta__corpo"><span class="scelta__foto"><img src="${b}-640.webp" srcset="${b}-640.webp 640w, ${b}-1280.webp 1280w" sizes="(min-width: 600px) 240px, 38vw" width="640" height="480" alt="" loading="lazy" style="object-position:${esc(f.pos || '50% 50%')}"></span>
            <span class="scelta__testi">${f.id === 'medio' ? '<span class="scelta__tag">Consigliato</span>' : ''}<span class="scelta__nome">${esc(f.nome)}</span><span class="scelta__testo">${esc(f.testo)}</span></span>
            <span class="scelta__segno">${segno}</span></span></label>`;
        }).join('')}
      </fieldset>${erroreHtml('g-finitura')}</div>`;
  }

  function passo5() {
    return testa('Vuoi aggiungere qualcosa?', 'Servizi facoltativi: scegli quelli che ti interessano, oppure vai avanti.')
      + `<div class="passo-wiz__corpo"><fieldset class="scelte scelte--lista" id="g-extra"><legend class="vh">Extra facoltativi</legend>
        ${C.extra.map(x => {
          const sel = S.extra.includes(x.id);
          const q = x.quanti ? campoNumero(`q-${x.id}`, { etichetta: 'Quanti apparecchi?', unita: 'pezzi', min: x.quanti.min, max: x.quanti.max, passo: 1, predefinito: x.quanti.predefinito }, (S.quanti || {})[x.id] == null ? String(x.quanti.predefinito) : S.quanti[x.id], ` data-quanti="${x.id}"`, !sel) : '';
          return `<div class="extra"><label class="scelta scelta--multi${x.quanti ? ' scelta--con-quanti' : ''}"><input type="checkbox" name="extra" value="${x.id}"${sel ? ' checked' : ''}>
            <span class="scelta__corpo">${icona(ICONE[x.id] || x.id)}<span class="scelta__nome">${esc(x.nome)}</span><span class="scelta__testo">${esc(x.testo)}</span><span class="scelta__prezzo">${esc(x.prezzoTesto)}</span><span class="scelta__segno">${segno}</span></span></label>
            ${q ? `<div class="extra-quanti"${sel ? '' : ' hidden'}>${q}</div>` : ''}</div>`;
        }).join('')}
      </fieldset></div>`;
  }

  function passo6() {
    const altro = S.comune === 'altro';
    return testa('Quando e dove?', 'Ci serve per organizzare il sopralluogo.')
      + `<div class="passo-wiz__corpo">
        <fieldset class="segmenti segmenti--colonna" id="g-tempi"><legend>Quando vorresti iniziare?</legend><div class="segmenti__opzioni">
          ${C.tempistiche.map(([v, t]) => `<label><input type="radio" name="tempi" value="${v}"${S.tempi === v ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}
        </div>${erroreHtml('g-tempi')}</fieldset>
        ${elenco.length ? `<div class="campo"><label class="campo__etichetta" for="comune">In quale comune si trova l’immobile?</label>
          <select class="ingresso" id="comune" aria-describedby="comune-e"><option value="">Scegli il comune</option>
            ${elenco.map(c => `<option${S.comune === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}<option value="altro"${altro ? ' selected' : ''}>Altro comune</option>
          </select>${erroreHtml('comune')}</div>` : ''}
        <div class="campo" data-altro${altro ? '' : ' hidden'}><label class="campo__etichetta" for="comune-altro">${elenco.length ? 'Quale comune?' : 'In quale comune si trova l’immobile?'}</label>
          <input class="ingresso" id="comune-altro" type="text" autocomplete="address-level2" maxlength="40" value="${esc(S.comuneAltro)}" aria-describedby="comune-altro-e">${erroreHtml('comune-altro')}</div>
      </div>`;
  }

  function passo7() {
    return testa(senzaPrezzo() ? 'Chi dobbiamo richiamare?' : 'A chi mandiamo la stima?', 'Ci servono per richiamarti. Restano su questo telefono finché non decidi di inviarci la richiesta.')
      + `<div class="passo-wiz__corpo">
        <div class="campo"><label class="campo__etichetta" for="nome">Nome e cognome</label>
          <input class="ingresso" id="nome" type="text" autocomplete="name" maxlength="${C.limiti.nome}" value="${esc(S.nome)}" aria-describedby="nome-e" enterkeyhint="next">${erroreHtml('nome')}</div>
        <div class="campo"><label class="campo__etichetta" for="telefono">Telefono</label>
          <input class="ingresso" id="telefono" type="tel" autocomplete="tel" inputmode="tel" maxlength="20" value="${esc(S.telefono)}" aria-describedby="telefono-a telefono-e" enterkeyhint="next">
          <p class="campo__aiuto" id="telefono-a">Cellulare o fisso, per esempio 333 123 4567.</p>${erroreHtml('telefono')}</div>
        <fieldset class="segmenti"><legend>Come preferisci che ti contattiamo?</legend><div class="segmenti__opzioni">
          <label><input type="radio" name="contatto" value="whatsapp"${S.contatto === 'whatsapp' ? ' checked' : ''}><span>${icona('wa')}WhatsApp</span></label>
          <label><input type="radio" name="contatto" value="telefono"${S.contatto === 'telefono' ? ' checked' : ''}><span>${icona('tel')}Telefonata</span></label>
        </div></fieldset>
        <fieldset class="segmenti"><legend>In che fascia oraria ti richiamiamo?</legend><div class="segmenti__opzioni">
          ${C.fasceRichiamo.map(([v, t]) => `<label><input type="radio" name="fascia" value="${v}"${S.fascia === v ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}
        </div></fieldset>
        <p class="info-foto">${icona('foto')}<span>Potrai inviare foto e planimetria direttamente nella chat di WhatsApp.</span></p>
        <div class="campo"><label class="campo__etichetta" for="note">Note <span class="testo-piccolo">(facoltative)</span></label>
          <textarea class="ingresso" id="note" rows="4" maxlength="${C.limiti.note}" placeholder="Per esempio: secondo piano senza ascensore, vorrei iniziare dopo l’estate…" aria-describedby="note-c">${esc(S.note)}</textarea>
          <p class="contatore" id="note-c"><span data-contatore>${S.note.length}</span>/${C.limiti.note}</p></div>
        <p class="nota-privacy">I dati inviati servono solo per rispondere alla tua richiesta. Leggi l'<a href="privacy.html">informativa privacy</a>.</p>
      </div>`;
  }

  /* =======================================================================
     RISULTATO
     ======================================================================= */
  function messaggio(R) {
    const imm = (C.immobili.find(i => i.id === S.immobile) || {}).nome || '';
    const r = [];
    r.push(`*Richiesta di ${R.senzaPrezzo ? 'sopralluogo' : 'preventivo'} – ${C.impresa.nome}*`, '');
    r.push(R.senzaPrezzo ? '*Nuova costruzione: prezzo da fare dopo progetto e sopralluogo*' : `*Stima indicativa: da ${euro(R.min)} a ${euro(R.max)}*${C.notaIva ? ` (${C.notaIva})` : ''}`);
    if (R.durata) r.push(`Durata indicativa: ${R.durata.testo}`);
    r.push('', `Nome: ${S.nome.trim()}`, `Telefono: ${S.telefono.trim()}`);
    r.push(`Contatto preferito: ${S.contatto === 'telefono' ? 'telefonata' : 'WhatsApp'}, ${testoDi(C.fasceRichiamo, S.fascia).toLowerCase()}`);
    if (sopralluogoTesto()) r.push(`Sopralluogo richiesto: ${sopralluogoTesto()}`);
    r.push('', `Immobile: ${imm.toLowerCase()} a ${comuneScelto()}`, `Quando: ${testoDi(C.tempistiche, S.tempi).toLowerCase()}`);
    if (!R.senzaPrezzo) r.push(`Finiture: ${R.finitura.nome}`);
    r.push('', '*Lavori*');
    R.righe.forEach(x => r.push(`• ${x.nome}: ${x.dettaglio}${x.senzaPrezzo ? '' : x.compreso ? ' – già compreso' : ` – ${fasciaTesto(x.fascia)}`}`));
    if (R.extra.length) {
      r.push('', '*Extra*');
      R.extra.forEach(x => { const e = C.extra.find(y => y.id === x.id); r.push(`• ${x.nome}${e.aBagno || e.aPezzo ? ` (${x.dettaglio})` : ''} – ${fasciaTesto(x.fascia)}`); });
    }
    if (S.note.trim()) r.push('', `Note: ${S.note.trim().replace(/\s+/g, ' ')}`);
    r.push('', R.senzaPrezzo ? 'Richiesta inviata dal sito.' : 'Stima calcolata sul sito: il prezzo vero si fa dopo il sopralluogo.');
    return r.join('\n');
  }

  function risultato() {
    const R = SL.calcola(S, C);
    const imm = (C.immobili.find(i => i.id === S.immobile) || {}).nome || '';
    const np = R.senzaPrezzo;
    const lunga = Math.max(migliaia(R.min).length, migliaia(R.max).length) > 6;
    const tutte = [...R.righe, ...R.extra];
    const maxCosto = Math.max(1, ...tutte.map(x => x.costo));
    const voce = (x, extra) => `<li class="voce${extra ? ' voce--extra' : ''}">
        <div class="voce__riga"><span class="voce__nome">${esc(x.nome)}</span>${x.compreso ? '<span class="voce__compreso">già compreso</span>' : `<span class="voce__prezzo">${fasciaTesto(x.fascia)}</span>`}</div>
        <p class="voce__det">${esc(x.dettaglio)}${!extra && x.durata ? ` · ${esc(x.durata.testo)}` : ''}</p>
        <div class="voce__barra" aria-hidden="true"><i data-r="${(x.costo / maxCosto).toFixed(4)}"></i></div></li>`;
    const risposte = [
      [1, 'Immobile', imm],
      [2, 'Lavori', R.righe.map(x => x.nome).join(', ')],
      [3, 'Dettagli', R.righe.map(x => `${x.nome}: ${x.dettaglio}`).join(' · ')],
      [4, 'Finiture', R.finitura.nome],
      [5, 'Extra', R.extra.length ? R.extra.map(x => x.nome).join(', ') : 'Nessuno'],
      [6, 'Quando e dove', `${testoDi(C.tempistiche, S.tempi)} · ${comuneScelto()}`],
      [7, 'I tuoi dati', `${S.nome.trim()} · ${S.telefono.trim()} · ${S.contatto === 'telefono' ? 'telefonata' : 'WhatsApp'}, ${testoDi(C.fasceRichiamo, S.fascia).toLowerCase()}${S.note.trim() ? ' · Note: ' + S.note.trim() : ''}`]
    ];
    const fasce = (C.sopralluogo || {}).fasce || [];
    const g = giornoDi(S.sopralluogo.giorno);
    const corto = (d, o) => d.toLocaleDateString('it-IT', o).replace('.', '');
    const giorni = GIORNI.map(x => `<label class="giorno"><input type="radio" name="sop-giorno" value="${x.id}"${x.id === S.sopralluogo.giorno ? ' checked' : ''} aria-label="${esc(x.data.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }))}${x.pomeriggio ? '' : ', solo mattina'}"><span class="giorno__corpo" aria-hidden="true"><small>${corto(x.data, { weekday: 'short' })}</small><b>${x.data.getDate()}</b><small>${corto(x.data, { month: 'short' })}</small></span></label>`).join('');
    risposte.push([0, 'Sopralluogo', sopralluogoTesto() || 'Da concordare']);
    const righeRisposte = np ? risposte.filter(x => x[0] !== 4 && x[0] !== 5) : risposte;
    return `<div class="risultato${np ? ' risultato--np' : ''}">
      <div class="risultato__testa">${np ? testa(`${esc(C.senzaPrezzo.titolo)}`, `${esc(R.righe[0].dettaglio.charAt(0).toUpperCase() + R.righe[0].dettaglio.slice(1))}, a ${esc(comuneScelto())}.`) : testa('La tua stima <em>indicativa</em>', `${esc(imm)} a ${esc(comuneScelto())}, finiture ${esc(R.finitura.nome)}.`)}</div>
      ${np ? `<p class="np-testo">${esc(C.senzaPrezzo.testo)}</p>` : `<div class="fascia${lunga ? ' fascia--lunga' : ''}">
        <p class="vh">Stima indicativa: da ${euro(R.min)} a ${euro(R.max)}${C.notaIva ? ', ' + esc(C.notaIva) : ''}.</p>
        <div class="fascia__etichette" aria-hidden="true"><span>da</span><span>a</span></div>
        <div class="fascia__riga" aria-hidden="true"><span class="fascia__num" data-conta="${R.min}">${euro(R.min)}</span><span class="fascia__quota" data-quota></span><span class="fascia__num" data-conta="${R.max}">${euro(R.max)}</span></div>
      </div>
      <p class="fascia__sotto">${R.durata ? `<span>${icona('calendario')}Durata indicativa: <strong>${esc(R.durata.testo)}</strong></span>` : ''}<span>${icona('documento')}${R.righe.length === 1 ? '1 lavoro' : R.righe.length + ' lavori'}${R.extra.length ? ` + ${R.extra.length} extra` : ''}</span>${C.notaIva ? `<span>${icona('info')}Prezzi ${esc(C.notaIva)}</span>` : ''}</p>
      <p class="avviso">${icona('info')}<span>${esc(C.avviso)}</span></p>`}
      <section class="sopralluogo" aria-labelledby="sop-titolo">
        <div class="sopralluogo__testa"><h2 id="sop-titolo">Prenota il <em>sopralluogo</em></h2><p>${np ? 'Scegli' : 'Se vuoi, scegli'} giorno e fascia: li scriviamo nel messaggio e ti confermiamo l’orario su WhatsApp.</p></div>
        <fieldset class="giorni"><legend class="vh">Giorno del sopralluogo (prossimi ${GIORNI.length} giorni di apertura)</legend><div class="giorni__lista">${giorni}</div></fieldset>
        <fieldset class="segmenti sopralluogo__fasce"><legend class="vh">Fascia del sopralluogo</legend><div class="segmenti__opzioni">${fasce.map(([v, t]) => `<label><input type="radio" name="sop-fascia" value="${v}"${S.sopralluogo.fascia === v && g ? ' checked' : ''}${!g || !g[v] ? ' disabled' : ''}><span>${esc(t)}</span></label>`).join('')}</div></fieldset>
        <p class="sopralluogo__scelta" data-sop-testo role="status">${testoSop()}</p>
      </section>
      <div class="risultato__azioni">
        <a class="btn btn--wa btn--grande" data-invia href="${SL.linkWhatsApp(messaggio(R))}" target="_blank" rel="noopener"><span class="btn__in">${icona('wa')}Invia la richiesta su WhatsApp</span></a>
        <div class="risultato__secondarie">
          <button type="button" class="btn-testo" data-stampa>${icona('stampa')}Scarica il riepilogo (PDF)</button>
          <button type="button" class="btn-testo" data-modifica>${icona('matita')}Modifica le risposte</button>
        </div>
      </div>
      <div class="inviato" data-inviato role="status"></div>
      <section class="galleria" aria-labelledby="gal-titolo">
        <h2 id="gal-titolo">Il tuo progetto, <em>finito</em></h2>
        <div class="galleria__griglia${S.lavori.length === 1 ? ' galleria__griglia--una' : ''}">${SL.cantiereGalleria ? SL.cantiereGalleria(datiCantiere()) : ''}</div>
        <p class="testo-piccolo">Illustrazioni indicative, non in scala.</p>
      </section>
      ${np ? '' : `<section class="dettaglio" aria-labelledby="det-titolo">
        <h2 id="det-titolo">Voce per voce</h2>
        <p class="testo-piccolo">Ogni voce con la sua fascia di prezzo${R.righe.some(x => x.durata) ? ' e la durata indicativa' : ''}.</p>
        <ul class="voci" role="list">${R.righe.map(x => voce(x, false)).join('')}</ul>
        ${R.extra.length ? `<p class="voci__sotto">Extra</p><ul class="voci" role="list">${R.extra.map(x => voce(x, true)).join('')}</ul>` : ''}
      </section>`}
      <details class="risposte" data-risposte><summary>Le tue risposte ${icona('giu')}</summary>
        <dl>${righeRisposte.map(([n, k, v]) => `<div><dt>${k}</dt><dd${n ? '' : ' data-sop-risposta'}>${esc(v)}</dd><dd>${n ? `<button type="button" class="btn-testo" data-vai="${n}">Modifica<span class="vh"> ${k.toLowerCase()}</span></button>` : ''}</dd></div>`).join('')}</dl>
      </details>
    </div>`;
  }
  const testoSop = () => S.sopralluogo.giorno && sopralluogoTesto()
    ? `<span>Hai scelto <strong>${esc(sopralluogoTesto())}</strong>: lo trovi già scritto nel messaggio.</span> <button type="button" class="btn-testo" data-sop-togli>Togli</button>`
    : '<span>Nessun giorno scelto: va bene anche così, ti richiamiamo noi.</span>';
  function aggiornaSopralluogo() {
    const g = giornoDi(S.sopralluogo.giorno);
    $$('input[name="sop-giorno"]', form).forEach(i => { i.checked = i.value === S.sopralluogo.giorno; });
    $$('input[name="sop-fascia"]', form).forEach(i => { i.disabled = !g || !g[i.value]; i.checked = !!g && i.value === S.sopralluogo.fascia; });
    const p = $('[data-sop-testo]', form);
    if (p) p.innerHTML = testoSop();
    const d = $('[data-sop-risposta]', form);
    if (d) d.textContent = sopralluogoTesto() || 'Da concordare';
    const link = SL.linkWhatsApp(messaggio(SL.calcola(S, C)));
    const inv = $('[data-invia]', form);
    if (inv) inv.href = link;
    navWa.href = link;
  }

  function animaRisultato() {
    const barre = $$('.voce__barra i', form), quota = $('[data-quota]', form), num = $$('[data-conta]', form);
    if (ridotto()) { barre.forEach(b => b.style.setProperty('--r', b.dataset.r)); return; }
    if (!quota) return;
    quota.style.setProperty('--q', 0);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      quota.style.setProperty('--q', 1);
      barre.forEach((b, i) => { b.style.transitionDelay = (250 + i * 90) + 'ms'; b.style.setProperty('--r', b.dataset.r); });
    }));
    const fine = num.map(x => +x.dataset.conta), t0 = performance.now(), dur = 1200;
    const tick = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      num.forEach((x, i) => { x.textContent = euro(k < 1 ? Math.round(fine[i] * e / 100) * 100 : fine[i]); });
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* =======================================================================
     DISEGNO, NAVIGAZIONE, RIEPILOGO LATERALE
     ======================================================================= */
  const PASSI = [null, passo1, passo2, passo3, passo4, passo5, passo6, passo7, risultato];
  let osservaWa = null;

  function disegna() {
    const n = S.passo, fine = n === RISULTATO, seq = sequenza(), np = senzaPrezzo(), pos = seq.indexOf(n) + 1;
    form.innerHTML = PASSI[n]();
    // avanzamento
    $('[data-avanz-testo]').innerHTML = fine ? `<strong>${np ? 'Richiesta pronta' : 'Stima pronta'}</strong>` : `Passo <strong>${due(pos)}</strong> / ${due(seq.length)}<span class="avanz__nome">${NOMI[n - 1]}</span>`;
    $('[data-avanz-barra]').style.setProperty('--a', fine ? 1 : (pos - 1) / seq.length);
    $('[data-ricomincia]').hidden = n === 1 && !S.lavori.length && !S.immobile;
    // barra in basso
    bIndietro.hidden = n === 1 || fine;
    bAvanti.hidden = fine;
    tAvanti.textContent = n === TOT ? (np ? 'Scegli il sopralluogo' : 'Calcola la stima') : 'Avanti';
    navWa.hidden = !fine;
    nav.classList.toggle('wiz-nav--risultato', fine);
    if (osservaWa) { osservaWa.disconnect(); osservaWa = null; }
    nav.classList.remove('wiz-nav--nascosta');
    if (fine) {
      const inv = $('[data-invia]', form);
      navWa.href = inv.href;
      if ('IntersectionObserver' in window) {
        osservaWa = new IntersectionObserver(v => { nav.classList.toggle('wiz-nav--nascosta', v[0].isIntersecting || v[0].boundingClientRect.top > 0); });
        osservaWa.observe(inv);
      }
      animaRisultato();
    }
    document.documentElement.classList.toggle('al-risultato', fine);
    if (n === 3 && S.lavori.length && !S.lavori.includes(attivo)) attivo = S.lavori[0];
    aggiornaCantiere();
    osservaGruppi();
  }

  /* =======================================================================
     IL CANTIERE ANIMATO (js/cantiere.js): a ogni risposta i lavori vanno avanti
     ======================================================================= */
  const html = document.documentElement;
  const cant = pannello && SL.cantiere ? SL.cantiere(pannello) : null;
  let attivo = null, osservatore = null, bloccaIO = 0;
  function datiCantiere() {
    let tempi = null;
    if (S.passo === 6 && S.tempi) {
      let d = '';
      try { const R = SL.calcola(S, C); d = R.durata ? R.durata.testo : ''; } catch (e) { d = ''; }
      tempi = { inizio: testoDi(C.tempistiche, S.tempi), durata: d };
    }
    return {
      passo: S.passo === RISULTATO ? 8 : S.passo, numero: S.passo === RISULTATO ? sequenza().length : sequenza().indexOf(S.passo) + 1, lavori: S.lavori.slice(), attivo, finitura: S.finitura,
      finituraNome: (C.finiture.find(f => f.id === S.finitura) || {}).nome, extra: S.extra.slice(),
      valori: id => SL.valori(C, S, id), nomi: NOMI_STANZE, tempi
    };
  }
  function aggiornaCantiere() {
    if (!cant) return;
    if (attivo && !S.lavori.includes(attivo)) attivo = null;
    cant.aggiorna(datiCantiere());
  }
  // i materiali cambiano subito: la scena "respira" un attimo
  function lampo() {
    if (ridotto() || !pannello) return;
    const v = $('.cantiere__vista.attiva', pannello);
    if (v && v.animate) v.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.22,.61,.36,1)' });
  }
  // quanto spazio occupano in alto testata e fascia (telefono)
  function altoOccupato() {
    const t = $('[data-testata]');
    let h = t ? t.offsetHeight : 0;
    if (pannello && getComputedStyle(pannello).position === 'fixed' && !html.classList.contains('al-risultato')) h += html.classList.contains('fascia-ridotta') ? 52 : pannello.offsetHeight;
    return h;
  }
  // passo 3 con più lavori: la scena segue la scheda di dettaglio che si sta guardando
  function osservaGruppi() {
    if (osservatore) { osservatore.disconnect(); osservatore = null; }
    if (S.passo !== 3 || S.lavori.length < 2 || !('IntersectionObserver' in window)) return;
    osservatore = new IntersectionObserver(voci => {
      if (Date.now() < bloccaIO) return;
      voci.forEach(v => {
        const id = v.target.id.slice(2);
        if (v.isIntersecting && id !== attivo) { attivo = id; aggiornaCantiere(); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('.gruppo', form).forEach(g => osservatore.observe(g));
  }
  if (cant) {
    const sc = $('[data-scene]', pannello);
    if (sc) sc.setAttribute('aria-hidden', 'true');
    cant.alScegliere(id => {
      attivo = id;
      if (S.passo !== 3) return;
      const g = document.getElementById('g-' + id);
      if (!g) return;
      bloccaIO = Date.now() + 1100;
      window.scrollTo({ top: Math.max(0, window.scrollY + g.getBoundingClientRect().top - altoOccupato() - 18), behavior: ridotto() ? 'auto' : 'smooth' });
    });
    // telefono: la fascia si riduce (e si riapre) con un tocco
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cantiere__riduci';
    b.innerHTML = icona('giu');
    pannello.appendChild(b);
    const etichetta = () => {
      const r = html.classList.contains('fascia-ridotta');
      b.setAttribute('aria-expanded', String(!r));
      b.setAttribute('aria-label', r ? 'Mostra l’illustrazione del cantiere' : 'Riduci l’illustrazione del cantiere');
    };
    etichetta();
    b.addEventListener('click', () => {
      const prima = colonna.getBoundingClientRect().top;
      const r = !html.classList.contains('fascia-ridotta');
      html.classList.toggle('fascia-ridotta', r);
      try { sessionStorage.setItem('sl-fascia-ridotta', r ? '1' : '0'); } catch (e) { /* niente */ }
      etichetta();
      const dopo = colonna.getBoundingClientRect().top;
      if (!ridotto() && colonna.animate && Math.abs(prima - dopo) > 1) {
        colonna.animate([{ transform: `translate3d(0,${(prima - dopo).toFixed(1)}px,0)` }, { transform: 'translate3d(0,0,0)' }], { duration: 640, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
    });
    pannello.addEventListener('click', e => { if (html.classList.contains('fascia-ridotta') && e.target.closest('.cantiere__piede')) b.click(); });
  }

  let animando = false;
  function vai(n, dir) {
    if (animando || n < 1 || n > RISULTATO) return;
    const cambia = () => {
      S.passo = n;
      S.massimo = Math.max(S.massimo || 1, n);
      salva();
      disegna();
      window.scrollTo(0, 0);
      const t = $('[data-titolo]', form);
      if (t) t.focus({ preventScroll: true });
      annuncia(n === RISULTATO ? (senzaPrezzo() ? 'Richiesta pronta: scegli il giorno del sopralluogo.' : 'Stima pronta.') : `Passo ${sequenza().indexOf(n) + 1} di ${sequenza().length}: ${NOMI[n - 1]}.`);
    };
    if (ridotto() || !form.animate) { cambia(); return; }
    animando = true;
    const via = form.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(${-dir * 28}px,0,0)` }], { duration: 160, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    const dentro = () => {
      cambia();
      const a = form.animate([{ opacity: 0, transform: `translate3d(${dir * 28}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
      via.cancel();
      const libera = () => { animando = false; };
      a.finished.then(libera, libera);
      setTimeout(libera, 600);
    };
    via.finished.then(dentro, dentro);
  }

  function avanti() {
    if (S.passo >= RISULTATO) return;
    const e = controlla(S.passo);
    if (e.length) { mostraErrori(e); return; }
    const seq = sequenza();
    vai(seq[seq.indexOf(S.passo) + 1] || RISULTATO, 1);
  }
  function indietro() { const seq = sequenza(), k = seq.indexOf(S.passo); if (k > 0) vai(seq[k - 1], -1); }

  bAvanti.addEventListener('click', avanti);
  bIndietro.addEventListener('click', indietro);
  form.addEventListener('submit', e => { e.preventDefault(); avanti(); });

  /* ---------- Risposte: ogni modifica si salva subito ---------- */
  function aggiornaNumero(input, delta) {
    const min = +input.dataset.min, max = +input.dataset.max, p = +input.dataset.passo;
    let v = numero(input.value);
    if (isNaN(v)) v = delta > 0 ? min - p : max + p;
    v = Math.round((v + delta * p) / p) * p;
    v = Math.min(max, Math.max(min, v));
    input.value = fmt(+v.toFixed(2));
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  form.addEventListener('click', e => {
    const b = e.target.closest('[data-meno], [data-piu]');
    if (b) { aggiornaNumero(b.parentElement.querySelector('input'), b.hasAttribute('data-piu') ? 1 : -1); return; }
    if (e.target.closest('[data-stampa]')) { stampa(); return; }
    if (e.target.closest('[data-modifica]')) { vai(1, -1); return; }
    const v = e.target.closest('[data-vai]');
    if (v) { vai(+v.dataset.vai, -1); return; }
    if (e.target.closest('[data-copia]')) { copia(); return; }
    if (e.target.closest('[data-sop-togli]')) { S.sopralluogo = { giorno: '', fascia: '' }; salva(); aggiornaSopralluogo(); return; }
    if (e.target.closest('[data-invia]')) inviato();
  });

  form.addEventListener('keydown', e => {
    const i = e.target;
    if (i.matches('.numero input') && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); aggiornaNumero(i, e.key === 'ArrowUp' ? 1 : -1); }
    // Invio sulla tastiera: passa al campo successivo; sull'ultimo chiude la tastiera e va avanti
    if (e.key === 'Enter' && i.matches('input[type="text"], input[type="tel"]')) {
      e.preventDefault();
      const campi = $$('input[type="text"], input[type="tel"]', form).filter(x => x.offsetParent && !x.disabled);
      const k = campi.indexOf(i);
      if (k > -1 && k < campi.length - 1) campi[k + 1].focus();
      else { i.blur(); avanti(); }
    }
  });

  form.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'immobile') { S.immobile = t.value; togliErrore('g-immobile'); }
    else if (t.name === 'lavori') {
      const id = t.value;
      if (t.checked) {
        if (lavoro(id).esclusivo) S.lavori = [id]; else if (!S.lavori.includes(id)) S.lavori.push(id);
        inizializza(id);
        attivo = id;
      } else S.lavori = S.lavori.filter(x => x !== id);
      S.lavori = C.lavori.filter(l => S.lavori.includes(l.id)).map(l => l.id); // ordine del listino
      const escl = esclusivo();
      $$('input[name="lavori"]', form).forEach(c => {
        c.checked = S.lavori.includes(c.value);
        if (!lavoro(c.value).esclusivo) c.disabled = !!escl;
      });
      $$('.scelta__compreso', form).forEach(x => { x.textContent = compresoTesto(); });
      togliErrore('g-lavori');
    }
    else if (t.closest('.segmenti[data-lavoro]')) {
      const f = t.closest('.segmenti[data-lavoro]'), id = f.dataset.lavoro;
      S.dettagli[id][f.dataset.domanda] = t.value;
      const l = lavoro(id);
      $$(`[data-lavoro="${id}"]`, form).forEach(el => { const q = l.domande.find(x => x.id === el.dataset.domanda); if (q && q.se) el.hidden = !visibile(l, q); });
      togliErrore('g-' + id);
      attivo = id;
      lampo();
    }
    else if (t.name === 'finitura') { S.finitura = t.value; togliErrore('g-finitura'); lampo(); }
    else if (t.name === 'extra') {
      S.extra = t.checked ? C.extra.filter(x => x.id === t.value || S.extra.includes(x.id)).map(x => x.id) : S.extra.filter(x => x !== t.value);
      const box = t.closest('.extra').querySelector('.extra-quanti');
      if (box) { box.hidden = !t.checked; box.querySelector('.campo').hidden = !t.checked; }
    }
    else if (t.name === 'tempi') { S.tempi = t.value; togliErrore('g-tempi'); }
    else if (t.id === 'comune') {
      S.comune = t.value;
      const a = $('[data-altro]', form); a.hidden = t.value !== 'altro';
      togliErrore('comune');
    }
    else if (t.name === 'contatto') S.contatto = t.value;
    else if (t.name === 'fascia') S.fascia = t.value;
    else if (t.name === 'sop-giorno') {
      const g = giornoDi(t.value);
      if (!g) return;
      S.sopralluogo.giorno = t.value;
      if (!S.sopralluogo.fascia || !g[S.sopralluogo.fascia]) S.sopralluogo.fascia = g.mattina ? 'mattina' : 'pomeriggio';
      aggiornaSopralluogo();
    }
    else if (t.name === 'sop-fascia') { S.sopralluogo.fascia = t.value; aggiornaSopralluogo(); }
    else return;
    salva();
    aggiornaCantiere();
  });

  form.addEventListener('input', e => {
    const t = e.target;
    const c = t.closest('.campo[data-lavoro]');
    if (c) { S.dettagli[c.dataset.lavoro][c.dataset.domanda] = t.value; togliErrore(t.id); togliErrore('g-' + c.dataset.lavoro); }
    else if (t.closest('[data-quanti]')) { S.quanti = S.quanti || {}; S.quanti[t.closest('[data-quanti]').dataset.quanti] = t.value; togliErrore(t.id); }
    else if (t.id === 'comune-altro') { S.comuneAltro = t.value; togliErrore(t.id); }
    else if (t.id === 'nome') { S.nome = t.value; togliErrore(t.id); }
    else if (t.id === 'telefono') { S.telefono = t.value; togliErrore(t.id); }
    else if (t.id === 'note') { S.note = t.value; const k = $('[data-contatore]', form); if (k) k.textContent = t.value.length; }
    else return;
    salva();
  });

  /* ---------- Tastiera aperta sul telefono: la barra in basso si fa da parte ---------- */
  const touch = window.matchMedia('(pointer: coarse)');
  const scrive = el => el && el.matches && el.matches('input[type="text"], input[type="tel"], textarea, select');
  form.addEventListener('focusin', e => {
    if (touch.matches && scrive(e.target)) { nav.classList.add('wiz-nav--via'); if (pannello) pannello.classList.add('via'); }
    const g = S.passo === 3 && e.target.closest('.gruppo');
    if (g && g.id.slice(2) !== attivo) { attivo = g.id.slice(2); aggiornaCantiere(); }
  });
  form.addEventListener('focusout', () => {
    setTimeout(() => {
      if (form.contains(document.activeElement) && scrive(document.activeElement)) return;
      nav.classList.remove('wiz-nav--via');
      if (pannello) pannello.classList.remove('via');
    }, 80);
  });

  /* ---------- Risultato: invio, copia, stampa ---------- */
  function inviato() {
    const box = $('[data-inviato]', form);
    if (!box) return;
    box.innerHTML = `<p><strong>Si è aperta la chat di WhatsApp con la richiesta già scritta.</strong> Premi Invia per mandarcela, e aggiungi pure foto e planimetria.</p>
      <p>WhatsApp non si è aperto? <button type="button" class="btn-testo" data-copia>${icona('copia')}Copia il testo della richiesta</button></p>`;
    box.classList.add('visibile');
  }
  function copia() {
    const t = messaggio(SL.calcola(S, C));
    const fatto = ok => { const b = $('[data-copia]', form); if (b) b.lastChild.textContent = ok ? 'Testo copiato' : 'Copia non riuscita'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => fatto(true), () => fatto(vecchiaCopia(t)));
    else fatto(vecchiaCopia(t));
  }
  function vecchiaCopia(t) {
    const a = document.createElement('textarea');
    a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0';
    document.body.appendChild(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    a.remove(); return ok;
  }
  function stampa() {
    const d = $('[data-stampa-data]');
    if (d) d.textContent = 'Stampato il ' + new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
    window.print();
  }
  let eraAperto = false;
  window.addEventListener('beforeprint', () => {
    const r = $('[data-risposte]', form); if (r) { eraAperto = r.open; r.open = true; }
    $$('.voce__barra i', form).forEach(b => b.style.setProperty('--r', b.dataset.r));
    const a = $('[data-avviso-stampa]'); if (a) a.textContent = senzaPrezzo() ? C.senzaPrezzo.avviso : C.avviso;
  });
  window.addEventListener('afterprint', () => { const r = $('[data-risposte]', form); if (r) r.open = eraAperto; });

  /* ---------- Ricomincia ---------- */
  const bRic = $('[data-ricomincia]');
  bRic.addEventListener('click', () => { if (dlg && dlg.showModal) dlg.showModal(); else if (window.confirm('Ricominciare da capo?')) ricomincia(); });
  if (dlg) {
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-chiudi]')) dlg.close(); if (e.target.closest('[data-conferma]')) { dlg.close(); ricomincia(); } });
  }
  function ricomincia() { S = vuoto(); avvisoPre = ''; esempioAttivo = false; attivo = null; salva(); vai(1, -1); }

  disegna();
})();
