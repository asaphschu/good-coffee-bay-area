// ============================================================
// markers.js — Custom AdvancedMarkerElement + MarkerClusterer
// ============================================================

const Markers = (function() {
  let _map = null;
  let _clusterer = null;
  let _activeMarker = null;  // currently highlighted marker element
  let _onSelect = null;      // callback(place_id)

  // Map<place_id, AdvancedMarkerElement>
  const _markerMap = new Map();

  // Coffee-cup SVG icon
  function _coffeeSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="16" height="16">
      <path d="M18.5 3H6c-1.1 0-2 .9-2 2v5.71c0 3.83 2.95 7.18 6.78 7.29 3.96.12 7.22-3.06 7.22-7V5c0-1.1-.9-2-2-2zm-4 13.5c-2.49 0-4.5-2.01-4.5-4.5V5h9v7c0 2.49-2.01 4.5-4.5 4.5zM4 19h16v2H4v-2z"/>
    </svg>`;
  }

  function _createMarkerEl(cafe) {
    const isOpen = cafe.opening_hours?.open_now;
    const dot = document.createElement('div');
    dot.className = 'cafe-marker';
    dot.setAttribute('role', 'button');
    dot.setAttribute('tabindex', '0');
    dot.setAttribute('aria-label', `${cafe.name} — ${cafe.rating}★ ${isOpen === false ? 'Closed' : isOpen ? 'Open' : ''}`);
    dot.innerHTML = _coffeeSVG();
    return dot;
  }

  function _addMarker(cafe) {
    if (!_map || _markerMap.has(cafe.place_id)) return;
    if (!cafe.geometry?.location) return;

    const el = _createMarkerEl(cafe);

    const marker = new google.maps.marker.AdvancedMarkerElement({
      map: _map,
      position: cafe.geometry.location,
      content: el,
      title: cafe.name,
    });

    el.addEventListener('click', function() {
      _select(cafe.place_id);
    });

    el.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        _select(cafe.place_id);
      }
    });

    _markerMap.set(cafe.place_id, { marker, el });

    if (_clusterer) {
      _clusterer.addMarker(marker);
    }
  }

  function _select(place_id) {
    // Deactivate previous
    if (_activeMarker) {
      _activeMarker.classList.remove('marker-active');
    }

    const entry = _markerMap.get(place_id);
    if (entry) {
      entry.el.classList.add('marker-active');
      _activeMarker = entry.el;

      // Pan map to marker
      const cafe = cafeStore.getById(place_id);
      if (cafe?.geometry?.location) {
        _map.panTo(cafe.geometry.location);
        if (_map.getZoom() < CONFIG.MAP_ZOOM_ON_SELECT) {
          _map.setZoom(CONFIG.MAP_ZOOM_ON_SELECT);
        }
      }
    }

    if (_onSelect) _onSelect(place_id);
  }

  function addCafe(cafe) {
    _addMarker(cafe);
  }

  function addCafes(cafes) {
    cafes.forEach(_addMarker);
  }

  function selectMarker(place_id) {
    _select(place_id);
  }

  function deselectAll() {
    if (_activeMarker) {
      _activeMarker.classList.remove('marker-active');
      _activeMarker = null;
    }
  }

  function init(map, onSelect) {
    _map = map;
    _onSelect = onSelect;

    // Initialize MarkerClusterer
    if (window.markerClusterer) {
      _clusterer = new markerClusterer.MarkerClusterer({
        map: _map,
        markers: [],
        renderer: {
          render: function({ count, position }) {
            const div = document.createElement('div');
            div.className = 'cluster-marker';
            div.textContent = count;
            return new google.maps.marker.AdvancedMarkerElement({
              position,
              content: div,
            });
          },
        },
      });
    }
  }

  function clear() {
    _markerMap.forEach(function({ marker }) {
      marker.map = null;
    });
    _markerMap.clear();
    if (_clusterer) _clusterer.clearMarkers();
    _activeMarker = null;
  }

  return { init, addCafe, addCafes, selectMarker, deselectAll, clear };
})();
