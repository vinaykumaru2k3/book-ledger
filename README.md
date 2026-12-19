# 📚 Pustaka — Book Ledger

A private, fast reading tracker for the desktop. Search for a book, add it in one keystroke, track your
progress page by page, and see what you read this year. Your library syncs across devices through your own
account.

Built with **React 19**, **Vite**, **Firebase Auth + Firestore**, and the **Google Books / Open Library** APIs.

## Features

- **Home**: the books you are reading with an inline page counter and a "Finished" button, what is up next,
  and this year at a glance (goal, books, pages, rating, monthly rhythm, top authors and genres).
- **Quick add**: press `N`, type a title or author, press `Enter`. The book is added with the status you
  used last; `Shift+Enter` opens it in the form first. Books you already own are flagged, never duplicated.
- **Library**: grid or list, search and sort, tabs per status, shelves in the sidebar, favourites, tags,
  notes and ratings.
- **Reading status that stays honest**: reaching the last page marks a book finished; progress and dates
  always match the status.
- **Discover**: more books by the authors you rate highest, and the most-read books per genre from Open
  Library's reading logs.
- **Light and dark themes** (or follow the system), a command palette (`/` or `Ctrl/Cmd+K`) and
  deep-linkable views (`/library/reading`, `/discover`, …).
- **Backup**: JSON export and a safe re-importable import (no duplicates, even if you import twice).
- **Google or email sign-in**; each user can only ever read their own data.

## Quick start

Requires [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm run dev
```

The app works out of the box against the default hosted Firebase project. To use **your own** Firebase
project (recommended if you deploy it yourself):

1. Create a Firebase project, enable **Authentication** (Google and Email/Password) and **Firestore**.
2. Copy `.env.example` to `.env.local` and fill in your web app config.
3. Deploy the security rules in `firestore.rules` (`firebase deploy --only firestore:rules`).
4. In Google Cloud Console, restrict the browser API key to your domains, and add your domain under
   Authentication → Settings → Authorized domains.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the unit tests once (`npm run test:watch` to watch) |
| `npm run test:rules` | Test `firestore.rules` against the Firestore emulator (needs Java 11+) |
| `npm run themes` | Regenerate `src/styles/themes.css` from `src/features/theme/palettes.js` |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |

### Develop without touching real data

The Firebase emulators run Auth and Firestore on your machine (needs Java 11+), with the same `firestore.rules`:

```bash
npm run emulators      # terminal 1: start Auth + Firestore emulators
npm run seed           # terminal 2: create a test user and sample books
npm run dev:emulated   # terminal 3: the app, wired to the emulators
```

Sign in with the test user printed in `scripts/seed-emulator.mjs`. This mode is dev-only and is removed from
production builds, so it can never reach the live project.

### Deployment

Merging to `codex/book-ledger-app` deploys automatically (`.github/workflows/deploy.yml`): the workflow
installs, runs the tests, builds and publishes to Firebase Hosting. Pull requests run the same tests and build
(`.github/workflows/ci.yml`) without deploying.

One-time setup: add a repository secret named `FIREBASE_SERVICE_ACCOUNT` (a Firebase service-account JSON key
with the *Firebase Hosting Admin* role; `firebase init hosting:github` creates it for you). The same workflow
also publishes `firestore.rules`, which needs the service account to have the *Firebase Rules Admin* role too.
To deploy by hand:
`npm run build && firebase deploy --only hosting,firestore:rules`.

## Project layout

```text
src/
├── main.jsx          Entry point
├── app/              Shell: providers, sidebar, routing, page registry (views.js)
├── features/         One folder per product area: home, library, shelves, discover, theme, auth
├── shared/           pk/ components (Button, Dialog, BookCover, Toast, ...), i18n/ text, lib/ helpers
├── services/         Firebase and book-catalogue (Google Books / Open Library) clients
├── domain/           Pure rules about books and libraries (no React, no I/O)
└── styles/           CSS split by area; index.css sets the order
firestore.rules       Per-user access + document validation
docs/ARCHITECTURE.md  How it all fits together (start here as a contributor)
```

Dependencies point downwards only (`app → features → shared / services → domain`), and a test enforces it.
Read **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** for the layer rules, the data model, the key flows and a
step-by-step example of adding a new page.

## Contributing

1. Put rules in `domain/` (or a feature's `*Model.js`) with no React or Firebase, and cover them with a test next to the file.
2. Keep Firestore access inside a feature's `use*Controller` hook; components use the context hooks.
3. Build screens from `shared/pk/` (`Dialog`, `Button`, `Field`, …), put user-facing text in `shared/i18n/en.js`, and register new pages in `app/views.js`.
4. Run `npm test && npm run build` before opening a PR.

## Tech

React 19 · Vite 6 · Firebase 12 · Lucide icons · Vitest · Google Books API · Open Library API.
