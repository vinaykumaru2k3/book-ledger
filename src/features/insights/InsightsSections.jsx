/** The sections of the Insights page below the hero. Each is a pure view of its props. */
import React, { useState } from "react";
import { BookOpen, Gauge, Library, Star } from "lucide-react";
import { useUi } from "../../app/AppContext";
import { useLanguage } from "../../shared/i18n/LanguageContext";
import BookCover from "../../shared/pk/BookCover";
import { langOf } from "../../shared/lib/script";
import { ALL_TIME, MONTHS } from "./analyticsModel";

const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

function Section({ id, title, note, children, className = "" }) {
  return (
    <section className={`pk-ins-card ${className}`.trim()} aria-labelledby={id}>
      <header className="pk-ins-card__head">
        <h3 id={id}>{title}</h3>
        {note && <p>{note}</p>}
      </header>
      {children}
    </section>
  );
}

export function StatStrip({ insights }) {
  const { t } = useLanguage();
  const { library } = insights;
  const tiles = [
    { icon: BookOpen, label: t("insights.stat.pages"), value: insights.pages.toLocaleString(), hint: t("insights.stat.pagesHint", { count: insights.finishedCount }) },
    {
      icon: Star,
      label: t("insights.stat.rating"),
      value: insights.ratedCount ? `${insights.averageRating} ★` : t("insights.noneYet"),
      hint: t("insights.stat.ratingHint", { count: insights.ratedCount }),
    },
    { icon: Gauge, label: t("insights.stat.perBook"), value: insights.averagePages || t("insights.noneYet"), hint: t("insights.stat.perBookHint") },
    {
      icon: Library,
      label: t("insights.stat.shelves"),
      value: library.total,
      hint: t("insights.stat.shelvesHint", { reading: library.reading, want: library.want }),
    },
  ];
  return (
    <ul className="pk-ins-stats">
      {tiles.map(({ icon: Icon, label, value, hint }) => (
        <li key={label} className="pk-ins-stat">
          <Icon size={18} aria-hidden="true" />
          <span className="pk-ins-stat__label">{label}</span>
          <strong className="pk-ins-stat__value">{value}</strong>
          <span className="pk-ins-stat__hint">{hint}</span>
        </li>
      ))}
    </ul>
  );
}

