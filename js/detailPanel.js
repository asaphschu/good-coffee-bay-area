// ============================================================
// detailPanel.js — Rich cafe detail panel
// ============================================================

const DetailPanel = (function() {
  let _currentId = null;
  let _photoList = [];
  let _photoIndex = 0;

  // ─── DOM helpers ────────────────────────────────────────────

  function el(id) { return document.getElementById(id); }

  function setHtml(id, html) {
    const e = el(id);
    if (e) e.innerHTML = html;
  }

  function setText(id, text) {
    const e = el(id);
    if (e) e.textContent = text || '';
  }

  // ─── Visual stars ───────────────────────────────────────────

  function renderStars(rating) {
    const full = Math.floor(rating);
    const half = (rating - full) >= 0.3 ? 1 : 0;
    const empty = 5 - full - half;
    let html = `<span class="stars-visual">`;
    for (let i = 0; i < full;  i++) html += `<span class="star filled">★</span>`;
    for (let i = 0; i < half;  i++) html += `<span class="star half">½</span>`;
    for (let i = 0; i < empty; i++) html += `<span class="star empty">☆</span>`;
    html += `</span>`;
    html += `<span class="rating-num">${rating.toFixed(1)}</span>`;
    return html;
  }

  // ─── Hours ──────────────────────────────────────────────────

  function renderHours(hours) {
    if (!hours) return '';
    // Prefer weekday_text from detailed hours
    const texts = hours.weekday_text;
    if (!texts || !texts.length) {
      const isOpen = hours.open_now;
      if (isOpen === undefined) return '';
      return `<div class="hours-status">${isOpen ? '<span class="badge badge-open">● Open now</span>' : '<span class="badge badge-closed">● Closed now</span>'}</div>`;
    }

    // Google's weekday_text: index 0 = Monday
    // getDay(): 0=Sunday,1=Monday,...,6=Saturday
    const todayIndex = (new Date().getDay() + 6) % 7;

    let html = `<h4 class="panel-section-title">Hours</h4><ul class="hours-list">`;
    texts.forEach((line, i) => {
      const isToday = i === todayIndex;
      html += `<li class="${isToday ? 'today' : ''}">${escHtml(line)}</li>`;
    });
    html += `</ul>`;
    return html;
  }

  // ─── Status badges ───────────────────────────────────────────

  function renderBadges(cafe) {
    let html = '';

    // Open/closed
    const oh = cafe.opening_hours_detailed || cafe.opening_hours;
    if (oh && oh.open_now !== undefined) {
      html += oh.open_now
        ? `<span class="badge badge-open">● Open now</span>`
        : `<span class="badge badge-closed">● Closed now</span>`;
    } else {
      html += `<span class="badge badge-unknown">● Hours unknown</span>`;
    }

    // Seating
    if (cafe.dine_in !== null || cafe.outdoor_seating !== null) {
      if (cafe.dine_in !== false) {
        html += `<span class="badge badge-seating">🪑 Indoor seating</span>`;
      }
      if (cafe.outdoor_seating === true) {
        html += `<span class="badge badge-seating">☀️ Outdoor seating</span>`;
      } else if (cafe.outdoor_seating === false) {
        html += `<span class="badge badge-seating" style="opacity:0.5">☀️ No outdoor</span>`;
      }
    } else {
      html += `<span class="badge badge-seating">🪑 Seating?</span>`;
    }

    // WiFi
    const wifiClass = WiFi.classify(cafe.reviews);
    html += WiFi.badge(wifiClass);

    return html;
  }

  // ─── Photos ─────────────────────────────────────────────────

  function buildPhotoList(cafe) {
    const photos = cafe.photos_detailed?.length ? cafe.photos_detailed : cafe.photos;
    if (!photos || !photos.length) return [];
    return photos
      .filter(p => typeof p.getUrl === 'function')
      .map(p => ({
        main: p.getUrl({ maxWidth: 800, maxHeight: 500 }),
        thumb: p.getUrl({ maxWidth: 80, maxHeight: 80 }),
      }));
  }

  function showPhoto(index) {
    if (!_photoList.length) return;
    _photoIndex = Math.max(0, Math.min(index, _photoList.length - 1));
    const mainImg = el('panel-photo-main');
    if (mainImg) {
      mainImg.src = _photoList[_photoIndex].main;
      mainImg.style.display = 'block';
    }
    // Update thumb active state
    document.querySelectorAll('.photo-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === _photoIndex);
    });
  }

  function renderPhotos(cafe) {
    _photoList = buildPhotoList(cafe);
    _photoIndex = 0;

    const mainImg = el('panel-photo-main');
    const thumbs = el('panel-photo-thumbs');
    const carousel = el('photo-carousel');

    if (!_photoList.length) {
      if (carousel) carousel.style.display = 'none';
      return;
    }

    if (carousel) carousel.style.display = 'block';
    if (mainImg) {
      mainImg.src = _photoList[0].main;
      mainImg.alt = cafe.name;
      mainImg.style.display = 'block';
      mainImg.onerror = function() {
        if (carousel) carousel.style.display = 'none';
      };
    }

    if (thumbs && _photoList.length > 1) {
      thumbs.innerHTML = _photoList.map((p, i) =>
        `<img class="photo-thumb${i === 0 ? ' active' : ''}"
              src="${p.thumb}" alt="Photo ${i+1}"
              data-index="${i}" loading="lazy"
              onerror="this.style.display='none'" />`
      ).join('');
      thumbs.querySelectorAll('.photo-thumb').forEach(img => {
        img.addEventListener('click', function() {
          showPhoto(parseInt(this.dataset.index));
        });
      });
    } else if (thumbs) {
      thumbs.innerHTML = '';
    }
  }

  // ─── Action buttons ──────────────────────────────────────────

  function renderActions(cafe) {
    let html = '';

    if (cafe.url) {
      html += `<a class="btn btn-primary" href="${escHtml(cafe.url)}" target="_blank" rel="noopener noreferrer">
        Open in Google Maps
      </a>`;
    }

    if (cafe.website) {
      html += `<a class="btn btn-secondary" href="${escHtml(cafe.website)}" target="_blank" rel="noopener noreferrer">
        Website
      </a>`;

      const menuUrl = extractMenuUrl(cafe);
      if (menuUrl && menuUrl !== cafe.website) {
        html += `<a class="btn btn-secondary" href="${escHtml(menuUrl)}" target="_blank" rel="noopener noreferrer">
          View Menu
        </a>`;
      }
    }

    return html;
  }

  function extractMenuUrl(cafe) {
    if (!cafe.website) return null;
    const url = cafe.website.toLowerCase();
    const menuPlatforms = [
      'toasttab.com', 'bentobox.com', 'square.site', 'squareup.com/site',
      'clover.com', 'yelp.com', 'allmenus.com', 'menupages.com',
      'ordercounter.com', 'revel', 'lightspeedrestaurant',
    ];
    if (url.includes('/menu')) return cafe.website;
    if (menuPlatforms.some(p => url.includes(p))) return cafe.website;
    return null;
  }

  // ─── Render full panel ───────────────────────────────────────

  function renderFull(cafe) {
    el('panel-skeleton')?.classList.add('hidden');

    setText('panel-name', cafe.name);

    setHtml('panel-rating',
      `${renderStars(cafe.rating)}
       <span class="review-count">(${(cafe.user_ratings_total || 0).toLocaleString()} reviews)</span>`
    );

    setHtml('panel-badges', renderBadges(cafe));

    setText('panel-address', cafe.formatted_address || cafe.vicinity || '');

    const phoneEl = el('panel-phone');
    if (phoneEl) {
      if (cafe.formatted_phone_number) {
        phoneEl.innerHTML = `<a href="tel:${cafe.formatted_phone_number}">${escHtml(cafe.formatted_phone_number)}</a>`;
        phoneEl.style.display = '';
      } else {
        phoneEl.style.display = 'none';
      }
    }

    setHtml('panel-hours', renderHours(cafe.opening_hours_detailed || cafe.opening_hours));
    setHtml('panel-actions', renderActions(cafe));

    renderPhotos(cafe);
  }

  function renderBasic(cafe) {
    el('panel-skeleton')?.classList.remove('hidden');

    setText('panel-name', cafe.name);

    setHtml('panel-rating',
      `${renderStars(cafe.rating)}
       <span class="review-count">(${(cafe.user_ratings_total || 0).toLocaleString()} reviews)</span>`
    );

    // Show open/closed badge immediately from nearbySearch data
    const oh = cafe.opening_hours;
    let statusHtml = '';
    if (oh?.open_now !== undefined) {
      statusHtml = oh.open_now
        ? `<span class="badge badge-open">● Open now</span>`
        : `<span class="badge badge-closed">● Closed now</span>`;
    } else {
      statusHtml = `<span class="badge badge-unknown">● Hours unknown</span>`;
    }
    statusHtml += `<span class="badge badge-seating">🪑 Loading…</span>`;
    statusHtml += `<span class="badge badge-wifi-unknown">📶 Loading…</span>`;
    setHtml('panel-badges', statusHtml);

    setText('panel-address', cafe.vicinity || '');
    el('panel-phone') && (el('panel-phone').style.display = 'none');
    setHtml('panel-hours', '');
    setHtml('panel-actions', cafe.url
      ? `<a class="btn btn-primary" href="${escHtml(cafe.url)}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>`
      : '');

    // Photos from nearbySearch (low-res) while waiting
    renderPhotos(cafe);
  }

  // ─── Open / close panel ──────────────────────────────────────

  function open(place_id) {
    _currentId = place_id;
    const cafe = cafeStore.getById(place_id);
    if (!cafe) return;

    const panel = el('detail-panel');
    if (!panel) return;

    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');

    if (cafe.detailsFetched) {
      renderFull(cafe);
    } else {
      renderBasic(cafe);
      // Fetch full details
      PlacesSearch.fetchDetails(place_id, function(details) {
        if (!details) {
          el('panel-skeleton')?.classList.add('hidden');
          // Show what we have
          setHtml('panel-badges', renderBadges(cafe));
          return;
        }
        cafeStore.mergeDetails(place_id, details);
        // Only update panel if this cafe is still open
        if (_currentId === place_id) {
          const updated = cafeStore.getById(place_id);
          renderFull(updated);
        }
      });
    }

    // Focus the panel for accessibility
    setTimeout(() => panel.focus?.(), 50);
  }

  function close() {
    _currentId = null;
    const panel = el('detail-panel');
    if (!panel) return;
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
  }

  function isOpen() { return _currentId !== null; }

  function init() {
    const closeBtn = el('panel-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', close);
    }
  }

  return { init, open, close, isOpen };
})();
