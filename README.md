# SymptoMap PK

**Mapping Disease Symptom Patterns and Healthcare Gaps in Pakistan**

This repository contains the Python dashboard, its data tables, and the stakeholder presentation. The project combines disease–symptom reference patterns with public doctor directory listings and Pakistan Bureau of Statistics (PBS) 2023 Census district population context.

## Contents

- [`dashboard/`](dashboard/) — local Python dashboard, presentation page, Roman Urdu script (`PRESENTATION_SCRIPT_ROMAN_URDU.md`), and CSV data
- [`SymptoMap_PK_Stakeholder_Presentation.pptx`](SymptoMap_PK_Stakeholder_Presentation.pptx) — seven-slide PowerPoint story

## Run the dashboard

Install Python 3.10 or newer, then from the `dashboard` folder run:

```bash
python app.py
```

Or double-click `Run Dashboard.bat` on Windows. The app opens at `http://127.0.0.1:8765`. It uses Python's standard library and needs no package installation. Press `Ctrl+C` in the terminal to stop it.

## Data and interpretation

The dashboard uses the provided Power BI model tables, public provider directory listings, disease and symptom reference material, and PBS 2023 Census Table 1. See [`dashboard/README.md`](dashboard/README.md) for sources and the city-to-district crosswalk.

- Directory counts describe a public listing snapshot, not the complete licensed workforce or confirmed appointment availability.
- PBS population figures are district context matched to city listings; they are not exact city populations. Karachi is shown as a seven-district aggregate (including Keamari).
- Symptom patterns describe how symptoms appear together in reference material. They are not patient prevalence, diagnoses, or medical advice.
- Suggested rotating clinics, referral support, or telehealth are options to evaluate; this dataset does not measure their impact.

Provider profile data and source URLs are included for educational project use. Check the source directory's terms before redistributing or using the data commercially.
