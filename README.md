# UpacharGo — Local Pharmacy Discovery Platform for Nepal

**Tagline:** *Healthcare, closer to you.*  
**SDG Alignment:** UN SDG 3 — Good Health and Well-being (Target 3.8: Access to essential medicines)

UpacharGo is a clean, lightweight, responsive static web application that helps residents and travellers in Nepal discover local pharmacies by city, category, daily opening duration, 24-hour emergency availability, Saturday schedules, and healthcare services.

---

## Features

- **Modern Responsive UI:** Clean emerald, white, soft gray, and deep charcoal aesthetic across mobile, tablet, and desktop.
- **Dark & Light Mode:** Accessible high-contrast themes with saved user preference in `localStorage`.
- **Dynamic Data Loading:** Loads pharmacy records asynchronously from `data.json` via `fetch()`, with dedicated loading skeleton, error + retry, and empty states.
- **Real-Time Search, Filtering & Sorting:**
  - Live search across pharmacy name, area, city, category, and services.
  - Category and location (city) dropdown filters.
  - Quick toggles for **Favourites Only**, **24-Hour Only**, and **Open Saturday**.
  - Ascending/descending sorting by opening duration and alphabetical sorting.
- **Shareable Filtered URLs:** Uses `URLSearchParams` and `history.replaceState` so any filtered view can be copied and shared directly.
- **Automatic Summary Statistics:** Dynamically calculates total pharmacies, unique cities, average daily opening duration, 24-hour count/percentage, and Saturday availability.
- **Interactive Pharmacy Insights:** Native HTML/CSS/JS bar chart comparing coverage by city, category, and average opening hours per city—clicking any bar filters the directory.
- **Favourites Persistence:** Bookmark pharmacies with `localStorage` persistence and a live navbar counter.
- **Add & Update Pharmacy Form:** Validated client-side form that calculates opening duration, lets users add new pharmacies or edit existing ones (`add.html?edit=<id>`), persists changes in `localStorage`, and immediately updates stats, directory, and charts.

---

## Tech Stack (Zero Dependencies)

- **HTML5** (Semantic landmarks, accessible forms, inline SVG logo and icons)
- **CSS3** (Custom properties, CSS Grid & Flexbox, dark mode, responsive breakpoints)
- **Vanilla JavaScript (ES6+)** (`fetch()`, `URLSearchParams`, `localStorage`, DOM event delegation)
- **JSON** (`data.json` structured pharmacy dataset)

No frameworks, no external libraries, no backend, and no build step required.

---

## Project Structure

```text
UpacharGo/
├── index.html          # Home page (hero search, quick filters, stats, featured preview)
├── directory.html      # Find Pharmacy page (search, filters, sorting, URLSearchParams, favourites, edit)
├── insights.html       # Pharmacy Insights page (summary stats & interactive native bar chart)
├── add.html            # Add / Update Pharmacy page (validated form with localStorage persistence)
├── about.html          # About page (community problem, project objectives & UN SDG 3)
├── style.css           # Light-default & dark theme tokens, components, and responsive rules
├── script.js           # Shared modular ES6+ application logic across all pages
├── data.json           # Local pharmacy dataset (15 records in Lalitpur & Kathmandu)
├── images/             # Site favicon (favicon.svg) and pharmacy photos (images/pharmacies/)
├── screenshots/        # Live GitHub Pages Network & DNS verification screenshots
├── data-collection/    # Field questionnaire, field-log.csv, and filled-form-F01.md
├── sources.md          # Verification log, references, and data transparency documentation
├── HOW_IT_WORKS.md     # Step-by-step architecture and implementation guide
├── NETWORK.md          # Client-side network, fetch(), URLSearchParams, and live evidence
├── AI_LOG.md           # Transparent academic AI assistance log
└── README.md           # Project overview and deployment guide
```

---

## Running Locally

Because browsers restrict `fetch('./data.json')` on `file://` URLs, serve the folder with any static HTTP server:

```bash
# Using Python 3 (built into macOS/Linux)
python3 -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

---

## Live Deployment (GitHub Pages)

- **Repository:** https://github.com/shahisaniya7-cloud/upachar-go
- **Live URL:** `https://shahisaniya7-cloud.github.io/upachar-go/` *(enable GitHub Pages under Repository Settings → Pages → Deploy from branch `main` / `(root)`)*

## Data Verification & Field Evidence

The dataset in [`data.json`](./data.json) contains **15 local pharmacies** (`ph-01`–`ph-15`) across Lalitpur and Kathmandu with signboard photos in [`images/pharmacies/`](./images/pharmacies/). Complete the verification dates, consent records, and field notes in [`sources.md`](./sources.md) and [`data-collection/`](./data-collection/) before final submission.
