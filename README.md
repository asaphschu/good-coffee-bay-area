# Good Coffee · Bay Area

🌐 **Live:** https://asaphschu.github.io/good-coffee-bay-area/

An interactive map of independent (non-chain) cafes across the San Francisco Bay Area, filtered to 4.0+ stars on Google Maps. Built as a pure static web app — no server, no build step.

---

## What You'll See

- **Map** centered on the Bay Area with custom coffee-cup markers
- **Sidebar list** with each cafe's rating, open/closed status, seating type, and WiFi quality
- **Detail panel** with full hours (today highlighted), phone, website, photos, and a "Open in Google Maps" link
- **Dark mode** toggle — saved across sessions, respects your system preference
- **Filters**: min rating, open now, area (SF / East Bay / Peninsula / South Bay / North Bay), sort order

---

## Setup

### 1. Get a Google Maps API Key

1. Go to [console.cloud.google.com](https://console.cloud.google.com/)
2. Create or select a project
3. Enable these two APIs:
   - **Maps JavaScript API**
   - **Places API**
4. Go to **Credentials** → **Create Credentials** → **API Key**
5. Copy the key

**Restrict your key (important):**
- Under **Application restrictions** → select **HTTP referrers**
- Add these referrers:
  - `localhost` (for local development)
  - `https://asaphschu.github.io/*` (for the live GitHub Pages site)
- Under **API restrictions** → select **Restrict key** → choose Maps JavaScript API + Places API

### 2. Add the key to the app

Open `js/config.js` and replace `YOUR_GOOGLE_MAPS_API_KEY_HERE`:

```js
const CONFIG = {
  GOOGLE_MAPS_API_KEY: 'AIzaSy...your-key-here...',
  ...
};
```

### 3. Run the app

**Option A — Local server (recommended):**
```bash
# Python 3
python -m http.server 8080
# then open http://localhost:8080
```

```bash
# Node.js (if installed)
npx serve .
```

**Option B — Open directly in browser:**
Some browsers allow opening `index.html` directly. If the map doesn't load, use the server option above.

---

## First Run

The first load searches **55 areas** across the Bay Area via the Google Places API. Each area takes a few seconds (due to mandatory API rate limiting between pages). **Total time: 3–5 minutes.**

A progress bar at the top counts down the areas, and cafes appear on the map incrementally as each zone completes.

After the search finishes, results are **cached in your browser session** (sessionStorage). Reloading the page restores results instantly. Click the **↺ Refresh** button in the header to start a fresh search.

---

## Cost & Quota

The Google Places API is **paid** but has a generous free tier ($200/month credit). A single full search costs roughly:

| Call type | Count | Cost (est.) |
|---|---|---|
| Nearby Search calls | ~165 (55 zones × 3 pages) | ~$0.03 |
| Place Details calls | Per click | ~$0.017 each |

For personal use, you will likely stay within the free tier.

---

## Customizing

### Adjust chains to exclude
Edit `js/chains.js`. Each entry in `CHAIN_FRAGMENTS` is matched case-insensitively against the cafe name. Remove lines to allow a brand; add lines to exclude more.

### Change the minimum rating
Edit `js/config.js`:
```js
MIN_RATING: 4.0,  // change to 4.2, 4.5, etc.
```

### Add or remove search zones
Edit `js/searchZones.js`. Each zone is a `{ name, lat, lng, area }` object. The `area` value must be one of: `sf`, `eastbay`, `peninsula`, `southbay`, `northbay`.

---

## File Structure

```
index.html          ← main page
css/
  main.css          ← layout + dark mode CSS variables
  markers.css       ← custom map marker styles
  panel.css         ← detail panel styles
js/
  config.js         ← API key + constants (edit this first)
  mapStyles.js      ← light/dark map style arrays
  chains.js         ← chain exclusion list
  searchZones.js    ← 55 Bay Area search zones
  cafeStore.js      ← in-memory deduplicated data store
  placesSearch.js   ← Google Places API search + pagination
  markers.js        ← custom markers + MarkerClusterer
  sidebar.js        ← cafe card list + mobile bottom sheet
  detailPanel.js    ← detail panel (hours, photos, badges)
  filters.js        ← filter/sort controls
  wifi.js           ← WiFi quality from review text analysis
  theme.js          ← dark mode toggle
  app.js            ← entry point (initApp callback)
```

---

## Notes on Data Accuracy

- **Open/Closed**: Based on Google Places data — may not reflect holiday hours or temporary closures
- **Seating (indoor/outdoor)**: Boolean flags from Google Places — availability only, not seat count
- **WiFi quality**: Inferred from customer reviews — not guaranteed to be current or accurate
- **Chain filtering**: Uses name-matching — edge cases may slip through or be over-filtered

---

## Deployment

This app is already live on **GitHub Pages** at:
> https://asaphschu.github.io/good-coffee-bay-area/

To deploy updates, simply push to the `main` branch:
```bash
git add -p
git commit -m "your message"
git push
```

GitHub Pages will serve the updated files within seconds.
