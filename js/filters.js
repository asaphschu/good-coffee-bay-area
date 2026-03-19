// ============================================================
// filters.js — Filter, sort, and search controls
// ============================================================

const Filters = (function() {
  let _map = null;
  let _onChange = null;

  const _state = {
    minRating: 4.0,
    openNow: false,
    area: 'all',
    sortBy: 'rating',
    query: '',
  };

  // Bay Area bounding boxes [south, west, north, east]
  const AREA_BOUNDS = {
    sf:         [37.708, -122.515, 37.832, -122.356],
    eastbay:    [37.548, -122.360, 38.060, -121.700],
    peninsula:  [37.415, -122.500, 37.710, -122.060],
    southbay:   [37.170, -122.070, 37.455, -121.800],
    northbay:   [37.800, -122.760, 38.600, -122.200],
  };

  function isInArea(cafe, area) {
    if (area === 'all') return true;
    const bounds = AREA_BOUNDS[area];
    if (!bounds) return true;
    const loc = cafe.geometry?.location;
    if (!loc) return true;
    const lat = typeof loc.lat === 'function' ? loc.lat() : loc.lat;
    const lng = typeof loc.lng === 'function' ? loc.lng() : loc.lng;
    return lat >= bounds[0] && lng >= bounds[1] && lat <= bounds[2] && lng <= bounds[3];
  }

  function distanceTo(cafe, center) {
    if (!center || !cafe.geometry?.location) return Infinity;
    const loc = cafe.geometry.location;
    const lat = typeof loc.lat === 'function' ? loc.lat() : loc.lat;
    const lng = typeof loc.lng === 'function' ? loc.lng() : loc.lng;
    const clat = typeof center.lat === 'function' ? center.lat() : center.lat;
    const clng = typeof center.lng === 'function' ? center.lng() : center.lng;
    // Simple euclidean distance (good enough for sorting)
    return Math.sqrt(Math.pow(lat - clat, 2) + Math.pow(lng - clng, 2));
  }

  function applyAndNotify() {
    if (_onChange) _onChange();
  }

  function getFiltered() {
    let cafes = cafeStore.getAll();

    if (_state.minRating > CONFIG.MIN_RATING) {
      cafes = cafes.filter(c => c.rating >= _state.minRating);
    }

    if (_state.openNow) {
      cafes = cafes.filter(c => c.opening_hours?.open_now === true);
    }

    if (_state.area !== 'all') {
      cafes = cafes.filter(c => isInArea(c, _state.area));
    }

    if (_state.query) {
      const q = _state.query.toLowerCase();
      cafes = cafes.filter(c =>
        c.name.toLowerCase().includes(q) ||
        (c.vicinity || '').toLowerCase().includes(q)
      );
    }

    // Sort
    const center = _map?.getCenter();
    switch (_state.sortBy) {
      case 'name':
        cafes.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'distance':
        cafes.sort((a, b) => distanceTo(a, center) - distanceTo(b, center));
        break;
      case 'rating':
      default:
        cafes.sort((a, b) => b.rating - a.rating || b.user_ratings_total - a.user_ratings_total);
        break;
    }

    return cafes;
  }

  function getState() { return { ..._state }; }

  function init(map, onChange) {
    _map = map;
    _onChange = onChange;

    // Rating slider
    const ratingSlider = document.getElementById('rating-filter');
    const ratingValue  = document.getElementById('rating-value');
    if (ratingSlider) {
      ratingSlider.addEventListener('input', function() {
        _state.minRating = parseFloat(this.value);
        if (ratingValue) ratingValue.textContent = parseFloat(this.value).toFixed(1) + '★';
        applyAndNotify();
      });
    }

    // Open now
    const openNowCheck = document.getElementById('open-now-filter');
    if (openNowCheck) {
      openNowCheck.addEventListener('change', function() {
        _state.openNow = this.checked;
        applyAndNotify();
      });
    }

    // Area
    const areaSelect = document.getElementById('area-filter');
    if (areaSelect) {
      areaSelect.addEventListener('change', function() {
        _state.area = this.value;
        applyAndNotify();
      });
    }

    // Sort
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', function() {
        _state.sortBy = this.value;
        applyAndNotify();
      });
    }

    // Search input
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      let debounceTimer;
      searchInput.addEventListener('input', function() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function() {
          _state.query = searchInput.value.trim();
          applyAndNotify();
        }, 280);
      });
    }

    // Re-sort by distance when map stops moving
    if (_map) {
      _map.addListener('idle', function() {
        if (_state.sortBy === 'distance') applyAndNotify();
      });
    }
  }

  return { init, getFiltered, getState };
})();
