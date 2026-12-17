# WebFit

**WebFit** is a local-first, Wii Fit–inspired gym tracker built with vanilla JavaScript and Web Components. Create routines, log workouts set by set, and track your volume, consistency and level through charts and a gamified avatar — with no backend and no build step.

**Live demo:** https://web-fit-ashen.vercel.app

## Features

- **Profile:** set your name, body weight and height; stored in `localStorage`. On first launch the app opens the profile setup before the dashboard.
- **Exercise catalog:** create, edit and delete exercises with name, muscle group, type and description, and optionally assign a 3D model. Includes search by name and a muscle-group filter, plus a few seeded exercises on first run.
- **Routines:** build routines from the exercise catalog with target sets and reps per exercise, and pick a model to show alongside the routine.
- **Workout logging:** start a session from a routine, log weight and reps for each set, add extra sets, write session notes and see elapsed time. Finishing a session estimates calories from total volume and duration and shows a summary dialog.
- **Dashboard:** summary cards (total sessions, current streak, favorite routine), four Chart.js charts (last-7-days frequency, muscle-group distribution, volume over time, best-set progress), and an XP/level system driven by accumulated training volume with an avatar that evolves with your level and a level-up dialog.
- **Session history:** list past workouts with date, duration, estimated calories and total volume.
- **Local persistence:** IndexedDB (`WebFitDB`) stores exercises, routines and sessions; `localStorage` stores the profile and app settings. No account or server is required.
- **Built-in test view:** a debug panel (`⚙️ Test` in the navigation bar) for exercising database actions and component states.
- **Vendored dependencies:** Chart.js 4.5.1 and `<model-viewer>` ship under `js/libs/`, and available GLB models are registered in `assets/models/manifest.js`.

The interface is currently in Spanish.

## Tech stack

- HTML5, CSS3 and vanilla JavaScript (ES6+ Web Components / custom elements) — no framework, bundler or package manager.
- IndexedDB for application data (`js/db.js`) and `localStorage` for profile and settings.
- [Chart.js](https://www.chartjs.org/) 4.5.1, wrapped in a `<wii-chart>` component.
- [`<model-viewer>`](https://modelviewer.dev/), wrapped in a `<wii-model>` component for optional 3D previews of GLB models.

## Run locally

Serve the repository with any static HTTP server and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

There is no install or build step. The site can be deployed as plain static files (the live demo is hosted on Vercel).

## Structure

```text
WebFit/
├── index.html              # App shell, navigation and script/style includes
├── css/
│   └── style.css           # Wii-style design system and global styles
├── js/
│   ├── app.js              # SPA state, view switching and navigation
│   ├── db.js               # IndexedDB wrapper (exercises, routines, sessions)
│   ├── debug.js            # Debug/test view
│   ├── components/         # Reusable Web Components (cards, dialogs, charts, 3D model, avatar, workout logger)
│   ├── views/              # Dashboard, exercises, routines, session, history and profile views
│   └── libs/               # Vendored Chart.js and model-viewer
└── assets/
    └── models/             # Model manifest (`manifest.js` / `manifest.json`) and placeholder GLB model
```
