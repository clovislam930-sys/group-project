/* timeline-page.js — no emoji, larger blocks, smooth drag */
'use strict';

(function () {
  function init() {
    const track = document.querySelector('.timeline-track');
    const wrap  = document.querySelector('.timeline-track-wrap');
    if (!track || !wrap) return;

    renderEras(track);
    enableDrag(wrap);
  }

  function renderEras(track) {
    const enEras = I18N.en.timelinePage.eras;
    const zhEras = I18N.zh.timelinePage.eras;
    const isZh   = () => document.body.classList.contains('lang-zh');

    enEras.forEach((era, i) => {
      const zhEra = zhEras[i];
      const el    = document.createElement('div');
      el.className = 'timeline-era fade-in-up';

      const facts = era.facts.map((f, fi) =>
        `<div class="era-fact">
          <span class="era-fact-marker">${fi + 1}.</span>
          <span data-en="${f}" data-zh="${zhEra.facts[fi] || f}">${isZh() ? (zhEra.facts[fi] || f) : f}</span>
        </div>`
      ).join('');

      el.innerHTML = `
        <div class="era-period" data-en="${era.period}" data-zh="${zhEra.period}">${isZh() ? zhEra.period : era.period}</div>
        <h3 class="era-title" data-en="${era.title}" data-zh="${zhEra.title}">${isZh() ? zhEra.title : era.title}</h3>
        <p class="era-desc" data-en="${era.desc}" data-zh="${zhEra.desc}">${isZh() ? zhEra.desc : era.desc}</p>
        <img class="era-image${era.imageBw ? ' bw' : ''}" src="${era.image}" alt="${isZh() ? zhEra.title : era.title}" loading="lazy">
        <div class="era-facts">${facts}</div>
      `;

      track.appendChild(el);
    });

    /* Language observer — updates all data-en/data-zh nodes on lang switch */
    const obs = new MutationObserver(() => {
      const zh = isZh();
      document.querySelectorAll('.timeline-era [data-en][data-zh]').forEach(el => {
        el.textContent = zh ? el.dataset.zh : el.dataset.en;
      });
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    /* Fade observer */
    const fadeObs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
    }, { threshold: 0.08 });
    document.querySelectorAll('.timeline-era.fade-in-up').forEach(el => fadeObs.observe(el));
  }

  function enableDrag(wrap) {
    let isDown = false, startX = 0, scrollLeft = 0;
    wrap.addEventListener('mousedown', e => {
      isDown = true; startX = e.pageX - wrap.offsetLeft; scrollLeft = wrap.scrollLeft;
    });
    wrap.addEventListener('mouseleave', () => { isDown = false; });
    wrap.addEventListener('mouseup',    () => { isDown = false; });
    wrap.addEventListener('mousemove',  e => {
      if (!isDown) return;
      e.preventDefault();
      const x    = e.pageX - wrap.offsetLeft;
      const walk = (x - startX) * 1.8;
      wrap.scrollLeft = scrollLeft - walk;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
