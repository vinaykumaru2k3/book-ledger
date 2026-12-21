# Architecture

Pustaka is a single-page React app. There is no custom backend: the browser talks
directly to Firebase (Auth + Firestore) and to two public book catalogues (Google Books, Open Library).
Security is enforced by `firestore.rules`, not by the client.

The code is organised **by product feature**, on top of a small set of **layers** with one rule:
dependencies point downwards, never up. A test (`src/architecture.test.js`) enforces it.

```
src/
├── main.jsx                 Entry point: error boundary + <App/> + styles
├── app/                     The shell: wiring, navigation, routing        (may use everything)
├── features/                One folder per product area                   (see below)
│   ├── auth/  home/  library/  shelves/  discover/  theme/
├── shared/                  pk/ components, i18n/ dictionary, lib/ helpers (domain, shared)
├── services/                Firebase + book-catalogue clients             (domain, services)
├── domain/                  Pure rules about books and libraries          (domain)
└── styles/                  CSS, split by area (see "Styling")
```

| Layer | May import | Must not |
|---|---|---|
| `domain/` | itself (and `lucide-react` icons for statuses) | React, Firebase, the network |
| `services/` | `domain/`, itself | React |
| `shared/` | `domain/`, itself | features, app, services |
| `features/<x>/` | itself, `shared/`, `domain/`, `services/`, `app/AppContext` | other features (one allowed link: `shelves → library`) · Firebase outside a `use*Controller` hook |
| `app/` | everything | – |

`app/AppContext.jsx` is the composition root: it creates the controllers once and exposes them through
`useAuth`, `useBooks`, `useShelves`, `useUi`, `useModal`, `useToast`, `useApp`. Features read state through
those hooks and never create their own Firestore subscriptions.

## What lives where

### `domain/` – the rules (no UI, no I/O)
- `book.js` – what a valid book is: `normalizeBook`, status/progress reconciliation (`reconcileBookStatus`),
  import parsing and de-duplication, form helpers.
- `library.js` – rules about a *collection*: filtering, sorting, paging, statistics, duplicate detection, genres.
- `status.js` – the three reading statuses (`want`, `reading`, `done`) and `progressFor`.

### `services/` – talking to the outside world
- `firebase.js` – Firebase init (config from `VITE_FIREBASE_*`).
- `bookApi.js` – the *only* place that knows Google Books / Open Library URLs and response shapes. Everything
  else works with three shapes it returns: a search **volume**, a book **form**, and a Discover **item**.
- `enrichment.js` – fills missing tags/pages for saved books, with caching.

### `shared/` – reusable building blocks
- `shared/pk/` – **the design system**: `Button`, `Badge`, `Skeleton`, `Tabs`, `Dialog` (focus trap, scroll lock,
  optional `labelledBy`), `Menu`, `RatingStars`, `Field`, `SearchBox`, `SelectBox`, `Segmented`, `Pagination`,
  `ProgressRibbon`, `BookCover`, `EmptyState`, `NavIcons`. They read only `--pk-*` tokens
  (`styles/design-tokens.css`). **Build new screens from these.**
- `shared/i18n/` – all user-facing text (English only) in one dictionary, `en.js`; `translate()` (pure) and
  `useLanguage()` → `{ t }`. Keeping wording in one place makes it easy to find and change.
- `shared/lib/` – small helpers: `viewTransition.js` (the cover-to-dialog shared-element animation, with a plain
  fallback), `cover.js` (generated cover colours and initials), `color.js` (contrast maths for the themes),
  `script.js` (marks text in another script with its `lang`), `awaitAck.js`.
- Feedback components live in `shared/pk/` too: `LoadingScreen`, `LoadingPanel` (both appear only after a short
  delay, via `useDelayed`, so fast loads show nothing), `Toast` and the app-wide `ErrorBoundary`
  (styled in `styles/pk-feedback.css`).

