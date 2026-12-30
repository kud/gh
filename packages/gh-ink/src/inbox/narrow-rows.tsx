import React from "react"
import { Box } from "ink"
import { colors, Pill, pillWidth, Spinner } from "@kud/ink-ui"
import { PIN_MARK, sizePartsOf, type GHItem, type TaskRow } from "@kud/gh-workflow"
import type { RowAnnouncement, RowMotion } from "../components/pr-row.js"
import { displayFor } from "../lib/health-display.js"
import { truncate } from "../lib/truncate.js"
import { Text, useBackdropped } from "./backdrop.js"
import { FOCUS_MARK, focusRefColor, type FocusSlot } from "./focus-slot.js"
import { selectionGutter } from "./multi-select.js"

/**
 * The rows of a terminal under `NARROW_COLS`.
 *
 * Separate components rather than more rungs on the wide rows' ladder, because
 * a narrow row is laid out the other way round. The wide list is columns: a
 * type gutter, a focus gutter, a transit cell, a marker cell, a turn cell, each
 * reserved on every row so that nothing shifts. Reserving them all costs twenty
 * columns before the first word, which is a fair price out of 120 and half the
 * line out of 45, where it left `Plat…ning` and `GO-1234…Go 1.22`.
 *
 * So a narrow row is a sentence. The cursor, the tree, the key: those keep
 * their columns, since the eye runs down them. Everything else is said after
 * the key, only on the row that has it, and costs the others nothing.
 */
export const NARROW_COLS = 60

/** Whether a terminal of `columns` takes the narrow form. */
export const isNarrow = (columns: number): boolean => columns < NARROW_COLS

const cells = (s: string): number => [...s].length

// Below this a title says too little to be worth its cells, and what follows it
// gives way instead.
const MIN_TITLE = 14

type Fact = { text: string; node: React.ReactNode }
const DOT = " · "

const widthOfFacts = (facts: readonly Fact[]): number =>
  facts.reduce((w, f) => w + DOT.length + cells(f.text), 0)

const Facts = ({ facts }: { facts: readonly Fact[] }) => (
  <>
    {facts.map((fact) => (
      <React.Fragment key={fact.text}>
        <Text dimColor>{DOT}</Text>
        {fact.node}
      </React.Fragment>
    ))}
  </>
)

export type NarrowTaskRowProps = {
  item: TaskRow
  cols: number
  active: boolean
  selected?: boolean
  selectionBg?: string
  gap?: boolean
  prefix?: string
  /** The refresh or pending glyph, when one is playing on this row. */
  transit?: { glyph: string; color?: string }
  motion?: RowMotion
  /** `gone`, on a row leaving because the reader closed it. */
  farewell?: RowAnnouncement
}

// A warning says what is wrong and then what to do, `PR merged · move to QA?`.
// Short of room it keeps whole clauses: `PR merged…` is a fact, where
// `PR merged · move…` is a sentence that stops before its point.
const clauseOf = (text: string, max: number): string => {
  if (cells(text) <= max) return text
  const clauses = text.split(DOT)
  for (let n = clauses.length - 1; n > 0; n--) {
    const kept = clauses.slice(0, n).join(DOT)
    if (cells(kept) < max) return `${kept}…`
  }
  return truncate(text, max, "head")
}

