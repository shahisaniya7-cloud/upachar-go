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

## 6. Live GitHub Pages Verification Evidence

- **Live URL:** https://shahisaniya7-cloud.github.io/upachar-go/

### 6.1 HTTP Requests (Chrome DevTools → Network Tab)
- **Observed live status codes:** `HTTP/2 200` for `index.html` (`content-type: text/html; charset=utf-8`), `data.json` (`content-type: application/json; charset=utf-8`), `style.css`, and `script.js` over HTTPS.
- **Screenshot:** ![HTTP Requests](./screenshots/01-http-requests.png)

### 6.2 HTTP Response Headers & HTTPS
Observed from `https://shahisaniya7-cloud.github.io/upachar-go/data.json` on 18 December 2026:

```text
HTTP/2 200
server: GitHub.com
content-type: application/json; charset=utf-8
strict-transport-security: max-age=31556952
access-control-allow-origin: *
cache-control: max-age=600
etag: "6b2564ff-1fe3"
last-modified: Fri, 18 Dec 2026 16:53:19 GMT
x-github-edge-region: centralindia
```

- **Screenshot:** ![Response Headers](./screenshots/02-response-headers.png)

### 6.3 Caching Behavior (`Cache-Control`, `ETag`, `304` / Disk Cache)
- GitHub Pages returns `cache-control: max-age=600` (10 minutes) alongside `etag` and `last-modified` validators so repeat loads of `style.css` and `script.js` serve from browser cache or revalidate with `304 Not Modified`.
- `fetch('./data.json', { cache: 'no-cache' })` in `script.js` forces conditional revalidation with the server so updated pharmacy data appears immediately.
- **Screenshot:** ![Caching Headers](./screenshots/03-caching.png)

### 6.4 URL Structure (`URLSearchParams`)
- Filtered views encode active filters cleanly in the query string, e.g.:
  `https://shahisaniya7-cloud.github.io/upachar-go/directory.html?city=Lalitpur&sat=1`
- **Screenshot:** ![URL Structure](./screenshots/04-url-structure.jpeg)

### 6.5 DNS Resolution
Observed from `nslookup shahisaniya7-cloud.github.io`:

```text
Server:   eipdns.ntc.net.np
Address:  2407:1400:0:5::

Non-authoritative answer:
Name:     shahisaniya7-cloud.github.io
Addresses: 2606:50c0:8003::153
           2606:50c0:8000::153
           2606:50c0:8001::153
           2606:50c0:8002::153
           185.199.108.153
           185.199.109.153
           185.199.110.153
           185.199.111.153
```

These IPv6 (AAAA) and IPv4 (A) records belong to GitHub Pages' Fastly CDN edge network.
- **Screenshot:** ![DNS Lookup](./screenshots/05-dns-lookup.png)

### 6.6 Lighthouse Accessibility Audit
- **Audit Target:** `https://shahisaniya7-cloud.github.io/upachar-go/` (Google Lighthouse 13.9.0, 18 December 2026)
- **Observed Accessibility Score:** **96 / 100** (passes the 90+ target)
- **Screenshot:** ![Lighthouse Report](./lighthouse.jpeg)