# AgriGenji AI — Smart Farming Dashboard (UI Prototype)

An interactive, responsive agriculture assistance dashboard featuring **live Open-Meteo weather integration**, **client-side image upload with validation**, and a **rule-based crop symptom advisory prototype**.

> **Important Prototype Notice:** The crop disease advisor in this repository is a **rule-based symptom & educational prototype** — it does **not** run a trained machine learning or computer vision model. Do not use it as a substitute for certified agronomic diagnosis.

## Features

- **Live Weather Integration (`Open-Meteo`)**: Fetches real-time temperature, humidity, wind speed, apparent temperature, and a 5-day forecast for Vijayawada (or user-selected coordinates) with loading and offline-fallback states.
- **Validated Crop Image Upload**: Drag-and-drop or file-picker upload supporting PNG/JPG/WebP up to 10 MB, with live filename/size metadata and preview removal.
- **Rule-Based Symptom Advisory**: Interactive crop & symptom selector that matches observed leaf symptoms against common paddy/chilli/cotton conditions with transparent reasoning.
- **Accessible & Responsive UI**: Keyboard-focusable controls (`:focus-visible`), `aria-live` notifications, `aria-expanded` mobile drawer, and 3 responsive breakpoints (`1200px`, `800px`, `550px`).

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
