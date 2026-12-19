import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpen, Check, Crown, Plus, RefreshCw, Star, Trophy } from "lucide-react";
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
        <span className="pk-chart__now">
          <span className="pk-chart__pulse" aria-hidden="true" />
          {t("discover.readingNow", { count: compact.format(item.readingNow) })}
        </span>
      )}
    </span>
  );
}

/** "Want to read", or a quiet mark when the book is already on your shelves. */
function ChartAction({ item, owned, onAdd, large = false }) {
  const { t } = useLanguage();
  if (owned) {
    return (
      <span className={`pk-chart__owned${large ? " pk-chart__owned--lg" : ""}`} title={t("chart.owned")}>
        <Check size={14} aria-hidden="true" />
        <span className="pk-chart__actionLabel">{t("chart.owned")}</span>
      </span>
    );
  }
  return (
    <button type="button" className={`pk-chart__add${large ? " pk-chart__add--lg" : ""}`} onClick={() => onAdd(item)} aria-label={t("discover.addTitleToWant", { title: item.title })}>
      <Plus size={14} aria-hidden="true" />
      <span className="pk-chart__actionLabel">{t("discover.wantToRead")}</span>
    </button>
  );
}

function PodiumPlace({ item, owned, actions }) {
  const { t } = useLanguage();
  return (
    <li className={`pk-podium__place pk-podium__place--${item.rank}`}>
      <span className="pk-podium__rank" aria-label={t("chart.rank", { rank: item.rank })}>
        {item.rank === 1 ? <Crown size={18} aria-hidden="true" /> : null}
        {String(item.rank).padStart(2, "0")}
      </span>
      <button type="button" className="pk-podium__cover" onClick={() => actions.onDetails(item)} aria-label={t("discover.details", { title: item.title })}>
        <BookCover book={item} size="fluid" />
      </button>
      <h3 className="pk-podium__title" lang={langOf(item.title)}>
        {item.title}
      </h3>
      <p className="pk-podium__author" lang={langOf(item.primaryAuthor)}>
        {item.primaryAuthor}
        {item.publishedYear ? ` · ${item.publishedYear}` : ""}
      </p>
      <Signals item={item} />
      <ChartAction item={item} owned={owned} onAdd={actions.onAdd} large />
    </li>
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
      <div className="pk-podium pk-podium--ghost">
        {[2, 1, 3].map((n) => (
          <div key={n} className={`pk-chart__ghost pk-podium__ghost pk-podium__place--${n}`} />
        ))}
      </div>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="pk-chart__ghost pk-chart__ghostRow" />
      ))}
    </div>
  );
}

/** How much of this chart you have read, as a small ring. */
function ChartScore({ read, shelved, total }) {
  const { t } = useLanguage();
  const share = total ? read / total : 0;
  const r = 30;
  const length = 2 * Math.PI * r;
  return (
    <div className="pk-chartscore" aria-label={t("chart.score", { read, total, shelved })}>
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <circle cx="36" cy="36" r={r} className="pk-chartscore__track" />
        <circle cx="36" cy="36" r={r} className="pk-chartscore__fill" strokeDasharray={`${length * share} ${length}`} />
      </svg>
      <div>
        <p className="pk-chartscore__big">
          {read}
          <span>/{total}</span>
        </p>
        <p className="pk-chartscore__label">{t("chart.score.read")}</p>
        {shelved > read && (
          <p className="pk-chartscore__label">{t(read ? "chart.score.shelvedMore" : "chart.score.shelved", { count: shelved - read })}</p>
        )}
      </div>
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
  const read = useMemo(() => {
    const finished = books.filter((b) => b.status === "done");
    return chart.filter((item) => alreadyOwned(finished, item)).length;
  }, [chart, books]);

  const ranked = useMemo(() => chartFor(chart, mode), [chart, mode]);
  const visible = hideOwned ? ranked.filter((item) => !owned.has(item.id)) : ranked;
  // The podium is for the real top three; hiding owned books only trims the list.
  const podium = hideOwned ? [] : visible.slice(0, 3);
  const list = hideOwned ? visible : visible.slice(3);
  const modeNote = t(`chart.note.${mode}`, { year: recentSince() });

  return (
    <div className="pk-charts">
      <AuthorRow />
      <section className="pk-charthero" aria-labelledby="charthero-title">
        <div className="pk-charthero__text">
          <p className="pk-charthero__kicker">
            <Trophy size={14} aria-hidden="true" />
            {t("chart.kicker")}
          </p>
          <h2 id="charthero-title" className="pk-charthero__title">
            {t("chart.titleLead")} <em>{genre.label.toLowerCase()}</em> {t("chart.titleTail")}
          </h2>
          <p className="pk-charthero__sub">{genre.blurb}.</p>
        </div>
        {!loading && chart.length > 0 && <ChartScore read={read} shelved={owned.size} total={chart.length} />}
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
          <button type="button" className="pk-chart__add pk-chart__add--lg" onClick={retry}>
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
        <>
          {podium.length > 0 && (
            <ol className="pk-podium" aria-label={t("chart.top3")}>
              {podium.map((item) => (
                <PodiumPlace key={item.id} item={item} owned={owned.has(item.id)} actions={actions} />
              ))}
            </ol>
          )}
          {list.length > 0 && (
            <ol className="pk-chart__list" aria-label={podium.length ? t("chart.rest") : t("chart.all")}>
              {list.map((item) => (
                <ChartRow key={item.id} item={item} owned={owned.has(item.id)} actions={actions} />
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
}

export default DiscoverPage;
