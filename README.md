# AirWatch India

A dashboard of hourly air quality for ten Indian cities. Compare cities, switch between pollutants and follow trends over a day, a week or a month.

**Live site:** https://nikhil-siva.github.io/airwatch-india/

## How it works

```
Open-Meteo API → scripts/collect.ts → public/data/readings.json → React app → GitHub Pages
```

There is no server or database. Every three hours a GitHub Actions workflow fetches the latest readings, merges them into one JSON file, commits it if anything changed, and redeploys the site. The file keeps the most recent 30 days.

> **About the commit history:** commits that start with `data:` are made automatically by the [Update data](.github/workflows/update-data.yml) workflow. All other commits are code changes.

## Run it locally

You need Node.js 22.18 or later.

```sh
npm install
npm run collect   # fetch real readings
npm run dev
```

| Command | What it does |
|---|---|
| `npm run collect` | Fetch readings and merge them into the data file |
| `npm run sample` | Write made-up readings for offline work (don't commit them) |
| `npm test` | Run the unit tests |
| `npm run build` | Type-check and build the site into `dist` |

## Project layout

| Path | Contents |
|---|---|
| `src/lib` | City list, data merging, AQI categories, chart scales |
| `src/components` | Dashboard parts, including the SVG trend chart |
| `scripts` | Data collector and sample generator |
| `.github/workflows` | Tests on pull requests, data updates, deployment |

To add a city, add one entry to `src/lib/cities.ts`.

## About the data

Readings are model estimates from [Open-Meteo](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), based on the CAMS ensemble by the Copernicus Atmosphere Monitoring Service. They are not measurements from monitoring stations. Categories follow the US AQI scale, which differs from India's National AQI. The free API is for non-commercial use.

## Author

Maintained by [Nikhil](https://github.com/Nikhil-Siva).
