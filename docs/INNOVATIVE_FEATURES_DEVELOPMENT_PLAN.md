# 🚀 Development Plan: Innovative Features for Pustaka Reading Ledger

This document is the implementation plan for **Feature 4 (Historical Reading Time Machine)**. Feature 2 (the Knowledge Galaxy) has shipped.

---

## 🌌 Feature 2: Knowledge Galaxy (shipped)

Built in `src/features/galaxy/` (graph model in `graph.js`, canvas in `ConstellationGraph.jsx`). See
`docs/ARCHITECTURE.md` for how it works. The rest of this document covers the feature still to build.

---

## ⏳ Feature 4: Historical Reading Time Machine & Era Map

### 1. Concept & Objectives
Plot all books in the user's library along a interactive historical timeline (from Ancient Antiquity ~800 BC to Modern 21st Century) based on their publication year (`publishedYear`) or historical era setting. Allow users to visually travel through time and explore how their library spans across human history.

### 2. Historical Eras Taxonomy
- 🏛️ **Ancient Antiquity** *(Pre-500 AD)* — e.g., Meditations, Odyssey
- 🏰 **Medieval & Renaissance** *(500 – 1650 AD)* — e.g., Divine Comedy, Shakespeare
- 📜 **Enlightenment & Industrial Era** *(1650 – 1900 AD)* — e.g., Pride and Prejudice, War and Peace
- 📻 **20th Century & World Wars** *(1900 – 1999 AD)* — e.g., 1984, The Great Gatsby
- 🚀 **Contemporary Era** *(2000 – Present)* — e.g., Sapiens, Atomic Habits

### 3. Architecture & Components
- **Timeline Parser (`src/features/timeline/timelineModel.js`)**:
  - Extracts publication years, parses historical centuries, and categorizes books into historical eras.
  - Computes statistics: Oldest book in library, most read historical century, era distribution percentage.
- **Interactive Timeline Component (`src/features/timeline/TimeMachine.jsx`)**:
  - Horizontal & vertical timeline view with interactive era markers, century ticks, and floating book cards.
  - Century Jump Minimap ("Jump to 1800s", "Jump to Ancient Era").
  - Click-to-inspect integration with `BookDetailsModal`.

### 4. Step-by-Step Task Breakdown

- [ ] **Task 4.1: Timeline Data Engine (`src/features/timeline/timelineModel.js`)**
  - Implement `parseHistoricalTimeline(books)` to group books by Era, Century, and Year.
  - Calculate library historical breadth and era analytics.

- [ ] **Task 4.2: Time Machine UI Component (`src/features/timeline/TimeMachine.jsx`)**
  - Build interactive timeline track with era milestone headers, glowing century markers, and book card nodes.
  - Implement smooth scroll and touch swipe navigation.

- [ ] **Task 4.3: Century Minimap & Quick Jump Controls**
  - Add quick navigation chips to jump directly to specific historical epochs.

- [ ] **Task 4.4: App Navigation Integration (`src/app/views.js`)**
  - Register a "Time Machine" page in `app/views.js` (lazy-loaded), with its label in `shared/i18n/en.js`.
  - Build it from `shared/pk/` components and style it in a new `styles/pk-timeline.css`.

---

## 📅 Execution Strategy & Next Steps

1. ~~Knowledge Galaxy (`Feature 2`)~~ shipped.
2. **Next**: Timeline engine and Time Machine page (`Feature 4`), with tests for the model.
3. **Then**: Visual styling, responsive polish and deployment.
