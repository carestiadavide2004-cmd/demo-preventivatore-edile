/* =========================================================================
   Il cantiere animato del preventivatore
   - Una scena isometrica in SVG per ogni lavoro, fatta a strati.
   - Lo stato dipende solo dalle risposte (passo, lavori, finiture, extra):
     tornando indietro la scena torna da sola allo stato giusto.
   - Si animano solo transform, opacity e stroke-dashoffset (transizioni CSS).
   ========================================================================= */
(function () {
  'use strict';
  const SL = window.SL = window.SL || {};

  /* ---------- Geometria isometrica ---------- */
  const U = 20, H = 7, L = 10, T = 0.35;
  const kU = +(0.8660254 * U).toFixed(4), hU = U / 2;
  const n1 = v => Math.round(v * 10) / 10;
  const n2 = v => Math.round(v * 100) / 100;
  const P = (x, y, z) => [n1((x - y) * kU), n1((x + y) * hU - (z || 0) * U)];
  const pts = a => a.map(q => P(q[0], q[1], q[2]).join(',')).join(' ');
  const poli = (a, c, x) => `<polygon class="${c}" points="${pts(a)}"${x || ''}/>`;
  const linea = (a, c, x) => `<path class="${c}" d="M${a.map(q => P(q[0], q[1], q[2]).join(' ')).join(' L')}" pathLength="1"${x || ''}/>`;
  const st = o => ` style="${Object.keys(o).map(k => `--${k}:${o[k]}`).join(';')}"`;
  // piani: x = c (muro sinistro e paralleli), y = c (muro destro e paralleli), z = c (pavimento e paralleli)
  const MX = c => `matrix(${-kU} ${hU} 0 ${U} ${n1(c * kU)} ${n1(c * hU - H * U)})`;
  const MY = c => `matrix(${kU} ${hU} 0 ${U} ${n1(-c * kU)} ${n1(c * hU - H * U)})`;
  const MZ = z => `matrix(${kU} ${hU} ${-kU} ${hU} 0 ${n1(-z * U)})`;
  const sulPiano = (m, s, c) => `<g transform="${m}"${c ? ` class="${c}"` : ''}>${s}</g>`;
  // rettangolo su un muro (u lungo il muro, z altezza da terra) e sul pavimento (x, y)
  const rw = (u, z, du, dz, c, x) => `<rect class="${c}" x="${n2(u)}" y="${n2(H - z - dz)}" width="${n2(du)}" height="${n2(dz)}"${x || ''}/>`;
  const rp = (x0, y0, w, dd, c, x) => `<rect class="${c}" x="${n2(x0)}" y="${n2(y0)}" width="${n2(w)}" height="${n2(dd)}"${x || ''}/>`;
  const NS = ' vector-effect="non-scaling-stroke"';
  function grigliaW(u0, z0, du, dz, pu, pz, c) {
    let s = '';
    if (pu) for (let u = u0 + pu; u < u0 + du - 0.05; u += pu) s += `M${n2(u)} ${n2(H - z0 - dz)}V${n2(H - z0)}`;
    if (pz) for (let z = z0 + pz; z < z0 + dz - 0.05; z += pz) s += `M${n2(u0)} ${n2(H - z)}H${n2(u0 + du)}`;
    return `<path class="${c}" d="${s}"${NS}/>`;
  }
  function grigliaP(x0, y0, w, dd, px, py, c) {
    let s = '';
    if (px) for (let x = x0 + px; x < x0 + w - 0.05; x += px) s += `M${n2(x)} ${n2(y0)}V${n2(y0 + dd)}`;
    if (py) for (let y = y0 + py; y < y0 + dd - 0.05; y += py) s += `M${n2(x0)} ${n2(y)}H${n2(x0 + w)}`;
    return `<path class="${c}" d="${s}"${NS}/>`;
  }
  // scatola: le tre facce visibili (sopra, davanti-sinistra, davanti-destra)
  function cubo(x, y, z, w, dd, h, m) {
    return poli([[x, y + dd, z], [x + w, y + dd, z], [x + w, y + dd, z + h], [x, y + dd, z + h]], `s fy ${m}`) +
      poli([[x + w, y, z], [x + w, y + dd, z], [x + w, y + dd, z + h], [x + w, y, z + h]], `s fx ${m}`) +
      poli([[x, y, z + h], [x + w, y, z + h], [x + w, y + dd, z + h], [x, y + dd, z + h]], `s ft ${m}`);
  }
  // oggetto nuovo che entra al suo posto
  const og = (s, ms, tx, ty, c) => `<g class="og an${c ? ' ' + c : ''}"${st({ d: (ms || 0) + 'ms', tx: (tx || 0) + 'px', ty: (ty || 0) + 'px' })}>${s}</g>`;
  // direzioni sullo schermo (1 unità lungo x, y, z)
  const DX = [kU, hU], DY = [-kU, hU];

  /* ---------- Pezzi comuni a tutte le stanze ---------- */
  const guscio = () => poli([[L, -T, -0.6], [L, L, -0.6], [L, L, 0], [L, -T, 0]], 's fx m-soletta') +
    poli([[-T, L, -0.6], [L, L, -0.6], [L, L, 0], [-T, L, 0]], 's fy m-soletta');
  const tagli = () => poli([[-T, -T, H], [L, -T, H], [L, 0, H], [0, 0, H], [0, L, H], [-T, L, H]], 's ft m-taglio') +
    poli([[-T, L, 0], [0, L, 0], [0, L, H], [-T, L, H]], 's fy m-taglio') +
    poli([[L, -T, 0], [L, 0, 0], [L, 0, H], [L, -T, H]], 's fx m-taglio');
  const sera = () => `<g class="s-sera an">${poli([[0, 0, 0], [0, L, 0], [0, L, H], [0, 0, H]], 'buio')}${poli([[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]], 'buio')}${poli([[0, 0, 0], [L, 0, 0], [L, L, 0], [0, L, 0]], 'buio')}</g>`;
  const polvere = () => `<g class="s-polvere">${[[2.5, 3, .6, 0], [5.5, 2, .9, 90], [3, 6.5, .5, 160], [7, 5, .7, 60], [6, 8, .5, 220], [1.5, 8, .8, 120]].map(([x, y, z, ms]) => { const p = P(x, y, z); return `<circle class="pv" cx="${p[0]}" cy="${p[1]}" r="${10 + (ms % 7)}"${st({ d: ms + 'ms' })}/>`; }).join('')}</g>`;
  // pareti: vecchie (sporche) → grezze → nuove
  const muroVecchio = (macchie, crepe) => `<g class="s-vec an">${rw(0, 0, L, H, 's m-vmuro')}${macchie.map(([u, z, rx, rz]) => `<ellipse class="macchia" cx="${u}" cy="${n2(H - z)}" rx="${rx}" ry="${rz}"/>`).join('')}${crepe.map(c => `<path class="crepa" d="${c}"${NS}/>`).join('')}</g>`;
  const muroGrezzo = () => rw(0, 0, L, H, 's m-grezzo') + `<ellipse class="toppa" cx="3" cy="2.5" rx="1.4" ry=".8"/><ellipse class="toppa" cx="7.2" cy="4.6" rx="1.1" ry=".6"/>`;
  const muroFisso = () => rw(0, 0, L, H, 's m-muro-fisso');
  const muroNuovo = ms => `<g class="s-nuovo an"${st({ d: (ms || 0) + 'ms' })}>${rw(0, 0, L, H, 's m-muro')}<rect class="calce solo-premium" x="0" y="0" width="${L}" height="${H}"/></g>`;
  const battiscopa = (c, ms) => `<g class="s-nuovo an"${st({ d: (ms || 600) + 'ms' })}>${rw(0, 0, L, 0.22, 's m-' + (c || 'battiscopa'))}</g>`;
  const MACCHIE_S = [[2.2, 5.4, 1.3, .55], [7.4, 1.4, 1.6, .5], [5.1, 3.6, .8, .9]];
  const MACCHIE_D = [[3.4, 4.8, 1.5, .6], [8.1, 2.2, 1.1, .7]];
  const CREPE_S = ['M4.2 .4l.3.6-.25.5.35.7-.2.6.3.5', 'M8.6 3.1l-.4.5.2.6-.35.4'];
  const CREPE_D = ['M6.2 .3l-.25.7.3.5-.3.6.2.7', 'M1.6 4.4l.5.3.1.6.45.2'];
  // pavimento vecchio a scacchi e massetto
  const pavVecchio = u => `<g class="s-vec an">${rp(0, 0, L, L, 's m-vpav')}<rect x="0" y="0" width="${L}" height="${L}" fill="url(#sc${u})" opacity=".5"/>${grigliaP(0, 0, L, L, 1, 1, 'fuga-v')}</g>`;
  const massetto = () => rp(0, 0, L, L, 's m-massetto');
  // piastrelle nuove che si posano una dopo l'altra
  function piastrelle(x0, y0, w, dd, lato, c, ritardo) {
    let s = '';
    const nx = Math.round(w / lato), ny = Math.round(dd / lato);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s += rp(x0 + i * lato, y0 + j * lato, lato, lato, `s pz an ${c || 'm-pav'}`, `${NS}${st({ d: ((ritardo || 0) + (i + j) * 55) + 'ms' })}`);
    return s;
  }
  function venaturePav() {
    return `<g class="solo-premium s-nuovo an"${st({ d: '700ms' })}><path class="vena" d="M.4 2.2C2.2 2.6 3 4.1 4.6 4.3S7.4 3.6 9.6 5.2"${NS}/><path class="vena" d="M1.2 8.8C2.8 7.6 4.2 8.4 5.6 7.2S8.4 6.9 9.8 7.8"${NS}/><path class="vena vena--oro" d="M3 .4C3.6 1.8 5.2 2.2 5.8 3.8"${NS}/></g>`;
  }
  const venatureMuro = () => `<path class="vena" d="M.3 1.6C1.8 2.4 2.6 1.4 4.1 2.6S6.6 2.2 8 3.4 9.4 3.1 9.9 3.6"${NS}/><path class="vena" d="M.6 5.6C2.1 4.9 3.4 5.9 4.8 5.1S7.7 5.6 9.7 4.9"${NS}/><path class="vena vena--oro" d="M5.6.2C5.9 1.4 7.1 1.9 7.4 3.1"${NS}/>`;
  // condizionatore (extra), sul muro sinistro
  const condizionatore = (y0) => `<g class="s-x s-x-condizionatori an">${cubo(0, y0, 5.75, 0.62, 2.6, 0.72, 'm-ac')}${linea([[0.62, y0 + 0.2, 5.9], [0.62, y0 + 2.4, 5.9]], 'filo-ac')}</g>`;
  const stelle = () => `<g class="s-x s-x-pulizia an">${[[3, 4, 2.2], [6.5, 3, 3.4], [4.5, 7.5, 1.2], [8, 6.5, 2.6], [1.8, 6.6, 4.2]].map(([x, y, z], i) => { const p = P(x, y, z); return `<path class="stella" d="M${p[0]} ${p[1] - 7}C${p[0] + 1} ${p[1] - 1} ${p[0] + 1} ${p[1] - 1} ${p[0] + 7} ${p[1]}C${p[0] + 1} ${p[1] + 1} ${p[0] + 1} ${p[1] + 1} ${p[0]} ${p[1] + 7}C${p[0] - 1} ${p[1] + 1} ${p[0] - 1} ${p[1] + 1} ${p[0] - 7} ${p[1]}C${p[0] - 1} ${p[1] - 1} ${p[0] - 1} ${p[1] - 1} ${p[0]} ${p[1] - 7}Z"${st({ d: i * 120 + 'ms' })}/>`; }).join('')}</g>`;
  // pozza di luce sul pavimento e alone su un muro
  const pozza = (u, x, y, rx, ry, op) => sulPiano(MZ(0), `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#lu${u})" opacity="${op || 1}"/>`);
  const alone = (u, m, cx, z, rx, rz, op) => sulPiano(m, `<ellipse cx="${cx}" cy="${n2(H - z)}" rx="${rx}" ry="${rz}" fill="url(#lu${u})" opacity="${op || 1}"/>`);
  const cono = (u, a, op) => poli(a, '', ` fill="url(#lv${u})" opacity="${op || 1}"`);
  // lampada a sospensione
  const pendente = (x, y, z, c) => linea([[x, y, H + 0.6], [x, y, z + 0.42]], 'cavo-lampada') + cubo(x - 0.28, y - 0.28, z, 0.56, 0.56, 0.42, c || 'm-met');

  /* =======================================================================
     SCENE (una per lavoro)
     Ogni scena restituisce gli strati: S muro sinistro, D muro destro,
     P pavimento (coordinate del piano), I impianti, V oggetti vecchi,
     N oggetti nuovi, X extra, E luci accese.
     ======================================================================= */
  const SCENE = {};

  /* ---------- Bagno ---------- */
  SCENE.bagno = u => {
    const piastrelleVecchie = mancanti => `<g class="s-vec an">${rw(0, 0, L, 2.8, 's m-vpia')}${grigliaW(0, 0, L, 2.8, .7, .7, 'fuga-v')}${rw(0, 2.6, L, .2, 's m-vpia2')}${mancanti.map(([a, b]) => rw(a, b, .7, .7, 's m-grezzo')).join('')}</g>`;
    const rivestimento = rit => {
      let s = '';
      for (let i = 0; i < 5; i++) s += `<g class="fila an"${st({ d: (rit + i * 110) + 'ms' })}>${rw(0, i * 1.4, L, 1.4, 's m-riv')}</g>`;
      return s + `<g class="s-nuovo an"${st({ d: (rit + 520) + 'ms' })}>${grigliaW(0, 0, L, H, 1, 1, 'fuga solo-base')}${grigliaW(0, 0, L, H, 2, 1.4, 'fuga solo-medio')}${grigliaW(0, 0, L, H, 2.5, 3.5, 'fuga solo-premium')}<g class="solo-premium">${venatureMuro()}</g></g>`;
    };
    const S = muroGrezzo() + muroVecchio([[5.1, 4.6, .8, .7]], ['M8.4 3.4l-.4.5.2.6-.35.4']) + piastrelleVecchie([[3.5, 1.4], [6.3, .7]]) +
      rivestimento(160) +
      og(rw(6.75, 2.55, .62, .42, 's m-met'), 700) + // placca del wc
      og(`<g class="v-doccia">${rw(1.4, 3.6, .34, .5, 's m-met')}</g>`, 760) +
      og(rw(4.2, 4.0, 1.6, .07, 's m-met') + rw(4.25, 3.35, 1.5, .62, 's m-telo solo-premium') + rw(4.25, 3.35, 1.5, .62, 's m-telo2 no-premium'), 820);
    const D = muroGrezzo() + muroVecchio([[3.4, 4.8, 1.5, .6]], ['M1.6 4.4l.5.3.1.6.45.2']) + piastrelleVecchie([[2.1, 2.1], [8.4, 1.4]]) +
      `<g class="s-ogg-vec an">${rw(5.5, 3.3, 1.3, 1.1, 's m-vspecchio')}${rw(5.5, 3.3, 1.3, 1.1, 'cornice-v', NS)}</g>` +
      rivestimento(0) +
      og(`<rect class="led-specchio solo-premium" x="4.75" y="${H - 6.45}" width="2.9" height="3.1" rx=".3"/>${rw(4.9, 3.5, 2.6, 2.8, 's m-specchio')}${rw(4.9, 3.5, 2.6, 2.8, 'cornice no-base', NS)}<rect x="4.9" y="${H - 6.3}" width="2.6" height="2.8" fill="url(#ve${u})"/>`, 720);
    const P0 = pavVecchio(u) + `<g class="s-nuovo-pav">${piastrelle(0, 0, L, L, 2.5, 'm-pav', 250)}${venaturePav()}</g>` +
      og(`<g class="v-doccia">${rp(0.35, 0.3, 2.3, 0.14, 's m-met')}</g>`, 900);
    const I = linea([[0.03, 9.6, .45], [0.03, 7.05, .45], [0.03, 7.05, 1.3]], 'tubo t-freddo', st({ d: '200ms' })) +
      linea([[0.03, 7.05, .45], [0.03, 0.03, .45], [6.1, 0.03, .45], [6.1, 0.03, 2.7]], 'tubo t-freddo', st({ d: '420ms' })) +
      linea([[0.03, 9.6, .75], [0.03, 1.6, .75], [0.03, 1.6, 3.8]], 'tubo t-caldo', st({ d: '300ms' })) +
      linea([[0.03, 1.6, .75], [0.03, 0.03, .75], [6.4, 0.03, .75], [6.4, 0.03, 2.7]], 'tubo t-caldo', st({ d: '520ms' })) +
      linea([[1.2, 7.0, .05], [1.2, 1.2, .05], [6.2, 1.2, .05], [6.2, 0.3, .05]], 'tubo t-scarico', st({ d: '380ms' })) +
      linea([[0.03, 3.0, 6.6], [3.0, 0.03, 6.6], [6.2, 0.03, 6.6], [6.2, 0.03, 6.35]], 'tubo t-cavo', st({ d: '600ms' }));
    const V = cubo(0, 0.2, 0, 2.2, 5, 1.55, 'm-vsan') + poli([[0.3, 0.5, 1.56], [1.9, 0.5, 1.56], [1.9, 4.9, 1.56], [0.3, 4.9, 1.56]], 's m-vsan-in') +
      linea([[2.25, 0.2, 5.0], [2.25, 5.2, 5.0]], 'asta') + poli([[2.25, 0.25, 1.7], [2.25, 2.4, 1.7], [2.25, 2.4, 5.0], [2.25, 0.25, 5.0]], 's m-tenda') +
      cubo(5.85, 0.25, 0, 0.5, 0.5, 2.3, 'm-vsan') + cubo(5.3, 0, 2.3, 1.6, 1.3, 0.45, 'm-vsan') +
      cubo(8.1, 0, 0, 0.9, 1.7, 1.1, 'm-vsan') + cubo(8.0, 0, 4.2, 1.1, 0.45, 0.7, 'm-vsan') + linea([[8.55, 0.25, 4.2], [8.55, 0.25, 1.1]], 'asta');
    const N =
      og(`<g class="v-vasca">${cubo(0.45, 0.6, 0, 2.3, 4.7, 1.5, 'm-san')}${poli([[0.75, 0.9, 1.51], [2.45, 0.9, 1.51], [2.45, 5.0, 1.51], [0.75, 5.0, 1.51]], 's m-san-in')}${linea([[3.15, 2.95, 0], [3.15, 2.95, 2.0], [2.6, 2.95, 2.0]], 'rubinetto')}</g>`, 520, 0, -16) +
      og(`<g class="v-doccia">${linea([[0.03, 1.6, 6.3], [1.15, 1.6, 6.3]], 'rubinetto')}${cubo(0.75, 1.2, 6.12, 0.8, 0.8, 0.12, 'm-met')}${poli([[0, 3.2, 0], [2.65, 3.2, 0], [2.65, 3.2, 6.2], [0, 3.2, 6.2]], 'vetro', ` fill="url(#ve${u})"`)}${linea([[0, 3.2, 6.2], [2.65, 3.2, 6.2], [2.65, 3.2, 0]], 'profilo')}</g>`, 560, 0, -14) +
      og(cubo(4.6, 0, 2.05, 3.0, 1.85, 0.78, 'm-mob') + linea([[4.6, 1.86, 2.44], [7.6, 1.86, 2.44]], 'taglio-anta') + `<g class="solo-premium">${linea([[4.62, 1.9, 2.03], [7.6, 1.9, 2.03]], 'led')}</g>` +
        cubo(4.5, 0, 2.83, 3.2, 2.0, 0.14, 'm-piano') + cubo(5.55, 0.45, 2.97, 1.15, 1.05, 0.38, 'm-san') +
        linea([[6.12, 0.15, 2.97], [6.12, 0.15, 3.75], [6.12, 0.7, 3.75]], 'rubinetto'), 640, -18, 10) +
      og(cubo(0, 6.4, 1.0, 1.62, 1.08, 0.78, 'm-san') + poli([[0.15, 6.5, 1.79], [1.5, 6.5, 1.79], [1.5, 7.38, 1.79], [0.15, 7.38, 1.79]], 's m-san-in'), 700, 18, 10) +
      og(`<g class="solo-premium">${cubo(8.6, 8.4, 0, 0.75, 0.75, 0.85, 'm-vaso')}<ellipse class="foglia" cx="${P(9, 8.8, 1.9)[0]}" cy="${P(9, 8.8, 1.9)[1]}" rx="13" ry="20"/><ellipse class="foglia foglia--2" cx="${P(9, 8.8, 1.9)[0] + 9}" cy="${P(9, 8.8, 1.9)[1] + 6}" rx="9" ry="15"/></g>`, 900, 0, -10);
    const X = condizionatore(3.9) +
      `<g class="s-x s-x-arredoBagno an">${cubo(8.2, 0, 0, 1.4, 0.9, 4.4, 'm-mob')}${linea([[8.9, 0.91, 0.3], [8.9, 0.91, 4.1]], 'taglio-anta')}${cubo(8.35, 0.15, 4.4, 0.5, 0.5, 0.42, 'm-vaso')}${cubo(4.85, 1.35, 2.97, 0.55, 0.45, 0.28, 'm-telo')}</g>` + stelle();
    const E = pozza(u, 6.1, 2.6, 2.6, 2.6, .9) + pozza(u, 1.3, 1.7, 2.2, 2.2, .7) +
      alone(u, MY(0), 6.2, 4.9, 2.2, 1.9, .95) + `<g class="v-doccia">${cono(u, [[0.9, 1.3, 6.1], [1.5, 1.9, 6.1], [2.4, 2.8, 0], [0.1, 0.5, 0]], .55)}</g>` +
      `<g class="solo-premium">${linea([[4.62, 1.9, 2.03], [7.6, 1.9, 2.03]], 'led led--forte')}</g>`;
    return { S, D, P: P0, I, V, N, X, E, rx: 0, ry: 14 };
  };

  /* ---------- Cucina ---------- */
  SCENE.cucina = u => {
    const S = muroGrezzo() + muroVecchio(MACCHIE_S, CREPE_S) + muroNuovo(0);
    const vecchieMattonelle = `<g class="s-vec an">${rw(0.6, 2.95, 7.9, 1.55, 's m-vpia3')}${grigliaW(0.6, 2.95, 7.9, 1.55, .5, .5, 'fuga-v')}</g>`;
    const D = muroGrezzo() + muroVecchio(MACCHIE_D, CREPE_D) + vecchieMattonelle + muroNuovo(0) +
      og(rw(0.6, 3.1, 8.0, 1.5, 's m-riv') + grigliaW(0.6, 3.1, 8.0, 1.5, .5, .5, 'fuga solo-base') + grigliaW(0.6, 3.1, 8.0, 1.5, 1, .375, 'fuga solo-medio') + `<g class="solo-premium">${venatureMuro().replace(/d="M/g, 'transform="translate(.6 2.4) scale(.8 .5)" d="M')}</g>`, 420) +
      `<g class="no-base">${og(`<rect class="led-muro" x=".7" y="${H - 4.62}" width="3.9" height=".06"/>`, 900)}</g>`;
    const P0 = pavVecchio(u) +
      `<g class="no-medio">${piastrelle(0, 0, L, L, 2.5, 'm-pav', 150)}</g>` +
      `<g class="solo-medio">${listoni(150)}</g>` + venaturePav();
    const I = `<g class="v-imp">${linea([[0.03, 9.2, .5], [0.03, 0.03, .5], [2.6, 0.03, .5], [2.6, 0.03, 2.6]], 'tubo t-freddo', st({ d: '200ms' }))}${linea([[0.03, 9.2, .8], [0.03, 0.03, .8], [2.9, 0.03, .8], [2.9, 0.03, 2.6]], 'tubo t-caldo', st({ d: '320ms' }))}${linea([[2.75, 0.6, .05], [0.6, 0.6, .05], [0.6, 3, .05]], 'tubo t-scarico', st({ d: '420ms' }))}${linea([[0.03, 9.4, 6.5], [0.03, 0.03, 6.5], [6.1, 0.03, 6.5], [6.1, 0.03, 3.5]], 'tubo t-cavo', st({ d: '520ms' }))}${linea([[6.1, 0.03, 6.5], [9.3, 0.03, 6.5], [9.3, 0.03, 1.2]], 'tubo t-cavo', st({ d: '700ms' }))}</g>`;
    let porte = '';
    for (let x = 1.8; x < 7.2; x += 1.2) porte += linea([[x, 1.91, 0.15], [x, 1.91, 2.7]], 'taglio-anta-v');
    const V = cubo(0.6, 0, 0, 6.6, 1.9, 2.85, 'm-vlegno') + porte + cubo(0.5, 0, 2.85, 6.8, 2.0, 0.15, 'm-vpiano') +
      cubo(7.3, 0, 0, 1.2, 1.9, 2.9, 'm-vsan') + sulPiano(MZ(2.91), '<circle class="fornello" cx="7.65" cy=".6" r=".24"/><circle class="fornello" cx="8.15" cy="1.25" r=".24"/>') +
      cubo(8.6, 0, 0, 1.3, 1.8, 5.4, 'm-vsan') + cubo(0.6, 0, 4.6, 5.4, 1.0, 1.4, 'm-vlegno');
    let ante = '';
    for (let x = 1.93; x < 8.6; x += 1.33) ante += linea([[x, 1.91, 0.2], [x, 1.91, 2.85]], 'taglio-anta');
    const mani = [1.3, 2.6, 3.9, 5.25, 6.6, 7.9].map(x => linea([[x, 1.92, 2.62], [x + 0.35, 1.92, 2.62]], 'maniglia')).join('');
    const N =
      og(cubo(0.7, 0, 0, 7.8, 1.75, 0.15, 'm-zoccolo') + cubo(0.6, 0, 0.15, 8.0, 1.9, 2.75, 'm-mob') + ante + `<g class="no-base">${mani}</g>` +
        cubo(0.5, 0, 2.9, 8.2, 2.05, 0.2, 'm-piano') + sulPiano(MZ(3.11), `${rp(2.0, 0.4, 1.2, 1.1, 's m-lavello')}${rp(5.3, 0.35, 1.5, 1.3, 's m-piano-cottura')}<circle class="fuoco" cx="5.7" cy=".75" r=".26"/><circle class="fuoco" cx="6.4" cy="1.25" r=".3"/>`) +
        linea([[2.6, 0.18, 3.1], [2.6, 0.18, 4.05], [2.6, 0.78, 4.05]], 'rubinetto'), 300, -20, 12) +
      og(cubo(8.7, 0, 0, 1.3, 1.95, 6.3, 'm-mob') + linea([[9.35, 1.96, 0.2], [9.35, 1.96, 6.1]], 'taglio-anta') + `<g class="no-base">${linea([[9.2, 1.97, 2.6], [9.2, 1.97, 3.6]], 'maniglia')}</g>`, 420, -20, 12) +
      og(`<g class="no-premium">${cubo(0.6, 0, 4.8, 4.2, 1.0, 1.4, 'm-mob')}${linea([[2.7, 1.01, 4.9], [2.7, 1.01, 6.1]], 'taglio-anta')}</g><g class="solo-premium">${cubo(0.8, 0, 5.2, 3.8, 0.85, 0.12, 'm-met')}${cubo(1.2, 0.2, 5.32, 0.4, 0.4, 0.62, 'm-vaso')}${cubo(2.0, 0.25, 5.32, 0.7, 0.35, 0.34, 'm-telo')}${cubo(3.5, 0.2, 5.32, 0.35, 0.35, 0.45, 'm-vaso2')}</g>` +
        cubo(5.45, 0, 5.0, 1.3, 1.25, 1.35, 'm-cappa'), 560, 0, -14) +
      og(cubo(3.5, 4.9, 0, 3.8, 1.6, 0.15, 'm-zoccolo') + cubo(3.4, 4.8, 0.15, 4.0, 1.8, 2.75, 'm-mob') + cubo(3.3, 4.7, 2.9, 4.25, 2.0, 0.2, 'm-piano') + `<g class="solo-premium">${cubo(7.35, 4.7, 0, 0.2, 2.0, 2.9, 'm-piano')}</g>`, 640, 20, 14) +
      og([4.3, 6.0].map(x => linea([[x + 0.35, 7.35, 0], [x + 0.35, 7.35, 1.85]], 'gamba') + cubo(x, 7.0, 1.85, 0.7, 0.7, 0.16, 'm-sgabello')).join(''), 760, 16, 10) +
      og([4.3, 5.4, 6.5].map(x => pendente(x, 5.7, 4.6, 'm-lampada')).join(''), 820, 0, -18);
    const X = condizionatore(4.2) + stelle();
    const E = [4.3, 5.4, 6.5].map(x => `<circle cx="${P(x, 5.7, 4.6)[0]}" cy="${P(x, 5.7, 4.6)[1] + 4}" r="22" fill="url(#lu${u})"/>`).join('') +
      pozza(u, 5.4, 5.7, 3.2, 2.2, .95) + alone(u, MY(0), 4.6, 3.3, 3.8, .9, .9) + pozza(u, 4.6, 2.4, 3.6, 1.6, .55);
    return { S, D, P: P0, I, V, N, X, E, rx: -22, ry: 12 };
  };

  // parquet a listoni (coordinate del pavimento), file che entrano una dopo l'altra
  function listoni(ritardo, c) {
    let s = '';
    const fila = 10 / 11;
    for (let j = 0; j < 11; j++) {
      const sfas = [0, 1.6, 0.8, 2.4, 1.2, 0.4, 2.0, 1.0, 2.8, 0.6, 1.8][j];
      let pezzi = '', x = -sfas, k = 0;
      while (x < L) { const w = [3.2, 2.6, 3.6][(j + k) % 3]; const x0 = Math.max(0, x), x1 = Math.min(L, x + w); if (x1 > x0) pezzi += rp(x0, j * fila, x1 - x0, fila, `s ${(j + k) % 2 ? 'm-parquet2' : 'm-parquet'}`, NS); x += w; k++; }
      s += `<g class="fila-p an"${st({ d: (ritardo + j * 70) + 'ms' })}>${pezzi}</g>`;
    }
    return `<g class="${c || ''}">${s}</g>`;
  }

  /* ---------- Pavimenti ---------- */
  SCENE.pavimenti = u => {
    const finestra = rw(5.6, 1.6, 3, 4, '', ` fill="url(#ci${u})"`) + rw(5.6, 1.6, 3, 4, 'telaio-fisso', NS) + rw(7.05, 1.6, .1, 4, 's m-telaio-f') + rw(5.6, 3.55, 3, .1, 's m-telaio-f') + rw(5.4, 1.45, 3.4, .15, 's m-davanzale');
    const S = muroFisso() + `<g class="s-vec an">${rw(0, 0, L, 0.22, 's m-vlegno')}</g>` + battiscopa('battiscopa', 900);
    const D = muroFisso() + `<g class="s-vec an">${rw(0, 0, L, 0.22, 's m-vlegno')}</g>` + battiscopa('battiscopa', 900) + finestra;
    // pavimento vecchio che si toglie a file
    let vecchio = '';
    for (let j = 0; j < 10; j++) vecchio += `<g class="fila-v an"${st({ d: (j * 60) + 'ms' })}>${rp(0, j, L, 1, 's ' + (j % 2 ? 'm-vpav' : 'm-vpav2'))}${grigliaP(0, j, L, 1, 1, 0, 'fuga-v')}</g>`;
    const P0 = `<g class="s-pav-vecchio">${vecchio}${grigliaP(0, 0, L, L, 0, 1, 'fuga-v s-vec an')}<path class="crepa s-vec an" d="M2.2 3.1l.6.4.3.7.6.2M6.8 6.4l.5-.6.7-.1"${NS}/></g>` +
      `<g class="v-gres">${piastrelle(0, 0, L, L, 2.5, 'm-gres', 300)}${venaturePav()}</g>` +
      `<g class="v-parquet">${listoni(300)}</g>` +
      `<g class="v-resina"><g class="resina an"${st({ d: '300ms' })}>${rp(0, 0, L, L, 's m-resina')}<path class="lucido" d="M1 9L9 1M2.6 9.6L9.6 2.6"${NS}/></g></g>`;
    const N = og(linea([[0.7, 2.9, 0], [0.7, 2.9, 4.6]], 'gamba') + cubo(0.35, 2.55, 4.6, 0.7, 0.7, 0.6, 'm-lampada') + cubo(0.55, 2.75, 0, 0.3, 0.3, 0.06, 'm-met'), 1100, 0, -10) +
      og(cubo(5.4, 2.0, 0, 3.2, 1.4, 0.75, 'm-divano') + cubo(5.4, 2.0, 0.75, 3.2, 0.42, 0.75, 'm-divano') + cubo(6.0, 4.2, 0, 1.4, 1.0, 0.5, 'm-mob'), 1200, 16, 10, 'solo-premium');
    const X = condizionatore(4.2) + stelle();
    const E = cono(u, [[5.6, 0, 5.6], [8.6, 0, 5.6], [8.6, 4.8, 0], [5.6, 4.8, 0]], .35) + `<circle cx="${P(0.7, 2.9, 4.9)[0]}" cy="${P(0.7, 2.9, 4.9)[1]}" r="26" fill="url(#lu${u})"/>` + pozza(u, 2.2, 3.6, 3.2, 3.2, .9) + alone(u, MX(0), 2.9, 4.4, 2.6, 2.2, .7);
    return { S, D, P: P0, I: '', V: '', N, X, E, rx: 0, ry: 0 };
  };

  /* ---------- Imbiancatura ---------- */
  SCENE.imbiancatura = u => {
    const pittura = (rit) => `<g class="pittura an"${st({ d: rit + 'ms' })}>${rw(0, 0, L, H, 's m-muro')}<rect class="calce solo-premium" x="0" y="0" width="${L}" height="${H}"/>${rw(0, 6.72, L, .28, 's m-cornice solo-premium')}</g>`;
    const rullo = rit => `<g class="rullo"${st({ d: rit + 'ms' })}><path class="asta-rullo" d="M.28 4.6V5.5L.9 5.9V8.4"${NS}/>${rw(0, 2.2, .3, 3.0, 's m-rullo')}</g>`;
    const stucco = `<g class="stucco an"${st({ d: '300ms' })}><ellipse cx="4.3" cy="2.2" rx=".5" ry="1.4"/><ellipse cx="8.4" cy="4.1" rx=".6" ry=".5"/></g>`;
    const nastro = `<g class="s-nastro an"${st({ d: '500ms' })}>${rw(0, 0.22, L, 0.1, 's m-nastro')}</g>`;
    const S = muroGrezzo() + muroVecchio([[2.2, 5.4, 1.3, .55], [7.4, 1.4, 1.6, .5], [5.1, 3.6, .8, .9], [.6, 6.2, .5, .7]], CREPE_S) + stucco + pittura(850) + nastro + battiscopa('battiscopa', 0) + rullo(850);
    const D = muroGrezzo() + muroVecchio([[3.4, 4.8, 1.5, .6], [8.1, 2.2, 1.1, .7], [.5, 6.0, .4, .8]], CREPE_D) + stucco + pittura(0) + nastro + battiscopa('battiscopa', 0) + rullo(0);
    const P0 = rp(0, 0, L, L, 's m-legno-fisso') + grigliaP(0, 0, L, L, 0, 10 / 11, 'fuga-legno') + `<g class="telo an">${rp(0, 0, L, L, 's m-telo-cantiere')}<path class="piega" d="M1 2.5l3 1 2.5-.8 3.2 1.2M.5 6.5l2.6.8 3-.6 3.6 1"${NS}/></g>`;
    const soffitto = `<g class="v-soffitti">${poli([[0, 0, H], [L, 0, H], [L, 1.4, H], [1.4, 1.4, H], [1.4, L, H], [0, L, H]], 's ft m-vsoff')}${poli([[1.4, 1.4, H - .25], [L, 1.4, H - .25], [L, 1.4, H], [1.4, 1.4, H]], 's fy m-vsoff')}${poli([[1.4, 1.4, H - .25], [1.4, L, H - .25], [1.4, L, H], [1.4, 1.4, H]], 's fx m-vsoff')}<g class="soff-nuovo an"${st({ d: '1700ms' })}>${poli([[0, 0, H], [L, 0, H], [L, 1.4, H], [1.4, 1.4, H], [1.4, L, H], [0, L, H]], 's ft m-soff')}${poli([[1.4, 1.4, H - .25], [L, 1.4, H - .25], [L, 1.4, H], [1.4, 1.4, H]], 's fy m-soff')}${poli([[1.4, 1.4, H - .25], [1.4, L, H - .25], [1.4, L, H], [1.4, 1.4, H]], 's fx m-soff')}</g></g>`;
    const N = og(pendente(6.7, 4.3, 4.4, 'm-lampada'), 1400, 0, -14);
    const X = condizionatore(4.2) + stelle();
    const E = `<circle cx="${P(6.7, 4.3, 4.4)[0]}" cy="${P(6.7, 4.3, 4.4)[1] + 6}" r="30" fill="url(#lu${u})"/>` + pozza(u, 6.7, 4.3, 4, 4, .9) + alone(u, MY(0), 5.5, 4.2, 4.5, 2.6, .55) + alone(u, MX(0), 5.5, 4.2, 4.5, 2.6, .45);
    return { S, D, P: P0, I: '', V: '', N, X, E, dopo: soffitto, rx: 0, ry: 0 };
  };

  /* ---------- Impianto elettrico ---------- */
  SCENE.elettrico = u => {
    const S = muroGrezzo() + muroVecchio(MACCHIE_S, CREPE_S) + muroNuovo(300) + battiscopa('battiscopa', 400) +
      `<g class="s-ogg-vec an">${rw(4.6, 1.1, .45, .45, 's m-vpresa')}</g>` +
      `<g class="quadro an">${rw(1.0, 3.4, 1.2, 1.5, 's m-quadro')}${rw(1.0, 3.4, 1.2, 1.5, 'telaio-fisso', NS)}${rw(1.12, 4.5, .96, .25, 's m-scuro')}</g>` +
      og(rw(4.6, 1.1, .5, .5, 's m-presa') + rw(7.6, .35, .5, .35, 's m-presa') + rw(2.6, 1.15, .4, .55, 's m-presa'), 520) +
      og(rw(6.6, 4.6, .5, .7, 's m-applique') + rw(3.2, 4.6, .5, .7, 's m-applique'), 640);
    const D = muroGrezzo() + muroVecchio(MACCHIE_D, CREPE_D) + muroNuovo(300) + battiscopa('battiscopa', 400) +
      `<g class="s-ogg-vec an">${rw(2.4, 1.0, .4, .4, 's m-vpresa')}${rw(6.2, 3.9, .5, .7, 's m-vlampada')}<path class="filo-vecchio" d="M2.6 6.0C3.6 6.6 5 6.5 6.4 6.6S7.9 6.9 9.4 6.8"${NS}/></g>` +
      og(rw(2.4, 1.0, .5, .5, 's m-presa') + rw(5.2, .35, .5, .35, 's m-presa') + rw(8.8, 1.15, .4, .55, 's m-presa'), 560) +
      og(rw(4.0, 4.6, .5, .7, 's m-applique') + rw(7.6, 4.6, .5, .7, 's m-applique'), 680) +
      `<g class="solo-premium">${og(`<rect class="led-muro" x="0" y="${H - .28}" width="${L}" height=".05"/>`, 900)}</g>`;
    const tracce = (rit, c) => linea([[0.02, 1.6, 6.3], [0.02, 9.6, 6.3]], c, st({ d: rit + 'ms' })) + linea([[0.02, 1.6, 6.3], [0.02, 0.02, 6.3], [9.6, 0.02, 6.3]], c, st({ d: (rit + 120) + 'ms' })) +
      [[0.02, 4.85], [0.02, 7.85], [0.02, 2.8], [0.02, 3.45], [0.02, 6.85]].map(([x, y], i) => linea([[x, y, 6.3], [x, y, [1.6, .7, 1.7, 5.3, 5.3][i]]], c, st({ d: (rit + 220 + i * 60) + 'ms' }))).join('') +
      [[2.6, 0.02], [5.45, 0.02], [9.0, 0.02], [4.25, 0.02], [7.85, 0.02]].map(([x, y], i) => linea([[x, y, 6.3], [x, y, [1.5, .7, 1.7, 5.3, 5.3][i]]], c, st({ d: (rit + 260 + i * 60) + 'ms' }))).join('');
    const I = tracce(100, 'traccia') + tracce(550, 'tubo t-cavo');
    const P0 = rp(0, 0, L, L, 's m-legno-fisso') + grigliaP(0, 0, L, L, 0, 10 / 11, 'fuga-legno');
    const N = og(pendente(4.3, 6.7, 4.4, 'm-lampada'), 760, 0, -14);
    const X = condizionatore(4.2) + stelle();
    const E = `<circle cx="${P(4.3, 6.7, 4.4)[0]}" cy="${P(4.3, 6.7, 4.4)[1] + 6}" r="30" fill="url(#lu${u})"/>` + pozza(u, 4.3, 6.7, 3.6, 3.6, .9) +
      [3.45, 6.85].map(y => alone(u, MX(0), y, 4.95, .9, 1.4, .95)).join('') + [4.25, 7.85].map(x => alone(u, MY(0), x, 4.95, .9, 1.4, .95)).join('') +
      `<g class="solo-premium">${alone(u, MY(0), 5, 0.3, 5, .35, .8)}${alone(u, MX(0), 5, 0.3, 5, .35, .7)}</g>`;
    return { S, D, P: P0, I, V: '', N, X, E, rx: 0, ry: 0, impiantiFissi: false };
  };

  /* ---------- Impianto idraulico ---------- */
  SCENE.idraulico = u => {
    const contatore = `${rw(8.5, .5, 1.1, 1.1, 's m-quadro')}${rw(8.5, .5, 1.1, 1.1, 'telaio-fisso', NS)}<circle class="quadrante" cx="9.05" cy="${H - 1.05}" r=".3"${NS}/>`;
    const S = muroGrezzo() + muroVecchio(MACCHIE_S, CREPE_S) + muroNuovo(300) + battiscopa('battiscopa', 400) +
      `<g class="s-vec an"><path class="tubo-vecchio" d="M0 6.4H5.2V3.4M5.2 6.4H9V4.5"${NS}/><circle class="goccia" cx="5.2" cy="5.2" r=".12"/></g>` +
      `<g class="v-bagno">${og(`<g class="solo-premium">${rw(2.9, 3.0, 1.6, 1.9, 's m-specchio')}</g><g class="no-premium">${rw(3.0, 3.1, 1.4, 1.6, 's m-specchio')}</g>` + rw(6.8, 3.8, .3, .45, 's m-met'), 620)}</g>` +
      `<g class="boiler an">${rw(.6, 4.2, 1.1, 1.5, 's m-boiler')}</g>`;
    const D = muroGrezzo() + muroVecchio(MACCHIE_D, CREPE_D) + muroNuovo(300) + battiscopa('battiscopa', 400) + contatore +
      `<g class="s-vec an"><path class="tubo-vecchio" d="M8.5 6.4H4V4.6"${NS}/><circle class="goccia" cx="6.3" cy="6.55" r=".12"/></g>`;
    const P0 = rp(0, 0, L, L, 's m-pietra-fissa') + grigliaP(0, 0, L, L, 2, 2, 'fuga-pietra');
    const I = linea([[8.6, 0.03, .5], [4.3, 0.03, .5], [4.3, 0.03, 2.5]], 'tubo t-freddo', st({ d: '150ms' })) +
      `<g class="v-cucina">${linea([[4.3, 0.03, .5], [0.03, 0.03, .5]], 'tubo t-freddo', st({ d: '380ms' }))}</g><g class="no-cucina">${linea([[8.6, 0.03, .5], [0.03, 0.03, .5]], 'tubo t-freddo', st({ d: '150ms' }))}</g>` +
      `<g class="v-bagno">${linea([[0.03, 0.03, .5], [0.03, 3.6, .5], [0.03, 3.6, 2.6]], 'tubo t-freddo', st({ d: '560ms' }))}${linea([[0.03, 3.6, .5], [0.03, 7.0, .5], [0.03, 7.0, 3.9]], 'tubo t-freddo', st({ d: '700ms' }))}${linea([[0.03, 1.2, 4.2], [0.03, 1.2, .8], [0.03, 3.9, .8], [0.03, 3.9, 2.6]], 'tubo t-caldo', st({ d: '620ms' }))}${linea([[0.03, 3.9, .8], [0.03, 7.3, .8], [0.03, 7.3, 3.9]], 'tubo t-caldo', st({ d: '760ms' }))}${linea([[0.5, 3.75, .05], [0.5, 9.5, .05]], 'tubo t-scarico', st({ d: '820ms' }))}</g>` +
      `<g class="v-cucina">${linea([[0.03, 1.2, 4.2], [0.03, 0.03, 4.2], [0.03, 0.03, .8], [4.6, 0.03, .8], [4.6, 0.03, 2.5]], 'tubo t-caldo', st({ d: '420ms' }))}${linea([[4.45, 0.6, .05], [4.45, 9.5, .05]], 'tubo t-scarico', st({ d: '520ms' }))}</g>`;
    const V = `<g class="v-cucina">${cubo(3.0, 0, 0, 2.6, 1.8, 2.8, 'm-vlegno')}${cubo(2.9, 0, 2.8, 2.8, 1.9, 0.14, 'm-vpiano')}</g><g class="v-bagno">${cubo(0, 3.1, 2.1, 1.3, 1.3, 0.5, 'm-vsan')}${cubo(0.4, 3.55, 0, 0.45, 0.45, 2.1, 'm-vsan')}</g>`;
    const N = `<g class="v-cucina">${og(cubo(3.0, 0, 0.15, 2.8, 1.85, 2.65, 'm-mob') + cubo(2.9, 0, 2.8, 3.0, 2.0, 0.18, 'm-piano') + sulPiano(MZ(2.99), rp(3.7, 0.45, 1.3, 1.0, 's m-lavello')) + linea([[4.35, 0.18, 2.98], [4.35, 0.18, 3.85], [4.35, 0.75, 3.85]], 'rubinetto'), 380, -18, 10)}</g>` +
      `<g class="v-bagno">${og(cubo(0, 2.9, 1.85, 1.7, 1.7, 0.62, 'm-mob') + cubo(0, 2.85, 2.47, 1.8, 1.8, 0.12, 'm-piano') + cubo(0.35, 3.25, 2.59, 0.95, 1.0, 0.32, 'm-san') + linea([[0.1, 3.75, 2.59], [0.1, 3.75, 3.3], [0.6, 3.75, 3.3]], 'rubinetto'), 480, 18, 10)}${og(linea([[0.03, 7.15, 6.2], [1.0, 7.15, 6.2]], 'rubinetto') + cubo(0.65, 6.8, 6.05, 0.7, 0.7, 0.12, 'm-met') + poli([[0, 8.7, 0], [2.4, 8.7, 0], [2.4, 8.7, 6.0], [0, 8.7, 6.0]], 'vetro', ` fill="url(#ve${u})"`) + linea([[0, 8.7, 6.0], [2.4, 8.7, 6.0], [2.4, 8.7, 0]], 'profilo'), 560, 0, -14)}</g>`;
    const X = condizionatore(4.2) + stelle();
    const E = pozza(u, 4.3, 2.2, 3, 2, .8) + pozza(u, 1.8, 5.2, 2.6, 3, .8) + alone(u, MX(0), 3.7, 3.9, 1.4, 1.3, .9) + alone(u, MY(0), 4.4, 3.6, 2.4, 1, .6);
    return { S, D, P: P0, I, V, N, X, E, rx: 0, ry: 14, impiantiFissi: true };
  };

  /* ---------- Infissi ---------- */
  SCENE.infissi = u => {
    const finestraVecchia = (u0, z0, w, h) => rw(u0, z0, w, h, 's m-vtelaio') + rw(u0 + .25, z0 + .25, w / 2 - .35, h - .5, 's m-vvetro') + rw(u0 + w / 2 + .1, z0 + .25, w / 2 - .35, h - .5, 's m-vvetro') + `<path class="crepa" d="M${u0 + .6} ${H - z0 - h + .6}l.4.5.5.1.3.6"${NS}/>` + rw(u0 - .1, z0 + h, w + .2, .7, 's m-vlegno');
    const finestraNuova = (u0, z0, w, h, pf) => {
      // tre telai: base (bianco, spesso), medio (antracite), premium (bronzo sottile, un solo vetro grande)
      const t = { base: .28, medio: .18, premium: .1 };
      return ['base', 'medio', 'premium'].map(f => `<g class="solo-${f}"><path class="s m-telaio" fill-rule="evenodd" d="M${u0} ${n2(H - z0 - h)}h${w}v${h}h${-w}Z M${n2(u0 + t[f])} ${n2(H - z0 - h + t[f])}v${n2(h - 2 * t[f])}h${n2(w - 2 * t[f])}v${n2(-(h - 2 * t[f]))}Z"/>${f === 'premium' ? '' : rw(u0 + w / 2 - t[f] / 2, z0, t[f], h, 's m-telaio')}${f === 'base' && !pf ? rw(u0, z0 + h * .62, w, t[f], 's m-telaio') : ''}</g>`).join('') +
        `<rect x="${u0}" y="${n2(H - z0 - h)}" width="${w}" height="${h}" fill="url(#ve${u})" opacity=".8"/>` + `<g class="solo-premium">${rw(u0 + w - .5, z0 + h * .45, .08, .55, 's m-met')}</g>`;
    };
    const buco = (u0, z0, w, h) => rw(u0, z0, w, h, '', ` fill="url(#ci${u})"`);
    // muro destro (finestra), muro sinistro (porta-finestra)
    const D = muroFisso() + rw(0, 0, L, .22, 's m-battiscopa') + buco(3.2, 1.3, 3.8, 4.3);
    const S = muroFisso() + rw(0, 0, L, .22, 's m-battiscopa') + `<g class="v-pf">${buco(3.6, 0, 2.6, 5.9)}</g>`;
    // telai vecchi ed nuovi stanno in gruppi a parte, così possono uscire ed entrare "dal muro"
    const fuori = [n1(kU * 1.6), n1(-hU * 1.6)], fuoriS = [n1(-kU * 1.6), n1(-hU * 1.6)];
    const vecchi = `<g class="s-ogg-vec s-ogg-vec--sempre an"${st({ rx: fuori[0] + 'px', ry: fuori[1] + 'px' })}>${sulPiano(MY(0), finestraVecchia(3.2, 1.3, 3.8, 4.3))}</g>` +
      `<g class="v-pf"><g class="s-ogg-vec s-ogg-vec--sempre an"${st({ rx: fuoriS[0] + 'px', ry: fuoriS[1] + 'px' })}>${sulPiano(MX(0), finestraVecchia(3.6, 0, 2.6, 5.9))}</g></g>`;
    const nuovi = og(sulPiano(MY(0), finestraNuova(3.2, 1.3, 3.8, 4.3)), 450, fuori[0], fuori[1]) +
      `<g class="v-pf">${og(sulPiano(MX(0), finestraNuova(3.6, 0, 2.6, 5.9, true)), 600, fuoriS[0], fuoriS[1])}</g>` +
      og(cubo(3.05, 0, 1.12, 4.1, 0.5, 0.16, 'm-piano'), 800, 0, -8);
    const P0 = rp(0, 0, L, L, 's m-legno-fisso') + grigliaP(0, 0, L, L, 0, 10 / 11, 'fuga-legno');
    const X = condizionatore(7.2) + stelle();
    const E = cono(u, [[3.2, 0, 5.6], [7.0, 0, 5.6], [7.0, 5.4, 0], [3.2, 5.4, 0]], .4) + `<g class="v-pf">${cono(u, [[0, 3.6, 5.9], [0, 6.2, 5.9], [5.5, 6.2, 0], [5.5, 3.6, 0]], .35)}</g>` + pozza(u, 5.6, 5.4, 3.4, 3.4, .8);
    return { S, D, P: P0, I: '', V: vecchi, N: nuovi, X, E, rx: 0, ry: 0, vecchiSpeciali: true };
  };

  /* ---------- Cartongesso e controsoffitti ---------- */
  SCENE.cartongesso = u => {
    const S = muroGrezzo() + muroVecchio(MACCHIE_S, CREPE_S) + muroNuovo(500) + battiscopa('battiscopa', 700);
    const D = muroGrezzo() + muroVecchio(MACCHIE_D, CREPE_D) + muroNuovo(500) + battiscopa('battiscopa', 700);
    const P0 = rp(0, 0, L, L, 's m-legno-fisso') + grigliaP(0, 0, L, L, 0, 10 / 11, 'fuga-legno');
    // struttura metallica: montanti della parete, profili del controsoffitto, montanti della controparete
    const mt = (ms, pezzi) => `<g class="montante an"${st({ d: ms + 'ms' })}>${pezzi}</g>`;
    let mPareti = '', mSoff = '', mContro = '';
    [0.2, 1.1, 2.0, 2.9, 3.8, 4.6].forEach((y, i) => { mPareti += mt(i * 70, cubo(5.2, y, 0, 0.12, 0.12, 6.25, 'm-acciaio')); });
    mPareti += mt(420, cubo(5.2, 0, 6.25, 0.12, 4.75, 0.1, 'm-acciaio') + cubo(5.2, 0, 0, 0.12, 4.75, 0.06, 'm-acciaio'));
    [2.4, 4.4, 6.4, 8.4].forEach((x, i) => { mSoff += mt(i * 60, cubo(x, 0, 6.3, 0.1, 1.6, 0.08, 'm-acciaio')); });
    [2.4, 4.4, 6.4, 8.4].forEach((y, i) => { mSoff += mt(120 + i * 60, cubo(0, y, 6.3, 1.6, 0.1, 0.08, 'm-acciaio')); });
    [0.3, 2.2, 4.1, 6.0, 7.9, 9.6].forEach((y, i) => { mContro += mt(i * 70, cubo(0, y, 0, 0.3, 0.12, 6.9, 'm-acciaio')); });
    [0.4, 2.3, 4.2, 6.1, 8.0].forEach((y, i) => { mContro += mt(500 + i * 90, sulPiano(MX(0.05), rw(y, 0, 1.7, 6.9, 's m-lana') + `<path class="lana" d="M${y + .2} .6l1.2.5M${y + .3} 2l1.1-.4M${y + .2} 3.4l1.2.5M${y + .3} 4.8l1.1-.4M${y + .2} 6.1l1.2.4"${NS}/>`)); });
    const struttura = `<g class="s-struttura"><g class="v-pareti">${mPareti}</g><g class="v-controsoffitti">${mSoff}</g><g class="v-contropareti">${mContro}</g></g>`;
    // lastre: la parete nuova con la nicchia
    const parete = `<g class="v-pareti">${og(cubo(5.05, 0, 0, 0.42, 4.95, 6.3, 'm-cartone') + sulPiano(MX(5.48), rw(1.2, 2.2, 2.6, 2.2, 's m-nicchia') + `<g class="v-led"><rect class="led-muro" x="1.25" y="${H - 4.36}" width="2.5" height=".06"/></g>` + grigliaW(0, 0, 4.95, 6.3, 1.2, 0, 'fuga-lastra no-premium')), 300, 0, -10)}</g>`;
    // il controsoffitto con i faretti (e la veletta con i LED)
    const banda = `<g class="v-controsoffitti">${og(poli([[0, 0, 6.3], [L, 0, 6.3], [L, 1.6, 6.3], [1.6, 1.6, 6.3], [1.6, L, 6.3], [0, L, 6.3]], 's ft m-cartone') +
      poli([[1.6, 1.6, 6.0], [L, 1.6, 6.0], [L, 1.6, 6.3], [1.6, 1.6, 6.3]], 's fy m-cartone') + poli([[1.6, 1.6, 6.0], [1.6, L, 6.0], [1.6, L, 6.3], [1.6, 1.6, 6.3]], 's fx m-cartone') +
      `<g class="v-led">${linea([[L, 1.62, 5.99], [1.62, 1.62, 5.99], [1.62, L, 5.99]], 'led-linea')}</g>` +
      [3, 5, 7, 9].map(x => { const p = P(x, 1.6, 6.05); return `<ellipse class="faretto" cx="${p[0]}" cy="${p[1]}" rx="3.2" ry="1.6"/>`; }).join('') +
      [3, 5, 7, 9].map(y => { const p = P(1.6, y, 6.05); return `<ellipse class="faretto" cx="${p[0]}" cy="${p[1]}" rx="3.2" ry="1.6"/>`; }).join(''), 650, 0, -12)}</g>`;
    // la controparete isolante davanti al muro di sinistra
    const controparete = `<g class="v-contropareti">${og(cubo(0, 0, 0, 0.5, L, 6.95, 'm-cartone') + sulPiano(MX(0.51), rw(0, 0, L, 0.22, 's m-battiscopa') + grigliaW(0, 0, L, 6.95, 1.67, 0, 'fuga-lastra no-premium') + `<g class="v-led"><rect class="led-muro" x=".2" y=".35" width="9.6" height=".07"/></g>`), 300, -10, -6)}</g>`;
    const X = condizionatore(4.2) + stelle();
    const coni = [3, 5, 7, 9].map(x => cono(u, [[x - .15, 1.6, 6.0], [x + .15, 1.6, 6.0], [x + .9, 2.6, 0], [x - .9, 2.6, 0]], .5)).join('') +
      [3, 5, 7, 9].map(y => cono(u, [[1.6, y - .15, 6.0], [1.6, y + .15, 6.0], [2.6, y + .9, 0], [2.6, y - .9, 0]], .45)).join('');
    const E = `<g class="v-controsoffitti">${coni}${[3, 5, 7, 9].map(x => pozza(u, x, 2.6, 1.1, 1.1, .8)).join('')}${[3, 5, 7, 9].map(y => pozza(u, 2.6, y, 1.1, 1.1, .7)).join('')}<g class="v-led">${alone(u, MY(0), 6, 6, 5, .9, .9)}${alone(u, MX(0), 6, 6, 5, .9, .8)}</g></g>` +
      `<g class="v-pareti">${pozza(u, 7.4, 5, 3, 3, .8)}<g class="v-led">${alone(u, MX(5.48), 2.5, 3.2, 1.6, 1.2, .9)}</g></g>` +
      `<g class="v-contropareti">${pozza(u, 5.6, 5, 3.4, 3.4, .8)}<g class="v-led">${alone(u, MX(0.51), 5, 5.7, 4.9, 1.1, .95)}</g></g>`;
    return { S, D, P: P0, I: struttura, V: '', N: controparete + parete + banda, X, E, rx: 0, ry: 0, struttura: true };
  };

  /* ---------- Ristrutturazione completa: spaccato con quattro stanze ---------- */
  SCENE.completa = u => {
    const S = muroGrezzo() + muroVecchio(MACCHIE_S, CREPE_S) + muroNuovo(200) + battiscopa('battiscopa', 500) +
      og(rw(1.0, 2.4, 2.4, 1.6, 's m-specchio'), 900);
    const D = muroGrezzo() + muroVecchio(MACCHIE_D, CREPE_D) + muroNuovo(200) + battiscopa('battiscopa', 500) +
      og(rw(0.5, 2.3, 4.0, 1.1, 's m-riv') + grigliaW(0.5, 2.3, 4.0, 1.1, .5, .55, 'fuga'), 500) +
      og(rw(6.6, 2.6, 2.4, 1.6, '', ` fill="url(#ci${u})"`) + rw(6.6, 2.6, 2.4, 1.6, 's m-telaio', ' fill-opacity="0" stroke-width="2"' + NS), 900);
    // pavimenti delle quattro stanze
    const vecchi = `<g class="s-vec an">${rp(0, 0, 5, 5, 's m-vpav')}<rect x="0" y="0" width="5" height="5" fill="url(#sc${u})" opacity=".5"/>${rp(5, 0, 5, 5, 's m-vlegno2')}${grigliaP(5, 0, 5, 5, 0, .5, 'fuga-v')}${rp(0, 5, 5, 5, 's m-vpia')}${grigliaP(0, 5, 5, 5, .7, .7, 'fuga-v')}${rp(5, 5, 5, 5, 's m-vpav2')}${grigliaP(5, 5, 5, 5, 1, 1, 'fuga-v')}</g>`;
    const stanza = (k, s) => `<g${st({ dr: (k * 320) + 'ms' })}>${s}</g>`;
    const P0 = vecchi +
      stanza(0, piastrelle(0, 0, 5, 5, 1.25, 'm-pav', 100)) +
      stanza(1, `<g class="fila-p an"${st({ d: '100ms' })}>${rp(5, 0, 5, 5, 's m-parquet')}${grigliaP(5, 0, 5, 5, 0, .5, 'fuga-legno')}</g>`) +
      stanza(2, piastrelle(0, 5, 5, 5, 1.25, 'm-riv', 100)) +
      stanza(3, `<g class="fila-p an"${st({ d: '100ms' })}>${rp(5, 5, 5, 5, 's m-parquet')}${grigliaP(5, 5, 5, 5, 0, .5, 'fuga-legno')}</g>`);
    // tramezzi bassi (sezione), con le porte
    const tramezzi = cubo(0, 4.89, 0, 6.5, 0.22, 2.6, 'm-tramezzo') + cubo(7.6, 4.89, 0, 2.4, 0.22, 2.6, 'm-tramezzo') +
      cubo(4.89, 0, 0, 0.22, 2.0, 2.6, 'm-tramezzo') + cubo(4.89, 3.0, 0, 0.22, 1.89, 2.6, 'm-tramezzo') + cubo(4.89, 5.11, 0, 0.22, 1.9, 2.6, 'm-tramezzo') + cubo(4.89, 8.0, 0, 0.22, 2.0, 2.6, 'm-tramezzo');
    const V = cubo(0.4, 0, 0, 4.0, 1.3, 2.1, 'm-vlegno') + cubo(6.0, 0.2, 0, 3.0, 1.2, 1.1, 'm-vdivano') + cubo(0.2, 5.6, 0, 1.4, 3.6, 1.2, 'm-vsan') + cubo(6.2, 5.6, 0, 2.6, 3.0, 0.8, 'm-vlegno2');
    const I = linea([[0.03, 9.6, .4], [0.03, 0.03, .4], [4.0, 0.03, .4]], 'tubo t-freddo', st({ d: '150ms' })) + linea([[0.03, 9.6, .7], [0.03, 6.0, .7]], 'tubo t-caldo', st({ d: '260ms' })) +
      linea([[0.03, 0.03, 6.4], [9.6, 0.03, 6.4]], 'tubo t-cavo', st({ d: '320ms' })) + linea([[0.03, 0.03, 6.4], [0.03, 9.6, 6.4]], 'tubo t-cavo', st({ d: '420ms' }));
    const N = stanza(0, og(cubo(0.4, 0, 0.12, 4.2, 1.3, 2.0, 'm-mob') + cubo(0.3, 0, 2.12, 4.4, 1.4, 0.14, 'm-piano') + cubo(1.6, 2.6, 0, 2.4, 1.1, 2.1, 'm-mob') + cubo(1.5, 2.5, 2.1, 2.6, 1.3, 0.12, 'm-piano'), 350, -16, 10)) +
      stanza(1, og(sulPiano(MZ(0.01), rp(5.8, 1.9, 3.8, 2.6, 's m-tappeto')) + cubo(6.0, 0.25, 0, 3.4, 1.3, 0.75, 'm-divano') + cubo(6.0, 0.25, 0.75, 3.4, 0.4, 0.7, 'm-divano') + cubo(6.9, 2.6, 0, 1.6, 1.0, 0.45, 'm-mob'), 350, 16, 10)) +
      stanza(2, og(cubo(0.25, 5.6, 0, 1.6, 3.6, 1.25, 'm-san') + poli([[0.5, 5.85, 1.26], [1.6, 5.85, 1.26], [1.6, 8.95, 1.26], [0.5, 8.95, 1.26]], 's m-san-in') + cubo(3.3, 5.11, 0.9, 1.4, 0.9, 0.6, 'm-mob') + cubo(3.6, 5.3, 1.5, 0.8, 0.6, 0.25, 'm-san'), 350, 16, 10)) +
      stanza(3, og(cubo(6.0, 5.11, 0, 3.4, 0.25, 1.7, 'm-mob') + cubo(6.2, 5.36, 0, 3.0, 2.8, 0.55, 'm-letto') + cubo(6.2, 5.36, 0.55, 3.0, 2.8, 0.25, 'm-lenzuolo') + cubo(6.5, 5.5, 0.8, 1.1, 0.6, 0.2, 'm-cuscino') + cubo(7.8, 5.5, 0.8, 1.1, 0.6, 0.2, 'm-cuscino'), 350, 16, 10));
    const X = condizionatore(6.6) + stelle();
    const E = pozza(u, 2.5, 2.5, 2.2, 2.2, .85) + pozza(u, 7.5, 2.5, 2.4, 2.2, .85) + pozza(u, 2.5, 7.5, 2, 2, .8) + pozza(u, 7.6, 7.2, 2.4, 2, .85) + alone(u, MY(0), 2.5, 3.0, 2.2, 1, .7) + alone(u, MX(0), 2.2, 3.2, 1.6, 1.2, .7);
    return { S, D, P: P0, I, V, N, X, E, rx: 0, ry: 14, tramezzi };
  };

  /* =======================================================================
     SCENE ESTERNE: la casa vista da fuori (facciata, tetto, casa nuova, intonaco esterno)
     "fuori" = disegno completo, senza il guscio della stanza.
     ======================================================================= */
  // terreno: prato o marciapiede sopra la piastra
  const suolo = (c, extra) => `${guscio()}<g transform="${MZ(0)}">${rp(-T, -T, L + T, L + T, 's ' + c)}${extra || ''}</g>`;
  const ombraCasa = (x0, x1, y0, y1) => sulPiano(MZ(0), `<path class="ombra-terra" d="M${x0} ${y1}L${x0 + .9} ${y1 + 1.5}H${x1 + 1.1}V${y0 + 1.2}L${x1} ${y0}V${y1}Z"/>`);
  // finestra su una facciata: vecchia sotto, nuova sopra
  function finestraF(u, f, x, z, w, h, o) {
    o = o || {};
    const vecchia = rw(x, z, w, h, `s ${f} m-vtelaio`) + rw(x + .12, z + .12, w / 2 - .18, h - .24, `s ${f} m-vvetro`) + rw(x + w / 2 + .06, z + .12, w / 2 - .18, h - .24, `s ${f} m-vvetro`) +
      (o.porta ? '' : rw(x - .42, z, .4, h, `s ${f} m-vpersiana`) + rw(x + w + .02, z, .4, h, `s ${f} m-vpersiana`));
    const nuova = rw(x, z, w, h, `s ${f} m-telaio-n`) + rw(x + .1, z + .1, w - .2, h - .2, `s ${f} m-vetro-n`) + `<rect x="${x + .1}" y="${n2(H - z - h + .1)}" width="${n2(w - .2)}" height="${n2(h - .2)}" fill="url(#ve${u})" opacity=".55"/>` +
      (o.porta ? rw(x + w - .42, z + h * .4, .1, .5, 's m-met') : rw(x + w / 2 - .04, z + .1, .08, h - .2, `s ${f} m-telaio-n`) + rw(x - .14, z - .12, w + .28, .12, `s ${f} m-davanzale`) + `<g class="no-premium">${rw(x - .42, z, .38, h, `s ${f} m-persiana`)}${rw(x + w + .04, z, .38, h, `s ${f} m-persiana`)}</g>`);
    return { vecchia, nuova, luce: rw(x + .1, z + .1, w - .2, h - .2, 'vetro-acceso') };
  }
  // tetto a due falde con il colmo lungo x: la falda davanti, quella dietro e il timpano a destra
  function faldeDi(o) {
    const { x0, x1, y0, y1, h, colmo, sporto } = o, s = sporto || .45, ym = (y0 + y1) / 2;
    const ze = h - s * (colmo - h) / (ym - y0);
    const pt = t => [y1 + s + (ym - y1 - s) * t, ze + (colmo - ze) * t];       // t: 0 gronda, 1 colmo (davanti)
    const striscia = (a, b, su) => { const [ya, za] = pt(a), [yb, zb] = pt(b), q = su || 0; return [[x0 - s, ya, za + q], [x1 + s, ya, za + q], [x1 + s, yb, zb + q], [x0 - s, yb, zb + q]]; };
    const dietro = [[x0 - s, ym, colmo], [x1 + s, ym, colmo], [x1 + s, y0 - s, ze], [x0 - s, y0 - s, ze]];
    const timpano = [[x1, y0, h], [x1, y1, h], [x1, ym, colmo - .12]];
    return { striscia, pt, dietro, timpano, ym, ze, s, x0: x0 - s, x1: x1 + s };
  }
  function tettoFinito(t, c, righe) {
    const n = righe || 8;
    let s = poli(t.dietro, `s fx ${c}`);
    for (let i = 0; i < n; i++) s += poli(t.striscia(i / n, (i + 1) / n), `s ${i % 2 ? 'fy' : 'ft2'} ${c}`);
    return s;
  }
  // righe verticali dei coppi su una striscia
  function coppi(t, a, b, su) {
    let d = '';
    const [ya, za] = t.pt(a), [yb, zb] = t.pt(b);
    for (let x = t.x0 + .35; x < t.x1 - .1; x += .42) { const p = P(x, ya, za + (su || 0)), q = P(x, yb, zb + (su || 0)); d += `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`; }
    return `<path class="coppi" d="${d}"/>`;
  }
  // ponteggio davanti alle due facciate
  function ponteggio(x0, x1, y0, y1, alto, ms) {
    const g = .75, a = x1 + g, b = y1 + g, n = Math.round(alto / 2);
    let s = '';
    const monta = (pezzi, k) => `<g class="ponteggio an"${st({ d: (ms || 0) + k * 130 + 'ms' })}>${pezzi}</g>`;
    for (let i = 0; i < n; i++) {
      const z = i * 2, zt = Math.min(alto + .7, z + 2);
      let tubi = '';
      for (let x = x0; x <= a + .01; x += (a - x0) / 4) tubi += linea([[x, b, z], [x, b, zt]], 'tubo-pont');
      for (let y = y0; y < b - .1; y += (b - y0) / 3) tubi += linea([[a, y, z], [a, y, zt]], 'tubo-pont');
      const zp = z + 1.85;
      tubi += poli([[x0, y1 + .12, zp], [x1 + .12, y1 + .12, zp], [x1 + .12, b, zp], [x0, b, zp]], 's ft m-tavola') + poli([[x0, b, zp - .12], [a, b, zp - .12], [a, b, zp], [x0, b, zp]], 's fy m-tavola') +
        poli([[x1 + .12, y0, zp], [a, y0, zp], [a, b, zp], [x1 + .12, b, zp]], 's ft m-tavola') + poli([[a, y0, zp - .12], [a, b, zp - .12], [a, b, zp], [a, y0, zp]], 's fx m-tavola') +
        linea([[x0, b, zp + .75], [a, b, zp + .75], [a, y0, zp + .75]], 'tubo-pont') + linea([[x0, b, z], [x0 + (a - x0) / 4, b, zt]], 'tubo-pont tubo-pont--sottile') + linea([[a, b, z], [a, b - (b - y0) / 3, zt]], 'tubo-pont tubo-pont--sottile');
      s += monta(tubi, i);
    }
    return s;
  }
  const buio = a => `<g class="s-sera an">${a.map(q => poli(q, 'buio')).join('')}</g>`;
  const seraTerra = () => buio([[[-T, -T, 0], [L, -T, 0], [L, L, 0], [-T, L, 0]]]);
  const seraMuri = (o, z) => buio([[[o.x0, o.y1, z || 0], [o.x1, o.y1, z || 0], [o.x1, o.y1, o.h], [o.x0, o.y1, o.h]], [[o.x1, o.y0, z || 0], [o.x1, o.y1, z || 0], [o.x1, o.y1, o.h], [o.x1, o.y0, o.h]]]);
  const seraTetto = (t, su) => buio([t.striscia(0, 1, su || 0), t.dietro, t.timpano]);
  const alberello = (x, y, ms) => { const p = P(x, y, 0), q = P(x, y, 1.9); return og(`<path class="tronco" d="M${p[0]} ${p[1]}V${q[1] + 10}"/><ellipse class="foglia" cx="${q[0]}" cy="${q[1]}" rx="13" ry="19"/><ellipse class="foglia foglia--2" cx="${q[0] + 6}" cy="${q[1] + 5}" rx="8" ry="13"/>`, ms, 0, -8); };
  const siepeBassa = (x, y, w, d) => cubo(x, y, 0, w, d, .7, 'm-siepe');
  const unitaEsterna = (y, x1) => `<g class="s-x s-x-condizionatori an">${cubo(x1, y, .3, .5, 1.3, .95, 'm-ac')}${sulPiano(MX(x1 + .51), `<circle class="ventola" cx="${y + .65}" cy="${n2(H - .78)}" r=".34"${NS}/>`)}</g>`;

  // le due facciate di una casa, a strati: grezzo, vecchio, pannelli, nuovo
  function facciate(u, o, opz) {
    opz = opz || {};
    const { x0, x1, y0, y1, h } = o, W = x1 - x0, D = y1 - y0;
    const finY = [], finX = [];
    const piani = opz.piani || 2, passoZ = h / piani;
    for (let p = 0; p < piani; p++) {
      const z = p * passoZ + (p ? .75 : .95), hh = 1.55;
      [0.16, 0.5, 0.84].forEach((k, i) => { const w = 1.05, x = x0 + W * k - w / 2; if (p === 0 && i === 1) finY.push(finestraF(u, 'fy', x - .05, 0, 1.15, 2.35, { porta: true })); else finY.push(finestraF(u, 'fy', x, z, w, hh)); });
      [0.27, 0.73].forEach(k => { const w = 1.0; finX.push(finestraF(u, 'fx', y0 + D * k - w / 2, z, w, hh)); });
    }
    const pannelli = (a, f, lato) => { let s = ''; const nu = 5, nz = 6; for (let j = 0; j < nz; j++) for (let i = 0; i < nu; i++) s += `<g class="pannello an"${st({ d: (500 + j * 90 + i * 45) + 'ms' })}>${rw(a + i * lato / nu, j * h / nz, lato / nu, h / nz, `s ${f} m-isola${(i + j) % 2 ? '2' : ''}`, NS)}</g>`; return s; };
    const strato = (f, a, lato) => { let s = ''; for (let i = 0; i < 5; i++) s += `<g class="fila an"${st({ d: (i * 130) + 'ms' })}>${rw(a, i * h / 5, lato, h / 5 + .02, `s ${f} m-fac`)}</g>`; return s; };
    const zocc = (f, a, lato) => `<g class="s-nuovo an"${st({ d: '800ms' })}><g class="no-base">${rw(a, 0, lato, .75, `s ${f} m-zocc`)}${grigliaW(a, 0, lato, .75, .9, .375, 'fuga')}</g><g class="solo-base">${rw(a, 0, lato, .35, `s ${f} m-zocc`)}</g>${rw(a, h - .22, lato, .22, `s ${f} m-fascia solo-premium`)}${piani > 1 ? rw(a, h / 2 - .08, lato, .16, `s ${f} m-fascia no-base`) : ''}</g>`;
    const lato = (m, f, a, l, fin, macchie) => sulPiano(m, `${rw(a, 0, l, h, `s ${f} ${opz.grezzo || 'm-grezzo'}`)}${opz.griglia ? grigliaW(a, 0, l, h, .7, .35, 'fuga-matt') : ''}${opz.fissa ? rw(a, 0, l, h, `s ${f} m-fac`) : `<g class="s-vec an">${rw(a, 0, l, h, `s ${f} m-vfac`)}${macchie}</g>`}${opz.pannelli ? `<g class="v-cappotto">${pannelli(a, f, l)}</g>` : ''}${opz.fissa ? '' : strato(f, a, l)}${zocc(f, a, l)}${opz.fissa ? fin.map(q => q.nuova).join('') : `<g class="s-vec2 an">${fin.map(q => q.vecchia).join('')}</g><g class="s-nuovo an"${st({ d: '650ms' })}>${fin.map(q => q.nuova).join('')}</g>`}`);
    const my = `<ellipse class="macchia" cx="${x0 + 1.6}" cy="${n2(H - h + 1)}" rx="1.4" ry=".7"/><ellipse class="macchia" cx="${x1 - 1.7}" cy="${H - 1}" rx="1.5" ry=".7"/><ellipse class="rappezzo" cx="${x0 + 2.4}" cy="${H - 2.7}" rx=".7" ry=".4"/><ellipse class="rappezzo" cx="${x1 - 1.1}" cy="${n2(H - h + 1.7)}" rx=".55" ry=".6"/><path class="crepa" d="M${x0 + 4.6} ${n2(H - h + .2)}l.3.6-.2.6.35.6-.25.7"${NS}/>`;
    const mx = `<ellipse class="macchia" cx="${y0 + 1.2}" cy="${H - .9}" rx="1.3" ry=".7"/><ellipse class="rappezzo" cx="${y1 - 2.9}" cy="${H - 3.1}" rx=".6" ry=".5"/><path class="crepa" d="M${y0 + 2.9} ${n2(H - h + .3)}l-.3.7.3.5-.2.8"${NS}/>`;
    const svgLati = lato(MY(y1), 'fy', x0, W, finY, my) + lato(MX(x1), 'fx', y0, D, finX, mx);
    const luci = sulPiano(MY(y1), finY.map(q => q.luce).join('')) + sulPiano(MX(x1), finX.map(q => q.luce).join(''));
    return { svg: svgLati, luci };
  }

  /* ---------- Facciata e cappotto termico ---------- */
  SCENE.facciata = u => {
    const o = { x0: 1.1, x1: 8.1, y0: 1.2, y1: 7.2, h: 6 };
    const t = faldeDi(Object.assign({ colmo: 7.7, sporto: .5 }, o));
    const f = facciate(u, o, { pannelli: true });
    const tetto = poli(t.timpano, 's fx m-fac') + tettoFinito(t, 'm-coppo', 7) + [0, 1, 2, 3, 4, 5, 6].map(i => coppi(t, i / 7, (i + 1) / 7)).join('') + cubo(3, 3.2, 7.1, .8, .8, 1.2, 'm-fac');
    const giardino = `<g class="s-nuovo an"${st({ d: '900ms' })}>${siepeBassa(.5, 8.6, 2.6, .7)}${siepeBassa(6.4, 8.6, 2.4, .7)}</g>` + alberello(9.1, 8.9, 1000);
    return { fuori: suolo('m-prato', `${rp(3.9, 7.2, 1.5, 2.8, 's m-lastra')}${rp(0, 7.2, L, .55, 's m-lastra')}${rp(8.1, 0, .55, 7.75, 's m-lastra')}`) + ombraCasa(o.x0, o.x1, o.y0, o.y1) + seraTerra() + `<g class="s-luce an">${pozza(u, 4.6, 8.4, 2.2, 1.4, .8)}</g>` + f.svg + seraMuri(o) + `<g class="s-luce an">${f.luci}</g>` + tetto + seraTetto(t) + giardino +
      ponteggio(o.x0, o.x1, o.y0, o.y1, 6, 0) + unitaEsterna(2.6, o.x1) + stelle() };
  };

  /* ---------- Tetto e coperture ---------- */
  SCENE.tetto = u => {
    const o = { x0: 1.1, x1: 8.3, y0: 1.0, y1: 7.6, h: 2.9 };
    const t = faldeDi(Object.assign({ colmo: 6.1, sporto: .6 }, o));
    const f = facciate(u, o, { piani: 1, fissa: true });
    const n = 10;
    let vecchio = '', travi = '', isola = '', guaina = '', nuovo = '';
    for (let i = 0; i < n; i++) vecchio += `<g class="fila-v an"${st({ d: ((n - i) * 55) + 'ms' })}>${poli(t.striscia(i / n, (i + 1) / n), `s ${i % 2 ? 'fy' : 'ft2'} m-vcoppo`)}${coppi(t, i / n, (i + 1) / n)}</g>`;
    const muschio = `<g class="s-vec an">${[[2.2, .3], [5.4, .55], [6.8, .2], [3.8, .75]].map(([x, k]) => { const [y, z] = t.pt(k), p = P(x, y, z + .02); return `<ellipse class="muschio" cx="${p[0]}" cy="${p[1]}" rx="13" ry="6"/>`; }).join('')}${[[4.4, .4], [7.1, .62]].map(([x, k]) => poli([[x, t.pt(k)[0], t.pt(k)[1] + .02], [x + .8, t.pt(k)[0], t.pt(k)[1] + .02], [x + .8, t.pt(k + .1)[0], t.pt(k + .1)[1] + .02], [x, t.pt(k + .1)[0], t.pt(k + .1)[1] + .02]], 's m-scuro')).join('')}</g>`;
    for (let k = 0; k < 9; k++) { const x = t.x0 + .25 + k * (t.x1 - t.x0 - .5) / 8; travi += `<g class="montante an"${st({ d: (250 + k * 60) + 'ms' })}>${poli([[x - .1, t.pt(0)[0], t.pt(0)[1]], [x + .1, t.pt(0)[0], t.pt(0)[1]], [x + .1, t.ym, o.h + 3.2], [x - .1, t.ym, o.h + 3.2]], 's ft2 m-trave')}</g>`; }
    for (let i = 0; i < 5; i++) isola += `<g class="pannello an"${st({ d: (700 + i * 110) + 'ms' })}>${poli(t.striscia(i / 5, (i + 1) / 5, .1), `s ft2 m-isola${i % 2 ? '2' : ''}`)}</g>`;
    for (let i = 0; i < 4; i++) guaina += `<g class="pannello an"${st({ d: (700 + i * 120) + 'ms' })}>${poli(t.striscia(i / 4, (i + 1) / 4, .06), `s ft2 m-guaina${i % 2 ? '2' : ''}`)}</g>`;
    for (let i = 0; i < n; i++) nuovo += `<g class="fila-t an"${st({ d: (i * 120) + 'ms' })}>${poli(t.striscia(i / n, (i + 1) / n, .16), `s ${i % 2 ? 'fy' : 'ft2'} m-coppo`)}${coppi(t, i / n, (i + 1) / n, .16)}</g>`;
    const [yg, zg] = t.pt(0);
    const gronda = `<g class="s-vec an">${poli([[t.x0, yg, zg - .2], [t.x1, yg, zg - .2], [t.x1, yg, zg], [t.x0, yg, zg]], 's fy m-vgronda')}</g>` + og(poli([[t.x0, yg + .05, zg - .22], [t.x1, yg + .05, zg - .22], [t.x1, yg + .05, zg + .1], [t.x0, yg + .05, zg + .1]], 's fy m-gronda') + poli([[t.x0, t.ym + .16, 6.22], [t.x1, t.ym + .16, 6.22], [t.x1, t.ym - .1, 6.36], [t.x0, t.ym - .1, 6.36]], 's ft2 m-coppo2'), 1300, 0, -6);
    const comignolo = cubo(6.2, 3.0, 5.0, 1, 1, 1.9, 'm-fac') + cubo(6.05, 2.85, 6.9, 1.3, 1.3, .18, 'm-coppo2');
    const dietro = `<g class="s-vec an">${poli(t.dietro, 's fx m-vcoppo')}</g><g class="fila-t an"${st({ d: '300ms' })}>${poli(t.dietro, 's fx m-coppo')}</g>`;
    return { fuori: suolo('m-prato', `${rp(4.0, 7.6, 1.5, 2.4, 's m-lastra')}`) + ombraCasa(o.x0, o.x1, o.y0, o.y1) + seraTerra() + `<g class="s-luce an">${pozza(u, 4.7, 8.8, 2.2, 1.2, .8)}</g>` + poli(t.dietro, 's fx m-trave') + f.svg + seraMuri(o) + `<g class="s-luce an">${f.luci}</g>` + poli(t.timpano, 's fx m-fac') +
      poli(t.striscia(0, 1, -.08), 's ft2 m-sottotetto') + travi + `<g class="v-completo">${isola}</g><g class="v-manto">${guaina}</g>` + dietro + vecchio + muschio + nuovo + gronda + seraTetto(t, .16) + comignolo + buio([[[6.2, 4, 5], [7.2, 4, 5], [7.2, 4, 6.9], [6.2, 4, 6.9]], [[7.2, 3, 5], [7.2, 4, 5], [7.2, 4, 6.9], [7.2, 3, 6.9]], [[6.05, 2.85, 7.08], [7.35, 2.85, 7.08], [7.35, 4.15, 7.08], [6.05, 4.15, 7.08]]]) +
      `<g class="s-nuovo an"${st({ d: '900ms' })}>${siepeBassa(.4, 8.9, 2.8, .6)}</g>` + alberello(9.1, 9.0, 1000) +
      ponteggio(o.x0, o.x1, o.y0, o.y1, 2, 0) + unitaEsterna(2.2, o.x1) + stelle() };
  };

  /* ---------- Nuova costruzione: terreno, struttura, casa finita ---------- */
  SCENE.nuova = u => {
    // una casa in tre stati: struttura grezza (passo 3) e casa finita (alla fine)
    const struttura = (o, z0, ms) => {
      const { x0, x1, y0, y1 } = o, h = o.h - z0, q = .34;
      const pil = (x, y, k) => `<g class="montante via an"${st({ d: (ms + 200 + k * 70) + 'ms' })}>${cubo(x, y, z0 + .3, q, q, h - .3, 'm-cls')}</g>`;
      const muro = (m, f, a, l, k) => `<g class="montante via an"${st({ d: (ms + 900 + k * 180) + 'ms' })}>${sulPiano(m, rw(a, z0 + .3, l, h * .55, `s ${f} m-mattone`) + grigliaW(a, z0 + .3, l, h * .55, .6, .3, 'fuga-matt'))}</g>`;
      return `<g class="montante via an"${st({ d: ms + 'ms' })}>${cubo(x0 - .15, y0 - .15, z0, x1 - x0 + .3, y1 - y0 + .3, .3, 'm-cls')}</g>` +
        pil(x0, y0, 0) + pil(x1 - q, y0, 1) + pil(x0, y1 - q, 2) +
        muro(MY(y1 - .05), 'fy', x0 + q, (x1 - x0) * .62, 0) + muro(MX(x1 - .05), 'fx', y0 + q, y1 - y0 - 2 * q, 1) +
        pil((x0 + x1) / 2, y1 - q, 3) + pil(x1 - q, y1 - q, 4) +
        `<g class="montante via an"${st({ d: (ms + 1400) + 'ms' })}>${cubo(x0 - .1, y0 - .1, o.h, x1 - x0 + .2, y1 - y0 + .2, .28, 'm-cls')}</g>`;
    };
    const finita = (o, opz, ms) => {
      const t = opz.piatto ? null : faldeDi(Object.assign({ colmo: o.h + (opz.alza || 1.7), sporto: .5 }, o));
      const { x0, x1, y0, y1, h } = o, z0 = opz.z0 || 0, W = x1 - x0, D = y1 - y0;
      const fY = [], fX = [];
      const piani = opz.piani || 1, pz = (h - z0) / piani;
      for (let p = 0; p < piani; p++) {
        const z = z0 + p * pz + .9;
        opz.kY.forEach(k => fY.push(finestraF(u, 'fy', x0 + W * k - .6, opz.porta === k && p === 0 && !z0 ? 0 : z, 1.2, opz.porta === k && p === 0 && !z0 ? 2.3 : 1.5, { porta: opz.porta === k && p === 0 && !z0 })));
        opz.kX.forEach(k => fX.push(finestraF(u, 'fx', y0 + D * k - .6, z, 1.2, 1.5)));
      }
      const corpo = sulPiano(MY(y1), rw(x0, z0, W, h - z0, 's fy m-fac') + (z0 ? '' : rw(x0, 0, W, .6, 's fy m-zocc')) + fY.map(q => q.nuova).join('')) + sulPiano(MX(x1), rw(y0, z0, D, h - z0, 's fx m-fac') + (z0 ? '' : rw(y0, 0, D, .6, 's fx m-zocc')) + fX.map(q => q.nuova).join(''));
      const sopra = t ? poli(t.timpano, 's fx m-fac') + tettoFinito(t, 'm-coppo', 7) + [0, 1, 2, 3, 4, 5, 6].map(i => coppi(t, i / 7, (i + 1) / 7)).join('') : cubo(x0 - .25, y0 - .25, h, W + .5, D + .5, .3, 'm-fascia') ;
      const luci = `<g class="s-luce an">${sulPiano(MY(y1), fY.map(q => q.luce).join(''))}${sulPiano(MX(x1), fX.map(q => q.luce).join(''))}</g>`;
      const tutto = corpo + seraMuri(o, z0) + luci + sopra + (t ? seraTetto(t) : buio([[[x0 - .25, y0 - .25, h + .3], [x1 + .25, y0 - .25, h + .3], [x1 + .25, y1 + .25, h + .3], [x0 - .25, y1 + .25, h + .3]]]));
      return ms === null ? tutto : og(tutto, ms, 0, -12);
    };
    const casa = { x0: 1.4, x1: 8.2, y0: 1.4, y1: 7.0, h: 5 };
    const est1 = { x0: .9, x1: 5.3, y0: 1.2, y1: 6.8, h: 4.6 }, ala = { x0: 5.3, x1: 8.9, y0: 2.4, y1: 6.8, h: 2.9 };
    const pt = { x0: 1.4, x1: 8.2, y0: 1.4, y1: 7.0, h: 2.7 }, su = { x0: 1.4, x1: 8.2, y0: 1.4, y1: 7.0, h: 5.2 };
    const picchetti = o => `<g class="s-ogg-vec an">${[[o.x0, o.y0], [o.x1, o.y0], [o.x1, o.y1], [o.x0, o.y1]].map(([x, y]) => cubo(x - .08, y - .08, 0, .16, .16, .8, 'm-picchetto')).join('')}${linea([[o.x0, o.y0, .6], [o.x1, o.y0, .6], [o.x1, o.y1, .6], [o.x0, o.y1, .6], [o.x0, o.y0, .6]], 'filo-traccia')}</g>`;
    const scavo = o => sulPiano(MZ(0), `<g class="scavo">${rp(o.x0 - .5, o.y0 - .5, o.x1 - o.x0 + 1, o.y1 - o.y0 + 1, 's m-scavo')}</g>`);
    const terra = suolo('m-terra', `<g class="s-nuovo an">${rp(-T, -T, L + T, L + T, 's m-prato')}${rp(4.2, 7, 1.4, 3, 's m-lastra')}</g>`);
    const bancale = `<g class="montante via an"${st({ d: '300ms' })}>${cubo(8.4, 8.2, 0, 1.2, 1.1, .15, 'm-legno-fisso')}${cubo(8.5, 8.3, .15, 1, .9, .8, 'm-mattone')}</g>`;
    return { fuori: terra + seraTerra() +
      `<g class="v-casa">${scavo(casa)}${picchetti(casa)}${struttura(casa, 0, 0)}${finita(casa, { piani: 2, kY: [.2, .5, .8], kX: [.28, .72], porta: .5 }, 200)}</g>` +
      `<g class="v-ampliamento">${scavo(ala)}${finita(est1, { piani: 2, kY: [.25, .72], kX: [.5], porta: .25 }, null)}${picchetti(ala)}${struttura(ala, 0, 0)}${finita(ala, { piatto: true, kY: [.28, .72], kX: [.5] }, 250)}</g>` +
      `<g class="v-sopraelevazione">${finita(pt, { piatto: true, kY: [.2, .5, .8], kX: [.28, .72], porta: .5 }, null)}<g class="s-ogg-vec an">${linea([[su.x0, su.y1, 3], [su.x0, su.y1, 5.2], [su.x1, su.y1, 5.2], [su.x1, su.y1, 3]], 'filo-traccia')}${linea([[su.x1, su.y1, 5.2], [su.x1, su.y0, 5.2], [su.x1, su.y0, 3]], 'filo-traccia')}</g>${struttura(su, 3, 0)}${finita(su, { z0: 2.95, kY: [.2, .5, .8], kX: [.28, .72], alza: 1.5 }, 250)}</g>` +
      bancale + `<g class="s-nuovo an"${st({ d: '800ms' })}>${siepeBassa(.4, 8.7, 2.8, .6)}${siepeBassa(6.6, 8.7, 2.6, .6)}</g>` + alberello(9.2, 7.6, 900) + stelle() };
  };

  /* ---------- Intonaci e rasature: dentro (stanza) e fuori (facciata) ---------- */
  SCENE.intonaci = u => {
    const mattoni = `${rw(0, 0, L, H, 's m-mattone')}${grigliaW(0, 0, L, H, .8, .4, 'fuga-matt')}`;
    const buchi = b => b.map(([x, z, w, h]) => `<g>${rw(x, z, w, h, 's m-mattone')}${grigliaW(x, z, w, h, .8, .4, 'fuga-matt')}</g>`).join('');
    const strati = rit => {
      let s = '';
      for (let i = 0; i < 6; i++) s += `<g class="fila an"${st({ d: (rit + i * 150) + 'ms' })}><g class="v-civile">${rw(0, i * H / 6, L, H / 6 + .02, 's m-civile')}</g><g class="v-rasatura">${rw(0, i * H / 6, L, H / 6 + .02, 's m-rasa')}</g><g class="v-decorativa">${rw(0, i * H / 6, L, H / 6 + .02, 's m-deco')}</g></g>`;
      const grana = [[1.4, 1.6, 1.1, .5], [3.6, 4.8, 1.3, .7], [6.2, 2.6, 1.5, .6], [8.4, 5.4, 1.1, .6], [5.0, 6.1, 1.2, .4], [2.2, 3.2, .9, .5], [8.0, 1.2, 1.2, .5], [.8, 5.6, .8, .6]];
      return s + `<g class="s-nuovo an"${st({ d: (rit + 800) + 'ms' })}><g class="v-decorativa">${grana.map(([x, z, a, b], i) => `<ellipse class="velatura${i % 2 ? ' velatura--2' : ''}" cx="${x}" cy="${n2(H - z)}" rx="${a * 1.5}" ry="${b * 1.4}" transform="rotate(${-18 + i * 9} ${x} ${n2(H - z)})"/>`).join('')}<path class="spatolata" d="M.6 1.2c1.2.5 2.2-.3 3.4.3M4.6 3.2c1.4-.6 2.4.5 3.8 0M1.2 4.9c1-.5 2.1.4 3.2 0M6 5.8c1.1.5 2.1-.4 3.3.1"${NS}/></g><g class="v-civile"><path class="frattazzo" d="M1 1.4a.9.9 0 0 1 1.4.4M4.2 2.6a1 1 0 0 1 1.6.3M7.4 1.5a.9.9 0 0 1 1.4.4M2.2 4.3a1 1 0 0 1 1.6.3M5.8 5a.9.9 0 0 1 1.4.4M8.2 4.1a.9.9 0 0 1 1.2.4"${NS}/></g><g class="v-rasatura"><path class="lucido" d="M.6 6.4L4.8 .6M3 6.6L7.4 .6"${NS}/></g></g>`;
    };
    const guide = m => `<g class="montante an">${[1.6, 4.0, 6.4, 8.8].map(x => rw(x, 0, .1, H, 's m-acciaio')).join('')}</g>`;
    const S = mattoni + `<g class="s-vec an">${rw(0, 0, L, H, 's m-vmuro')}${buchi([[1.2, 1.0, 1.6, .8], [6.4, 3.2, 2.0, 1.2]])}<ellipse class="macchia" cx="3.4" cy="2" rx="1.5" ry=".8"/><ellipse class="macchia" cx="8.6" cy="6" rx="1.2" ry=".6"/></g><g class="v-rasatura"><g class="montante an">${rw(0, 0, L, H, 's m-grezzo')}</g></g><g class="v-civile">${guide()}</g>` + strati(250) + battiscopa('battiscopa', 1300);
    const D = mattoni + `<g class="s-vec an">${rw(0, 0, L, H, 's m-vmuro')}${buchi([[2.4, 3.6, 2.4, 1.2], [7.2, .8, 1.6, .8]])}<ellipse class="macchia" cx="6" cy="1.6" rx="1.6" ry=".8"/><path class="crepa" d="M5.4 .3l-.25.7.3.5-.3.6.2.7"${NS}/></g><g class="v-rasatura"><g class="montante an">${rw(0, 0, L, H, 's m-grezzo')}</g></g><g class="v-civile">${guide()}</g>` + strati(0) + battiscopa('battiscopa', 1300);
    const P0 = rp(0, 0, L, L, 's m-massetto') + `<g class="telo an">${rp(0, 0, L, L, 's m-telo-cantiere')}<path class="piega" d="M1 2.5l3 1 2.5-.8 3.2 1.2M.5 6.5l2.6.8 3-.6 3.6 1"${NS}/></g><g class="s-nuovo an"${st({ d: '1100ms' })}>${rp(0, 0, L, L, 's m-legno-fisso')}${grigliaP(0, 0, L, L, 0, 10 / 11, 'fuga-legno')}</g>`;
    // trabattello, secchio e frattazzo durante il lavoro
    const trab = `<g class="ponteggio an">${[[2.6, 2.0], [5.0, 2.0], [2.6, 3.6], [5.0, 3.6]].map(([x, y]) => linea([[x, y, 0], [x, y, 4.2]], 'tubo-pont')).join('')}${cubo(2.5, 1.9, 2.6, 2.6, 1.8, .14, 'm-tavola')}${linea([[2.6, 3.6, 3.6], [5.0, 3.6, 3.6], [5.0, 2.0, 3.6]], 'tubo-pont')}${linea([[2.6, 3.6, 0], [5.0, 3.6, 2.6]], 'tubo-pont tubo-pont--sottile')}${cubo(7.0, 5.6, 0, .9, .9, .9, 'm-secchio')}${poli([[7.1, 5.7, .91], [7.8, 5.7, .91], [7.8, 6.4, .91], [7.1, 6.4, .91]], 's m-rasa')}</g>`;
    const N = trab + og(pendente(6.7, 5.3, 4.4, 'm-lampada'), 1400, 0, -14) + og(cubo(1.2, 5.4, 0, 1.1, 2.8, .7, 'm-mob'), 1500, -14, 8);
    const E = `<circle cx="${P(6.7, 5.3, 4.4)[0]}" cy="${P(6.7, 5.3, 4.4)[1] + 6}" r="30" fill="url(#lu${u})"/>` + pozza(u, 6.7, 5.3, 3.6, 3.6, .9) + alone(u, MY(0), 5.5, 4.2, 4.5, 2.8, .6) + alone(u, MX(0), 5.5, 4.2, 4.5, 2.8, .5);
    // fuori
    const o = { x0: 1.3, x1: 8.3, y0: 1.2, y1: 7.0, h: 4.9 };
    const t = faldeDi(Object.assign({ colmo: 6.6, sporto: .5 }, o));
    const f = facciate(u, o, { grezzo: 'm-mattone', griglia: true, piani: 2 });
    const fuori = suolo('m-prato', `${rp(4.1, 7, 1.5, 3, 's m-lastra')}${rp(0, 7, L, .5, 's m-lastra')}`) + ombraCasa(o.x0, o.x1, o.y0, o.y1) + seraTerra() + f.svg + seraMuri(o) + `<g class="s-luce an">${f.luci}</g>` + poli(t.timpano, 's fx m-fac') + tettoFinito(t, 'm-coppo', 7) + [0, 1, 2, 3, 4, 5, 6].map(i => coppi(t, i / 7, (i + 1) / 7)).join('') + seraTetto(t) +
      `<g class="ponteggio an">${cubo(6.6, 8.6, 0, .9, .9, .9, 'm-secchio')}${cubo(2.0, 8.5, 0, 1.4, 1.0, .5, 'm-sacco')}${cubo(2.15, 8.6, .5, 1.1, .8, .4, 'm-sacco')}</g>` + alberello(9.2, 8.6, 1000) + unitaEsterna(2.6, o.x1) + stelle();
    return { S, D, P: P0, I: '', V: '', N, X: condizionatore(4.2) + stelle(), E, rx: 0, ry: 0, doppia: fuori };
  };

  /* ---------- Una scena completa (SVG) ---------- */
  let conta = 0;
  function defs(u) {
    return `<defs>
      <radialGradient id="lu${u}"><stop offset="0" stop-color="#FFE7BD" stop-opacity=".95"/><stop offset=".42" stop-color="#FFD08F" stop-opacity=".42"/><stop offset="1" stop-color="#FFC27A" stop-opacity="0"/></radialGradient>
      <linearGradient id="lv${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3B2" stop-opacity=".75"/><stop offset="1" stop-color="#FFD59A" stop-opacity="0"/></linearGradient>
      <linearGradient id="ci${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93AEBE"/><stop offset="1" stop-color="#E4DED1"/></linearGradient>
      <linearGradient id="ve${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>
      <pattern id="sc${u}" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#7E6649"/><rect x="1" y="1" width="1" height="1" fill="#7E6649"/></pattern>
    </defs>`;
  }
  function svg(id, classi) {
    const u = ++conta;
    const s = SCENE[id](u);
    const vecchi = s.vecchiSpeciali ? s.V : (s.V ? `<g class="s-ogg-vec an"${st({ rx: (s.rx || 0) + 'px', ry: (s.ry || 0) + 'px' })}>${s.V}</g>` : '');
    const testa = `<svg class="sc sc--${id} ${classi || ''}" viewBox="-190 -168 380 380" aria-hidden="true" focusable="false">${defs(u)}`;
    if (s.fuori) return `${testa}${s.fuori}${polvere()}</svg>`;
    const stanza = `${guscio()}
      <g transform="${MX(0)}">${s.S}<rect class="ombra-muro" x="0" y="0" width="${L}" height="${H}"/></g>
      <g transform="${MY(0)}">${s.D}</g>
      ${tagli()}
      <g transform="${MZ(0)}">${massetto()}${s.P}</g>
      <g class="s-imp${s.impiantiFissi ? ' s-imp--fisso' : ''}${s.struttura ? ' s-imp--struttura' : ''}">${s.I || ''}</g>
      ${s.tramezzi || ''}
      ${vecchi}
      ${s.N || ''}
      ${s.dopo || ''}
      ${s.X || ''}
      ${sera()}
      <g class="s-luce an">${s.E || ''}</g>`;
    return `${testa}${s.doppia ? `<g class="v-interno">${stanza}</g><g class="v-esterno">${s.doppia}</g>` : stanza}${polvere()}</svg>`;
  }

  /* =======================================================================
     PANNELLO: scena attiva, didascalia, schede delle stanze, tempi
     ======================================================================= */
  const FASI = ['', 'Lo stato di partenza', 'Le stanze scelte', 'Demolizione e impianti', 'Posa e finiture', 'Gli ultimi dettagli', 'I tempi del cantiere', 'Finito, con le luci accese', 'Il tuo progetto, finito'];
  const FASI_ID = { pavimenti: { 3: 'Rimozione del pavimento' }, imbiancatura: { 3: 'Stuccatura e protezioni', 4: 'Pittura' }, elettrico: { 3: 'Tracce e cavi', 4: 'Prese e punti luce' }, idraulico: { 3: 'Tubi nuovi' }, infissi: { 3: 'Rimozione dei vecchi infissi', 4: 'Posa dei nuovi infissi' }, cartongesso: { 3: 'Struttura metallica', 4: 'Lastre e stuccatura' }, intonaci: { 3: 'Pareti pulite e guide', 4: 'Intonaco e finitura' }, facciata: { 3: 'Ponteggio e preparazione', 4: 'Finitura e tinta' }, tetto: { 3: 'Via il vecchio manto', 4: 'Posa delle tegole' }, nuova: { 2: 'Il terreno e le misure', 3: 'Fondazioni e struttura', 7: 'La casa finita' } };

  function classiDi(o, id) {
    const p = o.passo, c = [];
    if (p <= 1) c.push('vuoto');
    if (p === 2) c.push('vecchio');
    if (p >= 3) c.push('demolito', 'impianti');
    if (p >= 4) c.push('posato');
    if (p >= 5) c.push('extra');
    if (p >= 7) c.push('luci');
    c.push('fin-' + (o.finitura || 'medio'));
    (o.extra || []).forEach(x => c.push('x-' + x));
    const v = (o.valori && id && o.valori(id)) || {};
    if (id === 'bagno') c.push(v.tipo === 'vasca' ? 't-vasca' : 't-doccia');
    if (id === 'cucina' && v.impianti !== 'no') c.push('t-imp');
    if (id === 'pavimenti') c.push('t-' + (v.tipo || 'gres'));
    if (id === 'imbiancatura' && v.soffitti !== 'no') c.push('t-soffitti');
    if (id === 'idraulico') { if (v.cucina !== 'no') c.push('t-cucina'); else c.push('t-no-cucina'); if (Number(v.bagni) > 0) c.push('t-bagno'); }
    if (id === 'cartongesso') { c.push('t-' + (v.tipo || 'pareti')); if (v.led === 'si') c.push('t-led'); }
    if (id === 'intonaci') c.push('t-' + (v.tipo || 'civile'), 't-' + (v.dove || 'interno'));
    if (id === 'facciata') c.push('t-' + (v.tipo || 'cappotto'));
    if (id === 'tetto') c.push('t-' + (v.tipo || 'manto'));
    if (id === 'nuova') c.push('t-' + (v.tipo || 'casa'));
    if (id === 'infissi' && Number(v.portefinestre) > 0) c.push('t-pf');
    return c;
  }

  SL.cantiere = function (radice) {
    if (!radice) return null;
    radice.innerHTML = `<div class="cantiere__testa"><p class="cantiere__etichetta">Il tuo cantiere</p><div class="cantiere__schede" data-schede></div></div>
      <div class="cantiere__scena" data-scene></div>
      <div class="cantiere__tempi" data-tempi aria-hidden="true"></div>
      <div class="cantiere__piede"><p class="cantiere__nome" data-nome></p><p class="cantiere__fase" data-fase></p></div>`;
    const box = radice.querySelector('[data-scene]'), schede = radice.querySelector('[data-schede]');
    const nome = radice.querySelector('[data-nome]'), fase = radice.querySelector('[data-fase]'), tempi = radice.querySelector('[data-tempi]');
    const cache = {};
    let attivo = null, ultimo = null, ultimoPasso = 0, scegli = null, extraPrima = [], ultimaVista = null;

    function scena(id) {
      if (!cache[id]) {
        const w = document.createElement('div');
        w.className = 'cantiere__vista';
        w.innerHTML = svg(id, 'subito');
        box.appendChild(w);
        cache[id] = w;
      }
      return cache[id];
    }

    function aggiorna(o) {
      const lavori = o.lavori || [];
      let id = o.attivo && lavori.includes(o.attivo) ? o.attivo : (lavori[0] || null);
      const vista = id || 'facciata';
      const indietro = o.passo < ultimoPasso;
      // scena attiva: dissolvenza tra le stanze
      const w = scena(vista);
      Object.keys(cache).forEach(k => cache[k].classList.toggle('attiva', k === vista));
      const s = w.firstElementChild;
      const prima = s.getAttribute('class');
      const cambiaVista = vista !== ultimaVista;
      const passoPrima = cambiaVista ? 0 : (+s.dataset.passo || 0);
      const nuove = classiDi(o, id);
      const base = `sc sc--${vista}${cambiaVista || s.classList.contains('subito') ? ' subito' : ''}`;
      if (cambiaVista) requestAnimationFrame(() => requestAnimationFrame(() => s.classList.remove('subito')));
      ultimaVista = vista;
      let speciali = '';
      if (passoPrima && passoPrima < 3 && o.passo >= 3) speciali += ' crolla';
      if (passoPrima && passoPrima < 4 && o.passo >= 4) speciali += ' pittura-via';
      const nuoviExtra = (o.extra || []).filter(x => !extraPrima.includes(x));
      if (o.passo >= 5 && nuoviExtra.includes('pulizia')) speciali += ' brilla';
      s.setAttribute('class', `${base} ${nuove.join(' ')}${indietro ? ' veloce' : ''}${speciali}`);
      if (prima !== s.getAttribute('class')) {
        clearTimeout(s._t);
        s._t = setTimeout(() => s.classList.remove('crolla', 'pittura-via', 'brilla', 'veloce'), 2600);
      }
      s.dataset.passo = o.passo;
      extraPrima = (o.extra || []).slice();
      // le altre stanze già costruite seguono lo stesso passo (senza animazioni)
      Object.keys(cache).forEach(k => {
        if (k === vista) return;
        const a = cache[k].firstElementChild;
        a.setAttribute('class', `sc sc--${k} subito ${classiDi(o, k).join(' ')}`);
        a.dataset.passo = o.passo;
      });
      // didascalia
      const NOMI = o.nomi || {};
      nome.textContent = id ? (NOMI[id] || id) : 'La tua casa';
      const fasi = Object.assign({}, FASI, (FASI_ID[id] || {}));
      fase.innerHTML = `<span>${String(o.numero || Math.min(o.passo, 7)).padStart(2, '0')}</span>${o.passo === 4 && o.finituraNome ? `${fasi[4]} · ${o.finituraNome}` : fasi[o.passo] || ''}`;
      // schede delle stanze scelte (dal passo 2)
      if (lavori.length > 1 && o.passo >= 2 && o.passo <= 7) {
        schede.innerHTML = lavori.map(l => `<button type="button" data-scheda="${l}" aria-pressed="${l === id}">${NOMI[l] || l}</button>`).join('');
      } else schede.innerHTML = '';
      radice.classList.toggle('con-schede', !!schede.firstChild);
      // tempi (passo 6)
      radice.classList.toggle('con-tempi', o.passo === 6 && !!o.tempi);
      if (o.passo === 6 && o.tempi) {
        tempi.innerHTML = `<ol class="tempi">
          <li><span class="tempi__punto"></span><b>Sopralluogo</b><small>entro pochi giorni</small></li>
          <li><span class="tempi__punto"></span><b>Inizio lavori</b><small>${o.tempi.inizio}</small></li>
          <li><span class="tempi__punto"></span><b>Consegna</b><small>${o.tempi.durata ? 'dopo ' + o.tempi.durata : 'da definire'}</small></li>
        </ol><span class="tempi__linea"></span>`;
      }
      attivo = id; ultimo = o; ultimoPasso = o.passo;
    }

    schede.addEventListener('click', e => {
      const b = e.target.closest('[data-scheda]');
      if (!b || !ultimo) return;
      if (scegli) scegli(b.dataset.scheda);
      aggiorna(Object.assign({}, ultimo, { attivo: b.dataset.scheda }));
    });

    return {
      aggiorna,
      alScegliere(f) { scegli = f; },
      attivo: () => attivo
    };
  };

  /* Galleria finale: tutte le stanze scelte, finite e con le luci accese */
  SL.cantiereGalleria = function (o) {
    return (o.lavori || []).map(id => `<figure class="galleria-stanza"><div class="galleria-stanza__scena">${svg(id, 'subito ' + classiDi(Object.assign({}, o, { passo: 7 }), id).join(' '))}</div><figcaption>${(o.nomi || {})[id] || id}</figcaption></figure>`).join('');
  };

  /* Per le prove: una scena qualsiasi in un passo qualsiasi */
  SL.cantiereSvg = (id, classi) => svg(id, classi);
})();
