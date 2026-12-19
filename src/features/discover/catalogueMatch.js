/** Matching catalogue results against the library: the same book, the same author, a real book at all. */
import { normalizeTitle } from "../../services/bookApi";

// Retellings, summaries and companions rather than the book itself.
const DERIVATIVE = /\b(adaptation|adapted|summary|study guide|sparknotes|cliffs ?notes|analysis of|critical essays|companion to|abridged|retold|readers? guide)\b/i;
// Dictionaries, lexicons and grammars, in English and Indian languages.
const REFERENCE = /dictionary|encyclopa?edia|lexicon|grammar|thesaurus|ನಿಘಂಟು|ಕೋಶ|शब्दकोश|कोश/i;
// Magazine and journal issues ("issue 21-22", Kannada "ಸಂಚಿಕೆ", Hindi "अंक").
const PERIODICAL = /\b(issue|journal|magazine|bulletin|newsletter|vol\.?|volume \d)\b|ಸಂಚಿಕೆ|अंक/i;

/** An author name reduced for comparison: "J.R.R. Tolkien" and "J. R. R. Tolkien" match. */
export const authorKey = (name = "") => normalizeTitle(name).replace(/\s+/g, "");

/** A summary, retelling, dictionary or magazine issue rather than a book to read. */
export const isNotTheBook = (title = "") => DERIVATIVE.test(title) || REFERENCE.test(title) || PERIODICAL.test(title);

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const below100 = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ""}`);
/** Numbers spelled the way titles use them: 1984 -> "nineteen eighty four", 451 -> "four hundred fifty one". */
function spell(n) {
  if (n < 100) return below100(n);
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` ${below100(n % 100)}` : ""}`;
  if (n >= 1100 && n < 2000) return `${below100(Math.floor(n / 100))} ${n % 100 ? below100(n % 100) : "hundred"}`;
  return String(n);
}
/** A title for ownership checks: subtitle dropped, numbers spelled out, leading article ignored. */
export function titleKey(title = "") {
  return normalizeTitle(title.split(/[:;]/)[0].replace(/\d+/g, (d) => ` ${spell(Number(d))} `).replace(/-/g, " "))
    .replace(/^(the|a|an) /, "");
}

/** Is a catalogue book already in the library? Forgiving about subtitles, "&" and co-authors. */
export function alreadyOwned(books, item) {
  // An omnibus ("Animal Farm / Nineteen Eighty-Four") counts as owned if any part is.
  const titles = item.title.split(" / ").map(titleKey);
  const authors = item.author.split(",").map(authorKey);
  return books.some((book) => {
    if (!titles.includes(titleKey(book.title || ""))) return false;
    const owned = authorKey(book.author || "");
    return !owned || authors.some((a) => a === owned || a.includes(owned) || owned.includes(a));
  });
}

