/**
 * Shorten a string to `max` columns, eliding the MIDDLE rather than the tail.
 *
 * Shared rather than local because both row renderers measure against the same
 * budget arithmetic, and a second copy is a second place for the ellipsis rule
 * to drift.
 *
 * Drops the emoji presentation selector (U+FE0F) first. A text-default symbol
 * forced to emoji (`🏗️`, `♻️`) is two columns to Ink's measure but one in most
 * terminals, so every cell after it on the line lands a column left: the title
 * crowds its own emoji, and an overlay drawn across that line breaks its frame.
 * Without the selector both agree on one column.
 *
 * `keep: "head"` elides the TAIL instead, for a narrow list. The middle is the
 * right cut where a title has room to show both ends, and the wrong one at
 * forty-five columns: `Migrate … Go 1.22` keeps the version and loses the
 * subject, and two siblings under one ticket read as the same row. There the
 * key beside the title already says which item it is, so the title spends
 * every cell it has on its opening words.
 */
export const truncate = (
  input: string,
  max: number,
  keep: "ends" | "head" = "ends",
): string => {
  const str = input.replace(/️/g, "")
  if (str.length <= max) return str
  if (keep === "head") return `${str.slice(0, Math.max(0, max - 1)).trimEnd()}…`
  const half = Math.floor((max - 1) / 2)
  return `${str.slice(0, half)}…${str.slice(-half)}`
}
