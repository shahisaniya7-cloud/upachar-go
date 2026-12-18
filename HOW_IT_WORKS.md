# How UpacharGo Works — Step-by-Step Implementation Guide

This document explains how **UpacharGo** is designed and built from data collection to deployment, naming the exact files and JavaScript functions so you can trace every feature during code review or viva.

---

## 1. Problem & SDG Alignment

- **UN SDG 3 (Good Health and Well-being), Target 3.8:** Improve access to safe, effective, quality, and affordable essential medicines.
- **Local community problem:** Residents and visitors in Lalitpur and Kathmandu often struggle to verify which nearby pharmacies are open early/late, open on Saturdays, or offer specific services (such as blood pressure checks or lab sample collection).
- **Solution:** A fast, zero-dependency static web application that lets users search, filter, sort, bookmark, add, and update local pharmacy listings directly in the browser.

---

## 2. Data Collection & `data.json` Schema

1. Field research starts with [`data-collection/questionnaire.md`](./data-collection/questionnaire.md).
2. Each pharmacy record is logged in [`data-collection/field-log.csv`](./data-collection/field-log.csv) and verified in [`sources.md`](./sources.md).
3. The public dataset in [`data.json`](./data.json) stores an array of objects under `"pharmacies"`:

```json
{
  "id": "ph-01",
  "name": "Patan Dhoka Pharmacy",
  "location": "Krishna Galli",
  "city": "Lalitpur",
  "category": "Diagnostic & Pharmacy",
  "openingHours": "07:00 AM - 09:30 PM",
  "openingDurationHours": 14.5,
  "openSaturday": true,
  "is24Hours": false,
  "contact": "+977-9849266494",
  "services": ["Lab Sample Collection", "Blood Pressure Check", "Prescription Refill"],
  "image": "images/pharmacies/patan-dhoka.webp",
  "isDemo": false
}
```

Numbers (`openingDurationHours`) are stored as numeric values for accurate sorting and averaging, and booleans (`openSaturday`, `is24Hours`) power instant checkbox filters.

---

## 3. Multi-Page HTML5 Architecture

UpacharGo uses **five semantic HTML5 pages** that share one stylesheet (`style.css`) and one script (`script.js`), differentiated by `<body data-page="...">`:

| File | `data-page` | Responsibility |
| :--- | :--- | :--- |
| [`index.html`](./index.html) | `home` | Hero search bar, quick-filter chips, live summary statistics, and featured pharmacies |
| [`directory.html`](./directory.html) | `directory` | Full search, category/city dropdowns, sorting, toggle filters, URL sharing, favourites, and edit/remove actions |
| [`insights.html`](./insights.html) | `insights` | Live statistics and an interactive native HTML/CSS/JS bar chart (City, Category, Average Hours) |
| [`add.html`](./add.html) | `add` | Validated form for both **adding** a new pharmacy and **updating** an existing one (`add.html?edit=<id>`) |
| [`about.html`](./about.html) | `about` | Community problem statement, project objectives, and UN SDG 3 context |

Every page includes a skip-to-content link, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), ARIA live regions for dynamic feedback, and inline SVG icons with zero external CDN requests.

---

## 4. Responsive Styling & Theme Tokens (`style.css`)

- **Design tokens:** Colours, surfaces, borders, and shadows are defined as CSS custom properties in `:root` (light default) and overridden under `[data-theme="dark"]`.
- **Layout:** CSS Grid handles multi-column card grids, summary stat cards, and 2-column forms; Flexbox handles navigation bars, filter bars, and card action rows.
- **Lazy images:** Pharmacy photos use `.card-photo` with `object-fit: cover` and HTML `loading="lazy" decoding="async"`.

---

## 5. JavaScript Architecture (`script.js`)

All application logic lives inside a single IIFE (`(() => { 'use strict'; ... })()`) organized into clear modules:

