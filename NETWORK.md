# Network & Client-Side Architecture — UpacharGo

## 1. Architecture Overview

UpacharGo is a **100% static, zero-dependency front-end web application** designed to run directly from static file hosting (such as GitHub Pages) with no backend server, no database, no build step, and no external CDN or third-party API calls.

```text
Browser
 ├── GET /index.html      (Semantic HTML5 document)
 ├── GET /style.css       (Design system, responsive layout, dark/light themes)
 ├── GET /script.js       (ES6+ application logic)
 └── fetch('./data.json') (Structured pharmacy directory dataset)
        │
        ├── Merged with localStorage ('upachargo_custom_pharmacies_v1')
        ├── Cross-referenced with localStorage ('upachargo_favourites_v1')
        └── Synchronized with URL query parameters via URLSearchParams
```

---

## 2. Network Requests

| Resource | Method | Purpose | Caching / Handling |
| :--- | :--- | :--- | :--- |
| `index.html` | `GET` | Entry HTML document | Standard browser HTTP caching |
| `style.css` | `GET` | Stylesheet (light/dark tokens, layout) | Standard browser HTTP caching |
| `script.js` | `GET` | Deferred ES6+ application script | Loaded with `defer` to avoid render blocking |
| `./data.json` | `GET` (`fetch`) | Loads initial pharmacy records | `cache: 'no-cache'` so dataset updates appear immediately |

### Zero External Requests
- **No external fonts** (uses modern native system sans-serif font stack for instant First Contentful Paint and offline reliability).
- **No external icon libraries or CSS/JS CDNs** (all icons and logo marks are lightweight inline SVGs).
- **No analytics or tracking scripts**.

---

## 3. Data Fetching & Resilience (`fetch()`)

In `script.js`, `fetchPharmacies()` handles the full request lifecycle:

1. **Loading State:** Displays animated skeleton cards (`#loading-state`) with `aria-busy="true"` while the `fetch('./data.json')` promise is pending.
2. **Validation:** Checks `response.ok` (HTTP 200–299) and validates that the parsed JSON contains a `pharmacies` array.
3. **Error State & Retry:** If the request fails (e.g., network offline, missing file, or browser blocking `fetch()` on `file://` URLs due to CORS), the UI displays `#error-state` with a clear diagnostic message and a **Retry Loading** button.
4. **Empty State:** When filters or favourites match zero records, `#empty-state` is shown with a one-click **Clear All Filters** action.

---

## 4. Client-Side State & URL Synchronization

### `URLSearchParams` (Shareable Filtered Views)
Active filters are encoded into the URL query string using `URLSearchParams` and updated without page reloads via `window.history.replaceState()`:

| Query Parameter | Example | Meaning |
| :--- | :--- | :--- |
| `q` | `?q=insulin` | Search query text |
| `category` | `?category=24-Hour+Pharmacy` | Selected category filter |
| `city` | `?city=Kathmandu` | Selected city filter |
| `sort` | `?sort=duration-desc` | Active sort order |
| `fav` | `?fav=1` | Favourites-only toggle |
| `h24` | `?h24=1` | 24-hour-only toggle |
| `sat` | `?sat=1` | Open-Saturday-only toggle |

When a shared link is opened, `readFiltersFromURL()` restores the exact filtered view automatically.

### `localStorage` Keys
- `upachargo_favourites_v1`: JSON array of bookmarked pharmacy IDs.
- `upachargo_custom_pharmacies_v1`: JSON array of pharmacies submitted through the **Add Pharmacy** form.
- `upachargo_edited_pharmacies_v1`: JSON object mapping built-in pharmacy IDs to locally updated pharmacy fields.
- `upachargo_theme_v1`: User theme preference (`"light"` or `"dark"`).

All `localStorage` calls are wrapped in `try / catch` blocks so the app remains functional even if browser storage is restricted.

---

## 5. Local Development & CORS Note

Modern browsers restrict `fetch('./data.json')` when opening `index.html` directly via the `file://` protocol. To test locally over HTTP:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser. On **GitHub Pages**, files are served over HTTPS automatically, so `fetch('./data.json')` works out of the box.

---

## 6. Live GitHub Pages Verification Evidence (Add Your Actual Screenshots Here)

- **Expected Live URL:** `https://shahisaniya7-cloud.github.io/upachar-go/`

> **Instructions:** After enabling GitHub Pages on `main`, create a `screenshots/` folder in this repository, capture each real screenshot from your own live site, and record the observed values below.

### 6.1 HTTP Requests (Chrome DevTools → Network Tab)
- **What to capture:** Open `https://shahisaniya7-cloud.github.io/upachar-go/directory.html`, press `F12` → **Network** tab → reload (`Cmd+R` / `Ctrl+R`). Show `directory.html`, `style.css`, `script.js`, and `data.json` returning HTTP `200`.
- **Observed status codes:** `[To fill after live check]`
- **Screenshot:** `![HTTP Requests](./screenshots/01-http-requests.png)`

### 6.2 HTTP Response Headers & HTTPS
- **What to capture:** Click `data.json` in the Network tab → **Headers** panel. Highlight `Status Code: 200`, `content-type: application/json`, `server: GitHub.com`, and HTTPS (`https://`).
- **Observed headers:** `[To fill: content-type, server, cache-control, etag]`
- **Screenshot:** `![Response Headers](./screenshots/02-response-headers.png)`

### 6.3 Caching Behavior (`Cache-Control`, `ETag`, `304` / Disk Cache)
- **What to capture:** Reload the page a second time (with "Disable cache" **unchecked**). Show `304 Not Modified` or `(disk cache)` on `style.css` / `script.js` and fresh `200` / `304` validation on `data.json`.
- **Observed second-load result:** `[To fill after live check]`
- **Screenshot:** `![Caching Headers](./screenshots/03-caching.png)`

### 6.4 URL Structure (`URLSearchParams`)
- **What to capture:** Filter pharmacies on `directory.html` (e.g. City = Lalitpur, Open Saturday checked) and screenshot the browser address bar showing:
  `https://shahisaniya7-cloud.github.io/upachar-go/directory.html?city=Lalitpur&sat=1`
- **Screenshot:** `![URL Structure](./screenshots/04-url-structure.png)`

### 6.5 DNS Resolution
- **What to capture:** Run `nslookup shahisaniya7-cloud.github.io` (or `dig shahisaniya7-cloud.github.io`) in Terminal and screenshot the DNS A/AAAA/CNAME records resolving to GitHub Pages IP addresses.
- **Observed DNS result:** `[To fill from terminal output]`
- **Screenshot:** `![DNS Lookup](./screenshots/05-dns-lookup.png)`

### 6.6 Lighthouse Accessibility Audit
- **What to capture:** Open the live site in Chrome DevTools → **Lighthouse** → select **Accessibility** → click **Analyze page load**, save the screenshot as `lighthouse.png` in the project root, and record your score below (target: 90+).
- **Observed Accessibility Score:** `[To fill: e.g. 96 / 100]`
- **Screenshot:** `![Lighthouse Report](./lighthouse.png)`

