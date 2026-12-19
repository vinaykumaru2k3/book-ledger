import React, { useEffect, useRef, useState } from "react";
import { Check, Play } from "lucide-react";
import BookCover from "../../shared/pk/BookCover";
import { normalizeBook } from "../../domain/book";
import { langOf } from "../../shared/lib/script";
import { useBooks, useUi } from "../../app/AppContext";
import { useLanguage } from "../../shared/i18n/LanguageContext";

const UP_NEXT = 3;

/** The page field: saves on Enter or blur, through the domain's page/status rules. */
function PageInput({ book }) {
  const { t } = useLanguage();
  const { updateBook } = useBooks();
  const [draft, setDraft] = useState(String(book.currentPage || 0));
  const saved = useRef(book.currentPage || 0);

  useEffect(() => {
    saved.current = book.currentPage || 0;
    setDraft(String(book.currentPage || 0));
  }, [book.currentPage]);

  const commit = () => {
    const raw = draft.trim();
    const value = Number(raw);
    if (raw === "" || !Number.isFinite(value) || value === saved.current) {
      setDraft(String(saved.current));
      return;
    }
    const next = normalizeBook({ ...book, currentPage: value }, { previous: book });
    const updates = { currentPage: next.currentPage };
    if (next.status !== book.status) updates.status = next.status;
    saved.current = next.currentPage;
    setDraft(String(next.currentPage));
    updateBook(book.id, updates);
  };

  return (
    <input
      type="number"
      inputMode="numeric"
      min="0"
      max={book.pages || undefined}
      className="pk-now__page"
      aria-label={t("home.reading.page", { title: book.title })}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit();
      }}
      onBlur={commit}
    />
  );
}

function ReadingRow({ book }) {
  const { t } = useLanguage();
  const { updateBook } = useBooks();
  const { openDetails } = useUi();
  const share = book.pages ? Math.min((book.currentPage || 0) / book.pages, 1) : 0;

  return (
    <li className="pk-now__row">
      <button type="button" className="pk-now__cover" onClick={() => openDetails(book)} aria-label={t("discover.details", { title: book.title })}>
        <BookCover book={book} size="sm" />
      </button>
      <div className="pk-now__body">
        <button type="button" className="pk-now__title" onClick={() => openDetails(book)} lang={langOf(book.title)}>
          {book.title}
        </button>
        <p className="pk-now__author">{book.author || t("book.unknownAuthor")}</p>
        <div className="pk-now__progress">
          <PageInput book={book} />
          {book.pages > 0 && <span className="pk-now__of">{t("home.reading.of", { total: book.pages })}</span>}
          <span className="pk-now__bar" aria-hidden="true">
            <span style={{ width: `${share * 100}%` }} />
          </span>
        </div>
      </div>
      <button type="button" className="pk-btn pk-btn--secondary pk-btn--sm pk-now__done" onClick={() => updateBook(book.id, { status: "done" })} aria-label={t("home.reading.finishedFor", { title: book.title })}>
        <Check size={16} aria-hidden="true" />
        {t("home.reading.finished")}
      </button>
    </li>
  );
}

function UpNext({ books }) {
  const { t } = useLanguage();
  const { updateBook } = useBooks();
  const next = books.filter((book) => book.status === "want").slice(0, UP_NEXT);
  if (next.length === 0) return <p className="pk-home__empty">{t("home.upNext.empty")}</p>;

  return (
    <>
      <h3 className="pk-home__subtitle">{t("home.upNext.title")}</h3>
      <ul className="pk-now">
        {next.map((book) => (
          <li key={book.id} className="pk-now__row">
            <BookCover book={book} size="sm" />
            <div className="pk-now__body">
              <p className="pk-now__title" lang={langOf(book.title)}>
                {book.title}
              </p>
              <p className="pk-now__author">{book.author || t("book.unknownAuthor")}</p>
            </div>
            <button type="button" className="pk-btn pk-btn--secondary pk-btn--sm pk-now__done" onClick={() => updateBook(book.id, { status: "reading" })} aria-label={t("home.upNext.startFor", { title: book.title })}>
              <Play size={16} aria-hidden="true" />
              {t("home.upNext.start")}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Books being read, each with an inline page field; "Up next" when nothing is. */
function ReadingNow({ books }) {
  const { t } = useLanguage();
  const reading = books.filter((book) => book.status === "reading");

  return (
    <section className="pk-home__card" aria-labelledby="home-reading">
      <h2 id="home-reading" className="pk-home__title">
        {t("home.reading.title")}
      </h2>
      {reading.length ? (
        <ul className="pk-now">
          {reading.map((book) => (
            <ReadingRow key={book.id} book={book} />
          ))}
        </ul>
      ) : (
        <UpNext books={books} />
      )}
    </section>
  );
}

export default ReadingNow;
