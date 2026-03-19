// ============================================================
// theme.js — Dark mode toggle
// Requires: mapStyles.js (LIGHT_MAP_STYLE, DARK_MAP_STYLE)
// ============================================================

const Theme = (function() {
  let _map = null;  // set by app.js after map init

  function current() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function apply(theme, animate) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('gcTheme', theme);

    if (_map) {
      const styles = theme === 'dark' ? DARK_MAP_STYLE : LIGHT_MAP_STYLE;
      _map.setOptions({ styles });
    }
  }

  function toggle() {
    apply(current() === 'dark' ? 'light' : 'dark');
  }

  function setMap(mapInstance) {
    _map = mapInstance;
    // Apply current theme styles to the map immediately
    apply(current());
  }

  function init() {
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', toggle);
      btn.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    }
  }

  return { init, setMap, current, apply };
})();
