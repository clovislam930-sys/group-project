/* index-page.js — home page foods grid, no emoji */
'use strict';

(function () {
  function init() {
    renderFoodGrid();
    setupLangObserver();
  }

  function renderFoodGrid() {
    const grid = document.getElementById('foods-grid');
    if (!grid) return;
    const isZh = document.body.classList.contains('lang-zh');
    const t    = I18N[isZh ? 'zh' : 'en'].foods;

    grid.innerHTML = FOODS.map(food => `
      <article class="food-card fade-in-up">
        <a href="food.html?id=${food.id}">
          <div class="food-card-img">
            <img src="${food.image1}" alt="${food.nameEn}" loading="lazy">
            <span class="food-card-badge">${food.era.split('–')[0].trim()}</span>
          </div>
          <div class="food-card-body">
            <div class="food-card-name" data-en="${food.nameEn}" data-zh="${food.nameZh}">${isZh ? food.nameZh : food.nameEn}</div>
            <div class="food-card-zh">${food.nameZh}</div>
            <p class="food-card-desc" data-en="${food.descEn}" data-zh="${food.descZh}">${isZh ? food.descZh : food.descEn}</p>
            <div class="food-card-footer">
              <span class="food-card-era">${food.era}</span>
              <span class="food-card-link" data-en="${t.readMore}" data-zh="${I18N.zh.foods.readMore}">${t.readMore}</span>
            </div>
          </div>
        </a>
      </article>
    `).join('');

    /* Fade observer */
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.1 });
    grid.querySelectorAll('.fade-in-up').forEach(el => obs.observe(el));
  }

  function setupLangObserver() {
    const obs = new MutationObserver(() => {
      const isZh = document.body.classList.contains('lang-zh');
      document.querySelectorAll('.food-card [data-en][data-zh]').forEach(el => {
        el.textContent = isZh ? el.dataset.zh : el.dataset.en;
      });
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
