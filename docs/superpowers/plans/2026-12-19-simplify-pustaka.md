# Simplify Pustaka Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Pustaka into a minimal, desktop-first personal reading log: fewer pages, plain UI, and logging a book or updating progress in as few steps as possible.

**Architecture:** Delete whole features first (each deletion is its own task and commit, with the suite green after each). Then merge Dashboard and Insights into one Home page, fold Shelves into the Library sidebar, cut Discover down to Top Books plus one recommendation row, and make adding books and updating progress quicker. Last, replace the visual layer: one light and one dark palette, one typeface, flat surfaces, with the CSS rewritten per area.

**Tech Stack:** React 19, Vite 6, Firebase 12 (Auth + Firestore), lucide-react, Vitest + Testing Library + jsdom.

**Spec:** The owner's request of 2026-12-19, verbatim: "remove knowledge galaxy, merge insights and dashboard, remove recommendations or tweak it (leaving it to your judgement), remove luxury themes, starfield, page-turn loads, remove literary maps, i have just done this app for my personal use, idk if people will use it yet, so lets hold off analytics for now, and i dont use this app much on phone so, i use it more in my desktop! and i dont want this app to be kannada-centric, keep only the features which has weight and worth. plan first. as you say, lets make this frictionless, also i think the UI is too much, lets make it minimal and working!"

## Decisions this plan makes (owner can veto before execution)

| Question | Decision | Why |
|---|---|---|
| Recommendations | **Remove the "For you" page. Keep Top Books, renamed "Discover", plus one "More by authors you love" row** | The subject-based picks are noisy. Charts and your own favourite authors are the two signals worth having. |
| Landing page | **Remove.** Signed-out visitors go straight to a plain sign-in screen | A marketing page has no value in a personal app (it is 1,718 lines of CSS). |
| Shelves page | **Remove the page.** Shelves are listed in the Library sidebar; rename/delete stay on the shelf view (`ShelfHero`) | One place to browse books, not two. |
| Library layouts | **Grid and List only.** Drop the spine-out "shelf" layout | Decorative; Grid and List cover browsing and scanning. |
| Phone | **Responsive but not phone-designed.** Remove the tab bar and "More" sheet; under 760px the sidebar becomes a top bar | You use it on desktop. |
| Kannada | **Keep support, drop the emphasis.** Keep transliterated search, Kannada cover search and Kannada fonts (loaded only when Kannada text appears). Remove the Kannada Explorer page and the "scripts on your shelves" stats | Works for your Kannada books without the app being about Kannada. |
| Analytics | None | Deferred, as you asked. |
| `/dev/ui` showcase | **Remove** | It shows the components being deleted. |
| Firestore `maps` data | Left in the database, unreachable once its rules go (deny by default) | No data migration for a personal app. |

## Global Constraints

- Navigation is exactly three destinations: **Home** (`/`), **Library** (`/library`, plus status, favourites and `shelf:<name>` lists), **Discover** (`/discover`).
- Themes: exactly `light`, `dark` and `system`. A stored id that is no longer a theme resolves to `light` or `dark`, whichever matches that old palette's `mode`.
- One UI typeface: Inter (`--pk-font-ui`). Kannada faces stay as unicode-range fallbacks only; Fraunces and Noto Serif Kannada are removed.
- No decorative motion: no star fields, page-turn loaders, confetti bursts, cover-tint extraction, marquee or tilt effects. Keep only short opacity/transform transitions on dialogs and menus, and honour `prefers-reduced-motion`.
- All user-facing text stays in `src/shared/i18n/en.js`. Every removed feature's keys are deleted too.
- Layer rules in `src/architecture.test.js` stay unchanged and passing.
- `npm test` and `npm run build` pass at the end of every task; each task ends in its own commit. Nothing is pushed without the owner's go-ahead (pushing `codex/book-ledger-app` deploys).
- Remove the `fast-average-color` dependency (its only user, `useCoverTint`, goes).

## Review Focus