/** How a narrow task row spends its columns. Pure, so a test can ask it. */
export const narrowTaskLayout = ({
  item,
  cols,
  prefix = "",
  farewell,
}: Pick<NarrowTaskRowProps, "item" | "cols" | "prefix" | "farewell">) => {
  const key = item.key.trim()
  const marker = (item.marker ?? "").trim()
  const room =
    cols -
    2 /* cursor */ -
    prefix.length -
    cells(key) -
    1 -
    (marker ? cells(marker) + 1 : 0) -
    (farewell ? pillWidth(farewell.label) + 1 : 0)
  // `" ⚠ "` ahead of the words. A warning is cut before it takes the title's
  // last cells: which row is wrong comes before how.
  const warningRoom = room - Math.min(cells(item.summary), MIN_TITLE) - 3
  const warning =
    item.warning && warningRoom >= 4 ? clauseOf(item.warning, warningRoom) : ""
  const afterWarning = room - (warning ? cells(warning) + 3 : 0)
  // The stage is drawn only where the whole title still fits beside it. The tab
  // already names the stage of nearly every row under it.
  const fits = (text: string) =>
    !!text && cells(item.summary) + 2 + cells(text) <= afterWarning
  const stage = item.stage && fits(item.stage.label) ? item.stage.label : ""
  const note =
    item.note && fits(`${stage ? `${stage}  ` : ""}${item.note}`)
      ? item.note
      : ""
  const title = truncate(
    item.summary,
    Math.max(
      1,
      afterWarning -
        (stage ? cells(stage) + 2 : 0) -
        (note ? cells(note) + 2 : 0),
    ),
    "head",
  )
  return { key, marker, title, stage, note, warning }
}

/**
 * `❯ ├─ GO-1234 Migrate auth service to Go 1.22`: one task, one line.
 *
 * A refresh glyph takes a cell the row already has rather than one reserved for
 * it: the tail of the tree run, or the selection dot's column on a top-level
 * row. Nothing moves when it comes or goes.
 */
export const NarrowTaskRow = ({
  item,
  cols,
  active,
  selected = false,
  selectionBg,
  gap = false,
  prefix = "",
  transit,
  motion,
  farewell,
}: NarrowTaskRowProps) => {
  const backdropped = useBackdropped()
  const { key, marker, title, stage, note, warning } = narrowTaskLayout({
    item,
    cols,
    prefix,
    farewell,
  })
  const glyph = transit ? (
    <Text bold={!!transit.color} dimColor={!transit.color} color={transit.color}>
      {transit.glyph}
    </Text>
  ) : null
  return (
    <Box marginTop={gap ? 1 : 0} width={cols} backgroundColor={selectionBg}>
      {glyph && !prefix ? (
        <>
          <Text color={colors.info}>{active ? "❯" : " "}</Text>
          {glyph}
        </>
      ) : (
        <Text color={colors.info}>{selectionGutter(active, selected)}</Text>
      )}
      {glyph && prefix ? (
        <>
          <Text dimColor>{prefix.slice(0, -2)}</Text>
          {glyph}
          <Text> </Text>
        </>
      ) : (
        <Text dimColor>{prefix}</Text>
      )}
      <Text color={colors.ticket} bold>
        {`${key} `}
      </Text>
      {marker ? <Text color={item.markerColor}>{`${marker} `}</Text> : null}
      <Text
        bold={active || motion === "arriving"}
        dimColor={motion === "departing" || motion === "withdrawn"}
        strikethrough={motion === "withdrawn"}
      >
        {title}
      </Text>
      {stage ? <Text dimColor>{`  ${stage}`}</Text> : null}
      {warning ? (
        <Text color={colors.warning}>
          {" "}
          <Text bold>{"\u{f071}"}</Text>
          {` ${warning}`}
        </Text>
      ) : null}
      {note ? <Text dimColor>{`  ${note}`}</Text> : null}
      {farewell && !backdropped ? (
        <>
          <Text> </Text>
          <Pill color={farewell.color}>{farewell.label}</Pill>
        </>
      ) : null}
    </Box>
  )
}

const plain = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()

// `GO-1234: migrate …` under GO-1234 says its key twice on two lines running.
const withoutKey = (title: string, key: string): string =>
  title.toUpperCase().startsWith(key.toUpperCase())
    ? title.slice(key.length).replace(/^[\s:\])–—-]+/, "") || title
    : title

/** The task row a pull request hangs under, as far as its own line needs it. */
export type NarrowParent = { key: string; summary: string }

/**
 * What a pull request has to add to the line above it: its title, or nothing
 * when that title is the ticket's own over again. The board opens one pull
 * request per ticket and names it after the ticket, so this is the common case,
 * and repeating the sentence would spend the whole line on what was just read.
 */
