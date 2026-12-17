# SymptoMap PK dashboard

A two-view, no-dependency Python dashboard with a public-listing finder and a separate stakeholder view. It uses the supplied Power BI tables and PBS 2023 census context.

## Run the dashboard

1. Install Python 3.10 or newer.
2. Open a terminal in this folder.
3. Run `python app.py` or double-click `Run Dashboard.bat`.
4. The dashboard opens at `http://127.0.0.1:8765`. Press `Ctrl+C` in the terminal to stop it.

Use the dashboard's tabs to switch between the clinic finder and stakeholder story. `presentation.html` is a browser-based 7-slide version of the story; use the arrow keys or navigation buttons.

## Data included

`data/` contains the tables exported from the supplied Power BI workbook, PBS 2023 Census Table 1 district records (132 districts across the provinces and Islamabad), and a documented crosswalk from the 38 provider cities to census district proxies. Karachi is a six-district aggregate. Each city row includes its mapping note; unmatched names remain blank. Direct PBS workbook URLs are included in `pbs_census_districts_2023.csv`. Official source: [PBS detailed census results](https://www.pbs.gov.pk/result-excel/).

## Limits to explain during a presentation

- The provider listing snapshot has city, specialty, doctor name, hospital/clinic label, fee range, and directory URL. It does not contain street addresses, appointment hours, live availability, or confirmed booking status. Users should verify these on the linked listing.
- Counts describe the directory snapshot, not the complete licensed workforce.
- Census units are districts, while the provider dataset is city based. The crosswalk makes each proxy explicit. Avoid calling these exact per-capita access rates.
- Disease and symptom material is educational reference text, not patient prevalence, diagnosis, or medical advice.
- Suggested rotating clinics, referral support, and teleconsultation are options to evaluate; impact is not measured by these data.

## Data sources

- Supplied archive: `SymptoMap_PK_Data.xlsx` Power BI model tables.
- Pakistan Bureau of Statistics, 7th Population and Housing Census 2023, Table 1: [PBS detailed results](https://www.pbs.gov.pk/result-excel/).
- Provider record source URLs are retained in `data/fact_doctors.csv`.


