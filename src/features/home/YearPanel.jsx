import React, { useMemo, useState } from "react";
import { useLanguage } from "../../shared/i18n/LanguageContext";
import { MONTHS, computeInsights, goalProgress, reportYears } from "./analyticsModel";
import { useReadingGoal } from "./useReadingGoal";

function Stat({ label, value }) {
  return (
    <div className="pk-stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** Finished books per month as twelve flat bars. */
function Rhythm({ insights }) {
  const { t } = useLanguage();
  const max = Math.max(...insights.monthlyBooks, 1);
  return (
    <section className="pk-home__card" aria-labelledby="home-rhythm">
      <h2 id="home-rhythm" className="pk-home__title">
        {t("home.rhythm.title")}
      </h2>
      <ol className="pk-bars">
        {insights.monthlyBooks.map((value, index) => (
          <li key={MONTHS[index]} className="pk-bars__bar" title={t("home.rhythm.bar", { month: MONTHS[index], value })}>
            <span className="pk-bars__value">{value || ""}</span>
            <span className="pk-bars__track">
              <span className="pk-bars__fill" style={{ height: `${(value / max) * 100}%` }} />
            </span>
            <span className="pk-bars__label">{MONTHS[index]}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function TopList({ id, title, rows }) {
  const { t } = useLanguage();
  return (
    <section className="pk-home__card" aria-labelledby={id}>
      <h2 id={id} className="pk-home__title">
        {title}
      </h2>
      {rows.length ? (
        <ol className="pk-toplist">
          {rows.map(([name, count]) => (
            <li key={name}>
              <span>{name}</span>
              <span className="pk-toplist__count">{count}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="pk-home__empty">{t("home.none")}</p>
      )}
    </section>
  );
}

/** This year (or a past one): goal, totals, books per month, top authors and genres. */
function YearPanel({ books }) {
  const { t } = useLanguage();
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [goal, setGoal] = useReadingGoal();
  const years = useMemo(() => reportYears(books), [books]);
  const insights = useMemo(() => computeInsights(books, year), [books, year]);
  const dash = t("home.none");

  return (
    <>
      <section className="pk-home__card" aria-labelledby="home-year">
        <div className="pk-home__head">
          <h2 id="home-year" className="pk-home__title">
            {year === thisYear ? t("home.year.title") : String(year)}
          </h2>
          <select className="pk-home__year" aria-label={t("home.year.select")} value={year} onChange={(event) => setYear(Number(event.target.value))}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        {year === thisYear && (
          <div className="pk-goal">
            <label className="pk-goal__label">
              {t("home.goal.label")}
              <input
                type="number"
                min="1"
                max="365"
                className="pk-goal__input"
                defaultValue={goal}
                key={goal}
                onBlur={(event) => setGoal(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && setGoal(event.currentTarget.value)}
              />
            </label>
            <span className="pk-goal__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(goalProgress(insights.finishedCount, goal))} aria-label={t("home.goal.progress", { done: insights.finishedCount, goal })}>
              <span style={{ width: `${goalProgress(insights.finishedCount, goal)}%` }} />
            </span>
            <span className="pk-goal__text">{t("home.goal.progress", { done: insights.finishedCount, goal })}</span>
          </div>
        )}
        <dl className="pk-stats">
          <Stat label={t("home.stat.finished")} value={insights.finishedCount} />
          <Stat label={t("home.stat.pages")} value={insights.pages.toLocaleString()} />
          <Stat label={t("home.stat.rating")} value={insights.averageRating === "0.0" ? dash : insights.averageRating} />
          <Stat label={t("home.stat.days")} value={insights.medianDays ?? dash} />
        </dl>
      </section>
      <Rhythm insights={insights} />
      <div className="pk-home__pair">
        <TopList id="home-authors" title={t("home.authors.title")} rows={insights.authors} />
        <TopList id="home-genres" title={t("home.genres.title")} rows={insights.genres} />
      </div>
    </>
  );
}

export default YearPanel;
