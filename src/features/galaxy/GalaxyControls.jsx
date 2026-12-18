import React from "react";
import { ChevronDown, RotateCcw, Search } from "lucide-react";
import { STATUSES } from "../../domain/status";
import { useLanguage } from "../../shared/i18n/LanguageContext";

/** Search box, clustering mode and status filter chips above the graph. */
function GalaxyControls({ books, query, onQuery, clusterBy, onClusterBy, statusFilter, onStatusFilter, onResetCamera }) {
  const { t } = useLanguage();
  const chip = (key, label, count) => (
    <button
      key={key}
      className={statusFilter === key ? "galaxy-filter active" : "galaxy-filter"}
      onClick={() => onStatusFilter(key)}
    >
      {label} <span className="galaxy-filter__count">{count}</span>
    </button>
  );

  return (
    <>
      <div className="galaxy-toolbar">
        <div className="galaxy-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="text"
            placeholder={t("galaxy.searchPlaceholder")}
            aria-label={t("galaxy.searchLabel")}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
          />
        </div>

        <div className="galaxy-controls">
          <div className="galaxy-selectwrap">
            <select
              value={clusterBy}
              onChange={(event) => onClusterBy(event.target.value)}
              className="galaxy-select"
              aria-label={t("galaxy.clusterLabel")}
            >
              <option value="none">{t("galaxy.cluster.none")}</option>
              <option value="status">{t("galaxy.cluster.status")}</option>
              <option value="author">{t("galaxy.cluster.author")}</option>
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </div>

          <button type="button" onClick={onResetCamera} className="galaxy-btn">
            <RotateCcw size={15} aria-hidden="true" />
            {t("galaxy.reset")}
          </button>
        </div>
      </div>

      <div className="galaxy-filters">
        {chip("all", t("galaxy.filterAll"), books.length)}
        {Object.keys(STATUSES).map((key) =>
          chip(key, t(`status.${key}`), books.filter((book) => book.status === key).length)
        )}
      </div>
    </>
  );
}

export default GalaxyControls;