1. **Old URLs** (`/galaxy`, `/maps`, `/analytics`, `/recommendations`, `/topbooks`, `/shelves`, `/kannada`) are in bookmarks and history. They should land on Home (`/topbooks` on Discover), not show an error. Test in Task 4.
2. **A stored theme id that no longer exists** (`noir`, `champagne`, …) should give the matching light or dark theme with no flash, in `index.html`'s pre-paint script as well as in `resolveTheme`. Test in Task 6.
3. **A stored library layout of `"shelf"`** in localStorage should fall back to grid, not render nothing. Test in Task 6.
4. **The inline progress input on Home** gets an empty value, `0`, a value past the book's page count, or a non-number. Saving should go through the existing domain clamping in `normalizeBook` (past the end → finished; empty → no change), never write NaN. Test in Task 8.
5. **Quick add of a book already in the library** still shows the duplicate warning instead of adding a second copy. Test in Task 9.

---

### Task 1: Remove the Knowledge Galaxy

**Files:**
- Delete: `src/features/galaxy/` (whole folder, tests included), `src/styles/galaxy.css`
- Modify: `src/app/views.js` (drop `galaxy`), `src/app/nav.js` (drop the destination and `GalaxyIcon` import), `src/shared/pk/NavIcons.jsx` (drop `GalaxyIcon`), `src/styles/index.css`, `src/app/Workspace.jsx` (drop the `fullBleed` branch, since nothing else uses it), `src/app/Workspace.test.jsx` (delete "renders the knowledge galaxy"), `src/shared/i18n/en.js` (delete `galaxy.*`, `nav.galaxy*`, `view.galaxy.*`)

- [ ] **Step 1:** Delete the files and references above.
- [ ] **Step 2:** Run `grep -rn "galaxy\|Galaxy" src` and expect matches only in `shared/graph/` (removed in Task 2).
- [ ] **Step 3:** Run `npx vitest run` and expect all to pass. Then run `npx vite build` and expect it to build.
- [ ] **Step 4:** Commit: "Knowledge Galaxy removed".

### Task 2: Remove Literary Maps

**Files:**
- Delete: `src/features/maps/`, `src/shared/graph/`, `src/domain/literaryMap.js` and its test, `src/services/literaryMapSource.js` and its test, `src/styles/pk-maps.css`, `tests/rules/maps.rules.js`, `firestore.indexes.json`
- Modify: `src/shared/i18n/config.js` (drop `LITERARY_MAPS_ENABLED`), `src/app/views.js`, `src/app/nav.js`, `src/shared/pk/NavIcons.jsx` (drop `MapIcon`), `src/styles/index.css`, `src/shared/i18n/en.js` (delete `maps.*`, `nav.maps*`, `view.maps.*`), `firestore.rules` (delete the "Literary maps" block), `firebase.json` (drop the `indexes` entry), `.github/workflows/deploy.yml` (delete the "Deploy Firestore indexes" step), `src/services/wikidataBooks.js` (remove functions only the maps source used; keep what `bookApi.js` and `coverSearch.js` import)
- Create: `tests/rules/books.rules.js`, which replaces the maps rules test so `npm run test:rules` in CI still has something to run

- [ ] **Step 1: Write `tests/rules/books.rules.js`** in the same style as the deleted maps test (`@firebase/rules-unit-testing`, project `demo-pustaka-rules`). Tests:
  - `owner can read and write their own book`: an authed `alice` sets `users/alice/books/b1` to `{ title: "Dune", status: "want", rating: 0 }`, then reads it back. Both succeed.
  - `another user cannot read or write it`: authed `bob` reading or writing `users/alice/books/b1` fails.
  - `signed-out visitors cannot read`: unauthenticated get of `users/alice/books/b1` fails.
  - `invalid status is rejected`: alice writes `status: "lost"` and it fails.
  - `the old maps collection is closed`: alice reading `maps/m1` fails.