### 5.1 Data Loading & Merging (`fetchPharmacies`, `getAllPharmacies`)
- `fetchPharmacies()` fetches `./data.json` with `{ cache: 'no-cache' }`, validates `response.ok` and `Array.isArray(payload.pharmacies)`, and toggles `#loading-state`, `#error-state` (with Retry), `#empty-state`, or `#pharmacy-grid`.
- `getAllPharmacies()` merges three sources into one list without mutating `data.json`:
  1. Custom pharmacies added by the user (`upachargo_custom_pharmacies_v1`).
  2. Built-in pharmacies from `data.json`, overlaid with any local edits (`upachargo_edited_pharmacies_v1`).

### 5.2 Search, Filter & Sort Pipeline (`getFilteredPharmacies`)
Every control updates `state.filters`, syncs the URL via `syncFiltersToURL()`, and re-renders from the full merged list:
1. Filter by `onlyFavourites`, `only24h`, `onlySaturday`, `category`, and `city`.
2. Match free-text search (`q`) case-insensitively across `name`, `location`, `city`, `category`, `openingHours`, and `services`.
3. Copy the filtered array (`[...filtered]`) before sorting (`duration-desc`, `duration-asc`, `name-asc`) so the source array is never mutated in place.

### 5.3 Shareable URLs (`readFiltersFromURL`, `syncFiltersToURL`)
- Active filters are serialized with `URLSearchParams` (`q`, `category`, `city`, `sort`, `fav`, `h24`, `sat`) and written via `window.history.replaceState()` without reloading the page.
- Opening a shared link automatically restores every filter and control state.

### 5.4 Dynamic Statistics & Native Chart (`renderStatistics`, `renderInsightsChart`)
- `renderStatistics()` computes total pharmacies, unique cities (`Set`), average daily opening hours (`reduce`), 24-hour count/percentage, and Saturday availability.
- `renderInsightsChart()` builds interactive horizontal bar buttons using pure HTML/CSS percentages. Clicking any bar navigates to `directory.html?city=...` or `directory.html?category=...`.

### 5.5 Event Delegation (`bindDirectoryEvents`)
- Instead of attaching separate click listeners to each card button (which would break whenever cards re-render), one delegated listener on `#pharmacy-grid` uses `event.target.closest(...)` to handle:
  - `[data-fav-id]` -> `toggleFavourite(id)`
  - `[data-delete-id]` -> `deleteCustomPharmacy(id)`
  - `[data-reset-edit-id]` -> `resetEditedPharmacy(id)`

### 5.6 Validated Add & Update Form (`initEditModeIfRequested`, `handleAddPharmacySubmit`)
- The form uses `novalidate` so custom accessible error messages render under each field (`role="alert"`, `aria-describedby`).
- **Add mode (`add.html`):** Creates a new record with a unique string ID (`custom-${Date.now()}`), calculates `openingDurationHours` via `calculateDurationHours()`, and saves to `localStorage`.
- **Edit mode (`add.html?edit=<id>`):** Loads the existing pharmacy into the form (converting 12-hour `openingHours` back to 24-hour `<input type="time">` values via `parseTimeRangeTo24h()`), updates the heading/button to "Update Pharmacy", and saves edits back to `localStorage` (either updating the custom record in place or saving an override in `upachargo_edited_pharmacies_v1`).
- **XSS protection:** Every user-supplied string rendered into HTML passes through `escapeHTML()`.

---

## 6. Viva Quick-Check Questions

Be prepared to explain:
1. Why `fetch('./data.json')` requires an HTTP server (`python3 -m http.server 8000` or GitHub Pages) instead of `file://`.
2. Why `[...filtered].sort(...)` copies the array before sorting.
3. Why event delegation (`closest()`) is used on `#pharmacy-grid` instead of per-button listeners.
4. How `URLSearchParams` and `localStorage` work together without a backend database.
5. How `escapeHTML()` prevents Cross-Site Scripting (XSS) when rendering user-added or edited pharmacies.
