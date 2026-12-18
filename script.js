/**
 * UpacharGo — Multi-Page Application Script (Vanilla ES6+)
 * --------------------------------------------------------
 * Shared across:
 *   - index.html     (Home: hero search, live stats, featured 24h pharmacies)
 *   - directory.html (Find Pharmacy: search, filters, sorting, URLSearchParams, favourites)
 *   - insights.html  (Insights: live stats + interactive native bar chart)
 *   - add.html       (Add Pharmacy: validated form with localStorage persistence)
 *   - about.html     (About: community problem, objectives & UN SDG 3)
 */

(() => {
  'use strict';

  /* ===================== 1. CONSTANTS & STATE ===================== */

  const DATA_URL = './data.json';

  const STORAGE_KEYS = {
    FAVOURITES: 'upachargo_favourites_v1',
    CUSTOM_PHARMACIES: 'upachargo_custom_pharmacies_v1',
    EDITED_PHARMACIES: 'upachargo_edited_pharmacies_v1',
    THEME: 'upachargo_theme_v1',
  };

  const PAGE = document.body.dataset.page || 'home';

  const state = {
    basePharmacies: [],
    customPharmacies: [],
    editedPharmacies: {},
    editingId: null,
    favourites: new Set(),
    chartMode: 'city', // 'city' | 'category' | 'avgHours'
    filters: {
      search: '',
      category: 'all',
      city: 'all',
      sort: 'default',
      onlyFavourites: false,
      only24h: false,
      onlySaturday: false,
    },
  };

  /* ===================== 2. DOM REFERENCES ===================== */

  const dom = {
    // Shared Header & Footer
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    mainNav: document.getElementById('main-nav'),
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    navFavBtn: document.getElementById('nav-favourites-btn'),
    navFavCount: document.getElementById('nav-fav-count'),
    footerYear: document.getElementById('footer-year'),
    toastContainer: document.getElementById('toast-container'),

    // Home
    heroSearchForm: document.getElementById('hero-search-form'),
    heroSearchInput: document.getElementById('hero-search-input'),
    featuredGrid: document.getElementById('featured-grid'),

    // Statistics (Home & Insights)
    statTotal: document.getElementById('stat-total'),
    statCitiesMeta: document.getElementById('stat-cities-meta'),
    statAvgHours: document.getElementById('stat-avg-hours'),
    stat24h: document.getElementById('stat-24h'),
    stat24hPct: document.getElementById('stat-24h-pct'),
    statSaturday: document.getElementById('stat-saturday'),
    statSaturdayPct: document.getElementById('stat-saturday-pct'),

    // Directory
    filterSearch: document.getElementById('filter-search'),
    filterCategory: document.getElementById('filter-category'),
    filterLocation: document.getElementById('filter-location'),
    filterSort: document.getElementById('filter-sort'),
    toggleFavourites: document.getElementById('toggle-favourites'),
    toggle24h: document.getElementById('toggle-24h'),
    toggleSaturday: document.getElementById('toggle-saturday'),
    shareUrlBtn: document.getElementById('share-url-btn'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    resultsCount: document.getElementById('results-count'),
    loadingState: document.getElementById('loading-state'),
    errorState: document.getElementById('error-state'),
    errorMessage: document.getElementById('error-message'),
    retryFetchBtn: document.getElementById('retry-fetch-btn'),
    emptyState: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptyMessage: document.getElementById('empty-message'),
    emptyResetBtn: document.getElementById('empty-reset-btn'),
    pharmacyGrid: document.getElementById('pharmacy-grid'),

    // Insights
    chartModeBtns: document.querySelectorAll('[data-chart-mode]'),
    chartTitle: document.getElementById('chart-title'),
    chartCaption: document.getElementById('chart-caption'),
    insightsChart: document.getElementById('insights-chart'),

    // Add / Edit Pharmacy
    addHeading: document.getElementById('add-heading'),
    addSubtitle: document.getElementById('add-subtitle'),
    addSubmitBtn: document.getElementById('add-submit-btn'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),
    addForm: document.getElementById('add-pharmacy-form'),
    addName: document.getElementById('add-name'),
    addCategory: document.getElementById('add-category'),
    addArea: document.getElementById('add-area'),
    addCity: document.getElementById('add-city'),
    addContact: document.getElementById('add-contact'),
    addServices: document.getElementById('add-services'),
    addIs24h: document.getElementById('add-is-24h'),
    addOpenSaturday: document.getElementById('add-open-saturday'),
    addOpenTime: document.getElementById('add-open-time'),
    addCloseTime: document.getElementById('add-close-time'),
    addResetBtn: document.getElementById('add-reset-btn'),
    addSuccessBanner: document.getElementById('add-success-banner'),
    addSuccessText: document.getElementById('add-success-text'),
  };

  /* ===================== 3. UTILITY HELPERS ===================== */

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or restricted mode errors
    }
  }

  function getAllPharmacies() {
    const mergedBase = state.basePharmacies.map((pharmacy) => {
      const override = state.editedPharmacies[pharmacy.id];
      return override
        ? { ...pharmacy, ...override, id: pharmacy.id, isEdited: true }
        : pharmacy;
    });
    return [...state.customPharmacies, ...mergedBase];
  }

  function showToast(message) {
    if (!dom.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function formatTime12Hour(timeStr) {
    const [hourStr, minStr] = timeStr.split(':');
    const hourNum = Number(hourStr);
    const suffix = hourNum >= 12 ? 'PM' : 'AM';
    const hour12 = hourNum % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${minStr} ${suffix}`;
  }

  function parseTime12To24(time12Str) {
    const match = String(time12Str || '')
      .trim()
      .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return null;
    let hours = Number(match[1]);
    const mins = match[2];
    const period = match[3].toUpperCase();
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return `${String(hours).padStart(2, '0')}:${mins}`;
  }

  function parseTimeRangeTo24h(openingHours) {
    const parts = String(openingHours || '').split('-');
    if (parts.length !== 2) return { openTime: '07:00', closeTime: '21:00' };
    const openTime = parseTime12To24(parts[0]) || '07:00';
    const closeTime = parseTime12To24(parts[1]) || '21:00';
    return { openTime, closeTime };
  }

  function calculateDurationHours(openTime, closeTime) {
    const [openH, openM] = openTime.split(':').map(Number);
    const [closeH, closeM] = closeTime.split(':').map(Number);
    const startMins = openH * 60 + openM;
    let endMins = closeH * 60 + closeM;

    if (endMins <= startMins) {
      endMins += 24 * 60;
    }

    return Math.round(((endMins - startMins) / 60) * 10) / 10;
  }

  /* ===================== 4. THEME MANAGEMENT (LIGHT DEFAULT) ===================== */

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    if (dom.themeToggleBtn) {
      dom.themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      dom.themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  }

  function initTheme() {
    const saved = readStorage(STORAGE_KEYS.THEME, null);
    applyTheme(saved === 'dark' ? 'dark' : 'light');
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    writeStorage(STORAGE_KEYS.THEME, next);
    showToast(`Switched to ${next} mode`);
  }

  /* ===================== 5. SHARED LOCAL DATA ===================== */

  function loadLocalData() {
    const savedFavs = readStorage(STORAGE_KEYS.FAVOURITES, []);
    state.favourites = new Set(Array.isArray(savedFavs) ? savedFavs : []);

    const savedCustom = readStorage(STORAGE_KEYS.CUSTOM_PHARMACIES, []);
    state.customPharmacies = Array.isArray(savedCustom) ? savedCustom : [];

    const savedEdits = readStorage(STORAGE_KEYS.EDITED_PHARMACIES, {});
    state.editedPharmacies =
      savedEdits && typeof savedEdits === 'object' && !Array.isArray(savedEdits)
        ? savedEdits
        : {};
  }

  function updateFavouriteCounter() {
    if (!dom.navFavCount) return;
    if (state.basePharmacies.length > 0) {
      const validIds = new Set(getAllPharmacies().map((p) => p.id));
      let activeCount = 0;
      state.favourites.forEach((id) => {
        if (validIds.has(id)) activeCount += 1;
      });
      dom.navFavCount.textContent = String(activeCount);
    } else {
      dom.navFavCount.textContent = String(state.favourites.size);
    }
  }

  /* ===================== 6. URL SEARCH PARAMS (DIRECTORY) ===================== */

  function readFiltersFromURL() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('q')) state.filters.search = params.get('q') || '';
    if (params.has('category')) state.filters.category = params.get('category') || 'all';
    if (params.has('city')) state.filters.city = params.get('city') || 'all';
    if (params.has('sort')) state.filters.sort = params.get('sort') || 'default';
    if (params.get('fav') === '1') state.filters.onlyFavourites = true;
    if (params.get('h24') === '1') state.filters.only24h = true;
    if (params.get('sat') === '1') state.filters.onlySaturday = true;
  }

  function syncFiltersToURL() {
    if (PAGE !== 'directory') return;
    const params = new URLSearchParams();
    const { search, category, city, sort, onlyFavourites, only24h, onlySaturday } = state.filters;

    if (search.trim()) params.set('q', search.trim());
    if (category !== 'all') params.set('category', category);
    if (city !== 'all') params.set('city', city);
    if (sort !== 'default') params.set('sort', sort);
    if (onlyFavourites) params.set('fav', '1');
    if (only24h) params.set('h24', '1');
    if (onlySaturday) params.set('sat', '1');

    const queryString = params.toString();
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;

    window.history.replaceState(null, '', newUrl);
  }

  async function copyShareableURL() {
    syncFiltersToURL();
    const url = window.location.href;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        showToast('Shareable URL copied');
      } else {
        window.prompt('Copy this shareable URL:', url);
      }
    } catch {
      window.prompt('Copy this shareable URL:', url);
    }
  }

  /* ===================== 7. DATA FETCHING ===================== */

  function setDirectoryViewState(view) {
    if (!dom.loadingState) return;
    dom.loadingState.classList.toggle('hidden', view !== 'loading');
    dom.errorState.classList.toggle('hidden', view !== 'error');
    dom.emptyState.classList.toggle('hidden', view !== 'empty');
    dom.pharmacyGrid.classList.toggle('hidden', view !== 'grid');
  }

  async function fetchPharmacies() {
    if (PAGE === 'directory') {
      setDirectoryViewState('loading');
      if (dom.resultsCount) dom.resultsCount.textContent = 'Loading...';
    }

    try {
      const response = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while loading data.json`);
      }

      const payload = await response.json();
      if (!payload || !Array.isArray(payload.pharmacies)) {
        throw new Error('Invalid dataset format: expected a "pharmacies" array.');
      }

      state.basePharmacies = payload.pharmacies;
      updateFavouriteCounter();
      renderStatistics();

      if (PAGE === 'home') {
        renderFeaturedPharmacies();
      } else if (PAGE === 'directory') {
        populateFilterDropdowns();
        syncControlsFromState();
        renderDirectory();
      } else if (PAGE === 'insights') {
        renderInsightsChart();
      } else if (PAGE === 'add') {
        initEditModeIfRequested();
      }
    } catch (error) {
      if (PAGE === 'directory' && dom.errorMessage) {
        dom.errorMessage.textContent =
          `Could not load data.json (${error.message}). Serve over HTTP (e.g. python3 -m http.server) or GitHub Pages.`;
        if (dom.resultsCount) dom.resultsCount.textContent = 'Error loading pharmacies.';
        setDirectoryViewState('error');
      } else if (PAGE === 'home' && dom.featuredGrid) {
        dom.featuredGrid.innerHTML =
          '<p class="section-subtitle">Unable to load pharmacies. Run a local HTTP server or view on GitHub Pages.</p>';
      } else if (PAGE === 'insights' && dom.insightsChart) {
        dom.insightsChart.innerHTML =
          '<p class="section-subtitle">Unable to load data.json for insights.</p>';
      }
    }
  }

  /* ===================== 8. SHARED RENDERERS ===================== */

  function renderStatistics() {
    if (!dom.statTotal) return;
    const all = getAllPharmacies();
    const total = all.length;

    if (total === 0) {
      dom.statTotal.textContent = '0';
      dom.statAvgHours.textContent = '0h';
      dom.stat24h.textContent = '0';
      dom.statSaturday.textContent = '0';
      return;
    }

    const uniqueCities = new Set(all.map((p) => p.city)).size;
    const totalHours = all.reduce((sum, p) => sum + Number(p.openingDurationHours || 0), 0);
    const avgHours = (totalHours / total).toFixed(1);
    const count24h = all.filter((p) => p.is24Hours).length;
    const countSaturday = all.filter((p) => p.openSaturday).length;
    const pct24h = Math.round((count24h / total) * 100);
    const pctSaturday = Math.round((countSaturday / total) * 100);

    dom.statTotal.textContent = String(total);
    dom.statCitiesMeta.textContent = `Pharmacies · ${uniqueCities} ${uniqueCities === 1 ? 'city' : 'cities'}`;
    dom.statAvgHours.textContent = `${avgHours}h`;
    dom.stat24h.textContent = String(count24h);
    dom.stat24hPct.textContent = `24-hour (${pct24h}%)`;
    dom.statSaturday.textContent = String(countSaturday);
    dom.statSaturdayPct.textContent = `Open Saturday (${pctSaturday}%)`;
  }

  function createPharmacyCardHTML(pharmacy) {
    const isFav = state.favourites.has(pharmacy.id);
    const safeTel = String(pharmacy.contact || '').replace(/[^+\d]/g, '');

    const servicesMarkup = (pharmacy.services || [])
      .map((service) => `<span class="service-tag">${escapeHTML(service)}</span>`)
      .join('');

    const badges = [
      `<span class="badge badge-category">${escapeHTML(pharmacy.category)}</span>`,
      pharmacy.is24Hours ? '<span class="badge badge-24h">24 Hours</span>' : '',
      pharmacy.isCustom ? '<span class="badge badge-custom">Added Locally</span>' : '',
      pharmacy.isEdited ? '<span class="badge badge-edited">Updated Locally</span>' : '',
    ]
      .filter(Boolean)
      .join('');

    const hoursSummary = pharmacy.is24Hours
      ? 'Open 24 Hours'
      : `${pharmacy.openingHours} · ${pharmacy.openingDurationHours}h`;

    const satBadge = pharmacy.openSaturday
      ? '<span class="meta-pill-sat">Sat Open</span>'
      : '<span class="meta-pill-closed">Sat Closed</span>';

    const cardActionsRow =
      PAGE === 'directory'
        ? `
          <div class="card-footer-actions">
            <a
              href="add.html?edit=${encodeURIComponent(pharmacy.id)}"
              class="edit-pharmacy-btn"
              aria-label="Edit ${escapeHTML(pharmacy.name)}"
            >
              Edit
            </a>
            ${
              pharmacy.isEdited
                ? `
                  <button
                    type="button"
                    class="reset-edit-btn"
                    data-reset-edit-id="${escapeHTML(pharmacy.id)}"
                    aria-label="Revert local changes for ${escapeHTML(pharmacy.name)}"
                  >
                    Revert
                  </button>
                `
                : ''
            }
            ${
              pharmacy.isCustom
                ? `
                  <button
                    type="button"
                    class="delete-custom-btn"
                    data-delete-id="${escapeHTML(pharmacy.id)}"
                    aria-label="Remove ${escapeHTML(pharmacy.name)}"
                  >
                    Remove
                  </button>
                `
                : ''
            }
          </div>
        `
        : '';

    return `
      <article class="pharmacy-card">
        <div>
          ${
            pharmacy.image
              ? `<img class="card-photo" src="${escapeHTML(pharmacy.image)}" alt="${escapeHTML(pharmacy.name)}" loading="lazy" decoding="async">`
              : ''
          }
          <div class="card-top">
            <div class="card-badges">${badges}</div>
            <button
              type="button"
              class="fav-btn"
              data-fav-id="${escapeHTML(pharmacy.id)}"
              aria-pressed="${isFav}"
              aria-label="${isFav ? 'Remove' : 'Save'} ${escapeHTML(pharmacy.name)}"
              title="${isFav ? 'Remove from favourites' : 'Save to favourites'}"
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>
          </div>

          <h3 class="card-title">${escapeHTML(pharmacy.name)}</h3>
          <p class="card-location">${escapeHTML(pharmacy.location)}</p>

          <div class="card-meta">
            <div class="card-meta-line">
              <span>${escapeHTML(hoursSummary)}</span>
              ${satBadge}
            </div>
            <div class="card-meta-line">
              <a class="detail-link" href="tel:${escapeHTML(safeTel)}">${escapeHTML(pharmacy.contact)}</a>
            </div>
          </div>
        </div>

        <div>
          <div class="card-services" aria-label="Services">
            ${servicesMarkup}
          </div>
          ${cardActionsRow}
        </div>
      </article>
    `;
  }

  /* ===================== 9. HOME PAGE ===================== */

  function renderFeaturedPharmacies() {
    if (!dom.featuredGrid) return;
    const all = getAllPharmacies();
    const open24h = all.filter((p) => p.is24Hours);
    const featured = (
      open24h.length > 0
        ? open24h
        : [...all].sort((a, b) => Number(b.openingDurationHours || 0) - Number(a.openingDurationHours || 0))
    ).slice(0, 3);
    dom.featuredGrid.innerHTML = featured.map(createPharmacyCardHTML).join('');
  }

  /* ===================== 10. DIRECTORY PAGE ===================== */

  function populateFilterDropdowns() {
    if (!dom.filterCategory || !dom.filterLocation) return;
    const all = getAllPharmacies();
    const categories = [...new Set(all.map((p) => p.category))].sort((a, b) => a.localeCompare(b));
    const cities = [...new Set(all.map((p) => p.city))].sort((a, b) => a.localeCompare(b));

    const prevCategory = state.filters.category;
    const prevCity = state.filters.city;

    dom.filterCategory.innerHTML =
      '<option value="all">All Categories</option>' +
      categories
        .map((cat) => `<option value="${escapeHTML(cat)}">${escapeHTML(cat)}</option>`)
        .join('');

    dom.filterLocation.innerHTML =
      '<option value="all">All Cities</option>' +
      cities
        .map((city) => `<option value="${escapeHTML(city)}">${escapeHTML(city)}</option>`)
        .join('');

    dom.filterCategory.value = categories.includes(prevCategory) ? prevCategory : 'all';
    dom.filterLocation.value = cities.includes(prevCity) ? prevCity : 'all';
    state.filters.category = dom.filterCategory.value;
    state.filters.city = dom.filterLocation.value;
  }

  function syncControlsFromState() {
    if (PAGE !== 'directory') return;
    dom.filterSearch.value = state.filters.search;
    dom.filterCategory.value = state.filters.category;
    dom.filterLocation.value = state.filters.city;
    dom.filterSort.value = state.filters.sort;
    dom.toggleFavourites.checked = state.filters.onlyFavourites;
    dom.toggle24h.checked = state.filters.only24h;
    dom.toggleSaturday.checked = state.filters.onlySaturday;
    if (dom.navFavBtn && dom.navFavBtn.tagName === 'BUTTON') {
      dom.navFavBtn.setAttribute('aria-pressed', String(state.filters.onlyFavourites));
    }
  }

  function resetAllFilters() {
    state.filters = {
      search: '',
      category: 'all',
      city: 'all',
      sort: 'default',
      onlyFavourites: false,
      only24h: false,
      onlySaturday: false,
    };
    syncControlsFromState();
    syncFiltersToURL();
    renderDirectory();
  }

  function getFilteredPharmacies() {
    const all = getAllPharmacies();
    const query = state.filters.search.trim().toLowerCase();

    const filtered = all.filter((pharmacy) => {
      if (state.filters.onlyFavourites && !state.favourites.has(pharmacy.id)) return false;
      if (state.filters.only24h && !pharmacy.is24Hours) return false;
      if (state.filters.onlySaturday && !pharmacy.openSaturday) return false;
      if (state.filters.category !== 'all' && pharmacy.category !== state.filters.category) {
        return false;
      }
      if (state.filters.city !== 'all' && pharmacy.city !== state.filters.city) return false;

      if (query) {
        const searchableText = [
          pharmacy.name,
          pharmacy.location,
          pharmacy.city,
          pharmacy.category,
          pharmacy.openingHours,
          ...(pharmacy.services || []),
        ]
          .join(' ')
          .toLowerCase();

        if (!searchableText.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    switch (state.filters.sort) {
      case 'duration-desc':
        sorted.sort((a, b) => b.openingDurationHours - a.openingDurationHours);
        break;
      case 'duration-asc':
        sorted.sort((a, b) => a.openingDurationHours - b.openingDurationHours);
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return sorted;
  }

  function renderDirectory() {
    if (!dom.pharmacyGrid) return;
    const allCount = getAllPharmacies().length;
    const filtered = getFilteredPharmacies();

    dom.resultsCount.textContent = `${filtered.length} of ${allCount} ${
      allCount === 1 ? 'pharmacy' : 'pharmacies'
    }`;

    if (filtered.length === 0) {
      if (state.filters.onlyFavourites && state.favourites.size === 0) {
        dom.emptyTitle.textContent = 'No favourites saved yet';
        dom.emptyMessage.textContent = 'Tap the heart on any pharmacy card to bookmark it.';
      } else {
        dom.emptyTitle.textContent = 'No pharmacies found';
        dom.emptyMessage.textContent = 'Try a different search or clear your filters.';
      }
      setDirectoryViewState('empty');
      return;
    }

    dom.pharmacyGrid.innerHTML = filtered.map(createPharmacyCardHTML).join('');
    setDirectoryViewState('grid');
  }

  /* ===================== 11. INSIGHTS PAGE ===================== */

  function renderInsightsChart() {
    if (!dom.insightsChart) return;
    const all = getAllPharmacies();
    let entries = [];
    let unitSuffix = '';

    if (state.chartMode === 'city') {
      dom.chartTitle.textContent = 'Pharmacies by City';
      dom.chartCaption.textContent = 'Click a city bar to open matching pharmacies.';
      const counts = {};
      all.forEach((p) => {
        counts[p.city] = (counts[p.city] || 0) + 1;
      });
      entries = Object.entries(counts)
        .map(([label, value]) => ({ label, value, filterType: 'city' }))
        .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
    } else if (state.chartMode === 'category') {
      dom.chartTitle.textContent = 'Pharmacies by Category';
      dom.chartCaption.textContent = 'Click a category bar to open matching pharmacies.';
      const counts = {};
      all.forEach((p) => {
        counts[p.category] = (counts[p.category] || 0) + 1;
      });
      entries = Object.entries(counts)
        .map(([label, value]) => ({ label, value, filterType: 'category' }))
        .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
    } else {
      dom.chartTitle.textContent = 'Average Opening Hours by City';
      dom.chartCaption.textContent = 'Hours open per day — click a city to view pharmacies.';
      unitSuffix = 'h';
      const totals = {};
      all.forEach((p) => {
        if (!totals[p.city]) totals[p.city] = { sum: 0, count: 0 };
        totals[p.city].sum += Number(p.openingDurationHours || 0);
        totals[p.city].count += 1;
      });
      entries = Object.entries(totals)
        .map(([label, { sum, count }]) => ({
          label,
          value: Math.round((sum / count) * 10) / 10,
          filterType: 'city',
        }))
        .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
    }

    const maxValue = Math.max(...entries.map((e) => e.value), 1);

    dom.insightsChart.innerHTML = entries
      .map((entry) => {
        const widthPct = Math.max(Math.round((entry.value / maxValue) * 100), 4);
        const valueLabel = `${entry.value}${unitSuffix}`;
        return `
          <button
            type="button"
            class="bar-row"
            data-bar-type="${escapeHTML(entry.filterType)}"
            data-bar-value="${escapeHTML(entry.label)}"
            aria-label="Open ${escapeHTML(entry.label)} pharmacies: ${escapeHTML(valueLabel)}"
          >
            <span class="bar-label">${escapeHTML(entry.label)}</span>
            <span class="bar-track" aria-hidden="true">
              <span class="bar-fill" style="width: ${widthPct}%"></span>
            </span>
            <span class="bar-value">${escapeHTML(valueLabel)}</span>
          </button>
        `;
      })
      .join('');
  }

  /* ===================== 12. FAVOURITES & CUSTOM ENTRIES ===================== */

  function toggleFavourite(id) {
    if (state.favourites.has(id)) {
      state.favourites.delete(id);
      showToast('Removed from favourites');
    } else {
      state.favourites.add(id);
      showToast('Saved to favourites');
    }
    writeStorage(STORAGE_KEYS.FAVOURITES, [...state.favourites]);
    updateFavouriteCounter();

    if (PAGE === 'directory') renderDirectory();
    if (PAGE === 'home') renderFeaturedPharmacies();
  }

  function deleteCustomPharmacy(id) {
    state.customPharmacies = state.customPharmacies.filter((p) => p.id !== id);
    state.favourites.delete(id);
    writeStorage(STORAGE_KEYS.CUSTOM_PHARMACIES, state.customPharmacies);
    writeStorage(STORAGE_KEYS.FAVOURITES, [...state.favourites]);
    updateFavouriteCounter();
    populateFilterDropdowns();
    renderDirectory();
    showToast('Local pharmacy removed');
  }

  function resetEditedPharmacy(id) {
    if (!state.editedPharmacies[id]) return;
    delete state.editedPharmacies[id];
    writeStorage(STORAGE_KEYS.EDITED_PHARMACIES, state.editedPharmacies);
    populateFilterDropdowns();
    renderDirectory();
    showToast('Reverted to original record');
  }

  function initEditModeIfRequested() {
    if (!dom.addForm) return;
    const editId = new URLSearchParams(window.location.search).get('edit');
    if (!editId) return;

    const target = getAllPharmacies().find((p) => p.id === editId);
    if (!target) {
      showToast('Pharmacy record not found for editing');
      return;
    }

    state.editingId = target.id;
    document.title = `Update ${target.name} — UpacharGo`;
    if (dom.addHeading) dom.addHeading.textContent = 'Update Pharmacy';
    if (dom.addSubtitle) {
      dom.addSubtitle.innerHTML =
        'Editing <strong>' +
        escapeHTML(target.name) +
        '</strong>. Changes are saved locally in your browser via <code>localStorage</code>.';
    }
    if (dom.addSubmitBtn) dom.addSubmitBtn.textContent = 'Update Pharmacy';
    if (dom.cancelEditBtn) dom.cancelEditBtn.classList.remove('hidden');

    dom.addName.value = target.name || '';

    // Ensure the record's category exists in the dropdown
    if (target.category) {
      const hasOption = [...dom.addCategory.options].some((o) => o.value === target.category);
      if (!hasOption) {
        const opt = document.createElement('option');
        opt.value = target.category;
        opt.textContent = target.category;
        dom.addCategory.appendChild(opt);
      }
      dom.addCategory.value = target.category;
    }

    const cityText = target.city || '';
    let areaText = target.location || '';
    if (cityText && areaText.toLowerCase().endsWith(`, ${cityText.toLowerCase()}`)) {
      areaText = areaText.slice(0, -(cityText.length + 2)).trim();
    }
    dom.addArea.value = areaText;
    dom.addCity.value = cityText;
    dom.addContact.value = target.contact || '';
    dom.addServices.value = Array.isArray(target.services) ? target.services.join(', ') : '';
    dom.addIs24h.checked = Boolean(target.is24Hours);
    dom.addOpenSaturday.checked = Boolean(target.openSaturday);

    if (target.is24Hours) {
      dom.addOpenTime.disabled = true;
      dom.addCloseTime.disabled = true;
    } else {
      const { openTime, closeTime } = parseTimeRangeTo24h(target.openingHours);
      dom.addOpenTime.value = openTime;
      dom.addCloseTime.value = closeTime;
      dom.addOpenTime.disabled = false;
      dom.addCloseTime.disabled = false;
    }
  }

  /* ===================== 13. ADD PHARMACY FORM ===================== */

  function setFieldError(inputEl, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.toggle('is-invalid', Boolean(message));
  }

  function clearAllFormErrors() {
    const pairs = [
      [dom.addName, 'error-add-name'],
      [dom.addCategory, 'error-add-category'],
      [dom.addArea, 'error-add-area'],
      [dom.addCity, 'error-add-city'],
      [dom.addContact, 'error-add-contact'],
      [dom.addServices, 'error-add-services'],
      [dom.addOpenTime, 'error-add-time'],
      [dom.addCloseTime, 'error-add-time'],
    ];
    pairs.forEach(([el, errId]) => setFieldError(el, errId, ''));
  }

  function handleAddPharmacySubmit(event) {
    event.preventDefault();
    clearAllFormErrors();

    const name = dom.addName.value.trim();
    const category = dom.addCategory.value.trim();
    const area = dom.addArea.value.trim();
    const city = dom.addCity.value.trim();
    const contact = dom.addContact.value.trim();
    const servicesRaw = dom.addServices.value.trim();
    const is24Hours = dom.addIs24h.checked;
    const openSaturday = dom.addOpenSaturday.checked;
    const openTime = dom.addOpenTime.value;
    const closeTime = dom.addCloseTime.value;

    let isValid = true;
    let firstInvalidEl = null;

    const markInvalid = (el, errorId, message) => {
      setFieldError(el, errorId, message);
      if (!firstInvalidEl) firstInvalidEl = el;
      isValid = false;
    };

    if (name.length < 3) {
      markInvalid(dom.addName, 'error-add-name', 'Enter a name (at least 3 characters).');
    }
    if (!category) {
      markInvalid(dom.addCategory, 'error-add-category', 'Select a category.');
    }
    if (area.length < 2) {
      markInvalid(dom.addArea, 'error-add-area', 'Enter the street or area.');
    }
    if (city.length < 2) {
      markInvalid(dom.addCity, 'error-add-city', 'Enter a city.');
    }

    const digitsOnly = contact.replace(/\D/g, '');
    if (!/^[+\d\s()-]{7,20}$/.test(contact) || digitsOnly.length < 7) {
      markInvalid(dom.addContact, 'error-add-contact', 'Enter a valid phone number (min 7 digits).');
    }

    const services = servicesRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (services.length === 0) {
      markInvalid(dom.addServices, 'error-add-services', 'Enter at least one service.');
    }

    let openingHours = 'Open 24 Hours (00:00 - 24:00)';
    let openingDurationHours = 24;

    if (!is24Hours) {
      if (!openTime || !closeTime) {
        markInvalid(dom.addOpenTime, 'error-add-time', 'Select both opening and closing times.');
      } else if (openTime === closeTime) {
        markInvalid(dom.addCloseTime, 'error-add-time', 'Closing time must differ from opening time.');
      } else {
        openingDurationHours = calculateDurationHours(openTime, closeTime);
        openingHours = `${formatTime12Hour(openTime)} - ${formatTime12Hour(closeTime)}`;
      }
    }

    if (!isValid) {
      if (firstInvalidEl) firstInvalidEl.focus();
      return;
    }

    if (state.editingId) {
      const customIdx = state.customPharmacies.findIndex((p) => p.id === state.editingId);
      if (customIdx !== -1) {
        state.customPharmacies[customIdx] = {
          ...state.customPharmacies[customIdx],
          name,
          location: `${area}, ${city}`,
          city,
          category,
          openingHours,
          openingDurationHours,
          openSaturday,
          is24Hours,
          contact,
          services,
          isCustom: true,
        };
        writeStorage(STORAGE_KEYS.CUSTOM_PHARMACIES, state.customPharmacies);
      } else {
        const baseRecord = state.basePharmacies.find((p) => p.id === state.editingId) || {};
        state.editedPharmacies[state.editingId] = {
          ...baseRecord,
          id: state.editingId,
          name,
          location: area,
          city,
          category,
          openingHours,
          openingDurationHours,
          openSaturday,
          is24Hours,
          contact,
          services,
          isEdited: true,
        };
        writeStorage(STORAGE_KEYS.EDITED_PHARMACIES, state.editedPharmacies);
      }

      if (dom.addSuccessBanner && dom.addSuccessText) {
        dom.addSuccessText.textContent = `"${name}" updated locally.`;
        dom.addSuccessBanner.classList.remove('hidden');
        dom.addSuccessBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      showToast(`"${name}" updated locally`);
      return;
    }

    const newPharmacy = {
      id: `custom-${Date.now()}`,
      name,
      location: `${area}, ${city}`,
      city,
      category,
      openingHours,
      openingDurationHours,
      openSaturday,
      is24Hours,
      contact,
      services,
      isCustom: true,
    };

    state.customPharmacies.unshift(newPharmacy);
    writeStorage(STORAGE_KEYS.CUSTOM_PHARMACIES, state.customPharmacies);

    dom.addForm.reset();
    dom.addOpenTime.disabled = false;
    dom.addCloseTime.disabled = false;
    dom.addOpenSaturday.checked = true;

    if (dom.addSuccessBanner && dom.addSuccessText) {
      dom.addSuccessText.textContent = `"${name}" saved locally.`;
      dom.addSuccessBanner.classList.remove('hidden');
      dom.addSuccessBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    showToast(`"${name}" saved locally`);
  }

  /* ===================== 14. EVENT LISTENERS ===================== */

  function bindSharedEvents() {
    if (dom.themeToggleBtn) {
      dom.themeToggleBtn.addEventListener('click', toggleTheme);
    }

    if (dom.mobileMenuBtn && dom.mainNav) {
      dom.mobileMenuBtn.addEventListener('click', () => {
        const isOpen = dom.mainNav.classList.toggle('is-open');
        dom.mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }
  }

  function bindHomeEvents() {
    if (dom.heroSearchForm) {
      dom.heroSearchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const query = dom.heroSearchInput.value.trim();
        const target = query
          ? `directory.html?q=${encodeURIComponent(query)}`
          : 'directory.html';
        window.location.href = target;
      });
    }

    if (dom.featuredGrid) {
      dom.featuredGrid.addEventListener('click', (event) => {
        const favBtn = event.target.closest('[data-fav-id]');
        if (favBtn) toggleFavourite(favBtn.dataset.favId);
      });
    }
  }

  function bindDirectoryEvents() {
    if (dom.navFavBtn && dom.navFavBtn.tagName === 'BUTTON') {
      dom.navFavBtn.addEventListener('click', () => {
        state.filters.onlyFavourites = !state.filters.onlyFavourites;
        syncControlsFromState();
        syncFiltersToURL();
        renderDirectory();
      });
    }

    dom.filterSearch.addEventListener('input', (event) => {
      state.filters.search = event.target.value;
      syncFiltersToURL();
      renderDirectory();
    });

    dom.filterCategory.addEventListener('change', (event) => {
      state.filters.category = event.target.value;
      syncFiltersToURL();
      renderDirectory();
    });

    dom.filterLocation.addEventListener('change', (event) => {
      state.filters.city = event.target.value;
      syncFiltersToURL();
      renderDirectory();
    });

    dom.filterSort.addEventListener('change', (event) => {
      state.filters.sort = event.target.value;
      syncFiltersToURL();
      renderDirectory();
    });

    dom.toggleFavourites.addEventListener('change', (event) => {
      state.filters.onlyFavourites = event.target.checked;
      if (dom.navFavBtn && dom.navFavBtn.tagName === 'BUTTON') {
        dom.navFavBtn.setAttribute('aria-pressed', String(state.filters.onlyFavourites));
      }
      syncFiltersToURL();
      renderDirectory();
    });

    dom.toggle24h.addEventListener('change', (event) => {
      state.filters.only24h = event.target.checked;
      syncFiltersToURL();
      renderDirectory();
    });

    dom.toggleSaturday.addEventListener('change', (event) => {
      state.filters.onlySaturday = event.target.checked;
      syncFiltersToURL();
      renderDirectory();
    });

    dom.shareUrlBtn.addEventListener('click', copyShareableURL);
    dom.resetFiltersBtn.addEventListener('click', resetAllFilters);
    dom.emptyResetBtn.addEventListener('click', resetAllFilters);
    dom.retryFetchBtn.addEventListener('click', fetchPharmacies);

    dom.pharmacyGrid.addEventListener('click', (event) => {
      const favBtn = event.target.closest('[data-fav-id]');
      if (favBtn) {
        toggleFavourite(favBtn.dataset.favId);
        return;
      }

      const deleteBtn = event.target.closest('[data-delete-id]');
      if (deleteBtn) {
        deleteCustomPharmacy(deleteBtn.dataset.deleteId);
        return;
      }

      const resetEditBtn = event.target.closest('[data-reset-edit-id]');
      if (resetEditBtn) {
        resetEditedPharmacy(resetEditBtn.dataset.resetEditId);
      }
    });
  }

  function bindInsightsEvents() {
    dom.chartModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.chartMode = btn.dataset.chartMode;
        dom.chartModeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderInsightsChart();
      });
    });

    if (dom.insightsChart) {
      dom.insightsChart.addEventListener('click', (event) => {
        const barBtn = event.target.closest('.bar-row');
        if (!barBtn) return;

        const type = barBtn.dataset.barType;
        const value = barBtn.dataset.barValue;
        const paramKey = type === 'category' ? 'category' : 'city';
        window.location.href = `directory.html?${paramKey}=${encodeURIComponent(value)}`;
      });
    }
  }

  function bindAddPageEvents() {
    if (!dom.addForm) return;

    dom.addIs24h.addEventListener('change', (event) => {
      const disabled = event.target.checked;
      dom.addOpenTime.disabled = disabled;
      dom.addCloseTime.disabled = disabled;
      if (disabled) {
        setFieldError(dom.addOpenTime, 'error-add-time', '');
        setFieldError(dom.addCloseTime, 'error-add-time', '');
      }
    });

    dom.addForm.addEventListener('submit', handleAddPharmacySubmit);

    dom.addResetBtn.addEventListener('click', () => {
      clearAllFormErrors();
      dom.addOpenTime.disabled = false;
      dom.addCloseTime.disabled = false;
      if (dom.addSuccessBanner) dom.addSuccessBanner.classList.add('hidden');
    });
  }

  /* ===================== 15. INITIALIZATION ===================== */

  function init() {
    if (dom.footerYear) {
      dom.footerYear.textContent = String(new Date().getFullYear());
    }
    initTheme();
    loadLocalData();
    updateFavouriteCounter();
    bindSharedEvents();

    if (PAGE === 'home') {
      bindHomeEvents();
      fetchPharmacies();
    } else if (PAGE === 'directory') {
      readFiltersFromURL();
      bindDirectoryEvents();
      fetchPharmacies();
    } else if (PAGE === 'insights') {
      bindInsightsEvents();
      fetchPharmacies();
    } else if (PAGE === 'add') {
      bindAddPageEvents();
      fetchPharmacies();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
