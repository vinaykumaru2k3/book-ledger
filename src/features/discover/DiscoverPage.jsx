import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpen, Check, Plus, RefreshCw, Star } from "lucide-react";
import BookCover from "../../shared/pk/BookCover";
import { langOf } from "../../shared/lib/script";
import { searchOpenLibrary } from "../../services/bookApi";
import { useBooks } from "../../app/AppContext";
import { useLanguage } from "../../shared/i18n/LanguageContext";
import { translate } from "../../shared/i18n/translate";
import { useDiscoverActions } from "./useDiscoverActions";
import AuthorRow from "./AuthorRow";
import { alreadyOwned } from "./catalogueMatch";
import { CANDIDATES, CHART_FIELDS, CHART_MODES, GENRES, chartFor, curateChart, recentSince } from "./topChartFilters";

const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const GENRE_KEY = "pustaka:chart-genre";
const cache = new Map(); // charts already fetched this session, by genre

function savedGenre() {
  try {
    return GENRES.find((g) => g.id === localStorage.getItem(GENRE_KEY)) || GENRES[0];
  } catch {
    return GENRES[0];
  }
}

/** The curated chart for a genre, fetched once per session. */
function useChart(genre) {
  const [state, setState] = useState(() => ({ chart: cache.get(genre.id) || [], loading: !cache.has(genre.id), error: "" }));

  const load = useCallback(
    async (isCancelled = () => false) => {
      if (cache.has(genre.id)) {
        setState({ chart: cache.get(genre.id), loading: false, error: "" });
        return;
      }
      setState({ chart: [], loading: true, error: "" });
      try {
        const docs = await searchOpenLibrary({ ...genre.query, sort: "readinglog", lang: "en", fields: CHART_FIELDS }, CANDIDATES);
        const chart = curateChart(docs, genre.id);
        if (chart.length) cache.set(genre.id, chart);
        if (!isCancelled()) setState({ chart, loading: false, error: chart.length ? "" : translate("chart.error.empty") });
      } catch {
        if (!isCancelled()) setState({ chart: [], loading: false, error: translate("chart.error.offline") });
      }
    },
    [genre],
  );

  useEffect(() => {
    let cancelled = false;
    load(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [load]);

  return { ...state, retry: () => load() };
}

function Signals({ item }) {
  const { t } = useLanguage();
  return (
    <span className="pk-chart__signals">
      {item.rating > 0 && (
        <span className="pk-chart__rating" aria-label={t("discover.ratedBy", { rating: item.rating, count: item.ratingCount })}>
          <Star size={12} fill="currentColor" aria-hidden="true" />
          {item.rating.toFixed(1)}
        </span>
      )}
      {item.readers > 0 && <span>{t("discover.readers", { count: compact.format(item.readers) })}</span>}
      {item.readingNow > 0 && (
        <span>{t("discover.readingNow", { count: compact.format(item.readingNow) })}</span>
      )}
    </span>
  );
}

/** "Want to read", or a quiet mark when the book is already on your shelves. */
function ChartAction({ item, owned, onAdd }) {
  const { t } = useLanguage();
  if (owned) {
    return (
      <span className="pk-chart__owned" title={t("chart.owned")}>
        <Check size={14} aria-hidden="true" />
        <span className="pk-chart__actionLabel">{t("chart.owned")}</span>
      </span>
    );
  }
  return (
    <button type="button" className="pk-chart__add" onClick={() => onAdd(item)} aria-label={t("discover.addTitleToWant", { title: item.title })}>
      <Plus size={14} aria-hidden="true" />
      <span className="pk-chart__actionLabel">{t("discover.wantToRead")}</span>
    </button>
  );
}

function ChartRow({ item, owned, actions }) {
  const { t } = useLanguage();
  return (
    <li className={`pk-chart__row${owned ? " pk-chart__row--owned" : ""}`}>
      <span className="pk-chart__rank">{item.rank}</span>
      <button type="button" className="pk-chart__thumb" onClick={() => actions.onDetails(item)} aria-label={t("discover.details", { title: item.title })}>
        <BookCover book={item} size="fluid" />
      </button>
      <div className="pk-chart__body">
        <button type="button" className="pk-chart__title" onClick={() => actions.onDetails(item)} lang={langOf(item.title)}>
          {item.title}
        </button>
        <p className="pk-chart__author" lang={langOf(item.primaryAuthor)}>
          {item.primaryAuthor}
          {item.publishedYear ? ` · ${item.publishedYear}` : ""}
        </p>
        <Signals item={item} />
      </div>
      <ChartAction item={item} owned={owned} onAdd={actions.onAdd} />
    </li>
  );
}

function Skeleton() {
  return (
    <div className="pk-chart__skeleton" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="pk-chart__ghost" />
      ))}
    </div>
  );
}

