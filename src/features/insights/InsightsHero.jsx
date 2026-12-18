import React, { useRef } from "react";
import { Minus, Plus } from "lucide-react";
import { goalPace, pileHeightCm } from "../../shared/lib/readingStats";
import { useCountUp, useInView } from "../../shared/lib/motion";
import { useLanguage } from "../../shared/i18n/LanguageContext";
import { ALL_TIME, goalProgress } from "./analyticsModel";

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** The reader's portrait: a name and a line, from `insights.profile.<id>` in the dictionary. */
function profileText(t, { id, detail }) {
  const line = id === "explorer" && detail === 1 ? t("insights.profile.explorer.lineOne") : t(`insights.profile.${id}.line`, { detail });
  return [t(`insights.profile.${id}`), line];
}

/** Year switcher: one pill per year with finished books, plus all time. */
function YearPicker({ years, scope, onScope }) {
  const { t } = useLanguage();
  return (
    <div className="pk-ins-years" role="group" aria-label={t("insights.period")}>
      {years.map((year) => (
        <button key={year} type="button" className="pk-ins-year" aria-pressed={scope === year} onClick={() => onScope(year)}>
          {year}
        </button>
      ))}
      <button type="button" className="pk-ins-year" aria-pressed={scope === ALL_TIME} onClick={() => onScope(ALL_TIME)}>
        {t("insights.allTime")}
      </button>
    </div>
  );
}

/** The yearly goal as a gilt ring, with the pace and a stepper to change it. */
function GoalRing({ finished, goal, onGoal, year }) {
  const { t } = useLanguage();
  const percent = goalProgress(finished, goal);
  const pace = goalPace(finished, goal);
  const message =
    pace.status === "done"
      ? t("insights.goal.done")
      : pace.status === "onTrack"
        ? t("insights.goal.onTrack", { remaining: pace.remaining })
        : t("insights.goal.behind", { remaining: pace.remaining, behind: pace.behindBy });

  return (
    <div className="pk-ins-goal">
      <div className="pk-ins-goal__ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle className="pk-ins-goal__track" cx="60" cy="60" r={RADIUS} />
          <circle
            className="pk-ins-goal__fill"
            cx="60"
            cy="60"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - percent / 100)}
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="pk-ins-goal__center" role="img" aria-label={t("insights.goal.ringLabel", { finished, goal })}>
          <strong>{finished}</strong>
          <span>{t("insights.goal.of", { goal })}</span>
        </div>
      </div>
      <div className="pk-ins-goal__copy">
        <h3>{t("insights.goal.title", { year })}</h3>
        <p>{message}</p>
        <div className="pk-ins-stepper" role="group" aria-label={t("insights.goal.stepper")}>
          <button type="button" aria-label={t("insights.goal.lower")} onClick={() => onGoal(goal - 1)} disabled={goal <= 1}>
            <Minus size={14} aria-hidden="true" />
          </button>
          <span aria-live="polite">{t("insights.goal.count", { goal })}</span>
          <button type="button" aria-label={t("insights.goal.raise")} onClick={() => onGoal(goal + 1)}>
            <Plus size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** The night-sky opening: the big number, the reader's portrait and the goal. */
function InsightsHero({ insights, years, scope, onScope, goal, onGoal, currentYear }) {
  const { t } = useLanguage();
  const ref = useRef(null);
  const visible = useInView(ref, { threshold: 0.1 });
  const count = useCountUp(insights.finishedCount, { start: visible });
  const [profileName, profileLine] = profileText(t, insights.profile);
  const isYear = scope !== ALL_TIME;
  const pile = pileHeightCm(insights.pages);

  return (
    <section className="pk-ins-hero" ref={ref} aria-labelledby="ins-hero-title">
      <div className="pk-ins-hero__top">
        <p className="pk-ins-eyebrow">{isYear ? t("insights.eyebrow.year", { year: scope }) : t("insights.eyebrow.allTime")}</p>
        <YearPicker years={years} scope={scope} onScope={onScope} />
      </div>

      <div className="pk-ins-hero__body">
        <div className="pk-ins-hero__lead">
          <h2 id="ins-hero-title" className="pk-ins-bignum">
            <span aria-label={t("insights.finishedLabel", { count: insights.finishedCount })}>{count}</span>
            <small>{insights.finishedCount === 1 ? t("insights.finishedOne") : t("insights.finishedMany")}</small>
          </h2>
          <p className="pk-ins-hero__sub">
            {insights.pages > 0
              ? t("insights.pile", { pages: insights.pages.toLocaleString(), cm: pile })
              : t("insights.nothingInPeriod")}
          </p>
          <div className="pk-ins-profile">
            <span className="pk-ins-profile__badge">{profileName}</span>
            <span className="pk-ins-profile__line">{profileLine}</span>
          </div>
        </div>

        {scope === currentYear && <GoalRing finished={insights.finishedCount} goal={goal} onGoal={onGoal} year={currentYear} />}
      </div>
    </section>
  );
}

export default InsightsHero;
