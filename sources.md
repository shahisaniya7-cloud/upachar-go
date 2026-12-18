# Sources & Data Transparency — UpacharGo

## 1. Dataset Overview & Collection Scope

[`data.json`](./data.json) contains **15 verified local pharmacy records** (`ph-01` through `ph-15`) collected via **in-person visits on 15–16 December 2026** across neighbourhoods in **Lalitpur** (14 records) and **Kathmandu** (1 record), along with exterior/signboard photographs stored in [`images/pharmacies/`](./images/pharmacies/).

- Supporting field-collection documentation is organized in [`data-collection/`](./data-collection/) ([`questionnaire.md`](./data-collection/questionnaire.md), [`field-log.csv`](./data-collection/field-log.csv), and [`filled-form-F01.md`](./data-collection/filled-form-F01.md)).
- Only public business phone numbers and consented pharmacy details are published.

---

## 2. Pharmacy Field Verification Log

| Pharmacy ID | Pharmacy Name | Area, City | Verification Method | Date Verified | Consent | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ph-01` | Patan Dhoka Pharmacy | Krishna Galli, Lalitpur | In-person visit | 2026-12-15 | Yes | Confirmed hours and services at counter |
| `ph-02` | Mata Laxmi Pharmacy | Imadol, Lalitpur | In-person visit | 2026-12-15 | Yes | Opens early at 5:30 AM daily |
| `ph-03` | Spark Pharmacy | Pulchowk, Lalitpur | In-person visit | 2026-12-15 | Yes | Confirmed Saturday schedule and signboard photo |
| `ph-04` | Sunila Pharmacy | Imadol, Lalitpur | In-person visit | 2026-12-15 | Yes | Confirmed hours and mother & baby care items |
| `ph-05` | PI Pharmacy | Balkhu Chowk, Kathmandu | In-person visit | 2026-12-15 | Yes | Confirmed late evening closing time |
| `ph-06` | Nav Ratna Pharma | Gabahal, Lalitpur | In-person visit | 2026-12-15 | Yes | Landline number confirmed on signboard |
| `ph-07` | Gautam Pharmacy and Diagnostic Center | Pulchowk, Lalitpur | In-person visit | 2026-12-15 | Yes | Confirmed diagnostic services and phone |
| `ph-08` | Med Express Nepal | Pimbahal Pokhari, Lalitpur | In-person visit | 2026-12-15 | Yes | Confirmed home delivery availability |
| `ph-09` | Carepoint Pharmacy | Tapahiti, Lalitpur | In-person visit | 2026-12-16 | Yes | Confirmed opening hours and services |
| `ph-10` | Wasa Pasa | Mangalbazar, Lalitpur | In-person visit | 2026-12-16 | Yes | Landline confirmed at counter |
| `ph-11` | Asha Pharma | Nabahal, Lalitpur | In-person visit | 2026-12-16 | Yes | Confirmed Saturday availability |
| `ph-12` | Lasakusha Medical Hall | Chakupat, Lalitpur | In-person visit | 2026-12-16 | Yes | Confirmed contact number and hours |
| `ph-13` | Jeevan Medical Store | Patan Dhoka, Lalitpur | In-person visit | 2026-12-16 | Yes | Confirmed generic medicine availability |
| `ph-14` | Shanti Pharma | Lagankhel, Lalitpur | In-person visit | 2026-12-16 | Yes | Confirmed opening hours and phone |
| `ph-15` | Norvic Pharmacy | Jawalakhel, Lalitpur | In-person visit | 2026-12-16 | Yes | Opens early at 6:00 AM daily |

---

## 3. Policy, Health & Technical References

1. **United Nations Sustainable Development Goal 3 (Good Health and Well-being)**
   - Target 3.8: Achieve universal health coverage, including access to safe, effective, quality, and affordable essential medicines and vaccines for all.
   - Reference: https://sdgs.un.org/goals/goal3

2. **Department of Drug Administration (DDA), Ministry of Health and Population, Nepal**
   - Regulatory authority overseeing registered pharmacies and medicine distribution standards in Nepal.
   - Reference: https://www.dda.gov.np/

3. **MDN Web Docs — Web Platform APIs**
   - `Fetch API`: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
   - `URLSearchParams`: https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams
   - `Window.localStorage`: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage

4. **W3C Web Content Accessibility Guidelines (WCAG) 2.1**
   - Semantic HTML landmarks, ARIA live regions, keyboard focus indicators, and AA colour contrast ratios (minimum 4.5:1 for normal text).
   - Reference: https://www.w3.org/TR/WCAG21/
