/** Numbers behind the Home page's year panel. Pure functions, no React. */
import { genreLabels } from "../../domain/library";

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const ALL_TIME = "all";

const DAY_MS = 24 * 60 * 60 * 1000;

const titleCase = (text) =>
  text
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const finishedDate = (book) => {
  if (!book.finishedAt) return null;
  const date = new Date(book.finishedAt);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** Days between starting and finishing a book, or null when either date is missing. */
export function daysToRead(book) {
  const finished = finishedDate(book);
  const started = book.startedAt ? new Date(book.startedAt) : null;
  if (!finished || !started || Number.isNaN(started.getTime())) return null;
  return Math.max(Math.round((finished - started) / DAY_MS), 1);
}

/** Years that have finished books, newest first. The current year is always offered. */
export function reportYears(books, now = new Date()) {
  const years = new Set([now.getFullYear()]);
  books.forEach((book) => {
    const finished = book.status === "done" ? finishedDate(book) : null;
    if (finished) years.add(finished.getFullYear());
  });
  return [...years].sort((a, b) => b - a);
}

/** The finished books a report covers: one year, or everything ever finished. */
export function finishedInScope(books, scope) {
  return books
    .filter((book) => {
      if (book.status !== "done") return false;
      if (scope === ALL_TIME) return true;
      return finishedDate(book)?.getFullYear() === scope;
    })
    .sort((a, b) => (finishedDate(a)?.getTime() ?? 0) - (finishedDate(b)?.getTime() ?? 0));
}

function countBy(items, keyOf) {
  const counts = new Map();
  items.forEach((item) => {
    keyOf(item).forEach((key) => counts.set(key, (counts.get(key) || 0) + 1));
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

const median = (values) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return Math.round(sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2);
};

/** What Home shows for one year (or ALL_TIME). Only finished books count. */
export function computeInsights(books, scope = new Date().getFullYear()) {
  const finished = finishedInScope(books, scope);

  const pages = finished.reduce((sum, book) => sum + (book.pages || 0), 0);
  const monthlyBooks = Array(12).fill(0);
  finished.forEach((book) => {
    const date = finishedDate(book);
    if (date) monthlyBooks[date.getMonth()] += 1;
  });

  const rated = finished.filter((book) => book.rating > 0);
  const averageRating = rated.length ? (rated.reduce((sum, book) => sum + book.rating, 0) / rated.length).toFixed(1) : "0.0";
  const genres = countBy(finished, (book) => genreLabels(book).map(titleCase));
  const authors = countBy(
    finished.filter((book) => book.author),
    (book) => [book.author],
  );
  const busiestMonth = monthlyBooks.some(Boolean) ? monthlyBooks.indexOf(Math.max(...monthlyBooks)) : -1;

  return {
    scope,
    finishedCount: finished.length,
    pages,
    averageRating,
    medianDays: median(finished.map(daysToRead).filter((days) => days !== null)),
    monthlyBooks,
    busiestMonth,
    genres: genres.slice(0, 5),
    authors: authors.slice(0, 5),
  };
}

/** Percentage (0-100) of the yearly goal reached. */
export function goalProgress(completed, goal) {
  return goal > 0 ? Math.min((completed / goal) * 100, 100) : 0;
}