/** Finishes by month, as books or pages. */
export function Rhythm({ insights, scope }) {
  const { t } = useLanguage();
  const [metric, setMetric] = useState("books");
  const values = metric === "books" ? insights.monthlyBooks : insights.monthlyPages;
  const max = Math.max(...values, 1);
  const busiest = insights.busiestMonth;
  const note =
    scope === ALL_TIME
      ? t("insights.rhythm.allYears")
      : busiest >= 0
        ? t("insights.rhythm.busiest", { month: MONTHS[busiest] })
        : t("insights.rhythm.none");

  return (
    <Section id="ins-rhythm" title={t("insights.rhythm.title")} note={note} className="pk-ins-card--wide">
      <div className="pk-ins-toggle" role="group" aria-label={t("insights.rhythm.measure")}>
        {["books", "pages"].map((key) => (
          <button key={key} type="button" className="pk-ins-toggle__btn" aria-pressed={metric === key} onClick={() => setMetric(key)}>
            {t(`insights.rhythm.${key}`)}
          </button>
        ))}
      </div>
      <ol className="pk-ins-bars">
        {values.map((value, index) => (
          <li key={MONTHS[index]} className={index === busiest ? "pk-ins-bar pk-ins-bar--top" : "pk-ins-bar"}>
            <span className="pk-ins-bar__value">{value ? compact.format(value) : ""}</span>
            <span className="pk-ins-bar__track">
              <span className="pk-ins-bar__fill" style={{ height: `${(value / max) * 100}%` }} title={t(metric === "books" ? "insights.rhythm.barBooks" : "insights.rhythm.barPages", { month: MONTHS[index], value })} />
            </span>
            <span className="pk-ins-bar__label">{MONTHS[index]}</span>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** The covers of everything finished in the period, in the order it was finished. */
export function YearShelf({ insights, scope }) {
  const { t } = useLanguage();
  const { openDetails } = useUi();
  const dateOf = (book) =>
    new Date(book.finishedAt).toLocaleDateString(undefined, scope === ALL_TIME ? { month: "short", year: "numeric" } : { month: "short", day: "numeric" });

  return (
    <Section id="ins-shelf" title={scope === ALL_TIME ? t("insights.shelf.allTime") : t("insights.shelf.year", { year: scope })} note={t("insights.shelf.note")}>
      <ol className="pk-ins-shelf">
        {insights.finished.map((book) => (
          <li key={book.id} className="pk-ins-shelf__item">
            <button type="button" onClick={(event) => openDetails(book, event.currentTarget.querySelector(".pk-cover"))} aria-label={t("book.open", { title: book.title })}>
              <BookCover book={book} size="md" />
              <span className="pk-ins-shelf__title" lang={langOf(book.title)}>
                {book.title}
              </span>
              <span className="pk-ins-shelf__date">{book.finishedAt ? dateOf(book) : t("insights.shelf.undated")}</span>
            </button>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** Top genres as ranked bars, and the writing systems of the books. */
export function Taste({ insights }) {
  const { t } = useLanguage();
  const genres = insights.genres.slice(0, 6);
  const top = genres[0]?.[1] || 1;
  const total = insights.scripts.reduce((sum, script) => sum + script.count, 0) || 1;

  return (
    <>
      <Section id="ins-genres" title={t("insights.genres.title")} note={genres.length ? t("insights.genres.note") : t("insights.genres.empty")}>
        <ol className="pk-ins-rank">
          {genres.map(([name, count], index) => (
            <li key={name} className={`pk-ins-rank__row pk-ins-tone-${index % 6}`}>
              <span className="pk-ins-rank__name">{name}</span>
              <span className="pk-ins-rank__bar">
                <span style={{ width: `${(count / top) * 100}%` }} />
              </span>
              <span className="pk-ins-rank__count">{count}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="ins-scripts" title={t("insights.scripts.title")} note={t("insights.scripts.note")}>
        <div className="pk-ins-mix" role="img" aria-label={insights.scripts.map((s) => `${s.name} ${s.count}`).join(", ")}>
          {insights.scripts.map((script, index) => (
            <span key={script.key} className={`pk-ins-tone-${index % 6}`} style={{ flexGrow: script.count / total }} />
          ))}
        </div>
        <ul className="pk-ins-legend">
          {insights.scripts.map((script, index) => (
            <li key={script.key} className={`pk-ins-tone-${index % 6}`}>
              <i aria-hidden="true" />
              {script.name}
              <b>{Math.round((script.count / total) * 100)}%</b>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

/** Rating spread and the authors you finish most. */
export function Verdicts({ insights }) {
  const { t } = useLanguage();
  const max = Math.max(...insights.ratingHistogram.map((row) => row.count), 1);
  const authors = insights.authors;

  return (
    <>
      <Section id="ins-ratings" title={t("insights.ratings.title")} note={insights.ratedCount ? t("insights.ratings.note", { count: insights.ratedCount }) : t("insights.ratings.empty")}>
        <ol className="pk-ins-hist">
          {[...insights.ratingHistogram].reverse().map(({ stars, count }) => (
            <li key={stars}>
              <span className="pk-ins-hist__stars">{stars} ★</span>
              <span className="pk-ins-hist__bar">
                {count > 0 && <span style={{ width: `${(count / max) * 100}%` }} />}
              </span>
              <span className="pk-ins-hist__count">{count}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="ins-authors" title={t("insights.authors.title")} note={authors.length ? undefined : t("insights.authors.empty")}>
        <ol className="pk-ins-authors">
          {authors.map(([name, count], index) => (
            <li key={name}>
              <span className="pk-ins-authors__rank">{index + 1}</span>
              <span className="pk-ins-authors__name" lang={langOf(name)}>
                {name}
              </span>
              <span className="pk-ins-authors__count">{count === 1 ? t("insights.authors.one") : t("insights.authors.many", { count })}</span>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}

/** Superlatives, each with the cover of the book that earned it. */
export function Records({ insights }) {
  const { t } = useLanguage();
  const { openDetails } = useUi();
  const { records } = insights;
  const entries = [
    records.longest && {
      key: "longest",
      label: t("insights.records.longest"),
      book: records.longest,
      note: t("book.pages", { count: records.longest.pages.toLocaleString() }),
    },
    records.shortest &&
      records.shortest.id !== records.longest?.id && {
        key: "shortest",
        label: t("insights.records.shortest"),
        book: records.shortest,
        note: t("book.pages", { count: records.shortest.pages }),
      },
    records.topRated && {
      key: "top",
      label: t("insights.records.top"),
      book: records.topRated,
      note: t("insights.records.stars", { rating: records.topRated.rating }),
    },
    records.fastest && {
      key: "fast",
      label: t("insights.records.fast"),
      book: records.fastest.book,
      note: records.fastest.days === 1 ? t("insights.records.oneDay") : t("insights.records.days", { days: records.fastest.days }),
    },
    records.slowest &&
      records.slowest.book.id !== records.fastest?.book.id && {
        key: "slow",
        label: t("insights.records.slow"),
        book: records.slowest.book,
        note: t("insights.records.took", { days: records.slowest.days }),
      },
  ].filter(Boolean);
  if (!entries.length) return null;

  return (
    <Section id="ins-records" title={t("insights.records.title")} note={t("insights.records.note")} className="pk-ins-card--wide">
      <ul className="pk-ins-records">
        {entries.map(({ key, label, book, note }) => (
          <li key={key}>
            <button type="button" className="pk-ins-record" onClick={(event) => openDetails(book, event.currentTarget.querySelector(".pk-cover"))}>
              <BookCover book={book} size="md" />
              <span className="pk-ins-record__text">
                <span className="pk-ins-record__label">{label}</span>
                <span className="pk-ins-record__title" lang={langOf(book.title)}>
                  {book.title}
                </span>
                <span className="pk-ins-record__note">{note}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Section>
  );
}