### `features/` – one folder per product area
| Feature | Contents |
|---|---|
| `home` | `HomePage` = `ReadingNow` (books in progress with an inline page input that saves on Enter or blur, a "Finished" button, and "Up next" from the want list when nothing is being read) + `YearPanel` (year picker, yearly goal stored on the device by `useReadingGoal`, finished/pages/average rating/median days, a 12-month rhythm, top authors and genres). Numbers come from the pure `analyticsModel.js` |
| `library` | `LibraryPage` (toolbar → books → pagination, plus `LibrarySidePanel` listing the shelves) · `BookList` picks the layout: `BookTile` (grid) or `BookRow` (list) · `LibraryTabs` (a tab per status, with counts) · `BookActions` + `ShelfPopover` · `StatusChip` · `LibrarySkeleton` · `BookDetailsModal` + `details/` (`BookControls`, `NotesEditor`) · `DeleteConfirmModal` · `book-form/` (the add/edit dialog: `BookLookup` with keyboard-driven results — arrows move, Enter adds with the remembered status, Shift+Enter fills the form — `BookFormFields`, `CoverPicker`, `ShelfPicker`, `DuplicateWarning`, `useBookSearch`) · `useBooksController` (Firestore; `quickAdd` refuses duplicates) · `useLibraryView` (search, sort, layout, page size per layout) |
| `shelves` | `ShelfHero` tops a shelf's page and `ShelfActions` renames or deletes it; `useShelvesController` does both in one batched write. A shelf's page *is* the library view filtered to it (`/library/shelf%3A<name>`), so it gets the toolbar, layouts and paging for free |
| `discover` | `DiscoverPage`: `AuthorRow` ("More by authors you love": your highest-rated authors from `favouriteAuthors.js`, their other books from Open Library, minus what you own via `catalogueMatch.js`), then Top Books (genre pills, most read / best loved / recent, one ranked list with a "Want to read" button per book). `topChartFilters.js` scores each candidate's whole subject list against every genre and only admits it where that genre dominates; nonfiction searches exclude fiction, English edition titles replace foreign ones, and "Best loved" uses a Bayesian rating. Try it with `npx vite-node scripts/try-top-charts.mjs [genreId] [--raw]` |
| `theme` | `ThemeContext` + `ThemePicker` (Light, Dark or System). `palettes.js` holds the two palettes; `themeCss.js` turns them into `styles/themes.css` (`npm run themes`) and lists the contrast checks `themes.test.js` enforces. Old luxury theme ids map to light or dark |
| `auth` | `AuthScreen` (bar + `AuthCard`): sign in / register / **password reset**, Google, show-password; `useAuthController` (errors are translation keys via `authErrors.js`; sends a verification email on register; `needsVerification` drives the in-app `VerifyBanner`, which reminds but never locks anyone out) |

**Pattern inside a feature:** a pure `*Model.js` (testable logic) → a `use*` hook (state/effects) → components (markup).

### `app/` – the shell
- `App.jsx` – the gate: loading → sign-in → workspace. Owns the route (`usePathRoute`).
- `Workspace.jsx` – signed-in layout: `NavRail` + `PageHeader` + the page for the route + command palette +
  global dialogs. `N` opens the add dialog when no other dialog is open.
- `shell/` – `NavRail` (a 220px sidebar: app name, Home / Library / Discover, "Add book", and the account menu at
  the bottom; below 760px it becomes a top bar), `AccountMenu`, `CommandPalette`, `VerifyBanner`, `NavLink` (a real
  `<a href>` so middle-click and "open in new tab" work), `useCommandHotkey` (`/` and Ctrl/Cmd+K) and
  `useAddHotkey` (`N`).
- `PageHeader.jsx` – the page title (with a back link on shelf pages) and the actions: palette trigger and theme picker.
- `views.js` – **registry of pages** (lazy component, `bare` flag). Headings come from the dictionary under
  `view.<id>.title`.
- `nav.js` – **the destinations list** that feeds the sidebar and the palette (one place to add a link).
- `commands.js` – palette logic (pure): `buildCommands`, `searchCommands`, `groupResults`.
- `routes.js` – URL ↔ view mapping (pure): `parseLocation`, `buildPath`. URLs of removed pages (`/galaxy`,
  `/maps`, `/analytics`, `/recommendations`, `/shelves`, `/kannada`, `/topbooks`) redirect to Home or Discover.
- `usePathRoute.js` – the hook: `[view, navigate, location]`; unknown paths redirect to `/`.

## Adding a feature (example: a "Time Machine" page)
1. Create `features/timeline/` with `timelineModel.js` (+ test), `useTimeline.js`, `TimelinePage.jsx`.
2. Register it in `app/views.js` (`PAGES.timeline = { Component: lazy(...) }`) and add `view.timeline.title` to `en.js`.
3. Add a destination in `app/nav.js` (icon, `labelKey`).
4. Build the UI from `shared/pk`, and use `services/bookApi.js` for any catalogue calls.
That is the whole change: routing, the sidebar and the command palette pick it up automatically.

## Data model
One Firestore document per book at `users/{uid}/books/{bookId}`:

