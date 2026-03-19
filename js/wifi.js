// ============================================================
// wifi.js — WiFi quality inference from Google Places reviews
// ============================================================

const WiFi = (function() {
  const POSITIVE = [
    'great wifi', 'great wi-fi', 'fast wifi', 'fast wi-fi',
    'good wifi', 'good wi-fi', 'strong wifi', 'strong wi-fi',
    'excellent wifi', 'excellent wi-fi', 'free wifi', 'free wi-fi',
    'reliable wifi', 'reliable wi-fi', 'wifi is great', 'wifi is fast',
    'wifi is good', 'wifi works', 'great internet', 'fast internet',
    'good internet', 'wifi password', 'password for wifi',
  ];

  const NEGATIVE = [
    'slow wifi', 'slow wi-fi', 'no wifi', 'no wi-fi',
    'bad wifi', 'bad wi-fi', 'poor wifi', 'poor wi-fi',
    "wifi doesn't work", "wi-fi doesn't work", 'wifi is slow',
    'wifi is bad', 'wifi is terrible', 'wifi not working',
    'terrible wifi', 'terrible wi-fi', 'awful wifi',
    'no internet', 'bad internet', 'spotty wifi', 'spotty wi-fi',
    'can\'t connect', 'cannot connect',
  ];

  const NEUTRAL = ['wifi', 'wi-fi', 'wi fi', 'internet'];

  // Classify WiFi quality from an array of review objects
  // Returns: 'good' | 'bad' | 'available' | 'unknown'
  function classify(reviews) {
    if (!reviews || !reviews.length) return 'unknown';

    var allText = reviews
      .map(r => (r.text || '').toLowerCase())
      .join(' ');

    for (var n of NEGATIVE) {
      if (allText.includes(n)) return 'bad';
    }
    for (var p of POSITIVE) {
      if (allText.includes(p)) return 'good';
    }
    for (var u of NEUTRAL) {
      if (allText.includes(u)) return 'available';
    }
    return 'unknown';
  }

  // Returns badge HTML for the given classification
  function badge(classification) {
    switch (classification) {
      case 'good':
        return `<span class="badge badge-wifi-good" title="Fast/good WiFi mentioned in reviews">📶 Fast WiFi</span>`;
      case 'available':
        return `<span class="badge badge-wifi-available" title="WiFi mentioned in reviews">📶 WiFi</span>`;
      case 'bad':
        return `<span class="badge badge-wifi-slow" title="Slow or no WiFi mentioned in reviews">⚠️ Slow WiFi</span>`;
      case 'unknown':
      default:
        return `<span class="badge badge-wifi-unknown" title="No WiFi info in reviews">📶 ?</span>`;
    }
  }

  return { classify, badge };
})();
