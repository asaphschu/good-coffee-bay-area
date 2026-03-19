// ============================================================
// CONFIG — Replace the value below with your API key
//
// 1. Go to https://console.cloud.google.com/
// 2. Enable "Maps JavaScript API" and "Places API"
// 3. Go to Credentials → Create API Key
// 4. Restrict the key:
//    - Application restrictions: HTTP referrers (your domain or localhost)
//    - API restrictions: Maps JavaScript API + Places API only
// ============================================================
const CONFIG = {
  GOOGLE_MAPS_API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY_HERE',

  // Map initial view — centered on SF Bay Area
  MAP_CENTER: { lat: 37.7749, lng: -122.4194 },
  MAP_ZOOM_INITIAL: 11,
  MAP_ZOOM_ON_SELECT: 16,

  // Search parameters
  SEARCH_RADIUS_METERS: 4000,
  MIN_RATING: 4.0,
  INTER_ZONE_DELAY_MS: 350,   // delay between starting each zone search
  PAGE_DELAY_MS: 2200,         // mandatory delay between Places API pages

  // Fields to request in getDetails (each costs quota — only what we render)
  DETAIL_FIELDS: [
    'place_id',
    'name',
    'rating',
    'user_ratings_total',
    'formatted_address',
    'formatted_phone_number',
    'website',
    'url',              // Google Maps URL
    'opening_hours',    // includes weekday_text
    'photos',
    'price_level',
    'outdoor_seating',  // seating badge
    'dine_in',          // seating badge
    'reviews',          // WiFi quality analysis (up to 5 reviews)
  ],

  // Marker clusterer min zoom (clusters hidden above this zoom level)
  CLUSTER_MAX_ZOOM: 13,

  // Session storage key
  CACHE_KEY: 'gc_cafe_cache_v1',
};
