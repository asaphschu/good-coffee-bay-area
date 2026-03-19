// ============================================================
// cafeStore.js — In-memory deduplicated cafe store
// ============================================================

const cafeStore = (function() {
  // Map<place_id, CafeRecord>
  const _store = new Map();

  // Add a place if not already in the store. Returns true if added.
  function addOrSkip(place) {
    if (!place || !place.place_id) return false;
    if (_store.has(place.place_id)) return false;

    _store.set(place.place_id, {
      // Core fields from nearbySearch
      place_id: place.place_id,
      name: place.name || 'Unknown Cafe',
      rating: place.rating || 0,
      user_ratings_total: place.user_ratings_total || 0,
      vicinity: place.vicinity || '',
      geometry: place.geometry || null,
      opening_hours: place.opening_hours || null,  // has open_now boolean
      photos: place.photos || [],                   // PlacePhoto array (1 from nearbySearch)
      price_level: place.price_level,               // 0–4 or undefined

      // Enriched by getDetails (loaded lazily on click)
      detailsFetched: false,
      formatted_address: null,
      formatted_phone_number: null,
      website: null,
      url: null,            // Google Maps URL
      opening_hours_detailed: null,   // has weekday_text[]
      photos_detailed: [],
      outdoor_seating: null,
      dine_in: null,
      reviews: [],
    });
    return true;
  }

  // Merge in the result from getDetails into an existing record
  function mergeDetails(place_id, details) {
    const record = _store.get(place_id);
    if (!record) return;
    Object.assign(record, {
      detailsFetched: true,
      formatted_address: details.formatted_address || record.vicinity,
      formatted_phone_number: details.formatted_phone_number || null,
      website: details.website || null,
      url: details.url || null,
      opening_hours_detailed: details.opening_hours || record.opening_hours,
      photos_detailed: details.photos || record.photos,
      outdoor_seating: typeof details.outdoor_seating === 'boolean' ? details.outdoor_seating : null,
      dine_in: typeof details.dine_in === 'boolean' ? details.dine_in : null,
      reviews: details.reviews || [],
      price_level: details.price_level !== undefined ? details.price_level : record.price_level,
    });
  }

  function getById(place_id) {
    return _store.get(place_id) || null;
  }

  function getAll() {
    return Array.from(_store.values());
  }

  function count() {
    return _store.size;
  }

  function clear() {
    _store.clear();
  }

  // Serialize to plain object array for sessionStorage
  function serialize() {
    return getAll().map(cafe => ({
      ...cafe,
      // PlacePhoto objects can't be serialized — drop them (we'll re-fetch on click)
      photos: [],
      photos_detailed: [],
    }));
  }

  // Restore from a plain object array (e.g., from sessionStorage)
  function restore(records) {
    clear();
    records.forEach(r => {
      if (r && r.place_id) {
        _store.set(r.place_id, {
          ...r,
          photos: [],
          photos_detailed: [],
          // Force re-fetch of detail photos since we dropped PlacePhoto objects
          detailsFetched: r.detailsFetched && !r.photos_detailed?.length
            ? false
            : r.detailsFetched,
        });
      }
    });
  }

  return { addOrSkip, mergeDetails, getById, getAll, count, clear, serialize, restore };
})();
