// ============================================================
// app.js — Entry point
// Called by Google Maps API callback=initApp
// ============================================================

function initApp() {
  // ── 1. Initialize map ──────────────────────────────────────
  const mapEl = document.getElementById('map');
  if (!mapEl) return;

  const isMobile = window.innerWidth < 768;

  const map = new google.maps.Map(mapEl, {
    center: CONFIG.MAP_CENTER,
    zoom: CONFIG.MAP_ZOOM_INITIAL,
    mapId: 'DEMO_MAP_ID',          // Required for AdvancedMarkerElement
    gestureHandling: isMobile ? 'greedy' : 'cooperative',
    fullscreenControl: false,
    streetViewControl: false,
    mapTypeControl: false,
    clickableIcons: false,          // Prevent native POI clicks
    styles: [],                     // will be set by Theme.setMap()
  });

  // ── 2. Apply theme to map ────────────────────────────────────
  Theme.init();
  Theme.setMap(map);

  // ── 3. Init Places service ───────────────────────────────────
  const placesService = new google.maps.places.PlacesService(map);
  // Inject into PlacesSearch
  // (PlacesSearch uses its own _service reference set in searchAll)

  // ── 4. Init subsystems ───────────────────────────────────────

  // When a cafe is selected (marker or sidebar card)
  function onCafeSelect(place_id) {
    Sidebar.setActive(place_id);
    Markers.selectMarker(place_id);
    DetailPanel.open(place_id);
    // Collapse mobile sidebar when opening detail panel
    if (isMobile) {
      document.getElementById('sidebar')?.classList.remove('expanded');
    }
  }

  Markers.init(map, onCafeSelect);
  Sidebar.init(onCafeSelect);
  DetailPanel.init();
  Filters.init(map, function onFilterChange() {
    const filtered = Filters.getFiltered();
    Sidebar.render(filtered);
  });

  // Close detail panel on map click
  map.addListener('click', function() {
    DetailPanel.close();
    Markers.deselectAll();
  });

  // ── 5. Session cache check ──────────────────────────────────
  const cached = loadCache();
  if (cached && cached.length) {
    console.log(`[GoodCoffee] Restored ${cached.length} cafes from session cache`);
    cafeStore.restore(cached);
    const cafes = cafeStore.getAll();
    Markers.addCafes(cafes);
    Sidebar.render(Filters.getFiltered());
    showRefreshButton();
    return;
  }

  // ── 6. Start zone search ────────────────────────────────────
  showLoadingBar();

  PlacesSearch.searchAll(
    placesService,
    // onResult — called for each eligible cafe found
    function(place) {
      Markers.addCafe(place);
      // Incrementally update sidebar count
      const countEl = document.getElementById('result-count');
      if (countEl) {
        const n = cafeStore.count();
        countEl.dataset.count = n;
        countEl.textContent = `${n} cafe${n !== 1 ? 's' : ''} found…`;
      }
    },
    // onProgress — called after each zone completes
    function(completed, total, zoneName) {
      updateLoadingBar(completed, total, zoneName);
      // Re-render sidebar after each zone (filtered + sorted)
      Sidebar.render(Filters.getFiltered());
    },
    // onComplete
    function() {
      hideLoadingBar();
      Sidebar.render(Filters.getFiltered());
      saveCache();
      showRefreshButton();
      console.log(`[GoodCoffee] Search complete. ${cafeStore.count()} independent cafes found.`);
    }
  );
}

// ── Loading bar ────────────────────────────────────────────────

function showLoadingBar() {
  const bar = document.getElementById('loading-bar');
  if (bar) bar.classList.remove('hidden');
}

function hideLoadingBar() {
  const bar = document.getElementById('loading-bar');
  if (bar) bar.classList.add('hidden');
}

function updateLoadingBar(completed, total, zoneName) {
  const fill  = document.getElementById('loading-fill');
  const label = document.getElementById('loading-label');
  const pct = Math.round((completed / total) * 100);
  if (fill)  fill.style.width = pct + '%';
  if (label) label.textContent = `Searching ${completed} of ${total} areas…`;
}

// ── Session storage cache ──────────────────────────────────────

function saveCache() {
  try {
    const data = JSON.stringify(cafeStore.serialize());
    sessionStorage.setItem(CONFIG.CACHE_KEY, data);
  } catch (e) {
    // Quota exceeded or private mode — ignore
    console.warn('[GoodCoffee] Could not save to sessionStorage:', e.message);
  }
}

function loadCache() {
  try {
    const raw = sessionStorage.getItem(CONFIG.CACHE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : null;
  } catch (e) {
    return null;
  }
}

function clearCache() {
  try { sessionStorage.removeItem(CONFIG.CACHE_KEY); } catch (e) {}
}

// ── Refresh button (shown after initial load) ──────────────────

function showRefreshButton() {
  if (document.getElementById('refresh-btn')) return;
  const header = document.getElementById('app-header');
  if (!header) return;

  const btn = document.createElement('button');
  btn.id = 'refresh-btn';
  btn.className = 'btn btn-secondary';
  btn.title = 'Re-fetch all cafes from Google Maps';
  btn.style.cssText = 'padding:6px 12px;font-size:12px;min-height:36px;margin-left:auto;flex-shrink:0;';
  btn.textContent = '↺ Refresh';
  btn.addEventListener('click', function() {
    if (!confirm('Re-search all 55 areas? This takes 3–4 minutes.')) return;
    clearCache();
    cafeStore.clear();
    Markers.clear();
    btn.remove();
    document.getElementById('result-count').textContent = 'Finding cafes…';
    document.getElementById('cafe-list').innerHTML = '';
    showLoadingBar();

    const map = window._gcMap; // set below
    if (!map) return;
    const svc = new google.maps.places.PlacesService(map);

    PlacesSearch.searchAll(
      svc,
      function(place) { Markers.addCafe(place); },
      function(completed, total, zoneName) {
        updateLoadingBar(completed, total, zoneName);
        Sidebar.render(Filters.getFiltered());
      },
      function() {
        hideLoadingBar();
        Sidebar.render(Filters.getFiltered());
        saveCache();
        showRefreshButton();
      }
    );
  });

  header.appendChild(btn);
}
