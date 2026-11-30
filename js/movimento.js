/* =========================================================================
   Movimento (GSAP + ScrollTrigger + SplitText, scaricati nel sito)
   - Solo transform, opacity e clip-path. Lo scorrimento resta quello nativo.
   - Con "riduci movimento" non parte nulla: tutto è già visibile.
   ========================================================================= */
(function () {
  'use strict';
  const h = document.documentElement;
  const g = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
  const SL = window.SL || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const ridotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ridotto || !g || !ST) { h.classList.add('entrata'); return; }
  g.registerPlugin(ST);
  if (Split) g.registerPlugin(Split);
  ST.config({ ignoreMobileResize: true });

  const intro = h.classList.contains('con-apertura');
  const fontPronti = Promise.race([
    document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
    new Promise(r => setTimeout(r, 1500))
  ]);

  /* ---------- Titoli: le righe salgono dietro una maschera ---------- */
  const dividi = el => (Split ? Split.create(el, { type: 'lines', mask: 'lines', linesClass: 'riga', aria: 'auto' }) : null);
  const inAttesa = [];
  function titoli() {
    $$('[data-titolo]').forEach(el => {
      const voce = { el, s: dividi(el), fatto: false };
      if (!voce.s) return;
      g.set(voce.s.lines, { yPercent: 115 });
      inAttesa.push(voce);
      ST.create({
        trigger: el, start: 'top 88%', once: true,
        onEnter: () => {
          voce.fatto = true;
          g.to(voce.s.lines, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .09, onComplete: () => voce.s.revert() });
        }
      });
    });
    // se cambia la larghezza prima che un titolo compaia, le righe si rifanno
    if (SL.alCambioLarghezza) SL.alCambioLarghezza(() => {
      inAttesa.forEach(v => {
        if (v.fatto) return;
        v.s.revert();
        v.s = dividi(v.el);
        g.set(v.s.lines, { yPercent: 115 });
      });
    });
  }

  /* ---------- Apertura: entrata e scena allo scorrimento ---------- */
  function hero() {
    const sez = $('[data-hero]');
    if (!sez) { h.classList.add('entrata'); return; }
    const img = $('[data-hero-img]', sez);
    const titolo = $('.hero__titolo', sez);
    const entra = $$('[data-entra]', sez);
    g.set(entra, { autoAlpha: 0, y: 26 });
    g.set(img, { scale: 1.14 });
    const s = titolo ? dividi(titolo) : null;
    if (s) g.set(s.lines, { yPercent: 115 });
    h.classList.add('entrata');
    const tl = g.timeline({ delay: intro ? .8 : .1 });
    tl.to(img, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0);
    if (s) tl.to(s.lines, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: .1, onComplete: () => s.revert() }, .12);
    tl.to(entra, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .09 }, .5);

    // allo scorrimento: la foto scende più piano e si scurisce, il titolo sale e sfuma,
    // la foto si chiude in una cornice con gli angoli arrotondati
    const scena = g.timeline({ scrollTrigger: { trigger: sez, start: 'top top', end: 'bottom top', scrub: .35 } });
    scena.to('[data-hero-foto]', { yPercent: 10, ease: 'none' }, 0)
      .to('[data-hero-buio]', { opacity: .5, ease: 'none' }, 0)
      .to('[data-hero-testo]', { yPercent: -18, autoAlpha: 0, ease: 'none', duration: .62 }, 0)
      .fromTo('[data-hero-cornice]', { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: 'inset(7% 4.5% 6% 4.5% round 28px)', ease: 'none' }, 0);
  }

  /* ---------- Foto a tendina con un ritorno di scala ---------- */
  function tende() {
    $$('[data-tenda]').forEach(el => {
      const img = el.querySelector('img');
      g.set(el, { clipPath: 'inset(100% 0% 0% 0%)' });
      if (img) g.set(img, { scale: 1.16 });
      ST.create({
        trigger: el, start: 'top 92%', once: true,
        onEnter: () => {
          g.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.35, ease: 'power4.inOut', clearProps: 'clipPath' });
          if (img) g.to(img, { scale: 1, duration: 2, ease: 'expo.out', delay: .1 });
        }
      });
    });
  }

  /* ---------- Comparse morbide, linee sottili, parallasse ---------- */
  function comparse() {
    const sale = $$('[data-sale], [data-sale-gruppo] > *');
    g.set(sale, { autoAlpha: 0, y: 26 });
    ST.batch(sale, {
      start: 'top 92%', once: true,
      onEnter: b => g.to(b, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .08, overwrite: true })
    });
    const linee = $$('[data-linea]');
    g.set(linee, { scaleX: 0 });
    ST.batch(linee, { start: 'top 92%', once: true, onEnter: b => g.to(b, { scaleX: 1, duration: 1.4, ease: 'expo.inOut', stagger: .1 }) });
    $$('[data-parallasse]').forEach(img => {
      g.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* ---------- Prima e dopo: entrata elegante ---------- */
  function primaDopo() {
    const pd = $('[data-pd-scena] .pd');
    if (!pd) return;
    const imgs = $$('img', pd), pom = $('.pd__pomello', pd), etich = $$('.pd__etichetta, .pd__nota', pd);
    g.set(pd, { clipPath: 'inset(100% 0% 0% 0%)' });
    g.set(imgs, { scale: 1.12 });
    g.set(pom, { scale: 0 });
    g.set(etich, { autoAlpha: 0 });
    ST.create({
      trigger: pd, start: 'top 85%', once: true,
      onEnter: () => {
        const tl = g.timeline();
        tl.to(pd, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath' }, 0)
          .to(imgs, { scale: 1, duration: 2, ease: 'expo.out', clearProps: 'transform' }, .1)
          .to(pom, { scale: 1, duration: .9, ease: 'back.out(1.6)', clearProps: 'transform' }, .9)
          .to(etich, { autoAlpha: 1, duration: .8, ease: 'power2.out' }, 1);
      }
    });
  }

  /* ---------- Fondo che cambia colore tra le sezioni ---------- */
  function fondi() {
    const sezioni = $$('[data-fondo]');
    if (!sezioni.length) return;
    h.setAttribute('data-fondo-attivo', 'avorio');
    h.classList.add('fondi-attivi');
    sezioni.forEach(s => ST.create({
      trigger: s, start: 'top 52%', end: 'bottom 52%',
      onToggle: self => { if (self.isActive) h.setAttribute('data-fondo-attivo', s.getAttribute('data-fondo')); }
    }));
  }

  fondi();
  tende();
  comparse();
  primaDopo();
  fontPronti.then(() => {
    hero();
    titoli();
    ST.refresh();
  });
})();