export const narrowTitleOf = (item: GHItem, parent?: NarrowParent): string => {
  if (item.needsYou?.decision) return item.needsYou.decision
  if (!parent) return item.title
  const own = withoutKey(item.title, parent.key.trim())
  return plain(own) === plain(parent.summary) ? "" : own
}

export type NarrowPrRowProps = {
  item: GHItem
  cols: number
  active: boolean
  selected?: boolean
  selectionBg?: string
  login?: string
  prefix?: string
  parent?: NarrowParent
  /** Width of the `#n` cell across the list, its two-cell gutter included. */
  numberCols?: number
  /** Replaces the health glyph while something is happening to the row. */
  icon?: { glyph: string; color: string }
  motion?: RowMotion
  announcements?: readonly RowAnnouncement[]
}

/** How a narrow pull request row spends its columns. Pure, so a test can ask it. */
export const narrowPrLayout = ({
  item,
  cols,
  login,
  prefix = "",
  parent,
  numberCols = 0,
  announcements = [],
}: Omit<
  NarrowPrRowProps,
  "active" | "selected" | "selectionBg" | "icon" | "motion"
>) => {
  const spokeLast = !!login && item.lastActor === login
  const mark = item.pinned
    ? PIN_MARK
    : login && item.lastActor && !spokeLast
      ? "←"
      : ""
  // Aligned on a flat list, where the titles make a column. Under a ticket the
  // row starts wherever its branch does and there is no column to keep.
  const number = prefix
    ? `#${item.number}`
    : `#${item.number}`.padEnd(numberCols - 2)
  const room =
    cols -
    2 /* cursor */ -
    prefix.length -
    2 /* health */ -
    cells(number) -
    (mark ? 2 : 0)

  // An announcement is the news the row exists to carry that moment, so it is
  // paid first and the facts wait for it to go.
  const news = announcements.map((a) => ({
    ...a,
    label: truncate(
      a.label,
      Math.max(1, Math.floor(room / announcements.length) - 3),
      "head",
    ),
  }))
  const newsCols = news.reduce((w, a) => w + 1 + pillWidth(a.label), 0)

  const size = sizePartsOf(item)
  const age = item.activityAge || item.age
  const facts = {
    author:
      item.author && item.author !== login
        ? {
            text: `@${item.author}`,
            node: <Text color={colors.secondary}>{`@${item.author}`}</Text>,
          }
        : null,
    threads:
      item.unresolved > 0
        ? {
            text: `\u{f086} ${item.unresolved}`,
            node: (
              <Text
                bold={!spokeLast}
                color={spokeLast ? colors.secondary : colors.accent}
              >{`\u{f086} ${item.unresolved}`}</Text>
            ),
          }
        : null,
    size: size
      ? {
          text: `${size.added} ${size.removed}`,
          node: (
            <Text>
              <Text color={colors.added}>{size.added}</Text>{" "}
              <Text color={colors.removed}>{size.removed}</Text>
            </Text>
          ),
        }
      : null,
    age: age
      ? { text: age, node: <Text color={colors.secondary}>{age}</Text> }
      : null,
  }
  // Drawn in this order, given up in the other: the author first, the age last.
  // The threads outlive the size because a thread is a claim on the reader now.
  const drawn = ["author", "threads", "size", "age"] as const
  const words = narrowTitleOf(item, parent)
  const kept = new Set<(typeof drawn)[number]>()
  const pick = () =>
    drawn.flatMap((k) => (kept.has(k) && facts[k] ? [facts[k] as Fact] : []))
  if (news.length === 0) {
    // The age and the threads are kept whatever the title wants, so every line
    // ends the same way; the size and the author only join a line that has
    // already said its title in full.
    for (const k of ["age", "threads", "size", "author"] as const) {
      const floor =
        k === "size" || k === "author" ? cells(words) : Math.min(cells(words), MIN_TITLE)
      kept.add(k)
      if (widthOfFacts(pick()) + (words ? 1 + floor : 0) > room) kept.delete(k)
    }
  }
  const shown = pick()
  const title = words
    ? truncate(
        words,
        Math.max(1, room - 1 - newsCols - widthOfFacts(shown)),
        "head",
      )
    : ""
  return { number, mark, title, facts: shown, news }
}

