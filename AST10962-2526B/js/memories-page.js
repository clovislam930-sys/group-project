/* memories-page.js — image persistence via localStorage, no emoji */
'use strict';

const MEMORY_KEY = 'sixFlavorsMemories';
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; /* 2 MB raw before base64 */

(function () {
  let uploadedDataUrl = null;

  function init() {
    renderGallery();
    setupForm();
    setupLangObserver();
  }

  /* ---- Gallery ---- */
  function loadMemories() {
    try {
      return JSON.parse(localStorage.getItem(MEMORY_KEY)) || [];
    } catch (e) {
      return [];
    }
  }
  function saveMemories(list) {
    try {
      localStorage.setItem(MEMORY_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      /* localStorage full — strip images from oldest entries and retry */
      const stripped = list.map((m, i) => i < list.length - 3 ? { ...m, image: null } : m);
      try { localStorage.setItem(MEMORY_KEY, JSON.stringify(stripped)); return true; } catch (e2) { return false; }
    }
  }

  function renderGallery() {
    const grid   = document.getElementById('memory-gallery');
    const empty  = document.getElementById('gallery-empty');
    if (!grid) return;

    const userMemories   = loadMemories();
    const userIds        = new Set(userMemories.map(m => m.id));
    const memories       = [...sampleMemories, ...userMemories];

    if (memories.length === 0) {
      grid.innerHTML = '';
      if (empty) empty.style.display = 'block';
      return;
    }
    if (empty) empty.style.display = 'none';

    const isZh = document.body.classList.contains('lang-zh');
    grid.innerHTML = memories.map(m => {
      const imgHtml = m.image
        ? `<img src="${m.image}" alt="${m.title || 'Memory'}" loading="lazy">`
        : `<div class="memory-card-no-img">${m.food || 'Memory'}</div>`;
      const title  = isZh ? (m.titleZh  || m.title)  : (m.title  || '');
      const memory = isZh ? (m.memoryZh || m.memory)  : (m.memory || '');
      const deleteBtn = userIds.has(m.id)
        ? `<button class="memory-delete-btn" data-id="${m.id}" aria-label="Delete memory" title="Delete">✕</button>`
        : '';
      return `
        <article class="memory-card fade-in-up" data-id="${m.id}">
          ${deleteBtn}
          <div class="memory-card-img">${imgHtml}</div>
          <div class="memory-card-body">
            <div class="memory-card-food">${m.food || ''}</div>
            <h3 class="memory-card-title">${title}</h3>
            <p class="memory-card-text">${memory}</p>
            <p class="memory-card-author">${m.author || 'Anonymous'}</p>
          </div>
        </article>`;
    }).join('');

    /* Delete button listeners */
    grid.querySelectorAll('.memory-delete-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const id = btn.dataset.id;
        if (!confirm('Delete this memory?')) return;
        const updated = loadMemories().filter(m => m.id !== id);
        saveMemories(updated);
        renderGallery();
      });
    });

    /* Fade observer */
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.1 });
    grid.querySelectorAll('.fade-in-up').forEach(el => obs.observe(el));
  }

  /* ---- Form ---- */
  function setupForm() {
    const form     = document.getElementById('memory-form');
    const fileInput= document.getElementById('photo-upload');
    const preview  = document.getElementById('upload-preview');
    const warning  = document.getElementById('upload-warning');
    const uploadEl = document.getElementById('upload-area');

    if (!form) return;

    /* Populate food select */
    const foodSel = document.getElementById('food-select');
    if (foodSel) {
      const isZh = document.body.classList.contains('lang-zh');
      FOODS.forEach(f => {
        const opt      = document.createElement('option');
        opt.value      = f.id;
        opt.textContent = isZh ? f.nameZh : f.nameEn;
        opt.dataset.en  = f.nameEn;
        opt.dataset.zh  = f.nameZh;
        foodSel.appendChild(opt);
      });
    }

    /* Upload click passthrough */
    if (uploadEl && fileInput) {
      uploadEl.addEventListener('click', () => fileInput.click());
    }

    /* File chosen */
    if (fileInput) {
      fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];
        if (!file) return;
        if (warning) warning.classList.remove('show');

        if (file.size > MAX_IMAGE_BYTES) {
          if (warning) warning.classList.add('show');
          uploadedDataUrl = null;
          if (preview) { preview.src = ''; preview.style.display = 'none'; }
          fileInput.value = '';
          return;
        }

        const reader = new FileReader();
        reader.onload = e => {
          uploadedDataUrl = e.target.result;
          if (preview) { preview.src = uploadedDataUrl; preview.style.display = 'block'; }
        };
        reader.readAsDataURL(file);
      });
    }

    /* Submit */
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name   = (document.getElementById('memory-name')?.value   || '').trim();
      const foodId = document.getElementById('food-select')?.value     || '';
      const text   = (document.getElementById('memory-text')?.value   || '').trim();
      if (!name || !text) return;

      const food = FOODS.find(f => f.id === foodId);
      const memory = {
        id:       'user-' + Date.now(),
        author:   name,
        food:     food ? food.nameEn : foodId,
        foodId,
        title:    text.slice(0, 60),
        titleZh:  text.slice(0, 60),
        memory:   text,
        memoryZh: text,
        image:    uploadedDataUrl || null,
      };

      const list = loadMemories();
      list.unshift(memory);
      const ok = saveMemories(list);
      if (!ok) {
        alert('Could not save — browser storage may be full. Try removing an old memory first.');
        return;
      }

      form.reset();
      uploadedDataUrl = null;
      if (preview) { preview.src = ''; preview.style.display = 'none'; }
      renderGallery();

      /* Scroll to gallery */
      document.getElementById('memory-gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---- Language observer ---- */
  function setupLangObserver() {
    const obs = new MutationObserver(() => renderGallery());
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