- [ ] **Step 2:** Delete the maps files and references above.
- [ ] **Step 3:** Run `npm run test:rules` (needs Java for the emulator) and expect all 5 to pass. If Java is missing locally, say so in the commit message; CI runs it on deploy.
- [ ] **Step 4:** Run `npx vitest run`, expect all to pass; `npx vite build`, expect it to build; `grep -rni "literary\|maps\b\|wikidata" src`, expect only `wikidataBooks` used by cover search.
- [ ] **Step 5:** Commit: "Literary maps removed; rules test covers books".

### Task 3: Remove the landing page, public shell, Kannada Explorer and /dev/ui

**Files:**
- Delete: `src/features/landing/`, `src/features/kannada/`, `src/app/shell/PublicShell.jsx` and its test, `src/app/DevUiPage.jsx` (and its test, if one exists), `src/styles/pk-landing.css`, `src/styles/pk-dev.css`
- Modify: `src/app/App.jsx` (signed out → `AuthScreen` directly; drop `showLanding`, `isPublicView` and the dev-UI branch), `src/app/routes.js` (drop `isPublicView` and public views), `src/shared/i18n/config.js` (delete the file if no flags are left), `src/app/views.js`, `src/app/nav.js`, `src/shared/pk/NavIcons.jsx` (drop `ScriptIcon`), `src/features/auth/AuthScreen.jsx` (drop the `StarField` background), `src/shared/i18n/en.js` (delete `landing.*`, `kannada.*`, `nav.kannada*`, `view.kannada.*`, `public.*`, `dev.*`)

- [ ] **Step 1:** Update the App test (or add `src/app/App.test.jsx`) with `signed-out visitor sees the sign-in form`: render with a fake auth context (`authReady: true, user: null`) and assert `getByRole("button", { name: /sign in/i })` is present and no landing heading is.
- [ ] **Step 2:** Run it and expect a FAIL (the landing page still renders).
- [ ] **Step 3:** Delete the files and change `App.jsx` as above.
- [ ] **Step 4:** Run `npx vitest run`, expect all to pass; `npx vite build`, expect it to build.
- [ ] **Step 5:** Commit: "Landing page, Kannada Explorer and dev showcase removed; sign-in is the front door".

### Task 4: New routes and three-item navigation

**Files:**
- Modify: `src/app/routes.js`, `src/app/nav.js`, `src/app/views.js`, `src/app/usePathRoute.js` (if paths are built there), `src/app/shell/NavRail.jsx`, `src/app/commands.js`, `src/shared/i18n/en.js`
- Delete: `src/app/shell/TabBar.jsx`, and the `TAB_BAR_DESTINATIONS` / `MORE_DESTINATIONS` exports
- Test: `src/app/routes.test.js` (create, or extend the existing one)

**Interfaces:**
- Produces: `HOME_VIEW = "home"`; views `"home" | "discover" | "all" | "want" | "reading" | "done" | "favorites" | "shelf:<name>"`; `DESTINATIONS` with ids `["home", "all", "discover"]`; `legacyRedirect(view: string): string | null`.

- [ ] **Step 1: Write failing tests** in `routes.test.js`:
  - `home is the default view`: the view for path `/` is `"home"`.
  - `library lives at /library`: the path for `"all"` is `"/library"`, and `/library/reading` gives `"reading"`.
  - `old pages redirect`: `legacyRedirect` maps each of `galaxy, maps, analytics, recommendations, shelves, kannada` to `"home"` and `topbooks` to `"discover"`; `legacyRedirect("all")` is `null`.
  - `three destinations`: `DESTINATIONS.map(d => d.id)` equals `["home", "all", "discover"]`.
- [ ] **Step 2:** Run `npx vitest run src/app/routes.test.js` and expect a FAIL.
- [ ] **Step 3:** Implement the changes. `usePathRoute` applies `legacyRedirect` with `history.replaceState`, so the old URL never stays in the address bar. For now `discover` points at the existing `TopCharts` page and `home` at `LibraryDashboard`; Tasks 7–8 replace them. Remove `TabBar` from `Workspace.jsx`.
- [ ] **Step 4:** Run `npx vitest run` and expect all to pass. Fix `Workspace.test.jsx` and `NavRail.test.jsx` for the new ids and labels.
- [ ] **Step 5:** Commit: "Three destinations: Home, Library, Discover; old URLs redirect".

