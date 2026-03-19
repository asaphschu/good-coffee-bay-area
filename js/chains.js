// ============================================================
// chains.js — Chain exclusion logic
// Cafes whose names contain any of these fragments are filtered out.
// Fragments are checked case-insensitively via String.includes().
// ============================================================

const CHAIN_FRAGMENTS = [
  // ── National coffee chains ──────────────────────────────
  'starbucks',
  "peet's", 'peets',
  'dunkin',
  'dutch bros',
  'caribou coffee',
  'tim hortons',
  'biggby',
  "scooter's coffee", 'scooters coffee',
  'the human bean',
  'coffee beanery',
  'second cup',

  // ── National fast food (with coffee) ────────────────────
  "mcdonald's", 'mcdonalds', 'mcd ',
  'burger king',
  "wendy's", 'wendys',
  'jack in the box',
  "carl's jr", 'carls jr',
  'taco bell',
  'subway',
  'chick-fil-a',

  // ── Coffee & tea retail / grocery chains ────────────────
  'the coffee bean',  // "The Coffee Bean & Tea Leaf"
  "seattle's best", 'seattles best',
  'lavazza',
  'illy caffe', 'illycaffe',
  'nespresso',
  'costa coffee',
  'whole foods',      // in-store cafes

  // ── Bay Area regional chains (multi-location) ───────────
  // Remove any entry from this section if you want to include that brand.
  'blue bottle',      // Oakland-founded, now international
  'philz coffee', 'philz',
  'sightglass',       // 3 SF locations
  'ritual coffee',    // SF multi-location
  'equator coffees',  // Marin/Bay Area chain
  'red bay coffee',   // Oakland chain
  'flywheel coffee',  // SF chain
  'saint frank',      // SF 2-location
  'verve coffee',     // Santa Cruz/SF chain
  'coffee bar sf',    // SF mini-chain

  // ── Boba / bubble tea chains ────────────────────────────
  'gong cha',
  'boba guys',
  'tiger sugar',
  'kung fu tea',
  'happy lemon',
  'sharetea',
  '85°c', '85c bakery', '85 degrees',
  'chatime', 'cha time',
  'coco fresh', 'coco ichibanya',
  'i-tea',
  'fanzo',
  'tapioca express',
  'quickly',
  'sunright tea',
  'ding tea',
  'seven leaves',

  // ── Donut / bakery chains with coffee ───────────────────
  'krispy kreme',
  "winchell's",
  'yum yum donuts',

  // ── Convenience store chains ────────────────────────────
  '7-eleven', '7 eleven',
  'circle k',
  'wawa',
];

// Specific place_ids to exclude (add as you find edge cases)
const EXCLUDED_PLACE_IDS = new Set([
  // Example: 'ChIJxxxxxxxxxxxxxxxxx'
]);

const ChainsFilter = (function() {
  // Pre-lowercase all fragments for fast comparison
  const _fragments = CHAIN_FRAGMENTS.map(f => f.toLowerCase());

  function isChain(place) {
    if (!place || !place.name) return false;
    if (EXCLUDED_PLACE_IDS.has(place.place_id)) return true;
    const name = place.name.toLowerCase();
    return _fragments.some(f => name.includes(f));
  }

  function meetsRating(place) {
    return typeof place.rating === 'number' && place.rating >= CONFIG.MIN_RATING;
  }

  function isEligible(place) {
    return !isChain(place) && meetsRating(place);
  }

  return { isChain, meetsRating, isEligible };
})();
