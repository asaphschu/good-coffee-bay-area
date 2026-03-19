// ============================================================
// placesSearch.js — Google Places nearbySearch with pagination
//
// Key constraints:
// - nearbySearch returns up to 20 results per page, 3 pages max (60 total)
// - pagination.nextPage() must be called with ≥2s delay or it returns INVALID_REQUEST
// - Zones are searched sequentially to avoid OVER_QUERY_LIMIT
// ============================================================

const PlacesSearch = (function() {
  let _service = null;
  let _onResult = null;
  let _onProgress = null;
  let _onComplete = null;
  let _totalZones = 0;
  let _completedZones = 0;
  let _aborted = false;

  // Fetch one page of results for a zone. Calls itself recursively for next pages.
  function _fetchPage(pagination, zoneResolve, pageCount) {
    if (_aborted) { zoneResolve(); return; }
    if (pageCount >= 3) { zoneResolve(); return; }

    if (pageCount > 0) {
      // Mandatory ≥2s delay between pages
      setTimeout(function() {
        if (!_aborted && pagination && pagination.hasNextPage) {
          pagination.nextPage();
        } else {
          zoneResolve();
        }
      }, CONFIG.PAGE_DELAY_MS);
    }
    // The actual callback is handled in searchZone via the pagination closure
  }

  function _searchZone(zone) {
    return new Promise(function(resolve) {
      if (_aborted) { resolve(); return; }

      var request = {
        location: new google.maps.LatLng(zone.lat, zone.lng),
        radius: CONFIG.SEARCH_RADIUS_METERS,
        type: 'cafe',
        minPriceLevel: 0,
      };

      var pagesFetched = 0;

      function handleResults(results, status, pagination) {
        if (_aborted) { resolve(); return; }

        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          results.forEach(function(place) {
            if (ChainsFilter.isEligible(place)) {
              var added = cafeStore.addOrSkip(place);
              if (added && _onResult) _onResult(place);
            }
          });
        } else if (
          status === google.maps.places.PlacesServiceStatus.OVER_QUERY_LIMIT
        ) {
          // Back off and retry this page once
          setTimeout(function() {
            if (!_aborted) _service.nearbySearch(request, handleResults);
          }, 3000);
          return;
        }

        pagesFetched++;

        if (
          status === google.maps.places.PlacesServiceStatus.OK &&
          pagination && pagination.hasNextPage &&
          pagesFetched < 3
        ) {
          setTimeout(function() {
            if (!_aborted) pagination.nextPage();
          }, CONFIG.PAGE_DELAY_MS);
        } else {
          resolve();
        }
      }

      _service.nearbySearch(request, handleResults);
    });
  }

  // Search all zones sequentially
  async function searchAll(service, onResult, onProgress, onComplete) {
    _service = service;
    _onResult = onResult;
    _onProgress = onProgress;
    _onComplete = onComplete;
    _totalZones = SEARCH_ZONES.length;
    _completedZones = 0;
    _aborted = false;

    for (var i = 0; i < SEARCH_ZONES.length; i++) {
      if (_aborted) break;
      await _searchZone(SEARCH_ZONES[i]);
      _completedZones++;
      if (_onProgress) _onProgress(_completedZones, _totalZones, SEARCH_ZONES[i].name);
      // Small stagger between zones
      if (i < SEARCH_ZONES.length - 1) {
        await new Promise(r => setTimeout(r, CONFIG.INTER_ZONE_DELAY_MS));
      }
    }

    if (_onComplete) _onComplete();
  }

  // Fetch full details for a single cafe (called lazily on click)
  function fetchDetails(place_id, callback) {
    if (!_service) { callback(null); return; }

    _service.getDetails(
      { placeId: place_id, fields: CONFIG.DETAIL_FIELDS },
      function(place, status) {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
          callback(place);
        } else {
          callback(null);
        }
      }
    );
  }

  function abort() { _aborted = true; }

  return { searchAll, fetchDetails, abort };
})();
