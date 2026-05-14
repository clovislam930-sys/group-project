/* map-page.js — no emoji */
'use strict';

(function () {
  const colors = ['#B5451B','#6B8E23','#E8A830','#C4885A','#D4603A','#7B3F1E','#5A7D9A','#A0522D','#8B6914'];

  function init() {
    const wrapper = document.querySelector('.map-wrapper');
    const popup   = document.getElementById('map-popup');
    if (!wrapper || !popup) return;

    renderHotspots(wrapper, popup);
    renderLegend();
  }

  function renderHotspots(wrapper, popup) {
    mapHotspots.forEach((h, i) => {
      const food  = FOODS.find(f => f.id === h.foodId);
      if (!food) return;
      const color = food.color || colors[i % colors.length];

      const spot = document.createElement('div');
      spot.className   = 'hotspot';
      spot.style.top   = h.top;
      spot.style.left  = h.left;
      spot.dataset.idx = i;

      spot.innerHTML = `
        <div class="hotspot-ring" style="background:${color}">
          <span class="hotspot-num">${i + 1}</span>
        </div>
        <span class="hotspot-label">${h.labelEn}</span>
      `;

      spot.addEventListener('click', e => {
        e.stopPropagation();
        showPopup(popup, h, food, color);
      });

      wrapper.appendChild(spot);
    });

    document.addEventListener('keydown', e => { if (e.key === 'Escape') closePopup(popup); });
  }

  function showPopup(popup, h, food, color) {
    const isZh = document.body.classList.contains('lang-zh');
    const t    = I18N[isZh ? 'zh' : 'en'].map;

    popup.innerHTML = `
      <div class="map-popup-inner">
        <div class="map-popup-color-bar" style="background:${color}"></div>
        <div class="map-popup-body">
          <div class="map-popup-header">
            <div>
              <div class="map-popup-name">${food.nameEn}</div>
              <div class="map-popup-zh">${food.nameZh}</div>
              <div class="map-popup-district">${isZh ? h.labelZh : h.labelEn}</div>
            </div>
            <button class="map-popup-close" id="popup-close-btn" aria-label="Close">&times;</button>
          </div>
          <div class="map-popup-story">${isZh ? food.descZh : food.descEn}</div>
          <a href="food.html?id=${food.id}" class="map-popup-link">${t.viewFood} &rarr;</a>
        </div>
      </div>
    `;

    popup.classList.add('show');
    popup.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    popup.querySelector('#popup-close-btn').addEventListener('click', e => {
      e.stopPropagation(); closePopup(popup);
    });
  }

  function closePopup(popup) {
    popup.classList.remove('show');
  }

  function renderLegend() {
    const legend = document.querySelector('.map-legend');
    if (!legend) return;
    legend.innerHTML = FOODS.map(f =>
      `<span class="legend-item">
        <span class="legend-dot" style="background:${f.color}"></span>
        <span class="en-text">${f.nameEn}</span>
        <span class="zh-text">${f.nameZh}</span>
      </span>`
    ).join('');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
