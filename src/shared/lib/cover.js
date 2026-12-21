/**
 * Generated cover artwork helpers: a stable colour scheme and initials for a book
 * from its title and author, used when a book has no cover image.
 */
// Book cloths, each with the colour of its rule and of its lettering:
// [cloth, rule, lettering]. Muted, like a shelf of plain editions; the
// lettering passes 4.5:1 on its cloth.
export const COVER_PALETTE = [
  ["#5c7262", "#d9cfae", "#f6f2e6"], // Sage
  ["#3d5266", "#cdbd93", "#f0f1ec"], // Slate
  ["#97503a", "#efd6b4", "#fcf3e7"], // Terracotta
  ["#d9cfba", "#8a5a3a", "#2b241b"], // Oatmeal
  ["#5a4656", "#dcc4a8", "#f6eee8"], // Heather
  ["#2f4a3d", "#d4bf8a", "#f0f1e7"], // Forest
  ["#c79a4a", "#4a3416", "#241a0b"], // Ochre
  ["#2f2d2b", "#c7a76b", "#f0eae0"], // Charcoal
];

export function getCoverStyle(seed = "") {
  const total = [...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const [a, b, c] = COVER_PALETTE[total % COVER_PALETTE.length];
  return { "--cover-a": a, "--cover-b": b, "--cover-c": c };
}

export function getInitials(title = "") {
  const parts = title
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (!parts.length) return "BK";
  return parts.map((part) => part[0]).join("").toUpperCase();
}
