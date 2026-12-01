# Achievement Log

A personal dashboard for tracking my engineering achievements (projects, internships, hackathons and leadership roles) so I have everything ready for my portfolio and resume.
**Live demo:** [farheenmariam3-dotcom.github.io/Personal-Engineering-achievement-tracker](https://farheenmariam3-dotcom.github.io/Personal-Engineering-achievement-tracker/)

## Features

**Dashboard**
- Greeting banner, stat cards (total, projects, in progress, on portfolio), a by-category bar chart and a top-skills panel
- **Portfolio readiness score:** every entry is scored on 7 checks (impact statement, numbers in the impact, 3+ skills, proof link, date, detailed story, nothing left to add). The banner shows the average for starred entries and names the biggest gap

**Managing achievements**
- Add, edit, **duplicate** and delete, with a confirmation step and **Undo** (toast button or `Ctrl+Z`)
- Filter by **category** (sidebar), **status** (done, in progress, starred, needs details) and **skill** (click any skill)
- Search across titles, skills and details; sort by newest, oldest, A–Z or least complete
- **List and timeline views** (timeline groups entries by year)
- **Keyboard shortcuts:** `N` new, `/` search, `Esc` close, `Ctrl+Z` undo delete

**Portfolio tools**
- Star ★ entries for the portfolio
- **Copy portfolio list** and **copy resume bullets** (one line per starred entry)
- **Download portfolio page:** generates a standalone `portfolio.html` showcasing starred entries
- **Export / Import backup** as versioned JSON, with Undo after an import

**Engineering**
- **Versioned storage schema** (v1 → v2 migration on load)
- **Input validation:** every record is normalised (types, lengths, allowed values) on save and import
- **XSS protection:** all user text is escaped before it's rendered; only `http(s)` links are made clickable
- **Multi-tab sync** through the `storage` event
- **Installable PWA with offline support:** web app manifest + service worker (cache-first, versioned cache cleanup)
- Light / dark / auto theme toggle, responsive layout, keyboard-accessible controls

## Tech stack

- HTML, CSS and vanilla JavaScript: no framework, no build step
- `localStorage` for saving data in the browser
- Service Worker + Web App Manifest (PWA, offline)
- Blob / File APIs for export, import and the generated portfolio page
- Inline SVG for icons and illustrations
- Google Fonts: Nunito and Inter

## How to run

1. Download or clone this folder.
2. Open `index.html` in any modern browser.

That's it: no install needed. Offline/install mode needs the page served over HTTPS or localhost, e.g. `python -m http.server 8000` then open http://localhost:8000, or deploy to GitHub Pages. The first time it opens, it loads the starter data from `data/seed.js`. After that, everything you add is saved in your browser.

## Project structure

```
achievement-log/
├── index.html            # Page layout and markup
├── style.css             # Glassmorphism theme, layout, responsive rules
├── app.js                # App logic: storage, validation, rendering, filters, readiness, tools
├── sw.js                 # Service worker for offline support
├── manifest.webmanifest  # PWA metadata (name, icon, colours)
├── icon.svg              # App icon
└── data/
    ├── seed.js           # Starter achievements loaded on first run
    └── achievements.json # The same data as plain JSON
```

## Data model

Each achievement is a JSON object:

| Field | Type | Description |
|---|---|---|
| `id` | string | Unique id |
| `title` | string | Achievement name |
| `category` | string | e.g. Project, Internship / Job, Hackathon / Competition |
| `date` | string | `YYYY-MM-DD`, or empty |
| `org` | string | Where / my role |
| `status` | string | `Done` or `In progress` |
| `impact` | string | The result, ideally with numbers |
| `skills` | string[] | Skills and technologies used |
| `link` | string | Proof: GitHub, article, certificate |
| `details` | string | The full story |
| `todo` | string | Details still to fill in |
| `onPortfolio` | boolean | Starred for the portfolio |
| `updatedAt` | number | Last-change timestamp |

## How it works

1. On load, `app.js` reads the list from `localStorage` (or the seed data on first run).
2. `render()` rebuilds the stat cards, charts, sidebar and list from that array.
3. Every add, edit, delete or star updates the array, saves it back to `localStorage` and re-renders.
4. All user text is escaped before it's put into the page, to prevent HTML injection (XSS).
5. `score()` runs each entry through the readiness checks; the banner averages the starred entries.
6. The service worker caches the app's files on first visit, so it opens without a network.

## Possible improvements

- A backend (e.g. Flask + MongoDB) so data syncs across devices
- Sign-in so it can be shared as a public portfolio page
- Attaching certificates and screenshots to entries
