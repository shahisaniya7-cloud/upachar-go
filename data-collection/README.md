# Data Collection — UpacharGo

This folder stores the primary field-research templates and logs used to build [`data.json`](../data.json) for **UpacharGo** (UN SDG 3 — Good Health and Well-being, Target 3.8).

## Files in This Folder

- [`questionnaire.md`](./questionnaire.md): Standard field questionnaire used during in-person visits to each pharmacy.
- [`field-log.csv`](./field-log.csv): Master spreadsheet with one row per pharmacy (`F01`–`F15`) recorded on 15–16 December 2026.
- [`filled-form-F01.md`](./filled-form-F01.md): Completed field form for `F01` (Patan Dhoka Pharmacy).

## How `field-log.csv` Maps to `data.json`

Each row in `field-log.csv` maps directly to one object inside `"pharmacies"` in `data.json`:

- `pharmacy_id` -> `id` (`"ph-01"` .. `"ph-15"`)
- `pharmacy_name` -> `name`
- `area` -> `location`
- `city` -> `city`
- `category` -> `category`
- `opening_hours` -> `openingHours`
- `duration_hours` -> `openingDurationHours` (stored as a number)
- `open_saturday` -> `openSaturday` (`true` / `false`)
- `is_24_hours` -> `is24Hours` (`true` / `false`)
- `contact` -> `contact` (public pharmacy business phone only)
- `services` (semicolon-separated in CSV) -> `services` (JSON array of strings)
- `photo_file` -> `image`

The columns `date`, `asked`, `how`, `consent`, and `notes` remain in this folder and in [`sources.md`](../sources.md) as audit evidence and are not displayed on the public website.
