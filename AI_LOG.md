# AI Usage Log — UpacharGo

This log transparently documents how AI assistance was used during the design and development of **UpacharGo** for academic integrity and viva review.

- **Student Name:** Saniya Shahi
- **Student ID:** Not assigned yet *(to be added when issued)*
- **Project:** UpacharGo — Local Pharmacy Discovery Platform (UN SDG 3)
- **AI Tools Used:** GitHub Copilot, Google Antigravity (Gemini)

---

## 1. Summary of AI Assistance

| Date | Area | How AI Was Used | Human Review & Verification Performed |
| :--- | :--- | :--- | :--- |
| 2026-12-07 | Architecture & Initial Scaffold | Structured the zero-dependency multi-page layout (`index.html`, `directory.html`, `insights.html`, `add.html`, `about.html`, `style.css`, `script.js`) and initial demo dataset. | Reviewed HTML structure and verified how each page links to `script.js` and `style.css`. |
| 2026-12-13 | UI & Initial Dataset Setup | Updated homepage footer/notices and tested search, filter, sort, favourites, and dark/light theme. | Verified filters, dark/light toggle, and responsive layout locally in the browser. |
| 2026-12-18 | Pharmacy Photos, Edit Feature & Folder Structure | Added card photo rendering (`loading="lazy"`), implemented the Edit/Update pharmacy feature (`localStorage` overrides), reorganized photos into `images/pharmacies/` with `images/favicon.svg`, and created `HOW_IT_WORKS.md` and `data-collection/` templates. | Replaced demo records in `data.json` with 15 local Lalitpur/Kathmandu pharmacies, added pharmacy photos, and verified all 15 image paths load without errors. |

---

## 2. Key Prompts Used

1. **Auditing UpacharGo against the reference project (`sdg-local-impact-main`)** — Asked AI to compare completed vs. missing deliverables; this identified the missing edit/update feature, `HOW_IT_WORKS.md`, `data-collection/` folder, and outdated 18-record references.
2. **Adding pharmacy photos and listing updates** — Used AI assistance to render each pharmacy's photo on directory cards with `loading="lazy"` and `alt` text while replacing demo entries in `data.json`.
3. **Implementing the Edit / Update pharmacy flow** — Asked AI to add editing support across `directory.html`, `add.html`, and `script.js` using `localStorage` overrides (`upachargo_edited_pharmacies_v1`) and a Revert action.
4. **Reorganizing assets into `images/`** — Moved all pharmacy photos into `images/pharmacies/` with lowercase kebab-case filenames, extracted `images/favicon.svg`, and updated all references in `data.json`, HTML pages, and docs.

---

## 3. Bugs Found & Fixed (Where AI Was Wrong or Needed Correction)

> **Action Required:** Describe 2–3 real bugs or mismatches you caught and fixed yourself (examples from this project you can verify and write in your own words):

- **Featured Home section empty when no 24-hour pharmacies exist:** The initial `renderFeaturedPharmacies()` filtered strictly by `is24Hours`, which left the Home page featured section blank once real Lalitpur/Kathmandu daytime pharmacies were added. Fixed by falling back to the top 3 longest-opening pharmacies.
- **Missing `"Retail Pharmacy"` category in `add.html`:** `ph-02` (Mata Laxmi Pharmacy) uses `"Retail Pharmacy"`, which was missing from the `<select>` options on `add.html`. Added the option and dynamic category fallback in `initEditModeIfRequested()`.
- **Data count & filename mismatches:** Updated `README.md`, `sources.md`, and `AI_LOG.md` from the old 18-demo-record count to the actual 15-pharmacy dataset, and renamed spaces/typos in photo filenames (e.g., `care piont.jpg` → `carepoint.jpg`).

---

## 4. Academic Integrity Statement

- AI was used strictly as a coding, debugging, and documentation-template assistant.
- **Primary field research, pharmacy photographs, verification dates, consent records, live GitHub Pages deployment, Network screenshots, and Lighthouse testing are completed manually by the student author.**
- I understand every file and function in this repository and can explain or modify the code live during the viva.
