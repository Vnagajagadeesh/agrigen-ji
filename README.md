# AgriGenji AI — Smart Farming Dashboard (UI Prototype)

An interactive, responsive agriculture assistance dashboard featuring **live Open-Meteo weather integration**, **client-side image upload with validation**, and a **weather-aware, rule-based crop symptom advisory prototype**.

> **Important Prototype Notice:** The crop disease advisor in this repository is a **rule-based symptom & educational prototype** — it does **not** run a trained machine learning or computer vision model. Do not use it as a substitute for certified agronomic diagnosis.

## Features

- **Live Weather Integration (`Open-Meteo`)**: Fetches real-time temperature, humidity, wind speed, apparent temperature, and a 5-day forecast with `AbortController` timeout (`8s`), automatic retry, loading state, and offline-fallback handling.
- **Privacy-First Location Handling**: Uses regional coordinates (`Vijayawada`, `16.5062, 80.6480`) without requesting invasive browser GPS permissions or storing farmer location data on any backend.
- **Validated Crop Image Upload**: Drag-and-drop or file-picker upload supporting PNG/JPG/WebP up to 10 MB, with live filename/size metadata and preview removal.
- **Weather-Aware Rule-Based Advisory**: Matches observed leaf symptoms against common paddy/chilli/cotton conditions and appends weather-aware spray timing guidance based on live rain probability and wind speed.
- **Accessible & Responsive UI**: Keyboard-focusable controls (`:focus-visible`), `aria-live` notifications, `aria-expanded` mobile drawer, `prefers-reduced-motion` support, and 3 responsive breakpoints (`1200px`, `800px`, `550px`).

## Local Usage

Open `index.html` directly in a browser, or serve locally:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Testing

```bash
python -B tests/test_agrigenji.py -v
```