### Task 5: Fold Shelves into the Library sidebar

**Files:**
- Delete: `src/features/shelves/ShelvesDashboard.jsx`, `ShelfBuilder.jsx`, `shelfStats.js` and its test, plus any test in `shelves.test.jsx` that covers only the dashboard; `src/styles/pk-shelves.css`
- Modify: `src/features/library/LibrarySidePanel.jsx` (shelf list with counts, linking to `shelf:<name>`; "New shelf" inline input that calls `addToShelf(name, [])`, or, if empty shelves cannot exist because shelves are derived from books, shows a hint to add a shelf from a book's shelf menu instead), `src/app/Workspace.jsx` (the `ShelfHero` back link goes to `"all"`), `src/shared/i18n/en.js` (delete `shelves.*` keys that are no longer used)

- [ ] **Step 1: Write a failing test** in `src/features/library/LibraryPage.test.jsx`: `sidebar lists shelves with counts`. Books on shelves "Classics" (2) and "Kannada" (1) render links named "Classics 2" and "Kannada 1"; clicking "Classics" navigates to `shelf:Classics`.
- [ ] **Step 2:** Run it and expect a FAIL.
- [ ] **Step 3:** Implement the sidebar list. Keep rename/delete in `ShelfHero`.
- [ ] **Step 4:** Run `npx vitest run` and expect all to pass. Then commit: "Shelves listed in the Library sidebar; Shelves page removed".

### Task 6: Two themes, plain loaders, no decoration

**Files:**
- Modify: `src/features/theme/palettes.js` (keep exactly two palettes, `light` and `dark`, with neutral values: light bg `#fafaf9`, surface `#ffffff`, ink `#1c1917`, muted `#78716c`, line `#e7e5e4`, accent `#2563eb`; dark bg `#121212`, surface `#1c1c1c`, ink `#ececec`, muted `#a3a3a3`, line `#2e2e2e`, accent `#60a5fa`), `themes.js` (`resolveTheme` maps unknown ids through `LEGACY_MODES`), `ThemePicker.jsx` (becomes a three-option `Segmented`: Light / Dark / System), `src/styles/themes.css` (regenerate; the sync test enforces it), `index.html` (pre-paint script: `system` → `dark`/`light`; any other value except `light`/`dark` → `dark` if it is one of `noir, emerald-night, midnight-sapphire, royal-amethyst, oxblood`, else `light`; drop Fraunces and Noto Serif Kannada from the fonts link), `src/features/library/useLibraryView.js` (an unknown stored layout → `"grid"`)
- Delete: `src/shared/pk/StarField.jsx` and its test, `src/shared/pk/BookLoader.jsx`, `src/features/library/details/FinishedBurst.jsx`, `src/features/library/details/useCoverTint.js`, `src/features/library/ShelfView.jsx`, `src/shared/pk/BookSpine.jsx` (unless the list layout still uses it; check with grep), and their CSS. Run `npm uninstall fast-average-color`.
- Modify: `LoadingScreen.jsx` and `LoadingPanel.jsx` (just the muted label, shown after a 300 ms delay so fast loads show nothing), `BookDetailsModal.jsx` (no burst, no tint), `BookList.jsx` and `LibraryToolbar.jsx` (layouts grid/list only)

**Interfaces:**
- Produces: `LEGACY_MODES: Record<string, "light" | "dark">` exported from `palettes.js`; `THEMES` ids `["light", "dark"]`.

- [ ] **Step 1: Write failing tests:**
  - `themes.test.js` → `old theme ids resolve by mode`: `resolveTheme("noir", false)` is `"dark"`, `resolveTheme("champagne", true)` is `"light"`, `resolveTheme("system", true)` is `"dark"`, and `THEMES.map(t => t.id)` equals `["light", "dark"]`.
  - `ThemePicker.test.jsx` → `offers light, dark and system`: exactly three radio options with those labels.
  - Add `src/features/library/useLibraryView.test.js` if none exists → `unknown stored layout falls back to grid`: with localStorage `pustaka:library-layout = "shelf"`, the hook's `layout` is `"grid"`.
- [ ] **Step 2:** Run them and expect a FAIL.
- [ ] **Step 3:** Implement the changes and regenerate `themes.css` with the existing generator (`buildThemesCss` in `themeCss.js`; write its output to the file).
- [ ] **Step 4:** Run `npx vitest run`, expect all to pass; `npx vite build`, expect it to build; `grep -rn "StarField\|BookLoader\|FinishedBurst\|fast-average" src package.json`, expect no matches.
- [ ] **Step 5:** Commit: "Light and dark themes only; decorative effects and loaders removed".

### Task 7: Discover = Top Books + "More by authors you love"

**Files:**
- Delete: `src/features/discover/Recommendations.jsx`, `useRecommendations.js` and its test, `recommendationsModel.js` and its test
- Create: `src/features/discover/favouriteAuthors.js` and `favouriteAuthors.test.js`, plus `src/features/discover/AuthorRow.jsx`
- Modify: `src/features/discover/TopCharts.jsx` (rename the export to `DiscoverPage` and the file to `DiscoverPage.jsx`; render `<AuthorRow />` above the charts), `src/app/views.js`, `src/shared/i18n/en.js` (delete `discover.*` keys no longer used; add `discover.authors.title`: "More by authors you love", `discover.authors.empty`: "Rate a few books 4★ or higher and their authors' other books show up here.")

**Interfaces:**
- Produces: `favouriteAuthors(books: Book[], limit = 3): string[]`. Authors of books rated ≥4 or marked favourite, ordered by count of such books (then by most recent `finishedAt`), case-insensitive de-duplication, excluding `""` and the unknown-author placeholder.
- Consumes: `searchOpenLibrary` from `services/bookApi.js`, queried as `author:"<name>"`; `alreadyOwned` logic, moved from the deleted model into `favouriteAuthors.js` as `notOwned(results, books)`.

- [ ] **Step 1: Write failing tests** in `favouriteAuthors.test.js`:
  - `picks authors of loved books`: books `[{author:"Ursula K. Le Guin", rating:5}, {author:"Ursula K. Le Guin", rating:4}, {author:"S. L. Bhyrappa", favorite:true}, {author:"Dan Brown", rating:2}]` give `["Ursula K. Le Guin", "S. L. Bhyrappa"]`.
  - `respects the limit`: 5 loved authors with `limit 3` gives length 3.
  - `ignores blank and unknown authors`.
  - `notOwned drops books already in the library`: matching is by normalised title + author.
- [ ] **Step 2:** Run them and expect a FAIL.
- [ ] **Step 3:** Implement `favouriteAuthors.js` and `AuthorRow.jsx`. AuthorRow fetches up to 8 results per author, shows one horizontal row per author with a cover, title and a single "Want to read" button (reuse `useDiscoverActions`), and shows `discover.authors.empty` when there are no loved authors.
- [ ] **Step 4:** Run `npx vitest run`, expect all to pass. Then commit: "Discover: top books plus more by authors you love; For-you page removed".

### Task 8: Home = Dashboard + Insights, with inline progress

**Files:**
- Create: `src/features/home/HomePage.jsx`, `src/features/home/ReadingNow.jsx`, `src/features/home/YearPanel.jsx`, `src/features/home/HomePage.test.jsx`
- Move: `src/features/insights/analyticsModel.js` and its test → `src/features/home/`; `src/features/library/dashboard/useReadingGoal.js` → `src/features/home/`
- Delete: `src/features/insights/` (everything else), `src/features/library/dashboard/`, `src/styles/pk-insights.css`, `src/styles/pk-dashboard.css`, `src/features/library/ReadingStack.jsx` and `StatsStrip.jsx` (if Home replaces their only uses; check with grep)
- Modify: `src/app/views.js` (`home` → `HomePage`), `src/app/Workspace.jsx` (no dashboard above the library), `src/shared/i18n/en.js` (delete `insights.*` and `dashboard.*` keys that are no longer used; add `home.*` keys)

**What Home shows, top to bottom (nothing else):**
1. **Reading now**: one row per `reading` book: cover, title, author, a page input (`currentPage` of `pages`), a thin progress bar, and a "Finished" button. Empty state: the first 3 `want` books under "Up next", each with a "Start reading" button.
2. **This year**: a goal bar (`useReadingGoal`, editable inline), books finished, pages read, average rating, median days to finish. From `computeInsights(books, year)`; a year selector covers past years.
3. **Monthly finished**: the existing `Rhythm` 12-bar chart, restyled flat.
4. **Top authors and genres**: two short ranked lists (top 5) from `insights.genres` / `insights.authors`.

Removed: the greeting hero, reader-profile text, "Verdicts", "Records", the year shelf and the scripts card.

**Interfaces:**
- Consumes: `updateBook(id, updates)` from `useBooks()`; `computeInsights`, `goalProgress` from `analyticsModel.js`.
- Produces: `ReadingNow` props `{ books: Book[] }`; it saves through `updateBook` only.

- [ ] **Step 1: Write failing tests** in `HomePage.test.jsx` (render inside `LanguageProvider` with a fake books context, as `LibraryDashboard.test.jsx` did):
  - `shows books being read with their page`: a reading book `{pages: 300, currentPage: 120}` renders a spinbutton with value `120`.
  - `saves a new page on Enter`: type `150` and press Enter, and `updateBook` is called with `(id, { currentPage: 150 })`.
  - `ignores empty and non-numeric input`: clearing the field and blurring does not call `updateBook`.
  - `a page past the end saves as finished`: typing `400` calls `updateBook` with `{ currentPage: 300, status: "done" }`; the cap comes from the existing domain rule, so assert on what `normalizeBook` produces.
  - `Finished button marks the book done`: calls `updateBook(id, { status: "done" })`.
  - `shows up-next when nothing is being read`: with only `want` books, "Start reading" buttons appear for at most 3.
  - `this year counts finished books`: two books finished this year show "2" next to the books-finished label.
- [ ] **Step 2:** Run them and expect a FAIL.
- [ ] **Step 3:** Implement. The page input commits on Enter or blur, skips empty/NaN/unchanged values, and passes the number through `normalizeBook`'s rules (call the domain helper rather than re-implementing the clamping).
- [ ] **Step 4:** Run `npx vitest run`, expect all to pass. Then commit: "Home: reading now with inline progress, year stats; Insights merged in".

### Task 9: Quick add

**Files:**
- Modify: `src/features/library/book-form/BookLookup.jsx`, `BookFormModal.jsx`, `src/app/shell/useCommandHotkey.js` (add the `n` key, ignored while typing or when a dialog is open, to call `openNewBook`), `src/shared/i18n/en.js`
- Test: `src/features/library/book-form/BookFormModal.test.jsx`

**Behaviour:** The add dialog opens focused on the lookup box, with a status `Segmented` above it (Want / Reading / Done). The choice is remembered in localStorage `pustaka:add-status`, default `want`. Arrow keys move through the results. **Enter adds the highlighted result immediately** with that status, closes the dialog and shows the existing "Added to library." toast. **Shift+Enter** fills the form for editing first (today's behaviour). Typing a title with no lookup match and pressing Enter fills the manual form.

- [ ] **Step 1: Write failing tests:**
  - `Enter adds the highlighted result with the chosen status`: mock `useBookSearch` to return one result; choose "Reading"; press Enter in the lookup. `addBookFromSearch` (or the save function the modal uses) is called with `status: "reading"`.
  - `Shift+Enter opens the result for editing`: the form fields show the result's title, and nothing is saved.
  - `remembers the last status`: after choosing "Done" and closing, reopening shows "Done" selected.
  - `duplicate still warns`: a result matching a book already in the library shows the `DuplicateWarning` on Enter instead of saving.
  - In `useCommandHotkey` tests (create if none): `n opens the add dialog` and `n while typing in an input does nothing`.
- [ ] **Step 2:** Run them and expect a FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npx vitest run`, expect all to pass. Then commit: "Quick add: N to open, Enter to add with the remembered status".

### Task 10: Minimal visual layer

**Files:**
- Rewrite: `src/styles/design-tokens.css`. Keep the `--pk-*` names that remaining components use. Values: spacing 4/8/12/16/24/32/48; radius `--pk-radius-sm` 4px, `md` 6px, `lg` 8px; one shadow token, used only by dialogs and menus; font sizes 12/13/14/16/20/24; `--pk-font-ui` Inter with Noto Sans Kannada as a fallback; delete the jewel-tone, foil, glass, brass and night-sky tokens.
- Rewrite and shrink: `pk-shell.css` (left sidebar 220px: app name, the three destinations, the Library's status and shelf list, "Add book" button, account menu at the bottom; below 760px the sidebar becomes a top bar), `pk-library.css` and `pk-collection.css` (merge into `pk-library.css`: grid of plain covers with title and author underneath; list as a dense table with cover thumb, title, author, status, rating and progress), `pk-details.css`, `pk-forms.css`, `pk-discover.css`, `pk-primitives.css`, `pk-feedback.css`, `pk-theme.css`; create `pk-home.css`
- Modify: `src/app/PageHeader.jsx` (title + right-aligned actions; no kicker line, no stats strip), and components whose markup only served decoration (remove wrappers and classes that no CSS styles after the rewrite)

**Rules:** Surfaces are flat with 1px `--pk-line` borders. No gradients, textures, blur or glow. Accent colour only for primary buttons, links, focus rings and progress fills. Max content width 1200px. Text contrast meets WCAG AA in both themes.

- [ ] **Step 1:** Rewrite the tokens, then each stylesheet in the order above. After each one, run `npm run dev` and check that area in a browser at 1440px and 1024px, in light and dark.
- [ ] **Step 2:** Run the scratchpad unused-class check (every class in `src/styles` is used by some file in `src`) and expect no unused classes; run `wc -l src/styles/*.css` and expect a total under 3,500 lines (about 10,900 today).
- [ ] **Step 3:** Run `npx vitest run`, expect all to pass. Fix tests that queried removed decorative markup by querying roles and labels instead.
- [ ] **Step 4:** Commit: "Minimal UI: flat neutral design, one typeface, desktop sidebar".

### Task 11: Final sweep

**Files:**
- Modify: `src/shared/i18n/en.js` (delete every key no source file references; check with a script that lists `en.js` keys not found as `"key"` or as a `` `prefix.${…}` `` template in `src`), `docs/ARCHITECTURE.md`, `README.md`, `docs/INNOVATIVE_FEATURES_DEVELOPMENT_PLAN.md` (delete it: both of its features are gone or dropped), `plan.md` (add a short "2026-12 simplification" note at the top pointing to this plan)

- [ ] **Step 1:** Run the unused-key script, then delete the keys it lists. Re-run it and expect zero.
- [ ] **Step 2:** Update the docs so the feature list, folder tree, styling section and nav description match the code.
- [ ] **Step 3:** Run `npx vitest run`, `npx vite build` and `npm run test:rules`; all pass. Click through Home, Library (grid, list, a shelf, a status), Discover, the add dialog (N, Enter), the details dialog and both themes in `npm run dev`.
- [ ] **Step 4:** Commit: "Docs and dictionary match the simplified app". Report to the owner and ask before pushing.
