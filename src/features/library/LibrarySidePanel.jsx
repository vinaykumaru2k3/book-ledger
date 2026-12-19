import React, { useMemo } from "react";
import { shelfPath, shelfRoute } from "../../domain/library";
import { useLanguage } from "../../shared/i18n/LanguageContext";

const isPlainClick = (event) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/** Right-hand column of the library: your shelves, each with its book count. */
function LibrarySidePanel({ books, view, onNavigate }) {
  const { t } = useLanguage();
  const shelves = useMemo(() => {
    const counts = new Map();
    books.forEach((book) => (book.shelves || []).forEach((name) => counts.set(name, (counts.get(name) || 0) + 1)));
    return [...counts].sort(([a], [b]) => a.localeCompare(b));
  }, [books]);

  return (
    <aside className="pk-side" aria-labelledby="pk-side-shelves">
      <h2 id="pk-side-shelves" className="pk-side__title">
        {t("side.shelves")}
      </h2>
      {shelves.length ? (
        <ul className="pk-side__shelves">
          {shelves.map(([name, count]) => {
            const route = shelfRoute(name);
            return (
              <li key={name}>
                <a
                  href={shelfPath(name)}
                  className="pk-side__shelf"
                  aria-current={view === route ? "page" : undefined}
                  onClick={(event) => {
                    if (!isPlainClick(event)) return;
                    event.preventDefault();
                    onNavigate(route);
                  }}
                >
                  <span className="pk-side__shelfName">{name}</span>{" "}
                  <span className="pk-side__count">{count}</span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="pk-side__empty">{t("side.noShelves")}</p>
      )}
    </aside>
  );
}

export default LibrarySidePanel;