/** Discover: more by authors you love, then the most-read books in a genre from Open Library's reading logs. */
function DiscoverPage() {
  const { t } = useLanguage();
  const { books } = useBooks();
  const { quickAdd, viewDetails } = useDiscoverActions();
  const [genre, setGenre] = useState(savedGenre);
  const [mode, setMode] = useState("read");
  const [hideOwned, setHideOwned] = useState(false);
  const { chart, loading, error, retry } = useChart(genre);
  const actions = { onAdd: quickAdd, onDetails: viewDetails };

  const chooseGenre = (next) => {
    setGenre(next);
    try {
      localStorage.setItem(GENRE_KEY, next.id);
    } catch {
      // Remembering the tab is a convenience only.
    }
  };

  const owned = useMemo(() => new Set(chart.filter((item) => alreadyOwned(books, item)).map((item) => item.id)), [chart, books]);
  const ranked = useMemo(() => chartFor(chart, mode), [chart, mode]);
  const visible = hideOwned ? ranked.filter((item) => !owned.has(item.id)) : ranked;
  const modeNote = t(`chart.note.${mode}`, { year: recentSince() });

  return (
    <div className="pk-charts">
      <AuthorRow />
      <section className="pk-chartintro" aria-labelledby="chart-title">
        <h2 id="chart-title" className="pk-authors__title">
          {t("chart.titleLead")} {genre.label.toLowerCase()} {t("chart.titleTail")}
        </h2>
        <p className="pk-chartintro__sub">{genre.blurb}.</p>
      </section>

      <nav className="pk-chartgenres" aria-label={t("chart.genres")}>
        {GENRES.map((g) => (
          <button key={g.id} type="button" className="pk-chartgenres__pill" aria-pressed={g.id === genre.id} onClick={() => chooseGenre(g)}>
            {g.label}
          </button>
        ))}
      </nav>

      <div className="pk-chartbar">
        <div className="pk-chartmodes" role="radiogroup" aria-label={t("chart.rankBy")}>
          {CHART_MODES.map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} className="pk-chartmodes__btn" onClick={() => setMode(m.id)}>
              {t(`chart.mode.${m.id}`)}
            </button>
          ))}
        </div>
        <p className="pk-chartbar__note">{modeNote}</p>
        <label className="pk-chartbar__toggle">
          <input type="checkbox" checked={hideOwned} onChange={(e) => setHideOwned(e.target.checked)} />
          {t("chart.hideOwned")}
        </label>
      </div>

      {loading ? (
        <Skeleton />
      ) : error ? (
        <div className="pk-chart__message" role="alert">
          <p>{error}</p>
          <button type="button" className="pk-btn pk-btn--secondary pk-btn--sm" onClick={retry}>
            <RefreshCw size={14} aria-hidden="true" />
            {t("discover.tryAgain")}
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="pk-chart__message">
          <BookOpen size={22} aria-hidden="true" />
          <p>{hideOwned ? t("chart.allOwned") : t("chart.noneRecent", { genre: genre.label.toLowerCase() })}</p>
        </div>
      ) : (
        <ol className="pk-chart__list" aria-label={t("chart.all")}>
          {visible.map((item) => (
            <ChartRow key={item.id} item={item} owned={owned.has(item.id)} actions={actions} />
          ))}
        </ol>
      )}
    </div>
  );
}

export default DiscoverPage;
