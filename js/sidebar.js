// ============================================================
// sidebar.js — Cafe list rendering + mobile bottom sheet
// ============================================================

const Sidebar = (function() {
  let _onSelect = null;

  // Render visual stars from a float rating (0–5)
  function renderStars(rating) {
    const full = Math.floor(rating);
    const half = (rating - full) >= 0.3 ? 1 : 0;
    const empty = 5 - full - half;
    let html = '';
    for (let i = 0; i < full; i++)  html += '★';
    for (let i = 0; i < half; i++)  html += '½';
    for (let i = 0; i < empty; i++) html += '☆';
    return html;
  }

  // Open/closed badge HTML (uses opening_hours.open_now from nearbySearch)
  function statusBadge(cafe) {
    const oh = cafe.opening_hours;
    if (!oh || oh.open_now === undefined) {
      return `<span class="badge badge-unknown">● Hours ?</span>`;
    }
    if (oh.open_now) {
      return `<span class="badge badge-open">● Open</span>`;
    }
    return `<span class="badge badge-closed">● Closed</span>`;
  }

  // Seating icons for sidebar card (compact — icons only)
  function seatingBadge(cafe) {
    if (cafe.dine_in === null && cafe.outdoor_seating === null) {
      return `<span class="badge badge-seating" title="Seating info unavailable">🪑?</span>`;
    }
    let parts = [];
    if (cafe.dine_in !== false) parts.push('🪑');
    if (cafe.outdoor_seating === true) parts.push('☀️');
    return parts.length
      ? `<span class="badge badge-seating" title="Seating available">${parts.join(' ')}</span>`
      : `<span class="badge badge-seating" title="Seating info unavailable">🪑?</span>`;
  }

  // WiFi badge for sidebar (compact)
  function wifiBadge(cafe) {
    // If details not yet fetched, show neutral unknown
    if (!cafe.detailsFetched) {
      return `<span class="badge badge-wifi-unknown" title="WiFi info loads when you click">📶</span>`;
    }
    const classification = WiFi.classify(cafe.reviews);
    return WiFi.badge(classification);
  }

  // Photo URL — use Places photo if available, else null
  function getPhotoUrl(cafe) {
    const photos = cafe.photos_detailed?.length ? cafe.photos_detailed : cafe.photos;
    if (photos && photos.length && photos[0].getUrl) {
      return photos[0].getUrl({ maxWidth: 128, maxHeight: 128 });
    }
    return null;
  }

  function buildCard(cafe) {
    const photoUrl = getPhotoUrl(cafe);
    const photoHtml = photoUrl
      ? `<img class="card-photo" src="${photoUrl}" alt="${escHtml(cafe.name)}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=card-photo-placeholder>☕</div>'" />`
      : `<div class="card-photo-placeholder">☕</div>`;

    const priceStr = cafe.price_level !== undefined && cafe.price_level !== null
      ? '$'.repeat(cafe.price_level + 1)
      : '';

    const card = document.createElement('div');
    card.className = 'cafe-card';
    card.setAttribute('role', 'listitem');
    card.setAttribute('tabindex', '0');
    card.setAttribute('data-place-id', cafe.place_id);
    card.setAttribute('aria-label', `${cafe.name}, rated ${cafe.rating} stars`);

    card.innerHTML = `
      <div class="card-photo-wrap">${photoHtml}</div>
      <div class="card-body">
        <div class="card-name">${escHtml(cafe.name)}</div>
        <div class="card-rating">
          <span class="stars-inline">${renderStars(cafe.rating)}</span>
          <span>${cafe.rating.toFixed(1)}</span>
          ${cafe.user_ratings_total ? `<span style="color:var(--color-text-muted)">(${cafe.user_ratings_total.toLocaleString()})</span>` : ''}
          ${priceStr ? `<span style="color:var(--color-text-muted);margin-left:4px">${priceStr}</span>` : ''}
        </div>
        <div class="card-address">${escHtml(cafe.vicinity || '')}</div>
        <div class="badge-row">
          ${statusBadge(cafe)}
          ${seatingBadge(cafe)}
          ${wifiBadge(cafe)}
        </div>
      </div>`;

    card.addEventListener('click', function() {
      setActive(cafe.place_id);
      if (_onSelect) _onSelect(cafe.place_id);
    });

    card.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setActive(cafe.place_id);
        if (_onSelect) _onSelect(cafe.place_id);
      }
    });

    return card;
  }

  function render(cafes) {
    const list = document.getElementById('cafe-list');
    if (!list) return;

    // Use DocumentFragment for performance
    const frag = document.createDocumentFragment();
    cafes.forEach(cafe => frag.appendChild(buildCard(cafe)));

    list.innerHTML = '';
    list.appendChild(frag);

    // Update result count
    const countEl = document.getElementById('result-count');
    if (countEl) {
      countEl.textContent = `${cafes.length} cafe${cafes.length !== 1 ? 's' : ''} found`;
    }
  }

  // Add a single card to the top of the list (for incremental loading)
  function appendCard(cafe) {
    const list = document.getElementById('cafe-list');
    if (!list) return;
    list.appendChild(buildCard(cafe));

    const countEl = document.getElementById('result-count');
    if (countEl) {
      const current = parseInt(countEl.dataset.count || '0') + 1;
      countEl.dataset.count = current;
      countEl.textContent = `${current} cafe${current !== 1 ? 's' : ''} found`;
    }
  }

  function setActive(place_id) {
    document.querySelectorAll('.cafe-card.active').forEach(el => el.classList.remove('active'));
    const card = document.querySelector(`.cafe-card[data-place-id="${place_id}"]`);
    if (card) {
      card.classList.add('active');
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // ─── Mobile bottom sheet ──────────────────────────────────
  function initMobileSheet() {
    const sidebar = document.getElementById('sidebar');
    const handle = document.getElementById('sidebar-handle');
    if (!sidebar || !handle) return;

    let startY = 0;
    let startTranslate = 0;
    let isDragging = false;

    function getTranslate() {
      const style = window.getComputedStyle(sidebar);
      const matrix = new DOMMatrix(style.transform);
      return matrix.m42; // translateY value
    }

    handle.addEventListener('click', function() {
      sidebar.classList.toggle('expanded');
    });

    handle.addEventListener('touchstart', function(e) {
      startY = e.touches[0].clientY;
      startTranslate = getTranslate();
      isDragging = true;
      sidebar.style.transition = 'none';
    }, { passive: true });

    document.addEventListener('touchmove', function(e) {
      if (!isDragging) return;
      const deltaY = e.touches[0].clientY - startY;
      const newTranslate = Math.max(0, startTranslate + deltaY);
      const maxTranslate = sidebar.offsetHeight - 52;
      sidebar.style.transform = `translateY(${Math.min(newTranslate, maxTranslate)}px)`;
    }, { passive: true });

    document.addEventListener('touchend', function(e) {
      if (!isDragging) return;
      isDragging = false;
      sidebar.style.transition = '';

      const currentTranslate = getTranslate();
      const threshold = sidebar.offsetHeight * 0.4;

      if (currentTranslate > threshold) {
        sidebar.classList.remove('expanded');
        sidebar.style.transform = '';
      } else {
        sidebar.classList.add('expanded');
        sidebar.style.transform = '';
      }
    });
  }

  function init(onSelect) {
    _onSelect = onSelect;
    initMobileSheet();

    // Reset count display
    const countEl = document.getElementById('result-count');
    if (countEl) {
      countEl.dataset.count = '0';
      countEl.textContent = 'Finding cafes…';
    }
  }

  return { init, render, appendCard, setActive, renderStars };
})();

// ── HTML escape helper ────────────────────────────────────────
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
