/* =========================================================================
   Calcolo della stima (usa solo i dati di config.js, tutto nel browser).
   La formula, passo per passo, con un esempio fatto a mano: DECISIONI.md
   ========================================================================= */
(function (root) {
  'use strict';

  /* ---------- Formattazione ---------- */
  const migliaia = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const euro = n => migliaia(Math.round(n)) + ' €';
  const num = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const arrotonda = (v, passo, verso) => (verso < 0 ? Math.floor(v / passo) : Math.ceil(v / passo)) * passo;

  /* Valori delle domande di un lavoro: quelli dati dal cliente, altrimenti i predefiniti */
  function valori(C, r, id) {
    const l = C.lavori.find(x => x.id === id);
    const dati = (r.dettagli && r.dettagli[id]) || {};
    const v = {};
    l.domande.forEach(q => {
      const x = dati[q.id];
      v[q.id] = (x === undefined || x === null || String(x).trim() === '') ? q.predefinito : (q.tipo === 'numero' ? Number(String(x).trim().replace(',', '.')) : x);
    });
    return v;
  }

  /* ---------- Una formula per ogni lavoro (prezzi da config.js) ----------
     Ognuna restituisce: costo (al livello Medio), giorni lavorativi, testo dei dettagli. */
  const FORMULE = {
    bagno(p, v) {
      return {
        costo: p.fisso + p.alMq * v.mq + (v.sanitari === 'si' ? p.spostareSanitari : 0) + (v.tipo === 'vasca' ? p.vasca : 0),
        giorni: 8 + 0.8 * v.mq + (v.sanitari === 'si' ? 2 : 0),
        testo: `${num(v.mq)} m², ${v.sanitari === 'si' ? 'sanitari spostati' : 'sanitari al loro posto'}, ${v.tipo === 'vasca' ? 'vasca' : 'doccia'}`
      };
    },
    cucina(p, v) {
      return {
        costo: p.alMetro * v.metri + (v.impianti === 'si' ? p.impianti : 0),
        giorni: 4 + v.metri + (v.impianti === 'si' ? 3 : 0),
        testo: `${num(v.metri)} metri lineari, ${v.impianti === 'si' ? 'impianti nuovi' : 'impianti esistenti'}`
      };
    },
    pavimenti(p, v) {
      const nomi = { gres: 'gres porcellanato', parquet: 'parquet', resina: 'resina' };
      return {
        costo: p[v.tipo] * v.mq,
        giorni: 1 + v.mq / 20 + (v.tipo === 'resina' ? 2 : 0),
        testo: `${num(v.mq)} m² in ${nomi[v.tipo]}`
      };
    },
    imbiancatura(p, v) {
      const soff = v.soffitti === 'si';
      if (v.misura === 'stanze') {
        return {
          costo: v.stanze * (p.aStanza + (soff ? p.soffittiAStanza : 0)),
          giorni: 1 + 0.7 * v.stanze,
          testo: `${num(v.stanze)} ${v.stanze == 1 ? 'stanza' : 'stanze'}, ${soff ? 'con i soffitti' : 'senza soffitti'}`
        };
      }
      return {
        costo: v.mq * (p.alMq + (soff ? p.soffittiAlMq : 0)),
        giorni: 1 + v.mq / 35,
        testo: `${num(v.mq)} m², ${soff ? 'con i soffitti' : 'senza soffitti'}`
      };
    },
    elettrico(p, v) {
      if (v.misura === 'punti') return { costo: p.aPunto * v.punti, giorni: 2 + v.punti / 10, testo: `${num(v.punti)} punti luce e prese` };
      return { costo: p.alMq * v.mq, giorni: 2 + v.mq / 18, testo: `casa di ${num(v.mq)} m²` };
    },
    idraulico(p, v, r, val) {
      let bagni = v.bagni, cucina = v.cucina === 'si';
      const note = [];
      if (r.lavori.includes('bagno') && bagni > 0) { bagni -= 1; note.push('1 bagno già nel bagno completo'); }
      if (cucina && r.lavori.includes('cucina') && val('cucina').impianti === 'si') { cucina = false; note.push('cucina già compresa'); }
      const parti = [];
      if (bagni > 0) parti.push(`${num(bagni)} ${bagni == 1 ? 'bagno' : 'bagni'}`);
      if (cucina) parti.push('cucina');
      return {
        costo: p.aBagno * bagni + (cucina ? p.cucina : 0),
        giorni: 3 * bagni + (cucina ? 2 : 0),
        testo: (parti.length ? parti.join(' e ') : 'nessuna parte in più') + (note.length ? ` (${note.join(', ')})` : ''),
        compreso: bagni === 0 && !cucina
      };
    },
    infissi(p, v) {
      const pezzi = v.finestre + v.portefinestre;
      return {
        costo: p.finestra * v.finestre + p.portafinestra * v.portefinestre,
        giorni: 1 + pezzi / 4,
        testo: [v.finestre > 0 ? `${num(v.finestre)} ${v.finestre == 1 ? 'finestra' : 'finestre'}` : '', v.portefinestre > 0 ? `${num(v.portefinestre)} ${v.portefinestre == 1 ? 'porta-finestra' : 'porte-finestre'}` : ''].filter(Boolean).join(' e ')
      };
    },
    cartongesso(p, v) {
      const nomi = { pareti: 'pareti divisorie', controsoffitti: 'controsoffitti', contropareti: 'contropareti isolanti' };
      const led = v.led === 'si';
      return {
        costo: p[v.tipo] * v.mq + (led ? p.ledFisso + p.ledAlMq * v.mq : 0),
        giorni: 1 + v.mq / 12 + (led ? 2 : 0),
        testo: `${num(v.mq)} m² di ${nomi[v.tipo]}${led ? ', con veletta e luci LED' : ''}`
      };
    },
    intonaci(p, v, r, val, l) {
      const nomi = { civile: 'intonaco civile', rasatura: 'rasatura', decorativa: 'finitura decorativa' };
      return {
        costo: v.mq * (p[v.tipo] + (v.dove === 'esterno' ? p.esterno : 0)),
        giorni: 2 + v.mq / l.resa[v.tipo],
        testo: `${num(v.mq)} m² di ${nomi[v.tipo]}, ${v.dove === 'esterno' ? 'esterno' : 'interno'}`
      };
    },
    facciata(p, v) {
      const capp = v.tipo === 'cappotto';
      return {
        costo: p[v.tipo] * v.mq,
        giorni: capp ? 8 + v.mq / 12 : 6 + v.mq / 18,
        testo: `${num(v.mq)} m², ${capp ? 'cappotto termico' : 'solo intonaco e tinteggiatura'}, ponteggio compreso`
      };
    },
    tetto(p, v) {
      const tutto = v.tipo === 'completo';
      return {
        costo: p[v.tipo] * v.mq,
        giorni: tutto ? 8 + v.mq / 9 : 5 + v.mq / 15,
        testo: `${num(v.mq)} m², ${tutto ? 'tetto completo con isolamento' : 'rifacimento del manto'}`
      };
    },
    // nuova costruzione: nessun prezzo e nessuna durata, solo i dati per il sopralluogo
    nuova(p, v) {
      const nomi = { casa: 'casa nuova', ampliamento: 'ampliamento', sopraelevazione: 'sopraelevazione' };
      return { costo: 0, giorni: 0, testo: `${nomi[v.tipo]} di ${num(v.mq)} m²`, senzaPrezzo: true };
    },
    completa(p, v) {
      return {
        costo: p.alMq * v.mq + p.aBagno * v.bagni,
        giorni: 5 + v.mq / 2.2 + 5 * v.bagni,
        testo: `casa di ${num(v.mq)} m² con ${num(v.bagni)} ${v.bagni == 1 ? 'bagno' : 'bagni'}`
      };
    }
  };

  /* Fascia di una cifra: −/+ oscillazione, minimo per difetto e massimo per eccesso */
  function fascia(C, v) {
    return [arrotonda(v * (1 - C.oscillazione), C.arrotondamento, -1), arrotonda(v * (1 + C.oscillazione), C.arrotondamento, 1)];
  }

  /* ---------- Calcolo completo ----------
     r = { immobile, lavori: [id], dettagli: { id: { domanda: valore } }, finitura, extra: [id], quanti: { id: n } } */
  function calcola(r, C) {
    const val = id => valori(C, r, id);
    const fin = C.finiture.find(f => f.id === r.finitura) || C.finiture.find(f => f.fattore === 1);
    const imm = C.immobili.find(i => i.id === r.immobile) || { coefficiente: 1 };
    const scelti = C.lavori.filter(l => (r.lavori || []).includes(l.id));

    // 1. lavori: formula × finitura, mai meno del minimo
    const righe = scelti.map(l => {
      const f = FORMULE[l.id](l.prezzi, val(l.id), r, val, l);
      const costo = f.compreso || f.senzaPrezzo ? 0 : Math.max(l.prezzi.minimo, f.costo * fin.fattore);
      return { id: l.id, nome: l.nome, dettaglio: f.testo, base: f.costo, costo, giorni: f.compreso ? 0 : f.giorni, compreso: !!f.compreso, senzaPrezzo: !!f.senzaPrezzo };
    });
    const senzaPrezzo = righe.some(x => x.senzaPrezzo);
    const totaleLavori = righe.reduce((s, x) => s + x.costo, 0);

    // 2. extra
    const L = r.lavori || [];
    const bagniLavori = (L.includes('bagno') ? 1 : 0) + (L.includes('completa') ? val('completa').bagni : 0);
    const extra = C.extra.filter(e => !senzaPrezzo && (r.extra || []).includes(e.id)).map(e => {
      let costo = 0, dettaglio = e.testo;
      if (e.percentuale) costo = Math.max(e.minimo || 0, totaleLavori * e.percentuale / 100);
      else if (e.aBagno) { const n = Math.max(1, bagniLavori); costo = e.aBagno * n; dettaglio = `${n} ${n === 1 ? 'bagno' : 'bagni'}`; }
      else if (e.aPezzo) { const n = Number((r.quanti || {})[e.id]) || e.quanti.predefinito; costo = e.aPezzo * n; dettaglio = `${n} ${n === 1 ? 'apparecchio' : 'apparecchi'}`; }
      else costo = e.fisso || 0;
      return { id: e.id, nome: e.nome, dettaglio, costo };
    });
    const totaleExtra = extra.reduce((s, x) => s + x.costo, 0);

    // 3. totale × coefficiente dell'immobile
    const totale = (totaleLavori + totaleExtra) * imm.coefficiente;

    // 4. fasce
    [...righe, ...extra].forEach(x => { x.fascia = x.costo > 0 ? fascia(C, x.costo * imm.coefficiente) : [0, 0]; });
    const [min, max] = fascia(C, totale);

    // durata: il lavoro più lungo per intero, gli altri al 60% (in parte si sovrappongono)
    const g = righe.map(x => x.giorni).filter(x => x > 0);
    const piuLungo = g.length ? Math.max(...g) : 0;
    const giorni = piuLungo + C.sovrapposizione * (g.reduce((s, x) => s + x, 0) - piuLungo);
    righe.forEach(x => { x.durata = durata(x.giorni); });

    return { righe, extra, totaleLavori, totaleExtra, totale, min, max, giorni, durata: durata(giorni), finitura: fin, senzaPrezzo };
  }

  /* Durata leggibile: sotto i 5 giorni lavorativi in giorni, altrimenti in settimane (5 giorni = 1 settimana).
     Minimo = valore arrotondato, massimo = +30% arrotondato per eccesso (e sempre almeno minimo + 1). */
  function durata(giorni) {
    if (!giorni) return null;
    const unita = giorni < 5 ? 'giorni' : 'settimane';
    const v = unita === 'giorni' ? giorni : giorni / 5;
    const min = Math.max(1, Math.round(v));
    const max = Math.max(min + 1, Math.ceil(v * 1.3));
    return { min, max, unita, testo: `${min}–${max} ${unita === 'giorni' ? 'giorni lavorativi' : 'settimane'}` };
  }

  root.SL = Object.assign(root.SL || {}, { calcola, valori, durata, euro, num, migliaia });
})(typeof window !== 'undefined' ? window : globalThis);
