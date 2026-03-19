// ============================================================
// searchZones.js — Bay Area search zone grid
// Each zone is a center point; Places nearbySearch uses
// CONFIG.SEARCH_RADIUS_METERS (4000m) as the radius.
// ============================================================

const SEARCH_ZONES = [
  // ── San Francisco ────────────────────────────────────────
  { name: 'SF Downtown / SoMa',       lat: 37.7749, lng: -122.4194, area: 'sf' },
  { name: 'SF Mission District',      lat: 37.7599, lng: -122.4148, area: 'sf' },
  { name: 'SF Castro / Noe Valley',   lat: 37.7609, lng: -122.4350, area: 'sf' },
  { name: 'SF Haight / Cole Valley',  lat: 37.7692, lng: -122.4481, area: 'sf' },
  { name: 'SF Richmond District',     lat: 37.7793, lng: -122.4647, area: 'sf' },
  { name: 'SF Sunset District',       lat: 37.7525, lng: -122.4839, area: 'sf' },
  { name: 'SF North Beach / Marina',  lat: 37.8021, lng: -122.4103, area: 'sf' },
  { name: 'SF Tenderloin / Civic',    lat: 37.7837, lng: -122.4160, area: 'sf' },
  { name: 'SF Glen Park / Bernal',    lat: 37.7423, lng: -122.4344, area: 'sf' },
  { name: 'SF Outer Sunset',          lat: 37.7484, lng: -122.5087, area: 'sf' },
  { name: 'SF Dogpatch / Potrero',    lat: 37.7582, lng: -122.3925, area: 'sf' },
  { name: 'SF Excelsior / Ingleside', lat: 37.7250, lng: -122.4419, area: 'sf' },

  // ── East Bay — Oakland ───────────────────────────────────
  { name: 'Oakland Uptown',           lat: 37.8103, lng: -122.2712, area: 'eastbay' },
  { name: 'Oakland Temescal',         lat: 37.8358, lng: -122.2647, area: 'eastbay' },
  { name: 'Oakland Rockridge',        lat: 37.8446, lng: -122.2500, area: 'eastbay' },
  { name: 'Oakland Grand Ave',        lat: 37.8178, lng: -122.2535, area: 'eastbay' },
  { name: 'Oakland Fruitvale',        lat: 37.7752, lng: -122.2241, area: 'eastbay' },
  { name: 'Oakland Laurel / Dimond',  lat: 37.7920, lng: -122.1976, area: 'eastbay' },
  { name: 'Oakland Lake Merritt',     lat: 37.7980, lng: -122.2600, area: 'eastbay' },

  // ── East Bay — Berkeley ──────────────────────────────────
  { name: 'Berkeley Downtown',        lat: 37.8716, lng: -122.2727, area: 'eastbay' },
  { name: 'Berkeley North / Solano',  lat: 37.8810, lng: -122.2597, area: 'eastbay' },
  { name: 'Berkeley South / Telegraph', lat: 37.8566, lng: -122.2593, area: 'eastbay' },

  // ── East Bay — Other cities ──────────────────────────────
  { name: 'Emeryville',               lat: 37.8311, lng: -122.2932, area: 'eastbay' },
  { name: 'Alameda',                  lat: 37.7652, lng: -122.2416, area: 'eastbay' },
  { name: 'Walnut Creek',             lat: 37.9065, lng: -122.0677, area: 'eastbay' },
  { name: 'Pleasanton / Livermore',   lat: 37.6624, lng: -121.8747, area: 'eastbay' },
  { name: 'Fremont',                  lat: 37.5485, lng: -121.9886, area: 'eastbay' },
  { name: 'Hayward',                  lat: 37.6688, lng: -122.0808, area: 'eastbay' },
  { name: 'San Leandro',              lat: 37.7249, lng: -122.1561, area: 'eastbay' },
  { name: 'Concord / Pleasant Hill',  lat: 37.9780, lng: -122.0311, area: 'eastbay' },
  { name: 'Richmond / El Cerrito',    lat: 37.9358, lng: -122.3477, area: 'eastbay' },

  // ── Peninsula ────────────────────────────────────────────
  { name: 'Daly City / Colma',        lat: 37.6878, lng: -122.4702, area: 'peninsula' },
  { name: 'South SF / San Bruno',     lat: 37.6547, lng: -122.4077, area: 'peninsula' },
  { name: 'San Mateo',                lat: 37.5630, lng: -122.3255, area: 'peninsula' },
  { name: 'Burlingame / Millbrae',    lat: 37.5797, lng: -122.3669, area: 'peninsula' },
  { name: 'Redwood City',             lat: 37.4853, lng: -122.2364, area: 'peninsula' },
  { name: 'Palo Alto',                lat: 37.4419, lng: -122.1430, area: 'peninsula' },
  { name: 'Menlo Park',               lat: 37.4529, lng: -122.1817, area: 'peninsula' },

  // ── South Bay ────────────────────────────────────────────
  { name: 'Mountain View',            lat: 37.3861, lng: -122.0839, area: 'southbay' },
  { name: 'Sunnyvale',                lat: 37.3688, lng: -122.0363, area: 'southbay' },
  { name: 'Santa Clara',              lat: 37.3541, lng: -121.9552, area: 'southbay' },
  { name: 'Campbell / Los Gatos',     lat: 37.2872, lng: -121.9400, area: 'southbay' },
  { name: 'San Jose Downtown',        lat: 37.3382, lng: -121.8863, area: 'southbay' },
  { name: 'San Jose Willow Glen',     lat: 37.3088, lng: -121.8998, area: 'southbay' },
  { name: 'San Jose Santana Row',     lat: 37.3216, lng: -121.9496, area: 'southbay' },
  { name: 'Cupertino / Saratoga',     lat: 37.3229, lng: -122.0322, area: 'southbay' },

  // ── North Bay ────────────────────────────────────────────
  { name: 'Marin / Mill Valley',      lat: 37.9060, lng: -122.5449, area: 'northbay' },
  { name: 'San Rafael',               lat: 37.9735, lng: -122.5311, area: 'northbay' },
  { name: 'Novato',                   lat: 38.1074, lng: -122.5697, area: 'northbay' },
  { name: 'Petaluma',                 lat: 38.2324, lng: -122.6367, area: 'northbay' },
  { name: 'Santa Rosa Downtown',      lat: 38.4404, lng: -122.7141, area: 'northbay' },
  { name: 'Napa',                     lat: 38.2975, lng: -122.2869, area: 'northbay' },
  { name: 'Sonoma',                   lat: 38.2919, lng: -122.4580, area: 'northbay' },
];