| Field | Notes |
|---|---|
| `id`, `title`, `author` | `title` is required (1–500 chars, enforced by the rules) |
| `status` | `want` \| `reading` \| `done` |
| `pages`, `currentPage` | Always kept consistent with `status` by `reconcileBookStatus` |
| `rating` | 0–5 |
| `tags`, `genres`, `shelves` | Arrays of strings. A *shelf* has no document of its own; it is a name found in `book.shelves` |
| `favorite`, `notes`, `description`, `isbn`, `publishedYear`, `coverUrl`, `coverId`, `sourceKey` | Optional metadata. `sourceKey` is the Google Books / Open Library id |
| `addedAt`, `updatedAt`, `startedAt`, `finishedAt` | Epoch ms. `startedAt` / `finishedAt` are set only when a *user write* changes status, never when data is merely loaded |

## Key flows
- **Loading.** `useBooksController` subscribes with `onSnapshot` (ordered by `addedAt`); each document goes through `normalizeBook` (without stamping dates).
- **Saving.** Form → `createBookFromForm` → `normalizeBook(…, { stamp: true })` → `setDoc(merge)`. No manual optimistic state: Firestore's local cache raises the snapshot immediately and, if the server rejects the write, emits a corrected one.
- **Batched writes.** Shelf rename/delete and import use batches of ≤ 400 operations.
- **Status rules.** Last page ⇒ `done`; any progress on `want` ⇒ `reading`; `want` resets progress and dates; `done` fills progress.
- **Enrichment.** One book at a time (800 ms apart), each attempted once per session, merging only missing fields.
- **Import / export.** Export writes `{ version, exportedAt, books }`. Import validates, gives id-less entries a deterministic id and skips books already present, so importing twice changes nothing.
- **Quick add.** `N` → `BookLookup` → Enter → `useBooksController.quickAdd` with the status remembered in localStorage (`pustaka:add-status`); a book already in the library opens in the form with the duplicate warning instead.
- **Add a book.** `BookLookup` → `useBookSearch` (debounced) → `services/bookApi.searchVolumes` (Google Books, Open Library on rate limit) → `buildFormFromVolume` → merged into the form with `mergeLookupIntoForm` (what you typed wins).

## Styling
- Colours, type, spacing, radii, shadows and z-index layers are `--pk-*` CSS variables in `styles/design-tokens.css`; each theme's colours are generated into `styles/themes.css` from `features/theme/palettes.js` (a test keeps the two in sync). Stylesheets read only `--pk-*` tokens, and stacking uses `--pk-z-nav`, `--pk-z-menu`, `--pk-z-dialog` and `--pk-z-toast` rather than raw numbers.
- `styles/base.css` holds the element resets, written with `:where()` so any component class overrides them.
- `styles/index.css` imports every stylesheet. **Order matters** (later files override earlier ones), so keep the order and add new files deliberately. Files are named `pk-<area>.css` for the area they style (`pk-shell.css`, `pk-library.css`, `pk-discover.css`, …).
- The look is a quiet reading notebook: warm paper neutrals (light) and a lamp-lit dark, a deep ink-teal accent used only on primary buttons, links, focus rings and progress fills, and soft shadows (`--pk-shadow-card` for cards, `--pk-shadow-cover` for covers, `--pk-shadow` for dialogs, menus and toasts). Two typefaces: Newsreader (`--pk-font-display`) for page titles, card headings, book titles and stat numbers, and Inter for everything else, with Noto Serif/Sans Kannada as fallbacks for Kannada titles. A book with no cover image (or one still loading) gets a typeset cloth jacket from `getCoverStyle` in `shared/lib/cover.js`; the jacket text is painted by CSS from `data-text`, so it is never read twice. Content is at most 1240px wide.

## Security model
- Firestore rules: only the signed-in owner can read/write `users/{uid}/**`; book writes are shape-checked (title, status, rating, size limits).
- The Firebase web config is public by design. Restrict the API key to your domains in Google Cloud and keep Auth "Authorized domains" tight.
- User content is rendered through React (escaped); imports are parsed as JSON only.

## Testing
`npm test` (Vitest) covers:
- **Rules:** `domain/*`, the home and discover models, `services/*`, route validation and theme contrast.
- **Rendering:** `app/Workspace.test.jsx` renders the signed-in app against a fake context (shell, routing, palette, account menu, filters, layouts, lazy pages, home), `HomePage.test.jsx` the home page and `BookFormModal.test.jsx` the add/edit dialog and quick add.
- **Architecture:** `architecture.test.js` fails if a file imports across a forbidden layer boundary.

- **Security rules:** `npm run test:rules` runs `tests/rules/` against the Firestore emulator.

Not covered: real Auth behaviour and the live catalogue APIs.

## Known limitations / ideas
- Components are plain JavaScript; TypeScript (or JSDoc types) would document the book shape.
- The visual layer was simplified in December 2026 (`docs/superpowers/plans/2026-12-19-simplify-pustaka.md`); removed features and why are listed there.
