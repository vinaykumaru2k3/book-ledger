/** Which authors you love, and which of their books you do not have yet. Pure. */
import { translate } from "../../shared/i18n/translate";
import { alreadyOwned } from "./catalogueMatch";

const loved = (book) => book.favorite || (book.rating ?? 0) >= 4;
/** finishedAt is a millisecond timestamp in stored books (older data may hold a date string). */
const finishedTime = (book) => (book.finishedAt ? new Date(book.finishedAt).getTime() || 0 : 0);

/**
 * Authors of books rated 4★+ or marked favourite, most-loved first (then by the
 * most recently finished book). Case-insensitive; blank and unknown authors skipped.
 */
export function favouriteAuthors(books, limit = 3) {
  const unknown = translate("book.unknownAuthor").toLowerCase();
  const byKey = new Map();
  for (const book of books) {
    const name = (book.author || "").trim();
    const key = name.toLowerCase();
    if (!loved(book) || !key || key === unknown) continue;
    const entry = byKey.get(key) || { name, count: 0, last: 0 };
    entry.count += 1;
    entry.last = Math.max(entry.last, finishedTime(book));
    byKey.set(key, entry);
  }
  return [...byKey.values()]
    .sort((a, b) => b.count - a.count || b.last - a.last)
    .slice(0, limit)
    .map((entry) => entry.name);
}

/** Catalogue results minus the books already in the library (title and author matched forgivingly). */
export const notOwned = (results, books) => results.filter((item) => !alreadyOwned(books, item));
