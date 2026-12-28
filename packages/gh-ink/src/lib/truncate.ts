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
 * every cell it has on its opening words. The cut falls between two words, never
 * inside one: `API ga…` makes the reader finish the word before they can read
 * the row. Only a single word longer than the budget is cut where it stands.
 */
export const truncate = (
  input: string,
  max: number,
  keep: "ends" | "head" = "ends",
): string => {
  const str = input.replace(/️/g, "")
  if (str.length <= max) return str
  if (keep === "head") {
    const room = Math.max(0, max - 1)
    const cut = str.slice(0, room)
    const space = /\s/.test(str[room] ?? "") ? room : cut.search(/\s\S*$/)
    return `${space > 0 ? cut.slice(0, space).replace(/[\s:,;·—–-]+$/, "") : cut}…`
  }
  const half = Math.floor((max - 1) / 2)
  return `${str.slice(0, half)}…${str.slice(-half)}`
}
