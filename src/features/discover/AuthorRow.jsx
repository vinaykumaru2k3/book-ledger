import React, { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import BookCover from "../../shared/pk/BookCover";
import { langOf } from "../../shared/lib/script";
import { itemFromOpenLibraryDoc, searchOpenLibrary } from "../../services/bookApi";
import { useBooks } from "../../app/AppContext";
import { useLanguage } from "../../shared/i18n/LanguageContext";
import { useDiscoverActions } from "./useDiscoverActions";
import { isNotTheBook } from "./catalogueMatch";
import { favouriteAuthors, notOwned } from "./favouriteAuthors";

const PER_AUTHOR = 8;
const cache = new Map(); // author -> catalogue items, fetched once per session

/** One author's other books: up to eight, fetched once per session. */
function useAuthorBooks(name) {
  const [items, setItems] = useState(() => cache.get(name) || null);
  useEffect(() => {
    if (cache.has(name)) return undefined;
    let cancelled = false;
    searchOpenLibrary({ q: `author:"${name}"`, sort: "readinglog" }, PER_AUTHOR)
      .then((docs) => {
        const found = docs.map(itemFromOpenLibraryDoc).filter((item) => item.title && !isNotTheBook(item.title));
        cache.set(name, found);
        if (!cancelled) setItems(found);
      })
      .catch(() => !cancelled && setItems([]));
    return () => {
      cancelled = true;
    };
  }, [name]);
  return items;
}

function AuthorBooks({ name, books }) {
  const { t } = useLanguage();
  const { quickAdd, viewDetails } = useDiscoverActions();
  const items = useAuthorBooks(name);
  const fresh = useMemo(() => (items ? notOwned(items, books) : []), [items, books]);
  if (items && fresh.length === 0) return null;

  return (
    <section className="pk-authorrow">
      <h3 className="pk-authorrow__name" lang={langOf(name)}>
        {name}
      </h3>
      <ul className="pk-authorrow__list">
        {fresh.map((item) => (
          <li key={item.id} className="pk-authorrow__item">
            <button type="button" className="pk-authorrow__cover" onClick={() => viewDetails(item)} aria-label={t("discover.details", { title: item.title })}>
              <BookCover book={item} size="fluid" />
            </button>
            <p className="pk-authorrow__title" lang={langOf(item.title)}>
              {item.title}
            </p>
            <button type="button" className="pk-authorrow__add" onClick={() => quickAdd(item)} aria-label={t("discover.addTitleToWant", { title: item.title })}>
              <Plus size={14} aria-hidden="true" />
              {t("discover.wantToRead")}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "More by authors you love": a row of unowned books for each of your top three authors. */
function AuthorRow() {
  const { t } = useLanguage();
  const { books } = useBooks();
  const authors = useMemo(() => favouriteAuthors(books), [books]);

  return (
    <section className="pk-authors" aria-labelledby="authors-title">
      <h2 id="authors-title" className="pk-authors__title">
        {t("discover.authors.title")}
      </h2>
      {authors.length === 0 ? (
        <p className="pk-authors__empty">{t("discover.authors.empty")}</p>
      ) : (
        authors.map((name) => <AuthorBooks key={name} name={name} books={books} />)
      )}
    </section>
  );
}

export default AuthorRow;