/**
 * `✓ #4821 +2140 -388 · 2d` under its ticket, `✓ #88 chore: bump dependencies
 * · 1d` on its own: one pull request or issue, one line.
 */
export const NarrowPrRow = ({
  item,
  cols,
  active,
  selected = false,
  selectionBg,
  login,
  prefix = "",
  parent,
  numberCols,
  icon,
  motion,
  announcements,
}: NarrowPrRowProps) => {
  const backdropped = useBackdropped()
  const { glyph, color } = icon ?? displayFor(item.health)
  const { number, mark, title, facts, news } = narrowPrLayout({
    item,
    cols,
    login,
    prefix,
    parent,
    numberCols,
    announcements,
  })
  // With no title the first fact follows the number as its own words, not as
  // the second item of a list. The age keeps its dot: `#4798 1w` reads as one
  // reference.
  const lead = !title && facts[0] && facts[0].text !== (item.activityAge || item.age)
  return (
    <Box width={cols} backgroundColor={selectionBg}>
      <Text color={colors.info}>{selectionGutter(active, selected)}</Text>
      <Text dimColor>{prefix}</Text>
      <Text color={color} bold>
        {`${glyph} `}
      </Text>
      <Text color={colors.accent} bold={active && !title}>
        {number}
      </Text>
      {mark ? (
        <Text color={colors.accent} bold>
          {` ${mark}`}
        </Text>
      ) : null}
      {title ? (
        <Text
          bold={active || motion === "arriving"}
          dimColor={motion === "departing" || motion === "withdrawn"}
          strikethrough={motion === "withdrawn"}
        >
          {` ${title}`}
        </Text>
      ) : null}
      {lead ? (
        <>
          <Text> </Text>
          {facts[0]!.node}
        </>
      ) : null}
      <Facts facts={lead ? facts.slice(1) : facts} />
      {backdropped
        ? null
        : news.map((a) => (
            <React.Fragment key={a.label}>
              <Text> </Text>
              <Pill color={a.color}>{a.label}</Pill>
            </React.Fragment>
          ))}
    </Box>
  )
}

/**
 * The focus slot under `NARROW_COLS`: the mark, the word, the ref and as much
 * of the title as the line holds. The reason and the `g` hint stay with the wide
 * row; there they came out as `r…d`, and the help still lists the key.
 *
 * Same row and margin as `FocusSlotLine` in all three states.
 */
export const NarrowFocusLine = ({
  focus,
  label,
  empty,
  cols,
}: {
  focus: FocusSlot | null | undefined
  label: string
  empty: string
  cols: number
}) => {
  if (!focus)
    return (
      <Box marginBottom={1} height={1} overflow="hidden">
        <Text dimColor>
          {focus === null
            ? truncate(`${FOCUS_MARK} ${label}: ${empty}`, cols, "head")
            : `${label}  `}
        </Text>
        {focus === undefined ? <Spinner /> : null}
      </Box>
    )
  const head = `${focus.mark ?? FOCUS_MARK} ${label} `
  const marker = (focus.marker ?? "").trim()
  const room =
    cols - cells(head) - cells(focus.ref) - 1 - (marker ? cells(marker) + 1 : 0)
  return (
    <Box marginBottom={1} height={1} overflow="hidden">
      <Text color={colors.accent}>{head}</Text>
      <Text color={focusRefColor(focus)} bold>
        {`${focus.ref} `}
      </Text>
      {marker ? <Text>{`${marker} `}</Text> : null}
      <Text>{truncate(focus.title, Math.max(1, room), "head")}</Text>
    </Box>
  )
}
