/* =========================================================================
   "Come lavoriamo": la casa in CSS 3D che ruota (72° a passo) e si ristruttura.
   - Pareti, tetto a due falde, finestre, porta: elementi HTML/SVG veri, niente WebGL.
   - Lo scorrimento resta quello del telefono: qui si LEGGE solo la posizione
     e si aggiorna la scena in requestAnimationFrame (solo transform e opacity).
   - Con "riduci movimento" la sezione resta com'è nell'HTML: 5 immagini fisse.
   - ?casa=1…5 mostra la casa ferma in quello stato (serve per le immagini fisse).
   ========================================================================= */
(function () {
  'use strict';
  const C = window.CONFIG;
  const sez = document.querySelector('[data-metodo]');
  if (!sez) return;
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const due = n => String(n).padStart(2, '0');

  /* ---------- I 5 passi dal config (anche per la versione fissa) ---------- */
  const lista = sez.querySelector('[data-passi]');
  if (lista && C && C.passi) {
    lista.innerHTML = C.passi.map((p, i) => `<li class="metodo-passo" data-passo="${i + 1}">
      <figure class="metodo-passo__foto"><img src="assets/img/casa/stato-${i + 1}-640.webp" srcset="assets/img/casa/stato-${i + 1}-640.webp 640w, assets/img/casa/stato-${i + 1}-1280.webp 1280w" sizes="(min-width: 1024px) 18vw, (min-width: 640px) 44vw, 78vw" width="640" height="640" alt="La casa nel passo ${i + 1}: ${esc(p.titolo)}" loading="lazy"></figure>
      <p class="metodo-passo__num" aria-hidden="true">${due(i + 1)}</p>
      <h3><span class="vh">Passo ${i + 1}: </span>${esc(p.titolo)}</h3>
      <p class="metodo-passo__testo">${esc(p.testo)}</p>
    </li>`).join('');
  }

  const parametri = new URLSearchParams(location.search);
  const fermo = Math.min(5, Math.max(0, parseInt(parametri.get('casa'), 10) || 0));
  const ridotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ok3d = window.CSS && CSS.supports && CSS.supports('transform-style', 'preserve-3d');
  if (!ok3d || (ridotto && !fermo)) return;

  /* ---------- Disegni (SVG) ---------- */
  const IMG = 'assets/img/materiali/';
  const r = (x, y, w, h, f, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${extra || ''}/>`;
  const rp = (x, y, w, h) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;

  const DEFS = `<svg class="casa-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0"><defs>
    <pattern id="sl-mattoni" width="20" height="8" patternUnits="userSpaceOnUse"><rect width="20" height="8" fill="#B8A58A"/><path d="M.5 .5h9v3h-9zM10.5 .5h9v3h-9zM-4.5 4.5h9v3h-9zM5.5 4.5h9v3h-9zM15.5 4.5h9v3h-9z" fill="#94583F"/></pattern>
    <linearGradient id="sl-vetro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#55666E"/><stop offset=".55" stop-color="#2E3A41"/><stop offset="1" stop-color="#3E4C54"/></linearGradient>
    <linearGradient id="sl-caldo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE8BE"/><stop offset="1" stop-color="#EFB062"/></linearGradient>
    <radialGradient id="sl-alone"><stop offset="0" stop-color="#FFD597" stop-opacity=".62"/><stop offset="1" stop-color="#FFD597" stop-opacity="0"/></radialGradient>
    <radialGradient id="sl-ombra-terra"><stop offset="0" stop-color="#241C14" stop-opacity=".55"/><stop offset=".65" stop-color="#241C14" stop-opacity=".2"/><stop offset="1" stop-color="#241C14" stop-opacity="0"/></radialGradient>
    <pattern id="sl-prato" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#5E7C46"/><rect width="12" height="24" fill="#67874D"/></pattern>
    <linearGradient id="sl-acqua" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8CC7D0"/><stop offset="1" stop-color="#3D8496"/></linearGradient>
    <linearGradient id="sl-cipresso" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#263A22"/><stop offset=".42" stop-color="#4B6B3C"/><stop offset="1" stop-color="#22341F"/></linearGradient>
  </defs></svg>`;

  // finestra vecchia con le persiane (una può essere storta)
  function finestraVecchia(cx, top, storta) {
    const w = 42, h = 58, x = cx - w / 2;
    let s = r(x, top, w, h, '#2E2924') + r(x + 3, top + 3, w - 6, h - 6, '#58615F', ' opacity=".85"');
    s += `<path d="M${cx} ${top}V${top + h}M${x} ${top + 20}H${x + w}" stroke="#CBC1AE" stroke-width="2.2"/>`;
    s += `<rect x="${x + 1.1}" y="${top + 1.1}" width="${w - 2.2}" height="${h - 2.2}" fill="none" stroke="#CBC1AE" stroke-width="2.2"/>`;
    const persiana = (px, rot, cx0) => {
      let d = '';
      for (let y = top + 5; y < top + h - 2; y += 5) d += `M${px + 2} ${y}H${px + 17}`;
      return `<g${rot ? ` transform="rotate(${rot} ${cx0} ${top + 3})"` : ''}>${r(px, top, 19, h, '#6C7861')}<path d="${d}" stroke="#545F4B" stroke-width="1.3"/></g>`;
    };
    s += persiana(x - 19, storta ? 8 : 0, x) + persiana(x + w, 0, 0);
    s += r(x - 4, top + h, w + 8, 4, '#887966');
    s += `<path d="M${x + 3} ${top + h + 4}h${w - 6}l-5 26h${-(w - 16)}z" fill="#6E5F4C" opacity=".32"/>`;
    return s;
  }
  // vano nuovo con la cornice in pietra
  const vano = (cx, top, w, h, sill) => r(cx - w / 2 - 5, top - 5, w + 10, h + (sill ? 5 : 10), '#DDD2BF') + r(cx - w / 2, top, w, h, '#2A2622') + (sill ? r(cx - w / 2 - 8, top + h, w + 16, 5, '#D2C4AD') : '');
  // serramento nuovo (bronzo scuro, vetro che riflette)
  function serramento(cx, top, w, h, ante) {
    const x = cx - w / 2;
    let s = r(x, top, w, h, '#3A3129') + r(x + 3, top + 3, w - 6, h - 6, 'url(#sl-vetro)');
    let d = '';
    for (let k = 1; k < ante; k++) d += `M${x + (w * k) / ante} ${top}V${top + h}`;
    if (d) s += `<path d="${d}" stroke="#3A3129" stroke-width="2.6"/>`;
    s += `<path d="M${x + 6} ${top + h - 8}L${x + w * .55} ${top + 6}H${x + w * .78}L${x + 14} ${top + h - 8}z" fill="#fff" opacity=".1"/>`;
    return s;
  }
  // luce calda dentro il vetro + alone
  function luce(cx, top, w, h, ante) {
    const x = cx - w / 2;
    let s = `<ellipse cx="${cx}" cy="${top + h * .55}" rx="${w * 1.05}" ry="${h * .78}" fill="url(#sl-alone)"/>` + r(x + 3, top + 3, w - 6, h - 6, 'url(#sl-caldo)');
    let d = '';
    for (let k = 1; k < ante; k++) d += `M${x + (w * k) / ante} ${top}V${top + h}`;
    s += `<rect x="${x + 1.5}" y="${top + 1.5}" width="${w - 3}" height="${h - 3}" fill="none" stroke="#3A3129" stroke-width="3"/>`;
    if (d) s += `<path d="${d}" stroke="#3A3129" stroke-width="2.6"/>`;
    return s;
  }
  const crepe = d => `<path d="${d}" fill="none" stroke="#463B30" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>`;
  const scrostato = d => `<path d="${d}" fill="url(#sl-mattoni)" stroke="#CBBCA2" stroke-width="1.3"/>`;
  const svg = (w, h, dentro) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${dentro}</svg>`;

  /* --- facciata principale (340 × 210) e retro --- */
  function parete(tipo) {
    const W = 340, H = 210, retro = tipo === 'retro';
    const su = [62, 170, 278];
    // VECCHIA
    let v = `<ellipse cx="70" cy="62" rx="92" ry="48" fill="#8D7C65" opacity=".3"/><ellipse cx="262" cy="150" rx="112" ry="40" fill="#B6A68C" opacity=".32"/>`;
    v += `<path d="M0 166c30 6 52-5 82 1s48 9 80 1 62-7 92 2 48 2 86-5V210H0z" fill="#776855" opacity=".55"/>`;
    v += r(0, 104, W, 6, '#B1A087') + r(0, 109, W, 1.5, '#6B5D4B', ' opacity=".5"') + r(0, 196, W, 14, '#746755');
    v += scrostato('M108 134l16-6 13 7 2 15-12 10-17-4z') + scrostato('M203 120l15 3 9 11-6 13-15-2-6-12z') + scrostato('M0 8l14-4 9 9-2 14-12 6-9-3z');
    su.forEach((cx, i) => { v += finestraVecchia(cx, 28, !retro && i === 2); });
    v += finestraVecchia(62, 128, retro) + finestraVecchia(278, 128, false);
    if (retro) {
      v += r(150, 122, 40, 88, '#55432F') + `<path d="M158 124V208M166 124V208M174 124V208M182 124V208" stroke="#43342A" stroke-width="1.2"/>` + r(150, 122, 40, 88, 'none', ' stroke="#3B2D22" stroke-width="2"');
    } else {
      v += r(146, 116, 48, 94, '#59453A') + `<path d="M154 118V208M162 118V208M170 118V208M178 118V208M186 118V208" stroke="#45352B" stroke-width="1.2"/>` + r(146, 116, 48, 94, 'none', ' stroke="#3C2E24" stroke-width="2"') + `<circle cx="186" cy="166" r="2.2" fill="#A38D66"/>`;
    }
    v += crepe('M212 26l4-7-3-6 5-8-2-5M195 115l7-6-2-6 8-7 1-6M30 98l-6 8 3 6-5 9M320 150l-7 6 2 8-6 9M120 4l3 8-4 6 5 9');
    v += r(3, 0, 5, H, '#77736C') + r(2, 62, 7, 3, '#5D5A55') + r(2, 150, 7, 3, '#5D5A55');
    // NUOVA
    let n = r(0, 0, W, 9, '#E3D9C8') + r(0, 9, W, 1.2, '#000', ' opacity=".09"');
    n += r(0, 102, W, 8, '#E4DACA') + r(0, 102, W, 1, '#fff', ' opacity=".7"') + r(0, 109, W, 1.4, '#000', ' opacity=".09"');
    su.forEach(cx => { n += vano(cx, 18, 54, 76, true); });
    let s = '';
    su.forEach(cx => { s += serramento(cx, 18, 54, 76, 2); });
    let l = '';
    su.forEach(cx => { l += luce(cx, 18, 54, 76, 2); });
    if (retro) {
      n += vano(170, 116, 180, 94, false);
      s += serramento(170, 116, 180, 94, 4);
      l += luce(170, 116, 180, 94, 4);
    } else {
      n += vano(62, 120, 58, 90, false) + vano(278, 120, 58, 90, false) + vano(170, 112, 60, 98, false);
      s += serramento(62, 120, 58, 90, 2) + serramento(278, 120, 58, 90, 2);
      l += luce(62, 120, 58, 90, 2) + luce(278, 120, 58, 90, 2);
      // applique in ottone accanto alla porta
      s += r(127, 128, 5, 12, '#B08D57') + r(208, 128, 5, 12, '#B08D57');
      l += `<circle cx="129.5" cy="134" r="16" fill="url(#sl-alone)"/><circle cx="210.5" cy="134" r="16" fill="url(#sl-alone)"/>` + r(127, 128, 5, 12, '#FFE3AE') + r(208, 128, 5, 12, '#FFE3AE');
      // fessura di luce sotto e intorno alla porta
      l += r(140, 112, 60, 3, '#FFDCA0', ' opacity=".7"');
    }
    n += `<g class="serramenti">${s}</g>` + r(3, 0, 5, H, '#A8774B') + r(2, 62, 7, 3, '#8A5F3A') + r(2, 150, 7, 3, '#8A5F3A');
    // PROGETTO (linee sottili che si disegnano)
    let d = rp(.5, .5, W - 1, H - 1) + 'M0 102H340M0 110H340M0 196H340';
    su.forEach(cx => { d += rp(cx - 27, 18, 54, 76) + `M${cx} 4V100`; });
    d += retro ? rp(80, 116, 180, 94) : rp(33, 120, 58, 90) + rp(249, 120, 58, 90) + rp(140, 112, 60, 98) + 'M170 104V210';
    d += 'M8 4h40M8 1v6M48 1v6';
    const porta = retro ? '' : `<div class="porta-nuova serramenti" style="left:140px;top:112px;width:60px;height:98px"><img src="${IMG}rovere-640.webp" alt="" width="60" height="98"><i></i></div>`;
    return {
      vecchio: svg(W, H, v),
      nuovo: `<img class="zoccolo" src="${IMG}pietra-640.webp" alt="" width="340" height="16">${svg(W, H, n)}${porta}`,
      luci: svg(W, H, l),
      progetto: svg(W, H, `<path pathLength="1" d="${d}"/>`)
    };
  }

  /* --- fianchi con il timpano (220 × 302: muro da y=92) --- */
  function fianco() {
    const W = 220, H = 302;
    let v = `<ellipse cx="110" cy="150" rx="120" ry="60" fill="#8B7A63" opacity=".28"/><path d="M0 256c26 5 50-6 80 0s46 8 76 0 44-3 64 2V302H0z" fill="#746653" opacity=".55"/>`;
    v += r(0, 196, W, 6, '#AB9A81') + r(0, 288, W, 14, '#716453');
    v += scrostato('M40 104l20-5 14 9 1 16-14 10-19-4z') + scrostato('M150 236l16-4 10 10-3 15-14 4-11-10z') + scrostato('M96 18l14 6 4 12-10 8-12-6z');
    v += finestraVecchia(110, 124, false) + finestraVecchia(110, 222, true);
    v += r(103, 50, 14, 14, '#2E2924') + `<path d="M103 54h14M103 58h14M103 62h14" stroke="#7E705C" stroke-width="1.2"/>`;
    v += crepe('M64 96l4 9-3 7 5 10-2 7M170 132l-6 8 4 6-5 9M20 210l6 7-2 6 6 8M150 20l-5 9 3 7');
    let n = `<path d="M0 92L110 0L220 92" fill="none" stroke="#E2D8C6" stroke-width="10"/>` + r(0, 92, W, 9, '#E3D9C8') + r(0, 101, W, 1.2, '#000', ' opacity=".09"');
    n += r(0, 195, W, 8, '#E4DACA') + r(0, 195, W, 1, '#fff', ' opacity=".7"');
    n += `<circle cx="110" cy="54" r="21" fill="#DDD2BF"/><circle cx="110" cy="54" r="15.5" fill="#2A2622"/>`;
    n += vano(110, 114, 54, 76, true) + vano(110, 212, 58, 90, false);
    const s = `<circle cx="110" cy="54" r="15.5" fill="#3A3129"/><circle cx="110" cy="54" r="12.5" fill="url(#sl-vetro)"/><path d="M97.5 54h25M110 41.5v25" stroke="#3A3129" stroke-width="2"/>` + serramento(110, 114, 54, 76, 2) + serramento(110, 212, 58, 90, 2);
    const l = `<circle cx="110" cy="54" r="30" fill="url(#sl-alone)"/><circle cx="110" cy="54" r="12.5" fill="url(#sl-caldo)"/><path d="M97.5 54h25M110 41.5v25" stroke="#3A3129" stroke-width="2"/>` + luce(110, 114, 54, 76, 2) + luce(110, 212, 58, 90, 2);
    n += `<g class="serramenti">${s}</g>` + r(212, 92, 5, 210, '#A8774B');
    const d = 'M0 92L110 0L220 92M0 92H220V301.5H.5V92M0 195H220M0 203H220M0 288H220' + rp(83, 114, 54, 76) + rp(81, 212, 58, 90) + 'M110 8V300M95 54a15 15 0 1 0 30 0a15 15 0 1 0-30 0';
    return {
      vecchio: svg(W, H, v),
      nuovo: `<img class="zoccolo" src="${IMG}pietra-640.webp" alt="" width="220" height="16">${svg(W, H, n)}`,
      luci: svg(W, H, l),
      progetto: svg(W, H, `<path pathLength="1" d="${d}"/>`)
    };
  }

  /* --- falde del tetto (372 × 168: il colmo in alto) --- */
  function falda(lucernari) {
    const W = 372, H = 168;
    const v = `<ellipse cx="86" cy="128" rx="46" ry="14" fill="#4B5133" opacity=".5"/><ellipse cx="292" cy="40" rx="30" ry="10" fill="#4B5133" opacity=".42"/><ellipse cx="200" cy="96" rx="64" ry="18" fill="#6F4F3E" opacity=".4"/>` + r(232, 62, 12, 16, '#2B2018', ' opacity=".85"') + r(140, 30, 12, 14, '#2B2018', ' opacity=".8"') + r(60, 74, 13, 15, '#2B2018', ' opacity=".75"') + r(0, 0, W, 6, '#6E5242');
    let n = r(0, 0, W, 7, '#8C4C35') + r(0, 7, W, 1.5, '#000', ' opacity=".15"') + `<rect width="${W}" height="${H}" fill="#fff" opacity=".04"/>`;
    let l = '';
    if (lucernari) {
      [120, 252].forEach(cx => {
        n += r(cx - 24, 48, 48, 62, '#3A3129') + r(cx - 21, 51, 42, 56, 'url(#sl-vetro)');
        l += `<ellipse cx="${cx}" cy="79" rx="44" ry="50" fill="url(#sl-alone)"/>` + r(cx - 21, 51, 42, 56, 'url(#sl-caldo)', ' opacity=".9"');
      });
    }
    const d = rp(.5, .5, W - 1, H - 1) + 'M16 0V168M356 0V168M0 145H372' + (lucernari ? rp(96, 48, 48, 62) + rp(228, 48, 48, 62) : '');
    return { vecchio: svg(W, H, v), nuovo: svg(W, H, n), luci: svg(W, H, l), progetto: svg(W, H, `<path pathLength="1" d="${d}"/>`) };
  }

  /* --- ponteggio (tubi, tavole, diagonali, telo) --- */
  function ponteggio(W, H) {
    let d = '', tav = '', diag = '';
    const xs = [];
    for (let x = 6; x <= W - 4; x += 63) xs.push(x);
    if (W - 6 - xs[xs.length - 1] > 12) xs.push(W - 6);
    xs.forEach(x => { d += `M${x} 0V${H}`; });
    [H - 2, H - 72, H - 142, H - 212].forEach(y => {
      d += `M0 ${y}H${W}`;
      tav += r(0, y + 1, W, 5, '#A07C53') + r(0, y + 6, W, 1, '#6B5236', ' opacity=".6"');
    });
    for (let i = 0; i < xs.length - 1; i += 2) diag += `M${xs[i]} ${H - 2}L${xs[i + 1]} ${H - 72}M${xs[i]} ${H - 142}L${xs[i + 1]} ${H - 212}`;
    for (let i = 1; i < xs.length - 1; i += 2) diag += `M${xs[i]} ${H - 72}L${xs[i + 1]} ${H - 142}`;
    const telo = r(0, H - 220, W * .55, 68, '#7E978A', ' opacity=".42"');
    const scala = `<path d="M${xs[1] + 18} ${H - 2}V${H - 72}M${xs[1] + 32} ${H - 2}V${H - 72}M${xs[1] + 18} ${H - 14}h14M${xs[1] + 18} ${H - 28}h14M${xs[1] + 18} ${H - 42}h14M${xs[1] + 18} ${H - 56}h14" stroke="#B7BDC2" stroke-width="1.4"/>`;
    return svg(W, H, `${telo}<path d="${diag}" stroke="#8E959B" stroke-width="1.5"/><path d="${d}" stroke="#A9B0B6" stroke-width="2.2"/>${tav}${scala}`);
  }

  /* --- basamento: terra vecchia, prato e piscina, luci, misure, progetto --- */
  function terra() {
    const T = 580;
    const vecchia = `<ellipse cx="190" cy="460" rx="70" ry="30" fill="#8F826C" opacity=".55"/><ellipse cx="420" cy="120" rx="80" ry="34" fill="#8F826C" opacity=".5"/><ellipse cx="480" cy="330" rx="40" ry="60" fill="#9A8C75" opacity=".45"/><ellipse cx="100" cy="250" rx="36" ry="64" fill="#8F826C" opacity=".4"/>` + r(380, 452, 26, 14, '#7B6F5D', ' transform="rotate(18 393 459)"') + r(150, 96, 30, 12, '#7B6F5D', ' transform="rotate(-12 165 102)"');
    let verde = `<path fill-rule="evenodd" fill="url(#sl-prato)" d="M290 22a268 268 0 1 1 0 536a268 268 0 1 1 0-536ZM96 150H484V436H96Z"/>`;
    verde += r(170, 60, 240, 72, '#E9DFCF') + r(178, 68, 224, 56, 'url(#sl-acqua)') + `<path d="M184 82h60M250 100h70M200 112h40" stroke="#fff" stroke-width="1.2" opacity=".35"/>`;
    for (let y = 446; y <= 540; y += 26) verde += r(268, y, 44, 16, '#E6DCCB', ' stroke="#BEB19B" stroke-width="1"');
    const luci = `<ellipse cx="290" cy="436" rx="70" ry="34" fill="url(#sl-alone)"/><ellipse cx="182" cy="430" rx="50" ry="26" fill="url(#sl-alone)"/><ellipse cx="398" cy="430" rx="50" ry="26" fill="url(#sl-alone)"/><ellipse cx="290" cy="160" rx="110" ry="34" fill="url(#sl-alone)"/><ellipse cx="290" cy="96" rx="140" ry="50" fill="#9FE3F0" opacity=".18"/>`;
    let griglia = '';
    for (let k = 29; k < T; k += 29) griglia += `M${k} 0V${T}M0 ${k}H${T}`;
    const progetto = `<path d="${griglia}" stroke="#D3E2EE" stroke-width=".6" opacity=".55"/><path d="${rp(120, 180, 340, 220)}" fill="none" stroke="#D3E2EE" stroke-width="1.2" stroke-dasharray="6 5"/>`;
    const misure = `<g class="misura" stroke="#5A4527"><path pathLength="1" d="M120 446H460M120 437V455M460 437V455M114 452l12-12M454 452l12-12"/><path pathLength="1" d="M506 180V400M497 180H515M497 400H515M500 186l12-12M500 406l12-12"/>
      <text x="290" y="436" text-anchor="middle" fill="#3E2F1B" stroke="none">12,40 m</text><text x="0" y="0" transform="translate(526 290) rotate(90)" text-anchor="middle" fill="#3E2F1B" stroke="none">8,60 m</text></g>`;
    return `<img src="${IMG}pietra-640.webp" alt="" width="580" height="580">
      <svg class="terra__strato" viewBox="0 0 ${T} ${T}" aria-hidden="true"><ellipse cx="290" cy="300" rx="236" ry="176" fill="url(#sl-ombra-terra)"/></svg>
      <svg class="terra__strato terra__vecchia" viewBox="0 0 ${T} ${T}" aria-hidden="true">${vecchia}</svg>
      <svg class="terra__strato terra__verde" viewBox="0 0 ${T} ${T}" aria-hidden="true">${verde}</svg>
      <svg class="terra__strato terra__luci" viewBox="0 0 ${T} ${T}" aria-hidden="true">${luci}</svg>
      <svg class="terra__strato terra__progetto" viewBox="0 0 ${T} ${T}" aria-hidden="true">${progetto}</svg>
      <svg class="terra__strato" viewBox="0 0 ${T} ${T}" aria-hidden="true">${misure}</svg>`;
  }

  /* --- siepi di bosso (scatole 3D) e cipressi (sempre rivolti verso chi guarda) --- */
  function siepe(x, z, L, P, A) {
    const f = (cls, w, h, t) => `<div class="f ${cls}" style="width:${w}px;height:${h}px;transform:${t}"></div>`;
    return `<div class="siepe" style="transform:translate3d(${x}px,0,${z}px)"><div class="siepe__cresci">
      ${f('f--cima', L, P, `translate3d(${-L / 2}px,${-A}px,${-P / 2}px) rotateX(90deg)`)}
      ${f('', L, A, `translate3d(${-L / 2}px,${-A}px,${P / 2}px)`)}
      ${f('', L, A, `translate3d(${L / 2}px,${-A}px,${-P / 2}px) rotateY(180deg)`)}
      ${f('', P, A, `translate3d(${L / 2}px,${-A}px,${P / 2}px) rotateY(90deg)`)}
      ${f('', P, A, `translate3d(${-L / 2}px,${-A}px,${-P / 2}px) rotateY(-90deg)`)}
    </div></div>`;
  }
  const CIPRESSO = `<svg viewBox="0 0 52 176" aria-hidden="true"><rect x="23" y="160" width="6" height="16" fill="#5A4632"/><path d="M26 0C34 28 46 68 45 116C44 146 37 164 26 170C15 164 8 146 7 116C6 68 18 28 26 0Z" fill="url(#sl-cipresso)"/><path d="M26 14C30 40 36 70 35 110M20 40C18 70 17 100 19 140M31 60C34 90 34 120 31 150" fill="none" stroke="#6E8F58" stroke-width="1.2" opacity=".55"/></svg>`;
  const cipresso = (x, z, sc, rit) => `<div class="cipresso" style="transform:translate3d(${x}px,0,${z}px) scale3d(${sc},${sc},${sc})"><div class="cipresso__ruota"><div class="cipresso__forma" style="transition-delay:${rit}s">${CIPRESSO}</div></div></div>`;

  /* --- misura dell'altezza (pannello verticale accanto allo spigolo) --- */
  const ALTEZZA = `<svg viewBox="0 0 74 230" aria-hidden="true"><g class="misura" stroke="#C9A76E"><path pathLength="1" d="M18 10V220M9 10H27M9 220H27M12 16l12-12M12 226l12-12"/><text x="0" y="0" transform="translate(40 115) rotate(-90)" text-anchor="middle" fill="#E4CFA4" stroke="none">7,20 m</text></g></svg>`;

  /* --- documenti delle pratiche --- */
  const FOGLIO = `<svg viewBox="0 0 120 160" aria-hidden="true">${r(0, 0, 64, 5, '#1D1C1A')}${r(0, 12, 92, 2.4, '#CFC6B8')}${r(0, 18, 80, 2.4, '#CFC6B8')}${r(0, 24, 86, 2.4, '#CFC6B8')}<path d="M4 40h64v44H4zM4 62h30M34 40v44M50 62v22" fill="none" stroke="#6F665A" stroke-width="1"/>${r(0, 96, 92, 2.4, '#CFC6B8')}${r(0, 102, 70, 2.4, '#CFC6B8')}${r(0, 108, 84, 2.4, '#CFC6B8')}<path d="M2 140c8-8 12 6 20-2s10 4 18-3" fill="none" stroke="#1D1C1A" stroke-width="1"/></svg>`;
  const TIMBRO = `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#8E2F2A"><circle cx="50" cy="50" r="46" stroke-width="3"/><circle cx="50" cy="50" r="37" stroke-width="1.2"/></g><text x="50" y="47" text-anchor="middle" font-family="Jost, sans-serif" font-size="13" font-weight="600" letter-spacing="1.5" fill="#8E2F2A">APPROVATO</text><text x="50" y="62" text-anchor="middle" font-family="Jost, sans-serif" font-size="8" letter-spacing="2" fill="#8E2F2A">COMUNE</text></svg>`;

  /* ---------- Costruzione della scena ---------- */
  const strati = (o, cls, extra) => `<div class="f ${cls}">
      <div class="f__strato f__vecchio">${o.vecchio}</div>
      <div class="f__strato f__nuovo">${o.nuovo}</div>
      <i class="f__ombra"></i>
      <div class="f__strato f__luci">${o.luci}</div>
      <div class="f__strato f__progetto">${o.progetto}</div>${extra || ''}
    </div>`;
  const fronte = parete('fronte'), retro = parete('retro'), lato = fianco();
  const faldaA = falda(false), faldaB = falda(true);
  const modello = `
    <div class="terra terra--sotto"></div>
    <div class="terra terra--sopra">${terra()}</div>
    <div class="casa__gruppo">
      ${strati(fronte, 'f--parete f--fronte')}
      ${strati(retro, 'f--parete f--retro')}
      ${strati(lato, 'f--parete f--destra')}
      ${strati(lato, 'f--parete f--sinistra')}
      ${strati(faldaA, 'f--tetto f--tetto-a')}
      ${strati(faldaB, 'f--tetto f--tetto-b')}
      <div class="f f--gronda f--gronda-a"><div class="f__strato f__vecchio"></div><div class="f__strato f__nuovo"></div></div>
      <div class="f f--gronda f--gronda-b"><div class="f__strato f__vecchio"></div><div class="f__strato f__nuovo"></div></div>
      <div class="f f--misura">${ALTEZZA}</div>
      <div class="f f--pont f--pont-fronte">${ponteggio(384, 232)}</div>
      <div class="f f--pont f--pont-retro">${ponteggio(384, 232)}</div>
      <div class="f f--pont f--pont-destra">${ponteggio(264, 232)}</div>
      <div class="f f--pont f--pont-sinistra">${ponteggio(264, 232)}</div>
    </div>
    ${siepe(-102, 172, 112, 24, 26)}${siepe(102, 172, 112, 24, 26)}${siepe(-222, 10, 24, 150, 24)}${siepe(222, 10, 24, 150, 24)}
    ${cipresso(-206, -176, 1, 0)}${cipresso(206, -176, .86, .14)}${cipresso(-238, 118, .78, .28)}`;

  const palcoEl = sez.querySelector('[data-metodo-palco]');
  const pista = sez.querySelector('[data-metodo-pista]');
  const palco = document.createElement('div');
  palco.className = 'casa-palco';
  palco.setAttribute('aria-hidden', 'true');
  palco.innerHTML = `${DEFS}<div class="casa-palco__calda"></div>
    <div class="casa"><div class="casa__inclina"><div class="casa__rotore">${modello}</div></div></div>
    <div class="casa-doc"><div class="casa-doc__foglio">${FOGLIO}</div><div class="casa-doc__foglio">${FOGLIO}<div class="casa-doc__timbro">${TIMBRO}</div></div></div>`;
  palcoEl.insertBefore(palco, palcoEl.firstChild);
  sez.classList.add('metodo--3d');

  const casa = palco.querySelector('.casa');
  const rotore = palco.querySelector('.casa__rotore');
  const ruote = $$('.cipresso__ruota', palco);
  const passi = $$('.metodo-passo', sez);
  const barra = sez.querySelector('[data-metodo-barra]');
  const conta = sez.querySelector('[data-metodo-conta]');

  // ombre: normale di ogni faccia (prima della rotazione) e luce dall'alto a sinistra
  const LUCE = (() => { const v = [-.45, -.75, .48], m = Math.hypot(...v); return v.map(x => x / m); })();
  const ombre = [
    ['.f--fronte', [0, 0, 1], 1], ['.f--retro', [0, 0, -1], 1], ['.f--destra', [1, 0, 0], 1], ['.f--sinistra', [-1, 0, 0], 1],
    ['.f--tetto-a', [0, -.7671, .6416], 0], ['.f--tetto-b', [0, -.7671, -.6416], 0]
  ].map(([sel, n, muro]) => ({ el: palco.querySelector(sel + ' > .f__ombra'), n, muro, ultimo: -1 }));

  /* ---------- Misure (solo al caricamento e se cambia la larghezza) ---------- */
  let scala = 1, inizio = 0, alto = 1, schermo = 1;
  function misura() {
    const rp0 = palco.getBoundingClientRect();
    scala = Math.max(.45, Math.min(rp0.width / 640, rp0.height / 520, 1.3));
    palco.style.setProperty('--s', scala.toFixed(3));
    const rr = pista.getBoundingClientRect();
    inizio = rr.top + window.scrollY;
    alto = pista.offsetHeight;
    schermo = palcoEl.offsetHeight || window.innerHeight;
  }

  /* ---------- Angolo: 72° a passo, con un rallentamento sulla posa di ogni passo ---------- */
  // t va da 0 a 5. A metà di ogni passo (t = 0,5 · 1,5 · …) l'angolo è 36°, 108°, 180°, 252°, 324°.
  const AMP = 7.5;
  const angolo = t => 72 * t + AMP * Math.sin(2 * Math.PI * t);
  const facile = x => 1 - Math.pow(1 - x, 3);

  const SOGLIE = [
    ['misure', t => t >= .12 && t < .96],
    ['progetto', t => t >= 1.08 && t < 1.84],
    ['pratiche', t => t >= 2.1 && t < 2.9],
    ['ponteggi', t => t >= 3.02 && t < 4.12],
    ['facciata', t => t >= 3.26],
    ['tetto', t => t >= 3.4],
    ['finestre', t => t >= 3.62],
    ['verde', t => t >= 4.16],
    ['luci', t => t >= 4.3]
  ];
  let classi = null, attivo = -1, sera = 0, base = 'casa-palco';

  function disegna(t, ing) {
    const e = facile(ing);
    const ang = angolo(t) - 46 * (1 - e);
    const sc = scala * (.84 + .16 * e);
    casa.style.transform = `translate3d(0,${((1 - e) * schermo * .32).toFixed(1)}px,0) scale3d(${sc.toFixed(4)},${sc.toFixed(4)},${sc.toFixed(4)})`;
    rotore.style.transform = `rotateY(${ang.toFixed(2)}deg)`;
    const rad = ang * Math.PI / 180, sn = Math.sin(rad), cs = Math.cos(rad);
    for (const o of ombre) {
      const [x, y, z] = o.n;
      const d = (x * cs + z * sn) * LUCE[0] + y * LUCE[1] + (-x * sn + z * cs) * LUCE[2];
      let op = o.muro ? .5 - .62 * d : .42 - .46 * d;
      op = Math.min(o.muro ? .6 : .48, Math.max(.03, op + sera * .16));
      const v = Math.round(op * 1000);
      if (v !== o.ultimo) { o.ultimo = v; o.el.style.opacity = (v / 1000).toFixed(3); }
    }
    const contro = `rotateY(${(-ang).toFixed(2)}deg)`;
    for (const el of ruote) el.style.transform = contro;
    if (barra) barra.style.transform = `scaleX(${(t / 5).toFixed(4)})`;
    const nuove = SOGLIE.filter(s => s[1](t)).map(s => s[0]).join(' ');
    if (nuove !== classi) { classi = nuove; palco.className = base + ' ' + nuove; }
    const a = Math.min(4, Math.max(0, Math.floor(t)));
    if (a !== attivo) {
      attivo = a;
      passi.forEach((p, i) => {
        p.classList.toggle('attivo', i === a);
        p.classList.toggle('passato', i < a);
        if (i === a) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
      });
      if (conta) conta.textContent = due(a + 1);
    }
  }

  /* ---------- Modalità "foto" per le 5 immagini fisse ---------- */
  if (fermo) {
    misura();
    base = 'casa-palco casa-istantanea';
    sera = fermo === 5 ? 1 : 0;
    disegna(fermo - .5, 1);
    window.SL = window.SL || {};
    window.SL.casa = { angolo: () => angolo(fermo - .5) };
    return;
  }

  /* ---------- Scorrimento: si legge solo window.scrollY ---------- */
  const obiettivo = () => {
    const y = window.scrollY;
    return {
      i: Math.min(1, Math.max(0, (y - (inizio - schermo)) / schermo)),
      t: Math.min(1, Math.max(0, (y - inizio) / Math.max(1, alto - schermo))) * 5
    };
  };
  let tt = 0, ii = 0, corre = false, prima = true, ultimoTempo = 0;
  function passo(ora) {
    const o = obiettivo();
    const dt = ultimoTempo ? Math.min(64, ora - ultimoTempo) : 16.7;
    ultimoTempo = ora;
    if (prima) { tt = o.t; ii = o.i; prima = false; }
    const k = 1 - Math.pow(1 - .13, dt / 16.7);
    tt += (o.t - tt) * k;
    ii += (o.i - ii) * k;
    const seraObj = tt >= 4.25 ? 1 : 0;
    sera += (seraObj - sera) * Math.min(1, k * .45);
    const fermoOra = Math.abs(o.t - tt) < .0005 && Math.abs(o.i - ii) < .0005 && Math.abs(seraObj - sera) < .002;
    if (fermoOra) { tt = o.t; ii = o.i; sera = seraObj; }
    disegna(tt, ii);
    if (fermoOra) { corre = false; ultimoTempo = 0; } else requestAnimationFrame(passo);
  }
  const sveglia = () => { if (!corre) { corre = true; requestAnimationFrame(passo); } };
  window.addEventListener('scroll', sveglia, { passive: true });

  let larghezza = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === larghezza) return; // la tastiera o la barra di Safari: niente ricalcoli
    larghezza = window.innerWidth;
    misura(); sveglia();
  });
  const rimisura = () => { misura(); sveglia(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rimisura);
  window.addEventListener('load', rimisura);
  if ('ResizeObserver' in window) {
    let h0 = 0;
    new ResizeObserver(() => { const h = document.documentElement.scrollHeight; if (Math.abs(h - h0) > 2) { h0 = h; rimisura(); } }).observe(document.body);
  }
  misura();
  sveglia();

  // per i controlli automatici
  window.SL = window.SL || {};
  window.SL.casa = { angolo: () => angolo(tt), t: () => tt };
})();
