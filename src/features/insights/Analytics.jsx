import React, { useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import { useBooks } from "../../app/AppContext";
import { useLanguage } from "../../shared/i18n/LanguageContext";
import { useReadingGoal } from "../../shared/lib/useReadingGoal";
import { ALL_TIME, computeInsights, reportYears } from "./analyticsModel";
import InsightsHero from "./InsightsHero";
import { Rhythm, Records, StatStrip, Taste, Verdicts, YearShelf } from "./InsightsSections";

/** Reading insights: a year (or all time) in numbers, taste, rhythm and records. */
function Analytics() {
  const { t } = useLanguage();
  const { books } = useBooks();
  const currentYear = new Date().getFullYear();
  const [scope, setScope] = useState(currentYear);
  const [goal, setGoal] = useReadingGoal();
  const years = useMemo(() => reportYears(books), [books]);
  const insights = useMemo(() => computeInsights(books, scope), [books, scope]);
  const hasReading = insights.finishedCount > 0;

  return (
    <div className="pk-ins">
      <InsightsHero insights={insights} years={years} scope={scope} onScope={setScope} goal={goal} onGoal={setGoal} currentYear={currentYear} />

      {hasReading ? (
        <>
          <StatStrip insights={insights} />
          <div className="pk-ins-grid">
            <Rhythm insights={insights} scope={scope} />
            <YearShelf insights={insights} scope={scope} />
            <Taste insights={insights} />
            <Verdicts insights={insights} />
            <Records insights={insights} />
          </div>
        </>
      ) : (
        <div className="pk-ins-empty">
          <BarChart3 size={28} aria-hidden="true" />
          <h3>{scope === ALL_TIME ? t("insights.empty.allTime") : t("insights.empty.year", { year: scope })}</h3>
          <p>{t("insights.empty.body")}</p>
          {scope !== ALL_TIME && years.length > 1 && <p>{t("insights.empty.otherYear")}</p>}
        </div>
      )}
    </div>
  );
}

export default Analytics;
