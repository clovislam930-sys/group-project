/* food-page.js — renders individual food page */
'use strict';

(function () {
  const params = new URLSearchParams(location.search);
  const foodId = params.get('id');
  const food   = FOODS.find(f => f.id === foodId);

  if (!food) {
    document.querySelector('.food-hero').innerHTML = '<p style="padding:40px;color:#fff">Food not found.</p>';
    return;
  }

  const isZh = () => document.body.classList.contains('lang-zh');
  const t    = () => I18N[isZh() ? 'zh' : 'en'].foodPage;

  /* ---- Hero ---- */
  document.title = `${food.nameEn} · Six Flavors`;
  const heroSection = document.getElementById('food-hero');
  if (heroSection) {
    heroSection.querySelector('.food-hero-bg').src = food.image1;
    heroSection.querySelector('.food-zh-name').textContent = food.nameZh;
    heroSection.querySelector('.food-en-name').textContent = food.nameEn;
    const tagsEl = heroSection.querySelector('.food-hero-tags');
    tagsEl.innerHTML = food.tags.map(tg => `<span class="food-tag">${tg}</span>`).join('');
  }

  /* ---- Description band ---- */
  const descSection = document.getElementById('food-desc-section');
  if (descSection) {
    descSection.querySelector('.food-desc-label').textContent = food.era;
    const taglineEl = descSection.querySelector('.food-desc-tagline');
    taglineEl.dataset.en = food.taglineEn;
    taglineEl.dataset.zh = food.taglineZh;
    taglineEl.textContent = isZh() ? food.taglineZh : food.taglineEn;
    const eraEl = descSection.querySelector('.food-desc-era');
    if (eraEl) eraEl.textContent = food.district;
  }

  /* ---- Image slots (beside text rows) ---- */
  function placeImg(slotId, src, bw) {
    const slot = document.getElementById(slotId);
    if (!slot || !src) return;
    const img = document.createElement('img');
    img.src = src;
    img.alt = food.nameEn;
    img.loading = 'lazy';
    if (bw) img.classList.add('bw');
    slot.appendChild(img);
  }
  placeImg('img-slot-1', food.image1, false);
  placeImg('img-slot-2', food.image2, food.image2bw);
  placeImg('img-slot-3', food.image3, false);
  placeImg('img-slot-4', food.image4, false);

  /* ---- Info blocks ---- */
  function fillBlock(elId, enText, zhText) {
    const el = document.getElementById(elId);
    if (!el) return;
    const p = el.querySelector('p');
    if (p) {
      p.dataset.en = enText;
      p.dataset.zh = zhText;
      p.textContent = isZh() ? zhText : enText;
    }
  }

  fillBlock('block-origin',       food.originEn,       food.originZh);
  fillBlock('block-era',          food.eraEn,          food.eraZh);
  fillBlock('block-significance', food.significanceEn, food.significanceZh);

  /* Decline block */
  const declineEl = document.getElementById('block-decline');
  if (declineEl) {
    const list = declineEl.querySelector('.decline-list');
    list.innerHTML = food.decline.map((item, i) =>
      `<li class="decline-item">
        <span class="decline-marker">${i + 1}.</span>
        <span class="decline-text" data-en="${item.text}" data-zh="${food.declineZh[i]?.text || item.text}">${isZh() ? (food.declineZh[i]?.text || item.text) : item.text}</span>
      </li>`
    ).join('');
  }

  /* ---- Related Foods ---- */
  const carouselEl = document.getElementById('food-carousel');
  if (carouselEl) {
    const related = FOODS.filter(f => f.id !== food.id).slice(0, 3);
    const inner   = carouselEl.querySelector('.food-carousel-inner');
    inner.innerHTML = related.map(rf =>
      `<div class="food-carousel-item">
        <a href="food.html?id=${rf.id}" class="food-card-mini">
          <img src="${rf.image1}" alt="${rf.nameEn}">
          <div class="food-card-mini-body">
            <div class="food-card-mini-name" data-en="${rf.nameEn}" data-zh="${rf.nameZh}">${isZh() ? rf.nameZh : rf.nameEn}</div>
            <div class="food-card-mini-zh">${rf.nameZh}</div>
          </div>
        </a>
      </div>`
    ).join('');
  }

  /* ---- Disappearing Tracker ---- */
  const trackerEl = document.getElementById('disappearing-tracker');
  if (trackerEl) {
    function updateTrackerLabels() {
      const txt = t();
      const cl = trackerEl.querySelector('#chance-label');
      const sl = trackerEl.querySelector('#shops-label');
      if (cl) { cl.dataset.en = I18N.en.foodPage.chanceLabel; cl.dataset.zh = I18N.zh.foodPage.chanceLabel; cl.textContent = txt.chanceLabel; }
      if (sl)  { sl.dataset.en  = I18N.en.foodPage.shopLabel;  sl.dataset.zh  = I18N.zh.foodPage.shopLabel;  sl.textContent  = txt.shopLabel;  }
    }
    updateTrackerLabels();
    trackerEl.querySelector('#chance-count').innerHTML = `${food.disappearChance}<span>%</span>`;
    trackerEl.querySelector('#chance-bar').style.width = `${food.disappearChance}%`;
    const peakRatio = food.peakShops > 0 ? Math.round((food.shopCount / food.peakShops) * 100) : 0;
    trackerEl.querySelector('#shops-count').innerHTML  = `${food.shopCount}<span>${food.peakShops > 0 ? ' / ' + food.peakShops + ' peak' : ''}</span>`;
    trackerEl.querySelector('#shops-bar').style.width  = `${peakRatio}%`;
  }

  /* ---- Language observer ---- */
  const langObs = new MutationObserver(() => {
    const zh = isZh();
    /* Update all leaf elements that have data-en / data-zh */
    document.querySelectorAll('[data-en][data-zh]').forEach(el => {
      el.textContent = zh ? el.dataset.zh : el.dataset.en;
    });
  });
  langObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
