import { $ } from "zx"
import { spawn } from "child_process"
import { existsSync, readdirSync, statSync, watch } from "fs"
import { dirname, basename, join } from "path"
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  useContext,
  type ReactNode,
} from "react"
import { Box, useApp, useInput, useWindowSize } from "ink"
// The backdrop's `Text` shadows Ink's on purpose — see backdrop.tsx. Importing
// it here rather than Ink's is what makes every `<Text>` below overlay-aware
// without a single call site saying so.
import { Backdrop, backdropStyle, Text, useBackdropped } from "./backdrop.js"
// `backdropStyle` and `truncate` both moved out of this file and are re-exported
// from it unchanged. Neither line is tidiness to be swept: `./inbox.js` is the
// specifier `inbox/index.ts`, `backdrop.test.tsx` and cockpit's `lib.ts` all
// name, so dropping one moves a published export to a new address without
// anything failing to compile.
export { backdropStyle }
import { truncate } from "../lib/truncate.js"
import {
  checkoutCmdFor,
  isSafeRepoSlug,
  switchCmd,
  type CheckoutPlan,
} from "../lib/shell.js"
export { truncate }
import {
  isSelectable,
  rangeKeys,
  selectedRows,
  selectedUrls,
  selectionGutter,
} from "./multi-select.js"
import { searchBarState } from "./search-bar.js"
import { fitHints } from "./fit-hints.js"
import {
  isNarrow,
  NarrowFocusLine,
  NarrowPrRow,
  NarrowTaskRow,
  type NarrowParent,
} from "./narrow-rows.js"
import { trackWrite } from "../lib/writes.js"
import {
  numberColumnsOf,
  PrRow,
  sectionShedOf,
  trailingColumnsOf,
  TYPE_GUTTER_COLS,
  typeGutterBlank,
  typeGutterLabel,
  typeGutterPad,
  type TrailingColumns,
  type TrailingShed,
  type RowAnnouncement,
  type RowMotion,
} from "../components/pr-row.js"
import type {
  Command,
  InboxExtension,
  ExtensionTarget,
  RowActivity,
  RowActivityHandle,
} from "./extension.js"
import { InboxChromeContext } from "./extension.js"
import {
  claimFor,
  lookupRows,
  settle,
  useLauncherLookup,
} from "./launcher-lookup.js"
import type { ChromeSpec, ChromeState } from "./extension.js"
import {
  invalidateCache,
  isFresh,
  readCache,
  writeCache,
  type InboxBudget,
} from "./cache.js"

export type { InboxBudget }
import { checkoutDirs, inboxConfig, profileOf } from "./config.js"
import {
  diffSections,
  reconcile,
  keyOf,
  rowKeyOfMark,
  summariseDiff,
  tabsOfMarks,
  transientOf,
} from "./diff.js"
import type { Transient } from "./diff.js"
import {
  CHANGE_PROBE_MS,
  LIVE_POLL_MS,
  LIVE_QUIET_MS,
  patchInPlace,
  regroupWait,
  samePlacement,
  settlingRows,
} from "./live.js"
import {
  applyOverrides,
  failedOverrides,
  failureNotice,
  pruneOverrides,
} from "./overrides.js"
import type { Override, Patch } from "./overrides.js"
import { blockEnd, rootOrphans, treeDepthOf, withoutBlocks } from "./block.js"
export { blockEnd } from "./block.js"
import {
  SidePanel,
  railWidth,
  railsOf,
  railRowsOf,
  type LiveLabel,
  type Rails,
} from "../components/side-panel.js"
import {
  StatusStripLine,
  stripGlyph,
  type StatusStrip,
} from "../components/status-strip.js"
import {
  DEFAULT_FOCUS_EMPTY,
  DEFAULT_FOCUS_LABEL,
  FocusSlotLine,
  FOCUS_JUMP_KEY,
  focusCellFor,
  type FocusSlot,
} from "./focus-slot.js"
import {
  colors,
  tonalColors,
  CommandPalette,
  FooterHints,
  getIconMode,
  LoadingScreen,
  Pill,
  pillWidth,
  Spinner,
  StatusMessage,
  Tabs,
  Switch,
  tailHints,
  useAppKeys,
  useFilterMode,
  useListCursor,
  type PaletteItem,
} from "@kud/ink-ui"
import {
  type Health,
  computeHealth as ghComputeHealth,
  latestChecks,
  isPassCheck,
  isFailCheck,
  isPendingCheck,
} from "@kud/gh"
import {
  displayFor,
  healthDisplay,
  healthLegend,
} from "../lib/health-display.js"

// Every child process this module spawns goes through here, and none may inherit
// its output. A bare zx `$` captures a child's stdout but passes its STDERR
// straight to the terminal, and `gh`/`jira` print confirmations like "✓ Closed
// issue #N" there so stdout stays pipeable. Ink owns a region of stdout and
// repaints it; it has no view of stderr at all, so that line lands raw at the
// cursor OUTSIDE the frame and flickers there until the next render scrolls it
// away — a duplicate of a message the inbox was already showing properly through
// showFlash, which renders inside the border. Nothing in a full-screen TUI ever
// wants a child's raw output, `open`'s failure text included.
const quietly = $({ quiet: true })

// The workflow half of this file now lives in @kud/gh-workflow so a browser can
// reach it. Imported back and re-exported by name: gh-ink's public surface is
// unchanged, and a star re-export of an external package is the exact shape that
// shipped 17 undefined exports once already.
import {
  depthOf,
  relativeTime,
  repoPriority,
  labelPriority,
  impliedLabels,
  sortItems,
  sortByRecency,
  insertRepoHeaders,
  whoseMove,
  bandOf,
  PIN_MARK,
  layoutGHItems,
  layoutSides,
  NEEDS_YOU_SECTION,
  filterByOrigin,
  filterBySearch,
  filterByRepos,
} from "@kud/gh-workflow"
import type {
  GHDetail,
  GHItem,
  NeedsYou,
  TaskRow,
  RepoHeader,
  ShowMore,
  ShowLess,
  SubgroupHeader,
  AnyItem,
  CiStatus,
  Section,
  PillVariant,
  Move,
  Band,
  Standing,
  OriginSplit,
  LayoutSide,
  LayoutSidesOptions,
  SideGroup,
} from "@kud/gh-workflow"
export {
  depthOf,
  relativeTime,
  repoPriority,
  labelPriority,
  impliedLabels,
  sortItems,
  sortByRecency,
  insertRepoHeaders,
  whoseMove,
  bandOf,
  PIN_MARK,
  layoutGHItems,
  layoutSides,
  NEEDS_YOU_SECTION,
  filterByOrigin,
  filterBySearch,
  filterByRepos,
}
export type {
  GHDetail,
  GHItem,
  NeedsYou,
  TaskRow,
  RepoHeader,
  ShowMore,
  ShowLess,
  SubgroupHeader,
  AnyItem,
  CiStatus,
  Section,
  PillVariant,
  Move,
  Band,
  Standing,
  OriginSplit,
  LayoutSide,
  LayoutSidesOptions,
  SideGroup,
}

// ─── Work filter ─────────────────────────────────────────────────────────────

export type DetailContext = {
  item: GHItem
  kind: "pr" | "issue"
  login: string
  onBack: () => void
  onRefresh: () => void
  onRemove: (item: GHItem) => void
  /**
   * The PR just merged from here. Returns to the list, marks the row merged for
   * a few seconds, then drops it — distinct from onRemove, which drops it at
   * once. Optional so a host that cannot merge need not implement it.
   */
  onMerged?: (item: GHItem) => void
  /**
   * Where a drill publishes its PEEL — close the topmost layer it owns and say
   * whether there was one. `esc` and `backspace` are bound once at the app root
   * and routed here; a drill view binds neither itself, per `@kud/ink-ui`'s
   * contract that a view exported from a `*-ink` package takes `onBack` and
   * leaves the app's keys to the app.
   *
   * Returning `false` means "no layer of mine was open", at which point the root
   * closes the drill itself.
   */
  registerPeel?: (peel: (() => boolean) | null) => void
  /**
   * True while a text field inside the drill owns the keyboard — a reply box —
   * so the root stands `q`, `esc` and `backspace` down and the field keeps them.
   */
  onTyping?: (typing: boolean) => void
}

export type SettledResult = { ok: true } | { ok: false; reason: string }

// Which band of the action menu a row belongs to. The menu renders one blank
// row between bands and never a heading; `confirm` is the close-confirmation
// sub-menu, whose rows the cursor deliberately lands on last.
export type ActionGroup =
  "act" | "open" | "switch" | "copy" | "quiet" | "close" | "confirm"

export type Action = {
  label: string
  hint: string
  run: () => void
  subActions?: Action[]
  group?: ActionGroup
  // The row's glyph in nerd-font terminals, as a `"\uF4FA"` escape. Rendered
  // only when ink-ui's `getIconMode()` is `"nerd"` — in text mode the column
  // goes away entirely, so the label always says it alone.
  icon?: string
  // A display-only tone for synthetic rows (the move submenu's loading and
  // error states), deliberately beside `group` rather than in it: `group`
  // drives separators and `menuTone`, and a loading row must change neither.
  tone?: "dim" | "error"
}

// One row of an open menu: an action, or the blank row between two groups.
// The cursor never stands on a gap; `useActionMenu` steps over them.
export type MenuGap = { gap: true }
export type MenuRow = Action | MenuGap
export const isMenuGap = (row: MenuRow): row is MenuGap => "gap" in row

export type JiraTransition = {
  /** What the action menu shows. Yours to word; nothing matches on it. */
  label: string
  /**
   * The TRANSITION name, passed verbatim to `jira issue move`. Not the
   * destination status, and the two are routinely different strings — jira-cli
   * matches `t.name.toLowerCase() === wanted`, so a status name here matches no
   * transition, the move silently does nothing, and the row simply does not
   * budge. This field was called `state`, which is what invited exactly that:
   * cockpit had `{ label: "UAT", state: "UAT" }` against an ACC workflow whose
   * transition is named "Ready for QA" and whose status is "In Testing (QA)" —
   * no "UAT" anywhere, and no error either.
   */
  transition: string
  /** Offered as a second step when the transition asks for a resolution. */
  resolutions?: string[]
}

/**
 * One transition the ticket's workflow currently allows, as the host resolved
 * it — the shape `jira issue move KEY --json` reports, trimmed to what the
 * menu needs. `id` is carried so a future executor that can address a
 * transition directly has it; today's `jira issue move` takes only the NAME,
 * so execution passes `name` verbatim and `id` rides along unused.
 */
export type JiraAvailableTransition = {
  id: string
  name: string
  /**
   * The status the transition lands on. `category` is Jira's status category
   * (`new`, `indeterminate`, `done`) where the host has it — the one field a
   * `tabForStatus` can map without knowing every workflow's status names.
   */
  to: { name: string; category?: string }
}

/**
 * Which tab a ticket belongs in once it lands on `to`, as the host lays its
 * tabs out — the section id, or null when the ticket leaves the board or the
 * host cannot say. Only the host knows: one board files by status category,
 * another by a status-to-column table, and the inbox has neither.
 *
 * Supplying it makes a move optimistic: the row goes to that tab the moment
 * the move is chosen instead of at the next fetch. Null keeps the move
 * pessimistic, exactly as it is without the prop — a row guessed off the board
 * that turns out to still be on it is worse than one that waits for the fetch.
 */
export type TabForStatus = (to: {
  name: string
  category?: string
}) => string | null

/**
 * What a move hands back when the screen took it optimistically: the request's
 * two possible answers, reported so the pending patch can stop showing `◌` or
 * be marked failed. Absent when the move was not taken optimistically, and the
 * caller falls back to its own flashes.
 */
export type OptimisticHandle = {
  settled: () => void
  failed: (err: unknown) => void
}

/**
 * A row action said ahead of the server: the end state it leaves the row in,
 * and the verb the failure line names it by — `close` reads back as
 * "Couldn't close #412".
 */
export type OptimisticChange = { patch: Patch; action: string }

/** How a row is named in the failure line: a ticket key, or `#412`. */
export const rowLabelOf = (item: AnyItem): string =>
  item.kind === "task"
    ? (item.ticket ?? item.key)
    : item.kind === "pr" || item.kind === "issue"
      ? `#${item.number}`
      : ""

/**
 * Resolve the live transitions for a ticket, called lazily when its move
 * submenu opens — never at board fetch, where one call per visible ticket
 * would spend the Jira quota the board just spent. A host without one keeps
 * the static `jiraTransitions` list exactly as before.
 */
export type JiraTransitionsFor = (
  ticket: string,
) => Promise<JiraAvailableTransition[]>

/**
 * The glyph a status wears in the move submenu, by where a move lands. The host
 * owns it because the statuses are its workflow's; `undefined` leaves the row
 * bare. Nerd-font only, like every menu glyph.
 */
export type JiraStatusIcon = (status: {
  name: string
  category?: string
}) => string | undefined

// The session's live-transition cache, keyed by ticket with the status the
// answer was true for. The submenu is keyed off the row's CURRENT status, so
// a move that lands the ticket elsewhere misses the old entry on its own —
// but the entry is also dropped explicitly after a move runs on the ticket,
// because the workflow's answer for the OLD status is now certainly stale and
// the row may still wear it until the next board fetch.
type JiraMovesEntry = {
  status: string
  moves: JiraAvailableTransition[]
}

const jiraMovesCache = new Map<string, JiraMovesEntry>()

/** The cached live transitions for a ticket, but only if asked from the same status they were fetched for. */
export const cachedJiraMoves = (
  ticket: string,
  status: string,
): JiraAvailableTransition[] | undefined => {
  const entry = jiraMovesCache.get(ticket)
  return entry && entry.status === status ? entry.moves : undefined
}

export const storeJiraMoves = (
  ticket: string,
  status: string,
  moves: JiraAvailableTransition[],
): void => {
  jiraMovesCache.set(ticket, { status, moves })
}

/** Drop a ticket's cached transitions — after a move ran on it. Returns whether there was anything to drop. */
export const invalidateJiraMoves = (ticket: string): boolean =>
  jiraMovesCache.delete(ticket)

// Jira's status categories in the order work moves through them.
const CATEGORY_RANK: Readonly<Record<string, number>> = {
  new: 0,
  indeterminate: 1,
  done: 2,
}

// One ordered move row's worth: the workflow's own name to execute, wearing
// the host's label and resolution step where the host knows this transition.
export type OrderedJiraMove = {
  label: string
  transition: string
  resolutions?: string[]
  /** Where the workflow says the transition lands — what an optimistic move places the row by. */
  to?: { name: string; category?: string }
}

/**
 * Merge the workflow's live answer with the host's static vocabulary. A live
 * transition whose name matches a `jiraTransitions` entry keeps that entry's
 * place in line, its label and its resolution step (the Done-resolution dance
 * included); anything the static list does not know is still offered — hiding
 * it would reintroduce the forbidden-move problem one step sideways — after
 * the known ones, labelled by its own name.
 *
 * The whole list then runs in workflow time: to do, in progress, done, by the
 * status category each move lands in, so the menu reads in the order work
 * moves. Within a category the known moves keep their place and the rest keep
 * Jira's own order, never the alphabet, which put "Launched" before "Planned".
 * A move with no category sits with in progress, where most statuses are.
 */
export const orderJiraMoves = (
  available: JiraAvailableTransition[],
  configured?: JiraTransition[],
): OrderedJiraMove[] => {
  const known = new Set<string>()
  const ordered: OrderedJiraMove[] = []
  for (const { label, transition, resolutions } of configured ?? []) {
    const live = available.find((t) => t.name === transition)
    if (!live) continue
    known.add(live.name)
    ordered.push(
      resolutions && resolutions.length > 0
        ? { label, transition: live.name, resolutions, to: live.to }
        : { label, transition: live.name, to: live.to },
    )
  }
  const rest = available
    .filter((t) => !known.has(t.name))
    .map((t) => ({ label: t.name, transition: t.name, to: t.to }))
  const rank = (move: OrderedJiraMove): number =>
    CATEGORY_RANK[move.to?.category ?? ""] ?? 1
  return [...ordered, ...rest]
    .map((move, i) => ({ move, i }))
    .sort((a, b) => rank(a.move) - rank(b.move) || a.i - b.i)
    .map(({ move }) => move)
}

/**
 * The move submenu rows for one ticket from an ordered list. Execution is the
 * same contract the static list has always used — `jira issue move KEY
 * "<transition name>"`, names never ids, because that is all jira-cli takes —
 * plus one line the static rows never needed: a successful move drops the
 * ticket's cached transitions, so reopening the submenu re-asks the workflow
 * instead of re-offering the move just taken.
 *
 * `optimistic` is asked at the moment a move is chosen, with where it lands.
 * A handle back means the screen has already put the row there, so the
 * request's answer goes to the handle — and a failure goes ONLY there: the
 * failed patch has its own sticky line, and a 1.5s flash naming the same
 * failure would be a second voice saying it less well.
 */
export const jiraMoveActions = (
  ticket: string,
  moves: OrderedJiraMove[],
  showFlash: (msg: string) => void,
  onActed?: () => void,
  optimistic?: (to: {
    name: string
    category?: string
  }) => OptimisticHandle | undefined,
  statusIcon?: JiraStatusIcon,
): Action[] => {
  const execute = (
    to: OrderedJiraMove["to"],
    request: () => Promise<unknown>,
    done: string,
    failed: string,
  ) => {
    const held = to ? optimistic?.(to) : undefined
    void request()
      .then(() => {
        invalidateJiraMoves(ticket)
        held?.settled()
        showFlash(done)
        onActed?.()
      })
      .catch((err) => (held ? held.failed(err) : showFlash(failed)))
  }
  return moves.map(({ label, transition, resolutions, to }) => {
    const icon = to ? statusIcon?.(to) : undefined
    return resolutions && resolutions.length > 0
      ? {
          label,
          ...(icon && { icon }),
          hint: "",
          run: () => {},
          subActions: resolutions.map((resolution) => ({
            label: resolution,
            hint: "",
            run: () => {
              showFlash(`⋯ ${label} · ${resolution}…`)
              execute(
                to,
                () =>
                  quietly`jira issue move ${ticket} ${transition} --resolution ${resolution}`,
                `✓ ${label} · ${resolution}`,
                `✗ Move to ${label} failed`,
              )
            },
          })),
        }
      : {
          label,
          ...(icon && { icon }),
          hint: "",
          run: () => {
            showFlash(`⋯ Moving to ${label}…`)
            execute(
              to,
              () => quietly`jira issue move ${ticket} ${transition}`,
              `✓ Moved to ${label}`,
              `✗ Move to ${label} failed`,
            )
          },
        }
  })
}

/** The single dim row a move submenu shows while the hook is in flight. */
export const jiraLoadingActions = (): Action[] => [
  { label: "Loading transitions…", hint: "", tone: "dim", run: () => {} },
]

/**
 * Open a ticket's move submenu through the live hook, swapping rows in place
 * as the answer arrives. A cache hit opens the ordered moves at once with no
 * loading row; a failure opens one error row whose run retries the hook —
 * the static list is NEVER the fallback, because offering moves the workflow
 * just refused to confirm is the defect this exists to remove. Settling late
 * (the menu closed, or another submenu opened since) drops the answer rather
 * than popping a menu over whatever the reader is doing now.
 */
export const openJiraMoves = (deps: {
  ticket: string
  status: string
  fetch: JiraTransitionsFor
  configured?: JiraTransition[]
  open: (actions: Action[]) => void
  isOpen: () => boolean
  showFlash: (msg: string) => void
  onActed?: () => void
  optimistic?: (to: {
    name: string
    category?: string
  }) => OptimisticHandle | undefined
  statusIcon?: JiraStatusIcon
}): void => {
  const {
    ticket,
    status,
    fetch,
    configured,
    open,
    isOpen,
    showFlash,
    onActed,
    optimistic,
    statusIcon,
  } = deps
  // An empty answer still earns a row: `open([])` is a deliberate no-op (see
  // useActionMenu), so opening nothing would leave the loading row — or, on a
  // cache hit, the closed menu — standing instead of the answer.
  const openOrdered = (moves: JiraAvailableTransition[]) => {
    const ordered = orderJiraMoves(moves, configured)
    open(
      ordered.length > 0
        ? jiraMoveActions(
            ticket,
            ordered,
            showFlash,
            onActed,
            optimistic,
            statusIcon,
          )
        : [
            {
              label: "No transitions available",
              hint: "",
              tone: "dim" as const,
              run: () => {},
            },
          ],
    )
  }
  const hit = cachedJiraMoves(ticket, status)
  if (hit) {
    openOrdered(hit)
    return
  }
  const attempt = ++openJiraMovesSeq
  open(jiraLoadingActions())
  void fetch(ticket).then(
    (moves) => {
      if (attempt !== openJiraMovesSeq || !isOpen()) return
      storeJiraMoves(ticket, status, moves)
      openOrdered(moves)
    },
    () => {
      if (attempt !== openJiraMovesSeq || !isOpen()) return
      open([
        {
          label: "Couldn't load transitions — Retry",
          hint: "",
          tone: "error",
          run: () => openJiraMoves(deps),
        },
      ])
    },
  )
}

// Which lazy open is current. A retry (or a second ticket's submenu) supersedes
// the in-flight one, and the superseded answer is dropped on arrival — without
// this, a slow first fetch would overwrite the retry's rows with its own stale
// failure or success.
let openJiraMovesSeq = 0

// The glance health derivation now lives in @kud/gh (shared with the health
// panel and the standalone CLIs). Cockpit's aggregation query shapes checks under
// statusCheckRollup.contexts.nodes and threads under reviewThreads.nodes, so we
// map the node into the core's transport-agnostic input. Behaviour is identical
// to the previous inline derivation — the precedence and check-dedup logic now
// lives once, in the core.
export type ExplainSection = { heading: string; lines: string[] }

const healthSentence = (item: GHItem): string => {
  const glyph = displayFor(item.health).glyph.trim()
  const d = item.detail
  const plural = (n: number, word: string) =>
    `${n} ${word}${n === 1 ? "" : "s"}`
  switch (item.health) {
    case "merged":
      return `Merged (${glyph}). Nothing left to do.`
    case "closed":
      return `Closed (${glyph}) without merging.`
    case "draft":
      return `Still a draft (${glyph}), so no review is being asked for yet.`
    case "ci-fail":
      return `CI is failing (${glyph}) — ${plural(
        d?.checksFail ?? 0,
        "check",
      )} red.`
    case "conflict":
      return `It conflicts with the base branch (${glyph}) and cannot merge until that is resolved.`
    case "changes-req":
      return `Changes were requested (${glyph}).`
    case "threads":
      return `${plural(
        item.unresolved,
        "review thread",
      )} still open (${glyph}).`
    case "pending":
      return `${plural(
        d?.checksPending ?? 0,
        "check",
      )} still running (${glyph}).`
    case "approved":
      return `Approved (${glyph}) and ready to merge.`
    case "waiting":
      return `Nobody has reviewed it yet (${glyph}).`
    default:
      // Two absences, one sentence each. `none` is a row with no review state
      // to read; `undefined` is a row whose review state was never fetched, and
      // saying "no review state applies" there would assert the fetch's own
      // shortcut as a fact about the pull request.
      return item.health === undefined
        ? `Fetched without its review state (${glyph}), so whose move it is cannot be read from here.`
        : "An open issue — no review state applies."
  }
}

// Every check the rollup carries gets counted somewhere. A cancelled one used to
// fall through all three buckets and vanish from this sentence — so a PR could
// read "Checks: 1 passing" while two had run, with nothing on screen to say the
// second had been killed rather than skipped.
const checksSentence = (d?: GHDetail): string | null => {
  if (!d) return null
  const stale = d.checksStale ?? 0
  const total = d.checksPass + d.checksFail + d.checksPending + stale
  if (total === 0) return "No CI checks run on it."
  const parts: string[] = []
  if (d.checksPass) parts.push(`${d.checksPass} passing`)
  if (d.checksFail) parts.push(`${d.checksFail} failing`)
  if (stale) parts.push(`${stale} cancelled`)
  if (d.checksPending) parts.push(`${d.checksPending} running`)
  return `Checks: ${parts.join(", ")}.`
}

// The stall test compares the last thing SAID with the last thing PUSHED. A PR
// sent back weeks ago whose author never pushed is not waiting on you, however
// urgent its glyph looks — that distinction is the whole reason this modal
// exists, so it gets its own sentence rather than being left to inference.
const turnSentences = (item: GHItem, login: string): string[] => {
  // Ahead of the "nothing said yet" case as much as the rest: a pin on an
  // untouched PR is the most informative thing this panel can report, and the
  // sentence below would otherwise answer a question nobody asked.
  if (item.pinned)
    return [
      "You pinned this (+). It stays under Your move until you unpin it, whatever else the row says.",
    ]
  if (!item.lastActor) return ["Nothing has been said on it yet."]
  const d = item.detail
  const when = d?.lastEventAt ? `${relativeTime(d.lastEventAt)} ago` : "earlier"
  if (item.lastActor !== login)
    return [`${item.lastActor} spoke last (←), ${when}. Your reply is owed.`]

  // On your own PR there is no "them" to be stalled on — it is waiting on a
  // reviewer, and the push test below would otherwise read your own last commit
  // back to you as someone else's inaction.
  const them = item.author && item.author !== login ? item.author : null
  if (!them)
    return [`You spoke last, ${when}. It is waiting on a reviewer, not on you.`]

  const lines = [`You spoke last, ${when}. The ball is with ${them}.`]
  if (d?.lastCommitAt && d.lastEventAt && d.lastCommitAt < d.lastEventAt)
    lines.push(
      `Nothing has been pushed since ${relativeTime(
        d.lastCommitAt,
      )} ago, so it is stalled on ${them}, not on you.`,
    )
  return lines
}

export const explainItem = (item: GHItem, login: string): ExplainSection[] => {
  const author = item.author && item.author !== login ? item.author : "you"
  const kind = item.kind === "pr" ? "pull request" : "issue"
  const stands = [healthSentence(item)]
  const checks = item.kind === "pr" ? checksSentence(item.detail) : null
  if (checks) stands.push(checks)
  if (item.conversation > 0)
    stands.push(
      `${item.conversation} comment${
        item.conversation === 1 ? "" : "s"
      } across the conversation and its threads.`,
    )

  return [
    {
      heading: "What it is",
      lines: [
        `A ${kind} on ${item.repo}, opened by ${author} ${item.age} ago.`,
      ],
    },
    { heading: "Where it stands", lines: stands },
    { heading: "Whose turn", lines: turnSentences(item, login) },
  ]
}

// Drop one row and any header it orphans. Shared by the inbox and the app-level
// state so a close removes the row from whichever screen you closed it on —
// closing from the drill used to hand back to a list still showing the item
// until a refetch landed.
const isHeader = (i: AnyItem) =>
  i.kind === "repo-header" || i.kind === "subgroup-header"

// A header survives only while it still owns content, which is a question about
// the run that FOLLOWS it — not about the list as a whole. "Is there any
// non-header later on" kept every emptied repo whose header happened to be
// followed by another repo's rows, so only a trailing orphan ever disappeared.
//
// insertRepoHeaders emits a repo-header immediately before its own rows, so for
// one the test is just whether the next element is a row. A subgroup-header sits
// a level up, above repo-headers, so it scans past those and gives up only at
// the next subgroup of its own level or shallower, or the end of the list. A
// side's header is followed directly by its first band's, and stopping at any
// subgroup would have dropped every side header on the first close.
// A folded side's own line (`layoutSides`' `fold`): a subgroup header naming
// the side and nothing else. Its bands sit at its own depth, so depth cannot
// say where it ends; the next side line does.
const isSideHeader = (item: AnyItem | undefined): boolean =>
  item?.kind === "subgroup-header" && !!item.side && !item.label

const headerOwnsContent = (items: AnyItem[], idx: number): boolean => {
  const header = items[idx]
  if (isSideHeader(header)) {
    for (let i = idx + 1; i < items.length; i++) {
      if (isSideHeader(items[i])) return false
      if (!isHeader(items[i])) return true
    }
    return false
  }
  for (let i = idx + 1; i < items.length; i++) {
    const next = items[i]
    if (!isHeader(next)) return true
    if (header.kind === "repo-header") return false
    if (next.kind === "subgroup-header" && depthOf(next) <= depthOf(header))
      return false
  }
  return false
}

// Cut as a block (see `blockEnd`), so whatever hangs under the row goes with it
// rather than being left to draw its corners under somebody else. For a PR or an
// issue the block is the row alone, so a close removes exactly what it did.
export const withoutItem = (sections: Section[], target: GHItem): Section[] =>
  sections
    .map((s) => {
      const { kept } = withoutBlocks(
        s.items,
        (i) =>
          !isHeader(i) &&
          i.kind === target.kind &&
          (i as GHItem).number === target.number &&
          (i as GHItem).repo === target.repo,
      )
      return {
        ...s,
        items: kept.filter(
          (item, idx) => !isHeader(item) || headerOwnsContent(kept, idx),
        ),
      }
    })
    .filter((s) => s.items.some((i) => !isHeader(i)))

export const reposInSections = (sections: Section[]): string[] =>
  [
    ...new Set(
      sections
        .flatMap((s) => s.items)
        .filter((i): i is GHItem => i.kind === "pr" || i.kind === "issue")
        .map((i) => i.repo),
    ),
  ].sort()

/**
 * The `#n` cell and trailing column widths, measured over the PR and issue
 * rows of every section at once, so a tab switch never moves a column. See
 * `numberColumnsOf`.
 */
export const listColumnsOf = (
  sections: readonly Section[],
): { numberCols: number; trailingColumns: TrailingColumns } => {
  const rows = sections
    .flatMap((s) => s.items)
    .filter((i): i is GHItem => i.kind === "pr" || i.kind === "issue")
  return {
    numberCols: numberColumnsOf(rows),
    trailingColumns: trailingColumnsOf(rows),
  }
}

/**
 * The next selectable row in `dir`, or `current` when there is none.
 *
 * Both header kinds are STOPS. A repo-header names a thing you can act on —
 * open the checkout, copy every URL under it — and a band header
 * ("» Your move") does now too: `c` copies the whole band. Landing on one
 * used to be a keystroke spent on a row whose every key was inert, which is
 * why `moveCursor` stepped over subgroup-headers; now that the key does
 * something there, skipping it would hide the row that says how many links
 * the key will take.
 *
 * Unconditional in both directions, deliberately. Skipping a header going
 * down and landing on it going up would make ↓ then ↑ end somewhere other
 * than where it started, and an arrow pair that is not its own inverse reads
 * as the list drifting rather than as a shortcut. The cost is one press per
 * header; each is also the "you have crossed into another group" beat the eye
 * takes anyway, so the press buys orientation as well as position.
 */
export const moveCursor = (
  items: AnyItem[],
  current: number,
  dir: 1 | -1,
): number => {
  const next = current + dir
  if (next < 0 || next >= items.length) return current
  return next
}

/**
 * What to say about the remaining budget, or nothing at all.
 *
 * Priced in whole fetches because that is the unit that runs out: the query
 * costs ~73 points against a 5,000 pool, so "some points left" and "another
 * fetch left" are different questions and only the second one is actionable.
 *
 * Silent above the threshold. A counter on a healthy account is noise in a
 * header already carrying four things, and noise is what gets skimmed past on
 * the one day it matters.
 */
export const budgetNotice = (
  budget: InboxBudget | null | undefined,
  now = Date.now(),
): { label: string; critical: boolean } | null => {
  if (!budget) return null
  // A spent window that has already rolled is not a warning, it is history.
  if (new Date(budget.resetAt).getTime() <= now) return null
  const per = Math.max(budget.cost, 1)
  const fetches = Math.floor(budget.remaining / per)
  if (fetches > 8) return null
  const mins = Math.max(
    1,
    Math.round((new Date(budget.resetAt).getTime() - now) / 60_000),
  )
  return fetches <= 0
    ? { label: `⚡ API budget spent · ${mins}m`, critical: true }
    : {
        label: `⚡ ${fetches} fetch${fetches === 1 ? "" : "es"} left`,
        critical: false,
      }
}

/**
 * Whether this row draws a blank line above it.
 *
 * ONE definition, because two readers need the same answer: the renderer draws
 * the gap, and fitCount pays for it out of the window budget. They disagreed
 * until 2026-08-27 — fitCount priced only headers at two lines while the
 * renderer ALSO gapped a task row following a header — so a tab with that shape
 * drew one line more than the window had bought. The frame is sized to fill the
 * terminal exactly, so the overflow scrolls the whole panel instead of clipping.
 *
 * Index-based rather than item-based: whether a row gaps depends on what sits
 * above it, which an item alone cannot answer.
 */
// A row that hangs UNDER a ticket rather than beside it. Lives here, next to
// its only non-trivial reader, rather than down among the render helpers where
// it used to sit — `gapsAbove` depends on it, and a dependency 1,100 lines
// below the thing that needs it survives only by module-evaluation order.

// A row that hangs UNDER something rather than beside it.
//
// show-more / show-less used to be children unconditionally, whatever they
// carried, and that had to go with the third level: a show-more collapsing the
// PRs under a STORY sits at depth 2, and a predicate that placed it at 1 made
// the walk in `treeUrls` stop one level early and drop every collapsed row it
// held. That is the loss the treeUrls comment below warns about — nothing on
// screen reports it — so the depth a collapsed row carries has to be readable
// from the same predicate that places every other row.
const isChildRow = (item?: AnyItem): boolean => treeDepthOf(item) > 0

/**
 * Is this the last row at its own level, or does a sibling follow?
 *
 * A row cannot answer this by looking at the row below: under three levels the
 * next row is usually its own child, and "something hangs below me" is a
 * different question from "am I the last of my siblings". So the scan skips
 * everything DEEPER than this row — those are its descendants — and reads the
 * first row at its own level or shallower. Equal means a sibling follows,
 * shallower means the parent's boundary, falling off the end means last.
 */
const isLastAtDepth = (items: readonly AnyItem[], i: number): boolean => {
  const depth = treeDepthOf(items[i])
  for (let j = i + 1; j < items.length; j += 1) {
    const d = treeDepthOf(items[j])
    if (d > depth) continue
    return d < depth
  }
  return true
}

/**
 * The tree glyphs to the left of a row, as one string.
 *
 * Computed here rather than in the row component, and handed down whole: past
 * two levels a row's glyph run depends on whether each of its ANCESTORS was
 * last among its own siblings — the stem `│` has to keep running down past a
 * subtree that is not the final one. Passing that as an array and rebuilding
 * the run in the renderer would put tree reasoning in two files; this keeps all
 * of it beside `depthOf` and `isLastAtDepth`, and the row stays a renderer.
 *
 * Fixed at three columns per level with no narrow variants, because the
 * ancestor column has to be exactly as wide as the level it stands in for or
 * the stems stop lining up vertically. Every caller prices the string's own
 * length into its truncation maths — a prefix the maths does not know about
 * overflows the row, and the frame is sized to fill the terminal exactly, so
 * one column too many scrolls the whole panel instead of clipping.
 */
const treePrefix = (items: readonly AnyItem[], i: number): string => {
  const depth = treeDepthOf(items[i])
  if (depth === 0) return ""

  // Nearest ancestor first: walk up, taking the row that owns each level above
  // this one. Rows deeper than the level being sought are its descendants and
  // are skipped.
  const ancestorLast: boolean[] = []
  let level = depth - 1
  for (let j = i - 1; j >= 0 && level >= 1; j -= 1) {
    if (treeDepthOf(items[j]) === level) {
      ancestorLast[level] = isLastAtDepth(items, j)
      level -= 1
    }
  }

  let prefix = ""
  for (let k = 1; k < depth; k += 1) prefix += ancestorLast[k] ? "   " : "│  "
  return prefix + (isLastAtDepth(items, i) ? "└─ " : "├─ ")
}

// The nearest task above this row that it hangs from, for a narrow row that
// need not say its ticket's title again.
export const parentTaskOf = (
  items: readonly AnyItem[],
  i: number,
): NarrowParent | undefined => {
  let depth = treeDepthOf(items[i])
  for (let j = i - 1; j >= 0 && depth > 0; j -= 1) {
    const item = items[j]
    if (treeDepthOf(item) >= depth) continue
    if (item?.kind === "task") return { key: item.key, summary: item.summary }
    depth = treeDepthOf(item)
  }
  return undefined
}

// The mark a top-level row its children hang from carries: a tee whose foot
// meets the cell's bottom edge, so the stem below runs out of it as one line.
const TREE_ROOT = "┬"

// Does the next row hang off this one? Its stem drops from this row's own
// transit cell, so a child row marks the joint there.
// Does a deeper header follow this one directly? That makes it a side over
// bands rather than a band over rows. Read off the list rather than the header,
// so a host that never lays out sides cannot draw one by accident.
export const opensBands = (items: readonly AnyItem[], i: number): boolean => {
  const item = items[i]
  const next = items[i + 1]
  return (
    item?.kind === "subgroup-header" &&
    next?.kind === "subgroup-header" &&
    depthOf(next) > depthOf(item)
  )
}

const opensBranch = (items: readonly AnyItem[], i: number): boolean =>
  treeDepthOf(items[i + 1]) > treeDepthOf(items[i])

/**
 * Every URL in the tree the cursor is standing in: the row that opens it, then
 * each indented row hanging off it, in the order they are drawn.
 *
 * Read off the FLAT list because there is no nested model to read — a child is
 * a row deeper than the one above it, and its parent is the nearest shallower
 * row. That is also why standing on a child has to walk up first.
 *
 * The original rule was "`C` copies the same tree wherever inside it the cursor
 * happens to be, which is the only behaviour that does not require knowing which
 * row is the parent", and it fixed a real bug: a ticket that copied half of
 * itself. That rule was a CONSEQUENCE of there being two levels, not a
 * principle. With one candidate root above any child, "the tree" is unambiguous
 * and cursor-independence comes free. With three there are two candidate roots
 * and the question genuinely has two answers, so it had to be chosen rather
 * than extended.
 *
 * Rooting at the top level regardless would reintroduce the same over-copy one
 * level up: `C` on a story would hand you the whole epic, including the PRs of
 * sibling stories you never had on screen. So the walk stops at the first row
 * that is a task, OR at depth 0, whichever comes first. Two terms, one loop, no
 * special case — and the depth-0 term is what gives an orphan PR (a top-level
 * row with no task anywhere above it) the old behaviour of stopping on itself.
 *
 * On two-level data both terms coincide with "the nearest unindented row", which
 * is why every test written before the third level existed still passes here
 * unchanged. That is a check on the generalisation being conservative, not on
 * its being right — the three-level cases are pinned separately.
 *
 * show-more / show-less carry no URL of their own, so neither contributes a
 * blank line to the clipboard. But a show-more row is not a gap in the tree —
 * it IS the rest of it, collapsed, and the rows it holds are as much children
 * of the parent as the ones still drawn. Walking past it would make what `C`
 * copies depend on how tall the tree happened to be, which is a difference the
 * screen gives you no way to notice: past the limit, PRs would simply stop
 * arriving in the clipboard with nothing anywhere to say so.
 */
/**
 * Every URL under a repo fence: the run of rows between it and the next header.
 *
 * The run, not "every row in this tab whose repo matches". In a recency-sorted
 * tab `insertRepoHeaders` emits a fresh header each time the repo changes as it
 * walks down the timeline, so one repo can own several fences — and what `C`
 * hands over has to be the group you were looking at, not a union assembled from
 * three places on screen you cannot see at once.
 */
export const groupUrls = (items: readonly AnyItem[], i: number): string[] => {
  const urls: string[] = []
  for (let j = i + 1; j < items.length; j += 1) {
    const item = items[j]
    if (item.kind === "repo-header" || item.kind === "subgroup-header") break
    // Same reasoning as treeUrls below: a collapsed row is not a gap in the
    // group, it IS the rest of it, so its hidden children are copied too.
    if (item.kind === "show-more") {
      for (const child of item.hidden) if (child.url) urls.push(child.url)
      continue
    }
    const url = (item as { url?: string }).url
    if (url) urls.push(url)
  }
  return urls
}

export const treeUrls = (items: readonly AnyItem[], i: number): string[] => {
  // A fence has no tree hanging off it — it opens a group — so C and O over one
  // take the whole group. Handled here rather than at the two call sites so the
  // pair cannot drift apart later.
  if (items[i]?.kind === "repo-header") return groupUrls(items, i)
  let root = i
  while (
    root > 0 &&
    treeDepthOf(items[root]) > 0 &&
    items[root]?.kind !== "task"
  )
    root -= 1
  const rootDepth = treeDepthOf(items[root])
  const urls: string[] = []
  // Not `blockEnd`, deliberately: that walk stops at a story, because a story
  // does not move with its epic. A copy of the epic's tree is meant to take the
  // stories' PRs too. See the comment on `blockEnd` before folding one into the
  // other.
  for (let j = root; j < items.length; j += 1) {
    const item = items[j]
    if (j > root && treeDepthOf(item) <= rootDepth) break
    if (item.kind === "show-more") {
      for (const child of item.hidden) if (child.url) urls.push(child.url)
      continue
    }
    const url = (item as { url?: string }).url
    if (url) urls.push(url)
  }
  return urls
}

/**
 * Every URL under a band header (`» Your move`): the run of rows between it
 * and the next band header, across however many repo fences that spans.
 *
 * The band, not the tab. Standing on `» Your move (4)` and getting every open
 * row in the tab would hand over rows from a band you never had on screen —
 * the same over-copy `groupUrls` refuses between fences, one level up. The
 * count in the header is what the key promises, so the run stops where the
 * header's own tally does.
 *
 * Under two levels the run ends at the next header of the SAME level or
 * shallower: a side's header (`Mine (6)`) owns the bands beneath it, so `c` on
 * it takes all six, while a band inside it stops at its sibling band.
 */
export const bandUrls = (items: readonly AnyItem[], i: number): string[] => {
  const urls: string[] = []
  const level = depthOf(items[i])
  for (let j = i + 1; j < items.length; j += 1) {
    const item = items[j]
    if (item.kind === "subgroup-header" && depthOf(item) <= level) break
    // A collapsed row is not a gap in the band, it IS the rest of it — same
    // reasoning as groupUrls above.
    if (item.kind === "show-more") {
      for (const child of item.hidden) if (child.url) urls.push(child.url)
      continue
    }
    const url = (item as { url?: string }).url
    if (url) urls.push(url)
  }
  return urls
}

/**
 * What `c` copies from wherever the cursor stands: the row's own URL, the
 * whole repo group under a fence, or the whole band under a `»` header — in
 * display order, newline-separated by the caller.
 *
 * One function rather than three arms at the call site so the footer hint can
 * name the same count the key will copy. An out-of-range index and a row with
 * no URL both answer `[]`, and the caller treats that as "do nothing" rather
 * than copying an empty string.
 */
export const copyUrls = (items: readonly AnyItem[], i: number): string[] => {
  const item = items[i]
  if (!item) return []
  if (item.kind === "repo-header") return groupUrls(items, i)
  if (item.kind === "subgroup-header") return bandUrls(items, i)
  const url = (item as { url?: string }).url
  return url ? [url] : []
}

export const gapsAbove = (items: readonly AnyItem[], i: number): boolean => {
  const item = items[i]
  if (!item || i === 0) return false
  // A side's first band sits flush under the side: the header above it is its
  // parent, and air between them would read as the side holding nothing.
  if (item.kind === "subgroup-header") {
    const above = items[i - 1]
    return !(
      above?.kind === "subgroup-header" && depthOf(above) < depthOf(item)
    )
  }
  if (item.kind === "repo-header") return true
  if (item.kind !== "task") return false

  // The gap separates one TREE from the next, which is not the same as one
  // ticket from the next. A ticket with PRs beneath it opens a tree and needs
  // air above it, or the last PR of the group before reads as belonging to it.
  // A ticket with nothing beneath it is a single line, and a run of those is a
  // plain list — double-spacing it spends half the window on emptiness and
  // makes the tab look shorter than it is.
  //
  // Both sides, because a boundary belongs to two groups: the row after a tree
  // needs the break as much as the row that opens one. Off Board is the tab
  // that showed this — ten ticket rows, no PRs anywhere, nineteen lines used
  // for ten rows of content.
  //
  // Only a TOP-LEVEL row may open a gap. A story is a task with children too,
  // so without that term the naive reading gaps between an epic and its own
  // story — air inside a tree, which is the opposite of what this exists for.
  // The gap stays binary on purpose: `fitCount` prices it, and a cost with more
  // than two values is where 2026-08-27 came from.
  if (treeDepthOf(item) > 0) return false
  return treeDepthOf(items[i + 1]) > 0 || treeDepthOf(items[i - 1]) > 0
}

export const fitCount = (
  items: AnyItem[],
  start: number,
  budget: number,
): number => {
  let lines = 0
  let count = 0
  for (let i = start; i < items.length; i++) {
    // The window's first row never draws its gap, so it is never charged for
    // one — gapping it would spend a line the budget never bought.
    const cost = i !== start && gapsAbove(items, i) ? 2 : 1
    if (lines + cost > budget) break
    lines += cost
    count++
  }
  return count
}

export const windowCount = (
  items: AnyItem[],
  start: number,
  budget: number,
): number => {
  const raw = fitCount(items, start, budget)
  // Reserve a single line for the "↓ N more" indicator when there's more below.
  // (Was 3 — the larger reservation released all at once at the end, so the
  // viewport grew by ~3 rows in one step and the list appeared to jump.)
  return start + raw < items.length ? fitCount(items, start, budget - 1) : raw
}

export const maxViewStart = (items: AnyItem[], budget: number): number => {
  let start = 0
  while (
    start < items.length - 1 &&
    start + windowCount(items, start, budget) < items.length
  )
    start++
  return start
}

// Where a section's cursor starts: the first row that is not a header. findIndex
// returns -1 for a section of headers alone, which Math.max floors to 0.
/**
 * A row's identity, stable across refetches — which its INDEX is not.
 *
 * Two callers, and they want the same answer for the same reason: React's key
 * needs a row to stay the same row when the list around it moves, and so does
 * the cursor. It was written out inline for the first and simply not available
 * to the second, which is how the cursor came to be restored by position.
 *
 * `instanceKey` before `key` on a task, because one ticket can legitimately be
 * drawn twice in a section under different subgroup headers, and the two copies
 * must not collapse into one identity.
 *
 * `id` before `label` on a subgroup header for the same reason: two sides of a
 * tab each carry a "Your move", and keyed on the label the cursor restored onto
 * whichever came first.
 */
export const rowKey = (item: AnyItem): string =>
  item.kind === "task"
    ? (item.instanceKey ?? item.key)
    : item.kind === "repo-header"
      ? `header:${item.repo}`
      : item.kind === "subgroup-header"
        ? `subgroup:${item.id ?? item.label}`
        : item.kind === "show-more"
          ? `show-more:${item.hidden[0]?.repo ?? ""}`
          : item.kind === "show-less"
            ? `show-less:${item.toHide[0]?.repo ?? ""}`
            : `${item.repo}/${item.number}`

const firstSelectable = (section: Section): number =>
  Math.max(
    0,
    section.items.findIndex(
      (i) => i.kind !== "repo-header" && i.kind !== "subgroup-header",
    ),
  )

export const withHeaders = (items: AnyItem[], idx: number): number => {
  let start = idx
  while (
    start > 0 &&
    (items[start - 1].kind === "repo-header" ||
      items[start - 1].kind === "subgroup-header")
  )
    start--
  return start
}

export const clipboard = (text: string) => {
  const p = spawn("pbcopy", [], { stdio: "pipe" })
  p.stdin.write(text)
  p.stdin.end()
}

// ─── iTerm2 helpers ───────────────────────────────────────────────────────────

export const buildCheckoutCmd = async (
  repoFull: string,
  branch: string,
  login: string,
): Promise<string> => {
  // The slug is interpolated into a jq program below and into the typed line;
  // GitHub never issues one outside this shape, so anything else is refused.
  if (!isSafeRepoSlug(repoFull))
    throw new Error(`refusing repo ${JSON.stringify(repoFull)}`)
  const [repoOwner, repoName] = repoFull.split("/")
  // Where a clone lands is the host's call: the profile claiming this repo, if it
  // keeps its own directory, else the configured fallback. Nothing is inferred
  // from the repo's owner.
  const searchDirs = checkoutDirs()
  const cloneBase =
    profileOf(repoFull)?.checkoutDir ?? inboxConfig().checkoutDir ?? ""

  let repoPath = ""
  outer: for (const searchDir of searchDirs) {
    if (!existsSync(searchDir)) continue
    let entries: string[]
    try {
      entries = readdirSync(searchDir)
    } catch {
      continue
    }
    for (const entry of entries) {
      const fullPath = join(searchDir, entry)
      try {
        if (!statSync(fullPath).isDirectory()) continue
      } catch {
        continue
      }
      for (const remote of ["origin", "upstream"]) {
        const r = await $({
          nothrow: true,
          quiet: true,
        })`git -C ${fullPath} remote get-url ${remote}`
        if (r.exitCode === 0 && r.stdout.includes(repoFull)) {
          repoPath = fullPath
          break outer
        }
      }
    }
  }

  if (!repoPath) {
    const candidate = `${cloneBase}/${repoOwner}-${repoName}`
    if (existsSync(candidate)) repoPath = candidate
  }

  // Quoting and the branch check live in the pure builder (lib/shell.ts), so
  // what is decided here is only WHERE the checkout is.
  let plan: CheckoutPlan
  if (repoPath) {
    plan = { kind: "local", path: repoPath }
  } else if (repoOwner === login) {
    plan = { kind: "clone", cloneBase, repoFull, repoName }
  } else {
    const r = await $({
      nothrow: true,
      quiet: true,
    })`gh repo list ${login} --fork --limit 200 --json name,parent --jq ${`.[] | select(.parent.nameWithOwner == "${repoFull}") | .name`}`
    const forkName = r.stdout.trim().split("\n")[0] ?? ""
    plan =
      forkName && /^[A-Za-z0-9._-]+$/.test(forkName)
        ? { kind: "fork-clone", cloneBase, login, forkName, repoFull }
        : { kind: "fork-new", cloneBase, repoFull }
  }
  return checkoutCmdFor(plan, branch)
}

// Find a repo's local checkout by matching its git remote against every
// directory checkoutDirs() yields — the "glob the github remote" resolution.
// Those directories are the host's, supplied through configureInbox; with none
// configured nothing is searched, and the answer is null, which is the truth.
// Returns the absolute path, or null when the repo isn't checked out locally.
export const resolveRepoPath = async (
  repoFull: string,
): Promise<string | null> => {
  const searchDirs = checkoutDirs()
  for (const searchDir of searchDirs) {
    if (!existsSync(searchDir)) continue
    let entries: string[]
    try {
      entries = readdirSync(searchDir)
    } catch {
      continue
    }
    for (const entry of entries) {
      const fullPath = join(searchDir, entry)
      try {
        if (!statSync(fullPath).isDirectory()) continue
      } catch {
        continue
      }
      for (const remote of ["origin", "upstream"]) {
        const r = await $({
          nothrow: true,
          quiet: true,
        })`git -C ${fullPath} remote get-url ${remote}`
        if (r.exitCode === 0 && r.stdout.includes(repoFull)) return fullPath
      }
    }
  }
  return null
}

export const itermRun = async (
  cmd: string,
  appleScript: string,
): Promise<void> => {
  await $({
    nothrow: true,
    quiet: true,
    env: { ...process.env, ITERM_CMD: cmd },
  })`osascript -e ${appleScript}`
}

export const jumpToRepo = async (
  repoFull: string,
  branch: string,
  login: string,
): Promise<void> => {
  const cmd = await buildCheckoutCmd(repoFull, branch, login)
  await itermRun(
    cmd,
    `tell application "iTerm2"
      tell current window
        create tab with default profile
        tell current session of current tab
          write text (system attribute "ITERM_CMD")
        end tell
      end tell
    end tell`,
  )
}

export const runInPane = async (cmd: string): Promise<void> => {
  await itermRun(
    cmd,
    `tell application "iTerm2"
      tell current window
        tell current session of current tab
          set newPane to (split vertically with default profile)
          tell newPane
            write text (system attribute "ITERM_CMD")
          end tell
        end tell
      end tell
    end tell`,
  )
}

export const jumpToRepoPane = async (
  repoFull: string,
  branch: string,
  login: string,
): Promise<void> => {
  const cmd = await buildCheckoutCmd(repoFull, branch, login)
  await runInPane(cmd)
}

export const openInTab = async (cmd: string): Promise<void> => {
  await itermRun(
    cmd,
    `tell application "iTerm2"
      tell current window
        create tab with default profile
        tell current session of current tab
          write text (system attribute "ITERM_CMD")
        end tell
      end tell
    end tell`,
  )
}

export const runInPaneHorizontal = async (cmd: string): Promise<void> => {
  await itermRun(
    cmd,
    `tell application "iTerm2"
      tell current window
        tell current session of current tab
          set newPane to (split horizontally with default profile)
          tell newPane
            write text (system attribute "ITERM_CMD")
          end tell
        end tell
      end tell
    end tell`,
  )
}

// Run in the *current* session: the command is typed after a short delay, so
// the caller must process.exit() immediately to free the terminal from the TUI
// before the text lands (mirrors the inbox's "switch here" action).
export const runHere = (cmd: string): void => {
  const proc = spawn(
    "osascript",
    [
      "-e",
      `delay 0.5
tell application "iTerm2"
  tell current session of current window
    write text (system attribute "ITERM_CMD")
  end tell
end tell`,
    ],
    {
      detached: true,
      stdio: "ignore",
      env: { ...process.env, ITERM_CMD: cmd },
    },
  )
  proc.unref()
}

// ─── Data shared ──────────────────────────────────────────────────────────────

const FRAME_COLOR = "gray"
const FRAME_PAD_X = 1
const FRAME_CHROME_COLS = 2 /* border */ + FRAME_PAD_X * 2 /* padding */
/*
 * The frame's content width, sampled once when this module loads. Every render
 * path used to price itself off this, and that was the bug: a window narrowed
 * after launch left the header segments and the tab strip measured for the
 * wider window, so they wrapped onto a second line and the frame ran a row past
 * its terminal again — and Ink clips overflow from the TOP, which eats the
 * header. Render paths read `useFrameCols` now. What keeps the sample alive is
 * the export: cockpit re-exports `COLS` as part of the public surface, and the
 * specs that pin `process.stdout.columns` before importing (row-cap.test.tsx)
 * would go dark without it.
 */
export const COLS = (process.stdout.columns ?? 120) - FRAME_CHROME_COLS
const MODAL_CHROME_COLS = 2 /* border */ + 1 * 2 /* paddingX */

/*
 * The same width, read at render. `useWindowSize` measures the stdout Ink is
 * mounted on — including the resize event a module-load sample never sees — so
 * it follows the `HelpModal` precedent there: a frame width is a property of
 * the terminal as it is, not as it was when the process started.
 *
 * Under `NARROW_COLS` there is no frame, so the content has the terminal.
 */
const useFrameCols = (): number => {
  const { columns } = useWindowSize()
  return isNarrow(columns) ? columns : columns - FRAME_CHROME_COLS
}

// The frame, and the rows its border takes. A box around a phone's terminal
// says where the screen ends, which the phone already does, and it costs four
// columns and two rows to say it.
const FRAME_BORDER_ROWS = 2
const frameStyle = (narrow: boolean): React.ComponentProps<typeof Box> =>
  narrow
    ? {}
    : {
        borderStyle: "round",
        borderColor: FRAME_COLOR,
        borderDimColor: true,
        paddingX: FRAME_PAD_X,
      }
/*
 * The widest a PR row is ever drawn. Until 2026-10-02 the row took the whole
 * list width, and its trailing block (threads, size, age) is pinned right — so
 * on a 220-column window the age sat a hundred cells from the end of the title
 * it dated, and the eye had to cross a desert of blank to join them. Capped,
 * the block right-aligns to a line a reader can hold in one sweep.
 *
 * A fixed constant, not something measured off the rows: nothing on a row may
 * depend on what else happens to be beside it, and a cap that tracked the
 * longest title would move every age in the section when that title left.
 * Only the PR rows take it. The header's dotted rule and the tab strip still
 * span the frame, and a window narrower than this is untouched.
 */
const ROW_MAX_COLS = 140

// An overlay floats over the list rather than replacing it, which only works
// because a Box with a background paints every cell it covers — without one Ink
// leaves the interior transparent and the rows behind bleed straight through the
// panel. A shade lighter than a dark terminal on purpose, so it reads as raised
// against the dimmed backdrop rather than as a hole cut in it.
const OVERLAY_BG = "#22222e"

/*
 * The wash behind the row under the cursor. Darker than the terminal ground
 * (~#1e1f2b) rather than lighter, so it reads as a recessed track the row sits
 * in rather than a second raised panel — the raised reading is the overlay's,
 * and two raised planes would argue about which is in front. The ❯ and the bold
 * stay: state is never colour alone, and a piped frame carries no tint at all.
 */
export const SELECTION_BG = "#16161f"

/**
 * What wash a row wears this frame. Pure so it can be pinned without rendering:
 * chalk emits colour only for a TTY, so a spec that grepped a frame for the
 * tint would pass vacuously wherever the suite is piped. Suppressed behind an
 * overlay — a lit band under a dialog would read as something to act on while
 * the dialog owns the keys.
 */
export const selectionBackground = (
  active: boolean,
  backdropped: boolean,
): string | undefined => (active && !backdropped ? SELECTION_BG : undefined)

/**
 * The wash behind a row that is selected but not under the cursor: quieter than
 * the cursor's, because the two now share a screen and only one row may read
 * as "here". The `●` in the gutter carries the state; this only groups it.
 */
export const MULTI_SELECT_BG = "#111118"

/**
 * `selectionBackground` with the multi-select folded in, so every branch of a
 * row asks one question. The cursor wins over the selection, and the backdrop
 * over both, for the reason given above.
 */
export const rowBackground = (
  active: boolean,
  selected: boolean,
  backdropped: boolean,
): string | undefined =>
  selectionBackground(active, backdropped) ??
  (selected && !active && !backdropped ? MULTI_SELECT_BG : undefined)

export const TICKET_KEY_COLOUR = colors.ticket

/**
 * What the task key wears: November's type yellow, bold, on every row. A
 * ticket key must never read as the PR number one branch down, which keeps the
 * accent, and it must lead it; the weight is what ranks it first. Erwann picked
 * it from a side-by-side of fourteen November tones (2026-10-05). Bold at rest,
 * so it does not change under the cursor; the row's summary carries the
 * selection. Cyan read as a washed-out lavender, a sky blue sat outside the
 * November palette, the pink read as bordeaux and the purple was disliked; all
 * four were tried and dropped the same day. A function rather than bare props
 * so the shape stays pinnable — see `selectionBackground` for why a frame
 * cannot assert it.
 */
export const taskKeyStyle = (): { color: string; bold: boolean } => ({
  color: TICKET_KEY_COLOUR,
  bold: true,
})

/**
 * What the tab badge and the header total both count.
 *
 * ONE INVARIANT: a piece of work counts once, at whatever depth the board
 * happens to file it. Everything below follows from that, and the name says so
 * because the old one — `workCount` — read as a fact about the tree and so
 * nobody re-asked whether the tree still meant what it had when it was written.
 * It did not, and the count silently went to zero.
 *
 * Furniture never counts: headers and the show-more/show-less affordances are
 * not entities at all, which is why the search and repo filters drop them too.
 * `role: "container"` rows ARE entities, selectable and openable; they are
 * simply not work. An epic is the case that forced the distinction — real,
 * owned, on screen until it closes, but the work is the stories under it, and
 * counting it as well reported five things to do where there were four.
 *
 * Everything else counts when it is a LEAF — when nothing hangs under it. That
 * is the only predicate under which the invariant holds. A PR on a tab of its
 * own counts one; the same PR after its ticket becomes parseable, so that it now
 * hangs under a story, still counts one. Counting every non-container row would
 * make that transition raise the total, which is the epic bug one level down:
 * nothing was created, the board merely got tidier, and the header claims you
 * have more to do.
 *
 * It also settles the 0-to-1 case in the right direction. A story with no PR is
 * its own leaf and counts one — a ticket in review with nothing to show is real
 * work, arguably the most actionable row on the board. It gains its first PR and
 * still counts one: the story stops being the item and its PR becomes the item.
 * A row earns container-hood by HAVING children, which is why this lives in the
 * predicate rather than in a flag the host has to remember to set.
 *
 * A collapsed tail contributes what it HIDES, and that line is load-bearing:
 * pressing return on a `show-more` splices its rows into `items` in place, so
 * without it the badge would rise on expanding and fall on collapsing — a key
 * that only changes what is drawn would change how much work you have. With it,
 * collapsed contributes `hidden.length` and expanded contributes the same rows
 * as leaves, and the number holds still.
 *
 * Leaf-ness is read off the RENDERED list, so a search that hides a story's PRs
 * turns that story back into a leaf and it counts itself. That is deliberate:
 * the badge describes what is on screen to act on.
 *
 * One function, both consumers, on purpose. The badge and the whole-board total
 * are the same claim at two scales; computed apart they drift, and a header that
 * disagrees with the sum of its own tabs is worse than either number alone.
 */
/**
 * The header's whole-board total: every tab's badge, summed, less the tabs a
 * host marks `inTotal: false` because their rows are copies of rows another
 * tab already counts. Those still draw their own badge; only the sum skips them,
 * so each piece of work counts once on the header.
 */
export const totalCount = (sections: readonly Section[]): number =>
  sections.reduce((n, s) => (s.inTotal === false ? n : n + workCount(s)), 0)

export const workCount = (s: Section): number => {
  let n = 0
  for (let i = 0; i < s.items.length; i++) {
    const item = s.items[i]
    if (!item) continue
    // Counted by its payload rather than as a row, so collapsing and expanding
    // report the same number. Stays in the furniture list below for its own
    // sake: it passes the leaf test, so it would otherwise count as one MORE
    // than the rows it stands for.
    if (item.kind === "show-more") {
      n += item.hidden.length
      continue
    }
    if (
      item.kind === "repo-header" ||
      item.kind === "subgroup-header" ||
      item.kind === "show-less"
    )
      continue
    if ("role" in item && item.role === "container") continue
    // The next row deeper than this one means something hangs here. `depthOf`
    // answers 0 for a missing row, so the last item in a section is a leaf.
    if (treeDepthOf(s.items[i + 1]) > treeDepthOf(item)) continue
    n += 1
  }
  return n
}

// The mark and hue a task row's `warning` wears: the status strip's own warn,
// read from it rather than copied, so the cockpit has one warning mark.
const [WARNING_MARK, WARNING_INK] = stripGlyph("warn")

/**
 * How many rows in a tab carry a `warning`: what the tab draws as `⚠ N` inside
 * its count chip, after the count.
 *
 * Counted off the rows rather than handed in by the host, so the tab can only
 * ever count what a row in it actually says. A separate host figure is a second
 * implementation of the same rule, free to warn on a tab whose rows are silent.
 *
 * Distinct keys, because a ticket can head more than one block in the same tab,
 * and one wrong ticket drawn twice is still one thing to fix. Read off the
 * same sections the badge reads, so a search narrows both together.
 */
export const warningCount = (s: Section): number => {
  const keys = new Set<string>()
  for (const item of s.items)
    if (item.kind === "task" && item.warning) keys.add(item.key)
  return keys.size
}

/**
 * The sections as the counts should see them: without the rows your own action
 * has already taken out of a tab.
 *
 * A row leaving still STANDS in the tab it left for the length of that tab's
 * transit hold, which is right for the row — you watch it go — and was wrong
 * for the pill: it went on counting the row for up to seven seconds after you
 * had moved or closed it, so the number disagreed with what you had just done.
 * A refresh departure keeps counting through its hold, because there the pill
 * is reporting news you have not read yet; this is only for news you made.
 *
 * Keyed on where the patch SENDS the row rather than on the transit marks,
 * because a sampled section draws no marks and its pills must drop all the
 * same. A move to a tab the host did not send leaves the row in place (see
 * `applyOverrides`), so there it still counts.
 */
export const countedSections = (
  sections: Section[],
  departing?: ReadonlyMap<string, string | null>,
): Section[] => {
  if (!departing?.size) return sections
  const sent = new Set(sections.map((s) => s.id))
  // `departing` names heads only, and the head takes its block with it (see
  // `blockEnd`): a ticket's PRs are the leaves `workCount` actually counts, so
  // dropping the ticket alone turned it from a container into nothing and left
  // its PRs counting in a tab they had already left — the pill fell by none.
  // `warningCount` reads these same sections, so the warning tally drops with
  // the head too, without a cut of its own.
  return sections.map((s) => {
    const { kept: items } = withoutBlocks(s.items, (item) => {
      const key = keyOf(item)
      if (!key || !departing.has(key)) return false
      const to = departing.get(key)
      return !(to != null && (to === s.id || !sent.has(to)))
    })
    return items.length === s.items.length ? s : { ...s, items }
  })
}

export const drillCmd = (item: AnyItem): string | null => {
  if (item.kind === "task")
    return item.ticket ? `jira issue view ${item.ticket}` : null
  // pr / issue drill in-tree via mounted views (openDrillView), and so does a
  // task when the host claims it through an extension's `drills`; the pane
  // command is the fallback for a host that has not.
  return null
}

const drillLabel = (item: AnyItem): string => {
  if (item.kind === "task") return "View ticket"
  if (item.kind === "issue") return "View issue"
  if (item.kind === "pr") return "Open PR"
  return "Drill in"
}

// Whether two chrome claims say the same thing, so setting what is already set
// is a no-op rather than a render. Compared by value, not identity: a body
// builds its hints array inline, so the reference is new on every one of its
// renders while the verbs are unchanged — and a setter that compared pointers
// would re-render the shell on every one of those, which re-renders the body,
// which sets again.
const sameChrome = (a: ChromeSpec, b: ChromeSpec): boolean => {
  if (a.scope !== b.scope) return false
  if (a.hints === b.hints) return true
  if (!a.hints || !b.hints || a.hints.length !== b.hints.length) return false
  return a.hints.every(
    ([key, label], i) => b.hints![i]?.[0] === key && b.hints![i]?.[1] === label,
  )
}

// Your own notification switch on one item, which GitHub exposes only as a
// GraphQL mutation over the node id. The inbox query does not carry one, and
// adding an id to every row to serve a single action is the wrong trade — so it
// is resolved here, once, at the moment the action actually runs.
//
// UNSUBSCRIBE, not IGNORED: ignoring is sticky in a way that is hard to notice
// later, and the row you are looking at is the one you want to stop hearing
// about, not the whole repo. Repo-level unwatching is a different verb and
// deliberately not offered here.
//
// Idempotent — unsubscribing twice succeeds, so the action does not need to know
// whether you were subscribed in the first place.
const UNSUBSCRIBE_MUTATION = `
  mutation($id: ID!) {
    updateSubscription(input: { subscribableId: $id, state: UNSUBSCRIBED }) {
      subscribable { viewerSubscription }
    }
  }
`

/**
 * gh's own stderr, turned into something a person can act on.
 *
 * `✗ Unsubscribe failed` is not a message, it is a shrug — and the one time it
 * mattered the reason was "your GraphQL quota is spent, try in twenty minutes",
 * which the flash had thrown away. The fetch path learned this when a raw
 * `gh: HTTP 502` was landing under the frame; the ACTIONS never did.
 *
 * The raw line is always kept on the end, so a failure this table does not know
 * is still diagnosable. A friendly sentence that hides the only clue is worse
 * than the bare line it replaced.
 */
const GH_ACTION_FAILURES: [RegExp, string][] = [
  [
    /rate limit|RATE_LIMIT/i,
    "GitHub rate limit spent — it resets within the hour",
  ],
  [/\b401\b|not logged in|authentication/i, "gh is not authenticated"],
  [
    /\b403\b|must have admin|not authorized|permission/i,
    "not permitted on this repo",
  ],
  [/\b50[0234]\b/, "GitHub's API is failing (5xx)"],
  [/ENOTFOUND|EAI_AGAIN|ETIMEDOUT|ECONNREFUSED/i, "no route to GitHub"],
]

export const explainGhAction = (e: unknown): string => {
  const err = e as { stderr?: string; message?: string }
  const raw =
    (err.stderr ?? "").trim().split("\n").filter(Boolean).pop() ??
    err.message ??
    "no reason reported"
  const human = GH_ACTION_FAILURES.find(([re]) => re.test(raw))?.[1]
  return human ? `${human} (${raw})` : raw
}

/**
 * What a failed fetch says.
 *
 * gh's own stderr goes through the table above, like an action's. An error
 * with no stderr did not come from gh: the host built it, usually after
 * retrying and explaining the failure itself, and it is shown as written.
 * Mapping that too printed the host's sentence as its own cause, "gh is not
 * authenticated (gh is not authenticated. Run … (…))", and blamed gh for any
 * other source whose message happened to hold a 401.
 */
const explainFetchFailure = (e: unknown): string => {
  const err = e as { stderr?: unknown; message?: unknown }
  if (typeof err?.stderr === "string" && err.stderr.trim())
    return explainGhAction(e)
  return typeof err?.message === "string" && err.message.trim()
    ? err.message.trim()
    : "no reason reported"
}

/** First non-empty line of an error-ish value, trimmed. */
const firstLine = (e: unknown): string => {
  const err = e as { stderr?: string; message?: string; stdout?: string }
  const raw = (err.stderr ?? err.message ?? err.stdout ?? String(e)).trim()
  const line = raw.split("\n").find((l) => l.trim().length > 0)
  return (line?.trim() ?? "failed").slice(0, 200)
}

const unsubscribeFrom = (item: GHItem): Promise<void> =>
  trackWrite(`unsubscribe from ${item.repo}#${item.number}`, unsubscribe(item))

const unsubscribe = async (item: GHItem): Promise<void> => {
  // REST for the node id, GraphQL only for the mutation that needs it.
  // `gh pr view --json` is GraphQL, so the old form spent the scarcer of the two
  // quotas twice for one action — and on the day it first failed, GraphQL was at
  // zero while REST still had 4996 of 5000. Halving the GraphQL cost is the
  // difference between the action working and not.
  const route = item.kind === "pr" ? "pulls" : "issues"
  const found =
    await quietly`gh api repos/${item.repo}/${route}/${item.number} --jq .node_id`
  const id = found.stdout.trim()
  // gh exits 0 having printed nothing when --jq finds no key, so an empty id is
  // the shape a failure arrives in — not an exception.
  if (!id) throw new Error(`no node id for ${item.repo}#${item.number}`)
  await quietly`gh api graphql -f query=${UNSUBSCRIBE_MUTATION} -f id=${id}`
}

// The one rule for turning a ticket key into a browser tab. The row menu (`t`)
// and the launcher (Ctrl+K) both call it, so the two cannot drift: `jiraBase`
// is host config and already ends in the browse path, and a second site that
// rebuilt the URL from its own idea of the base would agree with this one only
// by coincidence.
export const openInJira = (
  jiraBase: string,
  key: string,
  showFlash: (msg: string) => void,
) => {
  quietly`open ${jiraBase}/${key}`.catch(() => {})
  showFlash(`↗ Opened ${key} in Jira`)
}

// Named once because the `x` key finds the menu row by it rather than keeping
// a second copy of what the row does.
const REMOVE_ME_AS_REVIEWER = "Remove me as reviewer"

export const buildActions = (
  item: AnyItem,
  login: string,
  showFlash: (msg: string) => void,
  jiraBase?: string,
  jiraKeyRe?: RegExp,
  jiraTransitions?: JiraTransition[],
  onRefresh?: () => void,
  onRemove?: (item: GHItem) => void,
  onOpenView?: (item: AnyItem) => boolean,
  // A trailing bag rather than two more positional params. Nine was already too
  // many, and the next contribution should extend this instead of growing the tail.
  ext?: {
    extensions?: InboxExtension[]
    onOpenExt?: (id: string, target: ExtensionTarget) => void
    /**
     * A mutation landed. Drops the cached glance now and schedules the refresh,
     * replacing a bare `setTimeout(onRefresh, 1500)` at each call site.
     *
     * Both halves matter and only one is visible: the delay lets GitHub settle,
     * the drop stops the pre-action cache outliving a quit inside that window.
     */
    onActed?: () => void
    /**
     * A mutation settled (succeeded or failed). Called exactly once per
     * invocation of the three optimistic actions: "Remove me as reviewer",
     * "Close issue" → "Close #N", and "Close PR" → "Close #N".
     *
     * On success: `{ ok: true }`. On failure: `{ ok: false; reason }` where
     * `reason` is the first line of the error message/stderr, trimmed and
     * non-empty.
     *
     * When absent, behaviour is identical — the host simply does not receive
     * the settlement signal.
     */
    onSettled?: (item: GHItem, result: SettledResult) => void
    /**
     * Take the row's action ahead of the server — see `OptimisticChange`. A
     * handle back means the row is already where the action puts it, so the
     * request's answer goes to the handle and a failure goes ONLY there: the
     * failed patch has its own sticky line with `w` beside it, and a flash
     * naming the same failure would be a second voice saying it less well.
     * Absent, every action keeps the pessimistic shape it had.
     */
    optimistic?: (
      item: AnyItem,
      change: OptimisticChange,
    ) => OptimisticHandle | undefined
    /**
     * Open the ticket's move submenu through the live-transitions hook. Passed
     * by the browse screen (which owns the menu the rows open into) only when
     * the host wired `jiraTransitionsFor`; its presence is what switches
     * "Move status" from the static sub-list below to the lazy submenu. A
     * host that calls buildActions directly without it gets today's static
     * list, hook or no hook.
     */
    onOpenMove?: (item: TaskRow) => void
  },
): Action[] => {
  if (
    item.kind === "repo-header" ||
    item.kind === "subgroup-header" ||
    item.kind === "show-more" ||
    item.kind === "show-less"
  )
    return []

  const open: Action = {
    label: "Open in browser",
    hint: "o",
    group: "open",
    icon: "\uF465",
    run: () => {
      quietly`open ${item.url}`.catch(() => {})
      showFlash("↗ Opened in browser")
    },
  }

  const copyUrl: Action = {
    label: "Copy URL",
    hint: "c",
    group: "copy",
    icon: "\uF44C",
    run: () => {
      clipboard(item.url)
      const label = item.kind === "task" ? item.key : `#${item.number}`
      showFlash(`✓ Copied URL for ${label}`)
    },
  }

  // pr / issue mount an in-tree view (openDrillView via onOpenView), and a
  // ticket-backed task does too once the host declares a `drills: ["task"]`
  // extension; otherwise it spawns a pane (drillCmd). Show the drill action
  // whenever either path exists, so "d" is always in the ↵ menu — not only
  // when there is a pane command.
  const drill = drillCmd(item)
  const mountable = item.kind === "pr" || item.kind === "issue"
  const drillAction: Action | null =
    drill || (mountable && onOpenView)
      ? {
          label: drillLabel(item),
          hint: "d",
          group: "open",
          // Only the PR drill names its glyph: "View issue" and "View ticket"
          // have no nerd-font verb of their own, and an icon that says nothing
          // the label does not already say is decoration, not information.
          icon: item.kind === "pr" ? "\uF440" : undefined,
          run: () => {
            if (onOpenView?.(item)) return
            if (drill) {
              void runInPane(drill).catch(() => {})
              showFlash(`↗ ${drillLabel(item)}`)
            }
          },
        }
      : null

  if (item.kind === "task") {
    const base: Action[] = drillAction
      ? [drillAction, open, copyUrl]
      : [open, copyUrl]
    if (
      item.ticket &&
      (ext?.onOpenMove ?? (jiraTransitions && jiraTransitions.length > 0))
    ) {
      // With a live hook the submenu cannot be built here — buildActions is
      // synchronous and the hook is not — so the row carries no subActions and
      // its run opens the lazy submenu instead. Return then executes the run
      // rather than descending, which reads exactly like opening the submenu.
      if (ext?.onOpenMove) {
        const task = item as TaskRow
        const openMove = ext.onOpenMove
        base.push({
          label: "Move status",
          hint: "t",
          // The task's act: changing its state, the one mutation this menu owns.
          // Guarded by the caller's own condition above — without a hook or
          // configured transitions there is no such row, and none is invented here.
          group: "act",
          run: () => openMove(task),
        })
      } else
        base.push({
          label: "Move status",
          hint: "t",
          // The task's act: changing its state, the one mutation this menu owns.
          // Guarded by the caller's own condition above — without configured
          // transitions there is no such row, and none is invented here.
          group: "act",
          run: () => {},
          subActions: jiraTransitions!.map(
            ({ label, transition, resolutions }) =>
              resolutions && resolutions.length > 0
                ? {
                    label,
                    hint: "",
                    run: () => {},
                    subActions: resolutions.map((resolution) => ({
                      label: resolution,
                      hint: "",
                      run: () => {
                        showFlash(`⋯ ${label} · ${resolution}…`)
                        void quietly`jira issue move ${
                          (item as TaskRow).ticket
                        } ${transition} --resolution ${resolution}`
                          .then(() => {
                            showFlash(`✓ ${label} · ${resolution}`)
                            ext?.onActed?.()
                          })
                          .catch(() => showFlash(`✗ Move to ${label} failed`))
                      },
                    })),
                  }
                : {
                    label,
                    hint: "",
                    run: () => {
                      showFlash(`⋯ Moving to ${label}…`)
                      void quietly`jira issue move ${
                        (item as TaskRow).ticket
                      } ${transition}`
                        .then(() => {
                          showFlash(`✓ Moved to ${label}`)
                          ext?.onActed?.()
                        })
                        .catch(() => showFlash(`✗ Move to ${label} failed`))
                    },
                  },
          ),
        })
    }
    // Display order is group order (Act first); the menu sorts defensively as
    // well, so this return already reads as drawn. See `menuRowsOf`.
    return byGroup(base)
  }

  const actions: Action[] = drillAction
    ? [drillAction, open, copyUrl]
    : [open, copyUrl]
  const closing: Action[] = []

  /*
   * One shape for every action that takes a row off the board: the patch goes
   * down first, so a fetch landing mid-request cannot put the row back, then
   * the row leaves wearing GONE as it always has, then the request runs.
   *
   * With a handle the answer belongs to the patch. Yes lets it wait for a
   * fetch that agrees; no keeps the row off the board with the failure line
   * and `w` — it used to bounce straight back through a refresh, which read as
   * the keypress having done nothing. Without one (a host that mounts the list
   * bare) it keeps exactly that older shape: flash, refresh, row returns.
   */
  const removeAhead = (opts: {
    action: string
    request: () => Promise<unknown>
    taking: string
    done?: string
    refused: (e: unknown) => string
    /** Report to `onSettled` — see its contract for which actions do. */
    settles?: boolean
    /** Refresh after a yes even when not held, as this action always has. */
    refreshes?: boolean
  }) => {
    const row = item as GHItem
    const held = ext?.optimistic?.(row, {
      patch: { kind: "remove" },
      action: opts.action,
    })
    onRemove?.(row)
    showFlash(opts.taking)
    void opts.request().then(
      () => {
        held?.settled()
        if (opts.done) showFlash(opts.done)
        if (held || opts.refreshes) ext?.onActed?.()
        if (opts.settles) ext?.onSettled?.(row, { ok: true })
      },
      (e) => {
        if (held) held.failed(e)
        else {
          showFlash(opts.refused(e))
          onRefresh?.()
        }
        if (opts.settles)
          ext?.onSettled?.(row, { ok: false, reason: firstLine(e) })
      },
    )
  }

  actions.push({
    label: "Copy repo name",
    hint: "r",
    group: "copy",
    icon: "\uF401",
    run: () => {
      clipboard(item.repo)
      showFlash(`✓ Copied ${item.repo}`)
    },
  })

  // Quiet's head verb, ahead of "Remove me as reviewer": first stop the
  // notifications, then withdraw the request. Both are "less of this PR for
  // me", which is what the band is.
  actions.push({
    label: "Unsubscribe",
    hint: "u",
    group: "quiet",
    icon: "\uF478",
    run: () => {
      showFlash(`⋯ Unsubscribing from #${item.number}…`)
      void unsubscribeFrom(item as GHItem)
        .then(() => showFlash(`✓ Unsubscribed from #${item.number}`))
        .catch((e) => showFlash(`✗ #${item.number}: ${explainGhAction(e)}`))
    },
  })

  // Only where a review was actually REQUESTED of you — `queued` is exactly
  // that, and the one standing where removing yourself does anything. On a PR
  // you already reviewed (`spoken`) there is no request left to withdraw, and
  // `gh pr edit` would fail on someone who is not a reviewer.
  //
  // This is the answer to "stop showing me this PR" that Unsubscribe is NOT.
  // Unsubscribing stops notifications and leaves every search matching, because
  // `review-requested:@me` does not consult subscription state — the row comes
  // straight back. Dropping the request removes the row at its cause.
  //
  // Two things can undo it, and neither is a bug here: a CODEOWNERS rule
  // covering the touched paths re-requests you on the next push, and a request
  // that arrived through a TEAM cannot be withdrawn for you alone.
  //
  // After Unsubscribe within Quiet: both are "less of this PR for me" — no
  // more notifications, no more review requests.
  if (item.kind === "pr" && item.standing === "queued" && login) {
    actions.push({
      label: REMOVE_ME_AS_REVIEWER,
      hint: "x",
      // Quiet, beside Unsubscribe: both are "less of this PR for me" — no more
      // review requests, no more notifications. Guarded by the caller's own
      // condition above, like "Move status" is by its: without a standing
      // review request there is no such row, and none is invented here.
      group: "quiet",
      icon: "\uF468",
      // Optimistic, the same shape Close uses. A row that lingers for a round
      // trip reads as a broken keypress.
      run: () =>
        removeAhead({
          action: "remove you from",
          request: () =>
            quietly`gh pr edit ${item.number} --repo ${item.repo} --remove-reviewer ${login}`,
          taking: `⋯ Removing you from #${item.number}…`,
          done: `✓ Removed you as reviewer on #${item.number}`,
          refused: (e) => `✗ #${item.number}: ${explainGhAction(e)}`,
          settles: true,
          refreshes: true,
        }),
    })
  }

  // The draft flip is the author's move — on everyone else's row the menu
  // stays quieter — and it is live on nothing settled: `gh pr ready --undo`
  // sets nothing on a merged or closed PR. Which direction reads off
  // `health`, not a second isDraft field — a draft is one of the tokens the
  // minimal fetch keeps honest (see GHItem's `health` comment in gh-workflow).
  if (
    item.kind === "pr" &&
    login &&
    item.author === login &&
    item.health !== "merged" &&
    item.health !== "closed"
  ) {
    const draft = item.health === "draft"
    actions.push({
      label: draft ? "Mark ready for review" : "Convert to draft",
      hint: "D",
      group: "act",
      icon: draft ? "\uEA64" : "\uF4DD",
      run: () => {
        showFlash(
          draft
            ? `⋯ Marking #${item.number} ready…`
            : `⋯ Converting #${item.number} to draft…`,
        )
        const flip = draft
          ? quietly`gh pr ready ${item.number} --repo ${item.repo}`
          : quietly`gh pr ready ${item.number} --repo ${item.repo} --undo`
        void flip
          .then(() => {
            showFlash(
              draft
                ? `✓ #${item.number} is ready for review`
                : `✓ #${item.number} is now a draft`,
            )
            ext?.onActed?.()
          })
          .catch((e) => showFlash(`✗ #${item.number}: ${explainGhAction(e)}`))
      },
    })
  }

  if (item.kind === "pr" && item.branch) {
    actions.push({
      label: "Copy branch name",
      hint: "b",
      group: "copy",
      icon: "\uF418",
      run: () => {
        clipboard(item.branch!)
        showFlash(`✓ Copied ${item.branch}`)
      },
    })
  }

  if (item.kind === "pr" && item.branch) {
    actions.push({
      label: "Switch here",
      hint: "s",
      group: "switch",
      icon: "\uEBCB",
      run: () => {
        // Through runHere's ITERM_CMD, never into the AppleScript source: the
        // branch is the PR author's to name, and it used to be spliced in
        // between double quotes. See lib/shell.ts.
        let cmd: string
        try {
          cmd = switchCmd(item.branch!)
        } catch {
          showFlash("✗ Not a branch name this can switch to")
          return
        }
        runHere(cmd)
        process.exit(0)
      },
    })
  }

  if (item.kind === "issue") {
    // "Open in", not "Open project in": the row already names the repo in the
    // title above, and the verb is the switch to its checkout.
    actions.push({
      label: "Open in new tab",
      hint: "j",
      group: "switch",
      icon: "\uEAE4",
      run: () => {
        showFlash(`⋯ Opening ${item.repo}…`)
        void jumpToRepo(item.repo, "", login)
          .then(() => showFlash(`↗ Opened ${item.repo} in new tab`))
          .catch(() => showFlash("✗ Jump failed"))
      },
    })
    actions.push({
      label: "Open in new pane",
      hint: "p",
      group: "switch",
      icon: "\uEB56",
      run: () => {
        showFlash(`⋯ Opening pane for ${item.repo}…`)
        void jumpToRepoPane(item.repo, "", login)
          .then(() => showFlash(`↗ Opened ${item.repo} in new pane`))
          .catch(() => showFlash("✗ Pane failed"))
      },
    })
    actions.push({
      label: "Close issue",
      hint: "",
      group: "close",
      icon: "\uF41D",
      run: () => {},
      subActions: [
        {
          label: `Close #${item.number}`,
          hint: "",
          group: "confirm",
          run: () =>
            removeAhead({
              action: "close",
              request: () =>
                quietly`gh issue close ${item.number} --repo ${item.repo}`,
              taking: `✓ Closed #${item.number}`,
              refused: () => `✗ Close failed — restoring #${item.number}`,
              settles: true,
            }),
        },
        { label: "Cancel", hint: "", group: "confirm", run: () => {} },
      ],
    })
  }

  if (item.kind === "pr") {
    actions.push({
      label: "Switch in new tab",
      hint: "j",
      group: "switch",
      icon: "\uEAE4",
      run: () => {
        showFlash(`⋯ Jumping to ${item.repo}…`)
        void jumpToRepo(item.repo, item.branch ?? "", login)
          .then(() => showFlash(`↗ Opened ${item.repo} in new tab`))
          .catch(() => showFlash("✗ Jump failed"))
      },
    })
    actions.push({
      label: "Switch in new pane",
      hint: "p",
      group: "switch",
      icon: "\uEB56",
      run: () => {
        showFlash(`⋯ Opening pane for ${item.repo}…`)
        void jumpToRepoPane(item.repo, item.branch ?? "", login)
          .then(() => showFlash(`↗ Opened ${item.repo} in new pane`))
          .catch(() => showFlash("✗ Pane failed"))
      },
    })
    if (jiraBase && jiraKeyRe) {
      // Top-level only, as before. Under a three-level board this branch runs
      // for orphan PRs — the ones with no ticket above them — since any PR
      // hanging off a ticket now reaches its key through the parent row.
      const jiraKey =
        depthOf(item) === 0 ? item.title.match(jiraKeyRe)?.[0] : null
      if (jiraKey) {
        actions.push({
          label: `Open ${jiraKey} in Jira`,
          hint: "t",
          group: "open",
          run: () => openInJira(jiraBase, jiraKey, showFlash),
        })
      }
    }

    // Held back and appended after the item extensions, so the destructive
    // pair is always the last thing in the menu — Land and Submit came after
    // "Close PR" until 2026-10-05, which put the one verb you cannot take back
    // between the reader and the one they came for. The group sort below keeps
    // that promise structurally now; the hold-back stays so `buildActions`
    // already returns display order.
    closing.push({
      label: "Close PR",
      hint: "",
      group: "close",
      icon: "\uF4DC",
      run: () => {},
      subActions: [
        {
          label: `Close #${item.number}`,
          hint: "",
          group: "confirm",
          run: () =>
            removeAhead({
              action: "close",
              request: () =>
                quietly`gh pr close ${item.number} --repo ${item.repo}`,
              taking: `✓ Closed #${item.number}`,
              refused: () => `✗ Close failed — restoring #${item.number}`,
              settles: true,
            }),
        },
        { label: "Cancel", hint: "", group: "confirm", run: () => {} },
      ],
    })

    if (item.branch) {
      closing.push({
        // "and", not "+": the row is a sentence like every other, and the key
        // column carries the hint — symbols are not shortcuts here.
        label: "Close PR and delete branch",
        hint: "",
        group: "close",
        icon: "\uF48E",
        run: () => {},
        subActions: [
          {
            label: `Close #${item.number} and delete ${item.branch}`,
            hint: "",
            group: "confirm",
            // The patch covers the close and nothing else. A branch that will
            // not delete leaves a PR that IS closed, so reporting "Couldn't
            // close #412" and offering `w` would restore a row the server no
            // longer has; the branch gets its own flash instead.
            run: () =>
              removeAhead({
                action: "close",
                request: async () => {
                  await quietly`gh pr close ${item.number} --repo ${item.repo}`
                  void quietly`gh api -X DELETE ${`repos/${item.repo}/git/refs/heads/${item.branch}`}`.catch(
                    () =>
                      showFlash(
                        `✗ Closed #${item.number}, but couldn't delete ${item.branch}`,
                      ),
                  )
                },
                taking: `✓ Closed #${item.number} and deleted ${item.branch}`,
                refused: () => `✗ Close + delete failed — restoring`,
              }),
          },
          { label: "Cancel", hint: "", group: "confirm", run: () => {} },
        ],
      })
    }
  }

  // Item-scoped extensions, grouped by what they do rather than appended last:
  // an "act" verb (Submit) stands with the row's own acts up top, an "open"
  // verb (Open ticket) with the opens, and anything unmarked ("other", the
  // default — Mute) with the quiet verbs at the end. Reached only on GitHub
  // rows — a Jira row returns from its own branch above, and listing "Delegate
  // to an agent" there would offer an action whose only possible outcome is
  // bouncing straight back.
  //
  // The row's label is the extension's `hint` capitalised ("submit" →
  // "Submit"), falling back to the full `title`; the `?` legend keeps the
  // title either way. The key column carries `key`.
  const extensionLabel = (e: InboxExtension): string =>
    e.hint ? e.hint.charAt(0).toUpperCase() + e.hint.slice(1) : e.title
  const extensionGroup = (e: InboxExtension): Action["group"] =>
    e.menuGroup === "act" ? "act" : e.menuGroup === "open" ? "open" : "quiet"
  //
  // `appliesTo` drops a verb from rows it cannot act on (Approve on your own
  // PR); an extension that declares none is listed everywhere, as before.
  for (const e of itemExtensions(ext?.extensions)) {
    if (e.appliesTo && !e.appliesTo(item, login)) continue
    actions.push({
      label: extensionLabel(e),
      hint: e.key,
      group: extensionGroup(e),
      icon: e.icon,
      run: () =>
        ext?.onOpenExt?.(e.id, {
          item,
          login,
          onRemove: (row) => onRemove?.(row as GHItem),
          showFlash,
        }),
    })
  }

  actions.push(...closing)

  // Display order already: Act, Open, Switch, Copy, Quiet, Close. The menu
  // sorts defensively as well (a host may append rows of its own, as the drill
  // does with Delegate), so this is the order pinned, not a hope.
  return byGroup(actions)
}

// The browse rows an overlay hides, each with its blank line under it: the tab
// strip draws a label row and its active rule, the filter bar one row.
const TAB_STRIP_ROWS = 3
const FILTER_BAR_ROWS = 2

const agoText = (ms: number): string => {
  const d = (Date.now() - ms) / 1000
  if (d < 60) return "just now"
  if (d < 3600) return `${Math.floor(d / 60)}m ago`
  if (d < 86400) return `${Math.floor(d / 3600)}h ago`
  return `${Math.floor(d / 86400)}d ago`
}

/** "board" → "🚀 Board". The glyph is shared; the word is the host's. */
const brandOf = (title: string): string =>
  `🚀 ${title[0].toUpperCase()}${title.slice(1)}`

/**
 * The header of a narrow terminal: `Cockpit · 11 items` and, at the right edge,
 * how fresh that is. The login and the dashed rule go; a host's scope, or the
 * open item inside a drill, is drawn after the count when it fits whole and in
 * its place when it does not, since the tab's own pill still counts.
 *
 * One thing at the right, the one that asks for something: news waiting for
 * `r`, then a budget running out, then a fetch in flight, then the age.
 */
const NarrowInboxHeader = ({
  brand,
  count,
  scope,
  status,
  statusColor,
  loading,
  tight,
  cols,
}: {
  brand: string
  /** `11 items`, or nothing while there is nothing to count. */
  count: string
  scope?: string
  status: string
  statusColor?: string
  loading?: boolean
  /** The status strip follows on the next line, as the header's second half. */
  tight: boolean
  cols: number
}) => {
  const name = brand.replace(/^🚀 /, "")
  const right = truncate(status, Math.max(1, cols - name.length - 2), "head")
  const room = cols - name.length - (right ? right.length + 2 : 0)
  const said = (parts: string[]) =>
    parts
      .filter(Boolean)
      .map((part) => ` · ${part}`)
      .join("")
  const both = said([count, scope ?? ""])
  const middle =
    both.length <= room
      ? both
      : scope && room >= 11
        ? said([truncate(scope, room - 3, "head")])
        : said([count]).length <= room
          ? said([count])
          : ""
  return (
    <Box marginBottom={tight ? 0 : 1} height={1} overflow="hidden">
      <Text color={colors.accent} bold>
        {name}
      </Text>
      {loading ? (
        <>
          <Text>{"  "}</Text>
          <Spinner />
        </>
      ) : null}
      <Text dimColor>{middle}</Text>
      <Box flexGrow={1} />
      <Text color={statusColor} dimColor={!statusColor} bold={!!statusColor}>
        {right}
      </Text>
    </Box>
  )
}

const InboxHeader = ({
  sections,
  login,
  brand,
  scopeLabel,
  budgetLabel,
  budgetCritical,
  loading,
  quiet,
  refreshing,
  hasPending,
  pendingSummary,
  appliedSummary,
  fetchedAt,
  tight = false,
}: {
  sections: Section[]
  login: string
  // The name in the top-left, host-supplied. It is also measured for the rule
  // that fills the rest of the line, so it cannot be a hardcoded literal.
  brand: string
  /** The active scope, in the host's words. Absent, nothing is shown. */
  scopeLabel?: string
  /** e.g. `⚡ 4 fetches left`. Absent when there is nothing to warn about. */
  budgetLabel?: string
  /** Out of fetches rather than merely low — red instead of orange. */
  budgetCritical?: boolean
  loading?: boolean
  quiet?: boolean
  refreshing?: boolean
  hasPending?: boolean
  /** `2 new · 1 gone`, when a pending refresh is waiting. */
  pendingSummary?: string
  /** What the refresh you just applied did, held for as long as its marks are. */
  appliedSummary?: string
  fetchedAt?: number | null
  /** Narrow only: no blank line under the header, the status strip follows. */
  tight?: boolean
}) => {
  const frameCols = useFrameCols()
  const narrow = isNarrow(useWindowSize().columns)
  const total = totalCount(sections)
  // padStart, not padEnd: the count needs a stable width so the header doesn't
  // shuffle as it changes, but padding after the digits splits "47" from
  // "items". The slack belongs in front of the number, where it reads as a gap
  // between the title and the count rather than a hole inside a phrase.
  // `quiet` is not `loading`: a fetch that came back empty or failed has nothing
  // to count and nobody to attribute it to, but it is emphatically no longer
  // loading — and "0 items · @" reads as data that half-arrived.
  // Loading draws a spinner in the middle of these five columns, never words.
  const countSeg = loading
    ? "     "
    : quiet
      ? "  "
      : `  ${String(total).padStart(3)} item${total !== 1 ? "s" : ""}  ·  `
  const userSeg = loading || quiet ? "" : `@${login}  `

  // Shown ONLY when the budget is worth acting on. A points counter on a healthy
  // account is noise in a header already carrying four things, and noise is what
  // gets skimmed past on the one day it matters.
  //
  // Priced in FETCHES, because that is the unit that runs out. "1,847 points"
  // has to be divided before it means anything; "16 fetches left" is already the
  // answer. And never dimmed: this is the figure you would otherwise run a
  // command to get.
  const budgetSeg = budgetLabel ? budgetLabel + "  " : ""

  // Refresh status: pending (actionable) wins, then in-flight, then freshness.
  // Naming the change is the whole argument for keeping the apply manual: the
  // gate is only worth its keypress if it tells you what you would be applying.
  //
  // `appliedSummary` is the same sentence one beat later: what the refresh you
  // just applied actually did, held for as long as the marks are. It lives here
  // rather than on the rows because this segment is the one place on screen where
  // a changing width costs nothing — the dashed filler after it absorbs the
  // difference, and nothing is aligned to its right. A row cannot say the same:
  // its trailing word sits inside a width budget, so a row that gained one shed
  // its repo name or its age to pay for it, and reflowed while being read.
  const [statusText, statusColor] = hasPending
    ? [`● ${pendingSummary || "new"} · r apply`, colors.accent]
    : refreshing
      ? ["↻ refreshing…", "cyan"]
      : appliedSummary
        ? [`◉ ${appliedSummary}`, colors.accent]
        : fetchedAt
          ? [`updated ${agoText(fetchedAt)}`, undefined]
          : ["", undefined]
  const statusSeg = statusText ? statusText + "  " : ""

  if (narrow) {
    const [status, color] = hasPending
      ? [statusText, statusColor]
      : budgetLabel
        ? [budgetLabel, budgetCritical ? "#FF5F5F" : colors.accent]
        : refreshing || appliedSummary
          ? [statusText, statusColor]
          : [fetchedAt ? agoText(fetchedAt) : "", undefined]
    return (
      <NarrowInboxHeader
        brand={brand}
        count={
          loading || quiet ? "" : `${total} item${total !== 1 ? "s" : ""}`
        }
        scope={scopeLabel}
        status={status ?? ""}
        statusColor={color}
        loading={loading}
        tight={tight}
        cols={frameCols}
      />
    )
  }

  // A LABEL, not a control, and the HOST'S WORD rather than one of ours. Which
  // side you are on is settled when the command starts, so a switch here would
  // advertise a keypress that does nothing — but it still has to be on screen,
  // because every row you can see depends on it and two sides of a split look
  // alike enough that "where are my other PRs" is the question this answers.
  //
  // The package has no opinion on what the sides are called. It printed "work"
  // and "home" until 2026-08-27, which was one reader's vocabulary showing
  // through a library anyone can install.
  //
  // The scope is the one segment with no length of its own to promise: inside a
  // drill it is the open item's title, and at 80 columns that wrapped the
  // header, ran the frame a row past the terminal and made Ink clear the screen
  // on every key. It gives up its middle, so the item's number survives.
  const scopeMax =
    frameCols -
    brand.length -
    countSeg.length -
    userSeg.length -
    budgetSeg.length -
    statusSeg.length -
    4 /* its own padding */ -
    4 /* the shortest rule */
  const workLabel =
    scopeLabel && scopeMax >= 8 ? `  ${truncate(scopeLabel, scopeMax)}  ` : ""

  const fill = Math.max(
    4,
    frameCols -
      brand.length -
      countSeg.length -
      userSeg.length -
      workLabel.length -
      budgetSeg.length -
      statusSeg.length,
  )
  return (
    <Box marginBottom={1} height={1} overflow="hidden">
      <Text color={colors.accent} bold>
        {brand}
      </Text>
      {loading ? (
        <>
          <Text>{"  "}</Text>
          <Spinner />
          <Text>{"  "}</Text>
        </>
      ) : (
        <Text dimColor>{countSeg}</Text>
      )}
      {userSeg ? <Text>{userSeg}</Text> : null}
      {workLabel ? <Text dimColor>{workLabel}</Text> : null}
      {budgetLabel ? (
        <Text bold color={budgetCritical ? "#FF5F5F" : colors.accent}>
          {budgetSeg}
        </Text>
      ) : null}
      {statusText ? (
        <Text
          color={statusColor as any}
          dimColor={!statusColor}
          bold={hasPending}
        >
          {statusSeg}
        </Text>
      ) : null}
      <Text color={colors.info} dimColor>
        {"╌".repeat(fill)}
      </Text>
    </Box>
  )
}

// A standing single-line row, always the same height (one line + marginBottom)
// across loading/error/ready so the content below it never jumps.
export type CiStatusState =
  { kind: "loading" } | { kind: "error" } | { kind: "ready"; status: CiStatus }

// The strip's poll state, the same three-way shape as the CI line's: out for
// the first answer, or ready with what the host said — `null` being a real
// answer ("nothing configured"), never a failed one, since a failed poll keeps
// the last strip up rather than blanking the row.
export type StripStatusState =
  { kind: "loading" } | { kind: "ready"; strip: StatusStrip | null }

/**
 * What the strip SAYS, ignoring when it said it. Every field the strip draws
 * is in it — the cause word and the shared note included — or a cause moving
 * from `slow` to `errors` would bail out of the repaint and leave the old
 * word on screen.
 */
export const stripSignature = (strip: StatusStrip | null): string =>
  strip === null
    ? "∅"
    : [
        strip.note ?? "",
        ...strip.items.map(
          (i) =>
            `${i.key}=${i.state}:${i.cause ?? ""}${i.alarm ? ":build" : ""}`,
        ),
      ].join(",")

export const toCiStatusState = (status: CiStatus | null): CiStatusState =>
  status ? { kind: "ready", status } : { kind: "error" }

// Same *meaningful* CI state? Compared on the build identity (job + number +
// result + building), deliberately ignoring `age`/`url` — age drifts every
// poll, and repainting the whole screen just because "3m" ticked to "4m" is
// exactly the flicker we're avoiding. Used to skip no-op setState on each poll.
export const sameCiStatusState = (
  a: CiStatusState,
  b: CiStatusState,
): boolean => {
  if (a.kind !== b.kind) return false
  if (a.kind !== "ready" || b.kind !== "ready") return true
  return (
    a.status.job === b.status.job &&
    a.status.buildNumber === b.status.buildNumber &&
    a.status.result === b.status.result &&
    a.status.building === b.status.building
  )
}

export const jenkinsResultDisplay = (
  result: string,
  building: boolean,
): [string, string] => {
  if (building) return ["*", "yellow"]
  if (result === "SUCCESS") return ["✓", "green"]
  if (result === "FAILURE" || result === "ABORTED") return ["✗", "red"]
  if (result === "UNSTABLE") return ["±", "yellow"]
  return ["·", "#888888"]
}

// ─── Explain ──────────────────────────────────────────────────────────────────

// A row's state rendered as sentences, derived entirely from data already
// fetched — no model, no second request. Every clause names the glyph it is
// explaining, so reading one teaches the vocabulary rather than replacing it.

export const CiStatusLine = ({
  state,
  job,
}: {
  state: CiStatusState
  job?: string
}) => {
  const name = job ?? "ci"
  if (state.kind === "loading")
    return (
      <Box marginBottom={1} height={1} overflow="hidden">
        <Text dimColor>{`  ${name}  `}</Text>
        <Spinner />
      </Box>
    )

  // "no build / not configured" rather than "unavailable": this state is a null
  // from the fetcher, which means Jenkins has no credentials or the job has no
  // builds — never a permissions failure. A failed request keeps the last-known
  // status instead, so "unavailable" read as "you lost access" and sent a real
  // debugging session down the wrong path.
  if (state.kind === "error")
    return (
      <Box marginBottom={1} height={1} overflow="hidden">
        <Text color={colors.error} bold>
          {"  ✗ "}
        </Text>
        <Text dimColor>{`${name}  no build / not configured`}</Text>
      </Box>
    )

  const { status } = state
  const [, color] = jenkinsResultDisplay(status.result, status.building)
  const label = status.building ? "BUILDING" : status.result
  return (
    <Box marginBottom={1} height={1} overflow="hidden">
      <Text dimColor>{"  "}</Text>
      <Text color={color as any} bold>
        {"● "}
      </Text>
      <Text bold>{status.job}</Text>
      <Text dimColor>{"  " + label}</Text>
      <Text color={colors.accent}>{"  #" + status.buildNumber}</Text>
      {status.age ? <Text dimColor>{"  " + status.age}</Text> : null}
    </Box>
  )
}

// Selected, the fence undims and its repo name goes bold; unselected it is
// byte-identical to what it has always drawn. Two reasons it is not the chevron
// alone. Every other row puts full-brightness CONTENT beside the cursor, so a
// dim fence with a bright gutter reads as a stray glyph parked in a margin
// rather than as the selected row. And dim is this list's own "you may skip
// this" — leaving it on the one row that currently matters points away from the
// answer. Luminance and weight, not hue: kud is colourblind, and orange already
// means "act on this" here, so spending it on "the cursor is here" would devalue
// it where it is load-bearing.
//
// The cursor takes the two leading spaces the fence already reserved, so nothing
// shifts — that gutter is the same cell every item row draws its ❯ in.
/**
 * How wide a fence is drawn, whatever the repo is called and however wide the
 * terminal is.
 *
 * The NUMBER is arbitrary. The SHARING of it is not, and that is the whole of
 * why this is a constant rather than a literal: because every fence on a tab
 * ends on the same column, four rules four rows apart form a repeated vertical
 * edge down the list — and that regularity is what makes a rule stopping short
 * of its rows read as chosen rather than cut off. A truncation is ragged and
 * arbitrary; this is neither.
 *
 * So it survives the obvious objection, which is that it stops well short of
 * every row above and below it — on a busy tab the shortest row is ~30 columns
 * longer than the fence, and nothing is aligned to its right edge. True, and
 * beside the point: the fence's relationship is to the other fences.
 *
 * Full width was considered and declined, twice. The list body's own vocabulary
 * is that a rule is scaled to its label — the tab underline is exactly its
 * label's width — and full-width-solid is not spare: the app header already
 * uses a full-width rule, in the lighter `╌`. A solid one here would be the
 * heaviest horizontal in the frame, sitting UNDER the header it out-weighed.
 * And on a tab holding a single repo it stops reading as a list at all: one
 * full-width rule two lines below the frame border, at the same width and
 * weight, is a table's header separator.
 *
 * Growing it only while selected is worse than either — a rule that changes
 * length as the cursor passes is motion in a list. Padding it to the widest row
 * in its group is worse still, and quietly: every fence would end on a
 * different column, so the one property doing the work disappears, and the
 * length would then depend on data that changes under a refresh.
 *
 * The `Math.max(4, …)` floor is the one case that breaks the alignment: a repo
 * name past ~42 characters overshoots. Rendered, that reads as "this name is
 * long" rather than as broken, which is graceful enough to leave.
 */
const FENCE_COLS = 46

const RepoHeaderRow = ({
  repo: fullName,
  gap,
  active,
  cols,
  selectionBg,
}: {
  repo: string
  gap: boolean
  active: boolean
  /**
   * The row's drawn width, capped like the PR rows' — see `rowCols`. Without it
   * the Box stretches to the list's full width while a PR band ends at
   * `ROW_MAX_COLS`, so on a wide window the two bands end on different columns.
   * The fence itself is unchanged: only the wash runs wider.
   */
  cols: number
  /** The selection wash, resolved by the row — see `selectionBackground`. */
  selectionBg?: string
}) => {
  // On a narrow terminal the fence itself is wider than the row. It stops at the
  // row, and a name too long for what is left gives up its owner first: the
  // repository is the half that tells two groups apart.
  const fence = Math.min(FENCE_COLS, cols - 2)
  const nameMax = fence - 8 /* `── `, a space and the shortest rule */
  const repo =
    cols >= FENCE_COLS + 2 || fullName.length <= nameMax
      ? fullName
      : truncate(fullName.split("/").pop() ?? fullName, nameMax, "head")
  const label = `── ${repo} `
  const fill = Math.max(4, fence - label.length)
  const rule = "─".repeat(fill)
  // marginTop stays a margin, not padding: the gap row is unpainted either way,
  // and padding would carry the wash into it.
  return (
    <Box marginTop={gap ? 1 : 0} width={cols} backgroundColor={selectionBg}>
      <Text color={colors.info}>{active ? "❯ " : "  "}</Text>
      <Text dimColor={!active}>{"── "}</Text>
      {/* The repo name is the answer to "what am I looking at"; the rules either
          side of it are furniture. They were the same tier, so the one word on
          this line that carries anything was painted as skippable. `secondary`
          — the middle neutral, no new token — while the `──` runs stay in the
          furniture tier. An active header keeps bold and its own colour and is
          untouched. */}
      <Text
        dimColor={false}
        color={active ? undefined : colors.secondary}
        bold={active}
      >
        {repo}
      </Text>
      <Text dimColor={!active}>{" " + rule}</Text>
    </Box>
  )
}

// A merged PR gets a moment before it goes. Without it the row simply vanishes
// on the next refresh, so the one action in this UI that ends a piece of work is
// also the only one with no acknowledgement at all.
//
// MERGED is a word, not a colour: kud is colourblind, and purple here only
// reinforces what the label already says — the same rule healthDisplay follows
// for every other state in this list.
// 2.4s, which is four full turns of the 600ms sparkle, so it always comes to
// rest on ✦ rather than mid-turn. It shipped at 3000, drifted to 5000, was
// restored to 3000, and was then re-chosen at 2400 (kud/ink-ui#4): the flash has
// already said "merged", so the fifth turn was the row standing in the way of the
// next one. Whole turns is the rule; the count is not sacred, but a partial turn is.
export const MERGED_HOLD_MS = 2400
export const MERGED_FRAME_MS = 150
const MERGED_FRAMES = ["✦", "✧", "✶", "✧"]
const MERGED_COLOUR = "#A371F7"

// How long a refreshed row stays flagged, counted from the moment its own tab
// is first opened. Longer than the merge sparkle, which celebrates something
// you did yourself a second ago and already knew about; this is reporting work
// that happened in another window while you were reading something else, so it
// has to survive being noticed rather than just seen.
export const TRANSIT_HOLD_MS = 7000
/**
 * How many ticks of the shared frame counter one ROW transit frame lasts.
 *
 * The merge sparkle is a celebration of something you did a second ago, and
 * 150ms a frame is what makes it read as a sparkle. A transit mark is the
 * opposite errand — it reports work done in another window and it stands for 7s,
 * so it takes a divisor: something blinking six times a second beside text you
 * are trying to read is not a marker, it is an interruption.
 *
 * That argument is about INLINE motion, and the divisor was applied to the tab
 * marker as well on the strength of it. The tab marker does not sit beside text:
 * it lives in the peripheral bar, where vision is motion-sensitive and
 * text-blind, which is the whole reason the pulse is up there at all. Nothing is
 * being read next to it, so there is nothing for it to interrupt, and it now
 * takes the ticker undivided. The split was made by ANIMATION when the thing
 * that actually differs is WHERE ON THE SCREEN it lands.
 *
 * The divisor is 1: the row ramps run at the ticker's own rate, the same as the
 * tab pulse and the merge sparkle. It went 3 → 2 → 1 over one afternoon, and the
 * middle step is the one worth understanding, because the argument that had kept
 * it above 1 died rather than being overruled.
 *
 * At 450ms and then 300ms these ramps LOOPED for the length of the hold, and a
 * sawtooth on a loop snaps ◉→· at the end of every cycle. The faster it comes
 * round, the more that snap reads as a blink — the exact discontinuity TAB_PULSE
 * was given six out-and-back frames to avoid, and the reason MERGED_FRAMES
 * survives 150ms is that ✦✧✶✧ has no snap in it. So the divisor was not really
 * protecting against SPEED. It was protecting against REPETITION at speed.
 *
 * `rampFrame` plays each ramp once and holds it, so there is no second cycle and
 * no snap to arrive at all. A departure now dissolves ◉◎○· over 600ms and rests
 * on `·` — one gesture, finished, at the tempo everything else on this screen
 * already moves at. The interruption argument at the top still stands and is
 * simply not engaged: it is about sustained motion beside text you are reading,
 * and nothing here sustains.
 *
 * That is also why this is not a floor to keep pushing. There is nowhere left to
 * go — 1 is the ticker itself — and anything faster means shortening the ramp,
 * which costs a frame of the dissolve rather than time.
 *
 * A divisor rather than a second interval, deliberately: one ticker means these
 * cannot drift, which is the whole reason there was one to begin with — and it
 * is what keeps the ramps phase-locked to the sparkle now they share its rate.
 */
const TRANSIT_FRAME_TICKS = 1
/**
 * One row-ramp frame in milliseconds, for anything counting off wall time.
 *
 * Exported so specs read the real number rather than restating the divisor. A
 * test carrying its own `MERGED_FRAME_MS * 2` passes against the arithmetic it
 * wrote down instead of the arithmetic that ships, and goes on passing after the
 * divisor moves — which is a spec that has quietly stopped watching.
 */
export const TRANSIT_FRAME_MS = MERGED_FRAME_MS * TRANSIT_FRAME_TICKS

/**
 * Which frame of a row ramp to draw: once through, then hold on the last.
 *
 * Off WALL TIME rather than off the shared counter, because each row starts its
 * own ramp at its own moment — a departure when you pressed the key, a refresh
 * mark when you arrived on its tab. The shared counter can only say how long the
 * ticker has been running, which is a fact about the session and not about this
 * row, and dividing it gives every row on screen the same phase whatever time it
 * actually entered transit.
 *
 * `Math.min` rather than `%` is the whole of the one-shot. A modulo restarts the
 * sawtooth, and a departure that dissolves, snaps back and dissolves again never
 * arrives anywhere — see TRANSIT_OUT_FRAMES.
 *
 * No origin falls back to the looping counter, which is what a row whose start
 * nobody recorded has always done. Kept deliberately rather than defaulted to
 * zero: `now - 0` is a clamp to the last frame, so a missing origin would render
 * as an already-finished animation instead of an obviously unanimated one.
 */
export const rampFrame = (
  len: number,
  loopFrame: number,
  transitAt?: number,
  now = Date.now(),
): number =>
  transitAt == null
    ? loopFrame % len
    : Math.max(
        0,
        Math.min(len - 1, Math.floor((now - transitAt) / TRANSIT_FRAME_MS)),
      )

/**
 * How long the shared ticker is allowed to run before the pulse settles.
 *
 * Every other hold in this file is bounded by a timer. The TAB pulse is not,
 * and could not be: it is gated on `markedTabs`, and a mark on a tab nobody has
 * opened deliberately never expires — that promise is the point, and it stays.
 *
 * What did not survive contact is running the TICKER for the same span. The
 * ticker used to be scoped to the rows this tab draws, so an untouched tab left
 * it stopped; moving the marker to the tab bar widened the gate to "any marked
 * tab" without anyone noticing that the gate's OTHER end had no bound at all.
 * A cockpit left open with one uncollected mark then re-rendered the whole
 * inbox 6.7 times a second, for as long as it was up.
 *
 * Measured 2026-09-06: 22 hours of that took one process to 4.15 GB, still
 * climbing 1.4 GB/min, on a host with 10 MB of RAM free and its swap full. The
 * sibling running `--here` — same binary, longer uptime, no marked tabs — sat
 * at 13 MB throughout.
 *
 * TWO CAVEATS ON THOSE FIGURES, because they read like a baseline and are not
 * one. 1.4 GB/min is a terminal-phase rate off a host whose swap was already
 * full, so GC was paging its own heap; the honest average is 3.1 MB/min. And the
 * 13 MB is `heapUsed`, not RSS — an EMPTY node process is 42 MB here, and 89 MB
 * once react and ink are merely imported. A healthy cockpit rests around 109 MB
 * RSS, which is that floor plus its board. Neither correction touches the
 * argument, which was three orders of magnitude wide; both matter to anyone
 * reaching for these numbers as a reference. Re-measured 2026-09-07.
 *
 * The window was 60s, chosen against the eye on the reasoning that a pulse
 * nobody has looked at in a minute will not be noticed by pulsing longer. True,
 * and aimed at the wrong clock: the window is armed by NEWS ARRIVING, and the
 * eye it exists to catch arrives later and separately. A minute spent breathing
 * into an empty room is a minute of full-inbox re-render bought for nobody, and
 * what the reader then finds is a mark that has already settled — which reads as
 * a feature someone removed. See PULSE_IDLE_MS for the other half.
 *
 * 12s is what a window is worth once it starts when somebody is there. It is
 * also, and this is now LOAD-BEARING, longer than TRANSIT_HOLD_MS: the settle
 * used to sit eight times clear of the longest row hold, so it could never land
 * mid-animation, and shortening it spends that margin down to 1.7x. Anything at
 * or under TRANSIT_HOLD_MS would truncate row animations with nothing in the
 * code to say so.
 */
export const PULSE_SETTLE_MS = 12_000
const PULSE_MAX_FRAMES = Math.ceil(PULSE_SETTLE_MS / MERGED_FRAME_MS)

/**
 * How long the keyboard must be quiet before the next keypress counts as
 * somebody ARRIVING rather than somebody working.
 *
 * The pulse exists to be seen. Arming it only on news means the one event it
 * cannot afford to miss — the reader coming back to the window — buys nothing,
 * so this arms a fresh window on the first keypress after a quiet stretch, and
 * on a tab change, where the reader is demonstrably scanning the bar.
 *
 * NOT on every keystroke, which is the shape that would put the original leak
 * straight back: someone heads-down in one tab with an old uncollected mark
 * would re-arm continuously and restore sustained 6.7fps for a whole working
 * session. Presence is the gate; the ARRIVAL of presence is the trigger.
 *
 * PULSE_IDLE_MS : PULSE_SETTLE_MS is the worst-case duty cycle, and that is the
 * number this constant is really choosing. Someone tapping a key just past the
 * threshold forever buys a fresh window every time — 12/60 is a fifth of the old
 * cost sustained, where a 30s threshold would be two fifths.
 */
export const PULSE_IDLE_MS = 60_000

/**
 * Where the pulse comes to rest — TAB_PULSE's widest glyph, never wherever the
 * ticker happened to stop.
 *
 * Settling on an arbitrary frame is how this fix would quietly undo the feature
 * it is protecting: five of TAB_PULSE's six frames are smaller than `◉`, and one
 * of them is a bare `·` that reads as no marker at all. The mark has to stay
 * legible after it stops moving, because staying is the whole promise.
 *
 * Read through a `settled` flag rather than written INTO `sparkFrame`, which is
 * the counter the row ramps also read (`transitFrame`). Writing it there was
 * safe only by accident, on the old 60s window's eight-fold clearance over
 * TRANSIT_HOLD_MS: nothing could still be animating that late. At 12s, and armed
 * by a keypress that can land anywhere, the settle would otherwise snap a row
 * mid-dissolve. Same glyph, no shared mutable state.
 */
export const PULSE_SETTLED_FRAME = 3

// One shared empty map, so clearing the marks compares equal to already-clear
// and React skips the repaint instead of redrawing the list to change nothing.
const NO_TRANSIENTS: Map<string, Transient> = new Map()
// The same trick for the per-tab hold clocks, which clear on the same beat.
const NO_HOLDS: Map<string, number> = new Map()
// Dissolving and coalescing, so the direction of travel is in the SHAPE. Read
// them as one animation played forwards and backwards: a row on its way out
// thins to a dot, a row arriving fills in from one.
//
// Played ONCE and then held, never looped — see `rampAt`. These are sawtooths,
// and the snap back to the first frame is the whole reason TAB_PULSE was given
// six out-and-back frames instead. On a loop a departure never arrives anywhere:
// it dissolves, restarts, dissolves again, and that is what "the animation feels
// too slow" usually turns out to mean — not the tempo, the lack of an ending.
// Held on its last frame it says one thing, once. A departure resting on `·` is
// the row admitting it has gone, which is the reading that was wrong for the tab
// mark (see PULSE_SETTLED_FRAME) and is exactly right here.
// Dimmed in the transit cell while a patched row waits on its request. An
// open circle because nothing has happened yet — the ramps fill and empty, and
// this is the frame before either.
const PENDING_GLYPH = "\u25CC"

/**
 * How long the failure line stands in the footer before it steps aside for
 * the key hints. Longer than a flash, because it is the one message here that
 * asks for a keypress; the failed row itself stays put whatever this says.
 */
export const FAILURE_NOTICE_MS = 8000

/**
 * A row's activity as the shell holds it: what the verb said, which verb said
 * it, and when — the prompt's key guard counts from `since`, a notice expires
 * from it, and the nudge plays from `nudgedAt`.
 */
export type LiveActivity = RowActivity & {
  extId: string
  since: number
  nudgedAt?: number
}

// A success notice stands as long as a flash does (and LEAVING_HOLD_MS), so a row's "submitted" and
// the footer saying the same thing leave together. An error notice is a reason
// to read, and stands for FAILURE_NOTICE_MS.
export const SUCCESS_NOTICE_MS = 1500
// The prompt ignores keys this long after it appears, so a key pressed while
// the dry run was still going cannot land on a confirm nobody read.
export const PROMPT_GUARD_MS = 400
// Its own clock rather than the shared ticker, which settles after
// PULSE_SETTLE_MS: a land that polls checks runs for minutes, and a spinner
// that stops at twelve seconds reads as a hang.
export const ACTIVITY_FRAME_MS = 80
const ACTIVITY_SPIN = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]
// The nudge: three frames of the glyph cell blinking a cross, the refusal's
// whole vocabulary when there is no panel to explain it in.
export const NUDGE_FRAME_MS = 60
const NUDGE_FRAMES = 3

const isNotice = (a: RowActivity) => !a.glyph && !a.prompt
export const isRunning = (a: RowActivity) => a.glyph === "spin"
export const noticeHoldOf = (a: RowActivity): number =>
  a.trailing?.tone === "error" ? FAILURE_NOTICE_MS : SUCCESS_NOTICE_MS
const nudging = (a: LiveActivity, now: number) =>
  a.nudgedAt != null && now - a.nudgedAt < NUDGE_FRAME_MS * NUDGE_FRAMES

/** The glyph cell for a row with an activity, or undefined to leave it be. */
export const activityIconOf = (
  a: LiveActivity,
  frame: number,
  now = Date.now(),
): { glyph: string; color: string } | undefined => {
  if (nudging(a, now)) {
    const at = Math.floor((now - (a.nudgedAt ?? now)) / NUDGE_FRAME_MS)
    return { glyph: at % 2 === 0 ? "✗" : " ", color: colors.error }
  }
  if (a.glyph === "spin")
    return {
      glyph: ACTIVITY_SPIN[frame % ACTIVITY_SPIN.length] as string,
      color: colors.accent,
    }
  if (a.glyph === "failed") return { glyph: "✗", color: colors.error }
  if (a.prompt) return { glyph: "›", color: colors.accent }
  if (a.trailing?.tone === "success")
    return { glyph: "✓", color: colors.success }
  if (a.trailing?.tone === "error") return { glyph: "!", color: colors.error }
  return undefined
}

const TONE_COLOUR = {
  muted: colors.muted,
  error: colors.error,
  success: colors.success,
} as const

/** The words an activity puts in the row's trailing column. */
export const activityWordsOf = (
  a: RowActivity,
  typed = "",
): RowAnnouncement | undefined => {
  if (a.prompt) {
    const { text, word } = a.prompt
    const ask =
      word.length > 1
        ? `type ${word} ↵${typed ? ` ${typed}` : ""}`
        : `${word} to confirm`
    return { label: `${text} · ${ask}`, color: colors.accent }
  }
  if (a.trailing)
    return { label: a.trailing.text, color: TONE_COLOUR[a.trailing.tone] }
  return undefined
}

// A run in flight anywhere is worth one more `q` before leaving: quitting
// mid-land can merge a pull request and leave its ticket where it was.
export const QUIT_CONFIRM_MS = 3000

const TRANSIT_OUT_FRAMES = ["◉", "◎", "○", "·"]
const TRANSIT_IN_FRAMES = ["·", "○", "◎", "◉"]
// Reinforcement only. NEW / GONE / UPDATED below are the actual signal, for the
// same reason MERGED is a word: kud is colourblind, and a marker that lives only
// in the hue is a marker he does not have.
//
// The word is drawn as a `Pill` rather than as coloured text, and the fill is
// what the colour is FOR: a marker that has to survive being noticed cannot be
// the same shape as the dim age and author cells it sits beside, or it reads as
// one more column of trailing metadata. It stays a word inside the fill, so
// nothing above changes — a reader who cannot separate green from grey still has
// GONE, and `NO_COLOR` degrades the pill to `[GONE]` rather than to nothing.
const TRANSIT_COLOUR: Record<Transient, string> = {
  in: "#3FB950",
  out: "#8B949E",
  changed: colors.accent,
  // A move is neither an arrival nor a departure, so it takes the colour of the
  // third thing that can happen to a row you already had: it changed. Both ends
  // of one move wear the same colour and the same word, which is what lets you
  // recognise the row you just watched leave when you land on the tab it went to.
  "moved-in": colors.accent,
  "moved-out": colors.accent,
}
// Lower case, like every other pill on the row. The capitals were doing a job
// back when these were bare coloured words competing with a line of dim metadata
// for attention — a fill does that job now, and once it does, shouting on top of
// it is just shouting. `epic` and `merged` sitting on the same row in the same
// register is the point: they are the same KIND of thing, a word about the row
// rather than another of its attributes.
const TRANSIT_LABEL: Record<Transient, string> = {
  in: "new",
  out: "gone",
  changed: "updated",
  // Never `gone`. The row is still on the board, one tab over, and telling you it
  // has gone is the marker lying about work you still own — which was the whole
  // failure: an epic moving tab said nothing at all and simply vanished.
  "moved-in": "moved",
  "moved-out": "moved",
}
// Both directions of travel, so a mark can say which end of a move it is. A
// departure thins to a dot wherever it is going; an arrival fills in from one.
const isDeparture = (t: Transient) => t === "out" || t === "moved-out"
const isArrival = (t: Transient) => t === "in" || t === "moved-in"
// A row you banished yourself — closed, or dropped your review request from —
// leaves wearing the same GONE the refresh puts on a row that left between two
// fetches. It used to vanish on the keypress, which is the one departure in this
// UI with no acknowledgement at all: the flash says "✓ Closed #412" while the
// row it names is already off screen, so there is nothing left to check it
// against. Merging had exactly this fixed once; closing is the same gap.
//
// Shorter than either other hold. The merge sparkle celebrates, and the refresh
// mark has to survive being NOTICED — it is reporting work that happened in
// another window. This one only has to be seen: you pressed the key a second ago
// and are looking at the row.
//
// 1.5s: the 600ms dissolve plus 900ms resting on `·` with GONE beside it — and
// the same length as the flash that names it, so the row and its "✓ Closed #412"
// leave together and the one can still be checked against the other.
export const LEAVING_HOLD_MS = 1500
// A tab still holding marks wears a dot. Presence, not hue — Tabs dims every
// inactive label to the same grey, so a coloured marker would be no marker at
// all on exactly the tabs this exists to point at.
export const TAB_MARK = "●"

/**
 * The tab marker's cell, ALWAYS two columns wide, on every tab, whether or not
 * anything is marked.
 *
 * It used to collapse to nothing when the board was quiet, which moved the whole
 * bar sideways twice per refresh — out when news landed, back when the last tab
 * settled. Two columns permanently is the cheaper trade by a distance: a tab bar
 * that shifts is a bar you have to re-find, and it shifts at exactly the moment
 * you are trying to read it.
 *
 * This is the same rule the row's glyph cell has always followed, applied one
 * level up. The trailing WORD on a row never got it, which is why a row gaining a
 * marker used to reflow — see the transit marks, which now live here instead.
 */
export const tabMarker = (
  marked: Set<string>,
  id: string,
  frame = 0,
): string =>
  marked.has(id) ? `${TAB_PULSE[frame % TAB_PULSE.length] as string} ` : "  "

// The dot breathing rather than sitting still. A tab you are NOT looking at is
// the whole problem — a marker on a row inside it cannot be seen at all — and
// motion is the one channel that carries across the screen without costing a
// column or leaning on a hue.
//
// Six frames, out and back, at the ticker's own 150ms: a 900ms breath. It was
// four frames on a sawtooth at 450ms, and the SHAPE is what made the tempo
// unfixable rather than the rate. ◉ snapping back to · is a discontinuity, and a
// discontinuity read at speed is a blink — a marker blinking once a second is a
// smoke alarm. Out and back has no snap, so every step is one ring's change in
// the same direction and the dot swells instead of flashing. That is what makes
// 150ms survivable here when it would not be on a sawtooth.
//
// Deliberately NOT the row ramps' shape any more. TRANSIT_OUT_FRAMES and
// TRANSIT_IN_FRAMES keep their sawtooth because their direction of travel IS the
// information — a row that dissolved and filled back in would be claiming it left
// and returned. The two shapes differ now because they say different things,
// which is a better vocabulary than the one where they matched.
const TAB_PULSE = ["·", "○", "◎", "◉", "◎", "○"]

/** @deprecated Fold the marker into `Tabs`' own `marker` field instead. */
export const tabLabel = (
  label: string,
  marked: Set<string>,
  id: string,
): string =>
  marked.size === 0 ? label : `${marked.has(id) ? TAB_MARK : " "} ${label}`

// A row hanging off the one above it. `show-more` counts: it sits inside the
// group and closes it, so the last VISIBLE PR above it is a tee, not a corner.
const ItemRow = ({
  item,
  active,
  selected = false,
  gap,
  login,
  merged,
  transient: refreshMark,
  leaving,
  pending,
  transitAt,
  prefix = "",
  opensBranch = false,
  opensBands = false,
  sparkFrame = 0,
  cols,
  markerCols = 0,
  uniformLabels = [],
  columns,
  shed,
  numberCols,
  focus,
  typeGutter = false,
  activity,
  activityFrame = 0,
  promptTyped = "",
  narrow = false,
  parent,
}: {
  item: AnyItem
  active: boolean
  /**
   * Whether this row is part of the multi-select. Handed down by the list,
   * which holds the set; the row only draws the answer. Never a colour alone — the dot rides in the gutter, where a
   * piped frame and a colourblind reader see it too.
   */
  selected?: boolean
  gap?: boolean
  login?: string
  /** The section's `#n` cell width — see `numberColumnsOf`. */
  numberCols?: number
  /**
   * Labels carried by EVERY label-bearing row in this section, measured once by
   * the list. Suppressed here for the same reason `impliedLabels` suppresses a
   * repo's conventional ones — a label on every row classifies nothing — but on
   * the section axis, which catches uniformity that comes from the query rather
   * than from a repo convention. Defaulted so a host that does not measure it
   * keeps exactly the behaviour it had.
   */
  uniformLabels?: readonly string[]
  /** The section's trailing column widths — see `trailingColumnsOf`. */
  columns?: TrailingColumns
  /** Trailing columns the section gave up — see `sectionShedOf`. */
  shed?: TrailingShed
  /**
   * Width of the task rows' marker cell in THIS list — the widest `marker`
   * any of them carries, measured once by the list so every row draws the
   * same cell or none. See `TaskRow.marker`.
   */
  markerCols?: number
  /**
   * Columns available to this row, which is NOT always the frame width: a rail
   * beside the list takes its share, and a budget that does not know the rail is
   * there overflows by exactly the rail. Required rather than defaulted — the
   * only number this row may not guess is the width it is drawn on, and every
   * caller (the list, which knows both the frame and the rail) states it.
   */
  cols: number
  /**
   * This row's tree glyphs, already assembled — see `treePrefix`. Empty for a
   * top-level row.
   *
   * A row cannot work this out about itself: it is a fact about the rows BELOW
   * it (is a sibling still to come?) and about its ANCESTORS (does a stem still
   * need to run past this level?), so the list supplies it. Every child drew
   * `└─` before this was computed at all, which made a ticket with three PRs
   * draw three closing corners and no tree.
   */
  prefix?: string
  /** A child row hangs directly below this one: its stem joins here (`┬`). */
  opensBranch?: boolean
  /** A header with deeper headers under it: a side, drawn as a section rule. */
  opensBands?: boolean
  /** Just merged from this cockpit: sparkle in place, then the row is dropped. */
  merged?: boolean
  /** What the refresh just did to this row, for the length of the hold. */
  transient?: Transient
  /** You just closed it, or removed yourself from it: on its way out. */
  leaving?: boolean
  /** Patched ahead of the server, which has not answered yet. */
  pending?: boolean
  /**
   * When THIS row's transit began, so its ramp can play once from there.
   *
   * Absent falls back to the shared counter's looping behaviour, which is right
   * for a row whose origin nobody recorded and wrong for every row that has one:
   * the ramps are a sawtooth, and a sawtooth on a loop restarts rather than
   * arrives. See the one-shot note on TRANSIT_OUT_FRAMES.
   */
  transitAt?: number
  sparkFrame?: number
  /**
   * The focus slot's current answer, for the gutter mark. `undefined` draws no
   * gutter at all — no focus feature, byte-identical rows. Anything else
   * reserves the two columns on every url-bearing row: the mark on the row `g`
   * would land on, blanks elsewhere. Headers carry none. The show-more and
   * show-less rows carry the blank cell: they name no url, but they close a
   * tree whose stem runs after the gutter.
   */
  focus?: FocusSlot | null
  /**
   * Whether this list reserves the type gutter: every row draws the cell,
   * filled on a task row with a `pill` and blank elsewhere, so the tree and
   * the key or `#n` columns line up across both kinds. See `TYPE_GUTTER_COLS`.
   */
  typeGutter?: boolean
  /** A verb running on this row — see `RowActivity`. PR rows only. */
  activity?: LiveActivity
  /** The activity clock's frame, for the spinner. */
  activityFrame?: number
  /** What has been typed into this row's prompt so far. */
  promptTyped?: string
  /** The terminal is under `NARROW_COLS` — see `narrow-rows.tsx`. */
  narrow?: boolean
  /** Narrow only: the task this row hangs under, whose title it need not repeat. */
  parent?: NarrowParent
}) => {
  // One vocabulary, because the row is saying the same thing either way: it is
  // leaving. Who caused it is the flash's business — the row's is that it will
  // not be here in a moment. Folded in here rather than at each of the six
  // places `transient` is read, so a later branch cannot handle one and forget
  // the other.
  // Read once for the row rather than at each of the four pill sites — a hook,
  // so it cannot sit inside the `repo-header` branch below.
  const backdropped = useBackdropped()
  // The selection wash, resolved once and worn by every branch below — the PR
  // row takes it as a prop because it lives across the module boundary.
  const selBg = rowBackground(active, selected, backdropped)
  const transient: Transient | undefined = leaving ? "out" : refreshMark
  // Slower than the merge sparkle, off the same counter — see TRANSIT_FRAME_TICKS.
  const transitFrame = Math.floor(sparkFrame / TRANSIT_FRAME_TICKS)
  // Where this row is along its ramp. Once, then hold — a goodbye is a one-shot,
  // and looping one is what makes it read as unresolved rather than as slow.
  // Clamped rather than modulo'd, so it comes to rest on the last frame: `·` for
  // a departure, which is the row saying it has gone, and `◉` for an arrival.
  const rampAt = (len: number) => rampFrame(len, transitFrame, transitAt)
  // The one distinction the fold above deliberately loses, and the one place it
  // matters: whether YOU caused this.
  //
  // A row leaving because you closed it still says GONE on the row, exactly as a
  // merged one says MERGED — you pressed a key a second ago, you are looking at
  // the row, and the acknowledgement is the whole point of holding it on screen
  // instead of vanishing it. A row marked by a REFRESH says nothing here: that
  // news is about work done in another window, it arrives on rows you are not
  // watching, and its word cost columns the row had to take from its own title.
  // The header carries that wording now, and the tab pulses to say where.
  const farewellLabel = leaving ? TRANSIT_LABEL.out : ""
  if (item.kind === "repo-header")
    return (
      <RepoHeaderRow
        repo={item.repo}
        gap={gap ?? false}
        active={active}
        cols={cols}
        selectionBg={selBg}
      />
    )

  // A band header is a selectable row like a fence, so it wears the same cursor
  // in the same column: a fixed two-column cell, so standing on it shifts
  // nothing sideways and leaving it draws byte-identical output to before.
  // Under two levels the header says which level it is by its shape, since the
  // labels alone cannot: a side is a section rule — bold label, then a rule to
  // the fence column, so it ends where every repo fence ends — and a band inside
  // it steps in and takes `›`, the lighter of the two chevrons. A depth-0 header
  // with no bands beneath it is a band like any other and keeps its `»`, so a
  // one-level tab draws exactly what it always did.
  if (item.kind === "subgroup-header" && depthOf(item) > 0)
    return (
      <Box marginTop={gap ? 1 : 0} width={cols} backgroundColor={selBg}>
        <Text color={colors.info}>{selectionGutter(active, selected)}</Text>
        <Text>{"  ".repeat(depthOf(item))}</Text>
        <Text color={colors.accent} bold>
          {"› "}
        </Text>
        <Text bold>{item.label}</Text>
      </Box>
    )

  if (item.kind === "subgroup-header" && opensBands)
    return (
      <Box marginTop={gap ? 1 : 0} width={cols} backgroundColor={selBg}>
        <Text color={colors.info}>{selectionGutter(active, selected)}</Text>
        <Text bold>{item.label}</Text>
        <Text dimColor={!active}>
          {" " +
            "─".repeat(
              Math.max(
                4,
                Math.min(FENCE_COLS, cols - 2) - item.label.length - 1,
              ),
            )}
        </Text>
      </Box>
    )

  // A folded side (`layoutSides`' `fold`) is named once, above its bands: a
  // header with `side` and no label, drawn as the word alone in a muted tonal
  // block, secondary ink, no chevron. It is the coarser grouping, so it reads
  // as a label on the stretch below rather than as one more band. Plain muted
  // text was tried first (2026-11-02) and sat at the fences' lightness, where
  // it read as furniture; the fill makes it a thing, and the word, not the hue,
  // says which. It rode on every band as a prefix for an afternoon, which said
  // the side once per band; once is enough.
  if (item.kind === "subgroup-header" && item.side && !item.label)
    return (
      <Box marginTop={gap ? 1 : 0} width={cols} backgroundColor={selBg}>
        <Text color={colors.info}>{selectionGutter(active, selected)}</Text>
        <Text backgroundColor={tonalColors.muted.fill} color={colors.secondary}>
          {` ${item.side} `}
        </Text>
      </Box>
    )

  // Narrow, the chevron and the cursor share the gutter, so a band's words start
  // on the column its keys start on. The cursor replaces the chevron while it
  // stands there; the bold label is still what makes the line a header.
  if (item.kind === "subgroup-header" && narrow)
    return (
      <Box marginTop={gap ? 1 : 0} width={cols} backgroundColor={selBg}>
        {active || selected ? (
          <Text color={colors.info}>{selectionGutter(active, selected)}</Text>
        ) : (
          <Text color={colors.accent} bold>
            {"» "}
          </Text>
        )}
        <Text bold>{truncate(item.label, cols - 2, "head")}</Text>
      </Box>
    )

  if (item.kind === "subgroup-header")
    return (
      <Box marginTop={gap ? 1 : 0} width={cols} backgroundColor={selBg}>
        <Text color={colors.info}>{selectionGutter(active, selected)}</Text>
        <Text color={colors.accent} bold>
          {"» "}
        </Text>
        <Text bold>{item.label}</Text>
      </Box>
    )

  if (item.kind === "show-more")
    return (
      <Box width={cols} backgroundColor={selBg}>
        <Text color={colors.info}>{selectionGutter(active, selected)}</Text>
        {/* Blank, never a mark: the tail names no url. But the stem it closes
            runs after the focus gutter on every row above it, so skipping the
            cell drew the corner two columns left of that stem (2026-10-29). */}
        {focus !== undefined ? <Text>{"  "}</Text> : null}
        {typeGutter ? <Text>{typeGutterBlank}</Text> : null}
        {/* The computed run, not a bare corner. A collapsed group under a
            non-last story still needs its ancestor stem, or its column breaks
            while every visible sibling keeps theirs. */}
        <Text dimColor>{prefix}</Text>
        <Text dimColor>{active ? "↵ " : "  "}</Text>
        <Text dimColor>{`+${item.hidden.length} more`}</Text>
      </Box>
    )

  if (item.kind === "show-less")
    return (
      <Box width={cols} backgroundColor={selBg}>
        <Text color={colors.info}>{selectionGutter(active, selected)}</Text>
        {focus !== undefined ? <Text>{"  "}</Text> : null}
        {typeGutter ? <Text>{typeGutterBlank}</Text> : null}
        <Text dimColor>{prefix}</Text>
        <Text dimColor>{active ? "↵ " : "  "}</Text>
        <Text dimColor>show less</Text>
      </Box>
    )

  // `changed` is deliberately absent: the row changed, it did not arrive and it
  // is not leaving, so its title reads exactly as it did before. The glyph is
  // what says something happened.
  const motion: RowMotion | undefined =
    transient === "out"
      ? "withdrawn"
      : transient && isDeparture(transient)
        ? "departing"
        : transient && isArrival(transient)
          ? "arriving"
          : undefined

  if (item.kind === "task") {
    const note = item.note ?? ""
    const warning = item.warning ?? ""
    const stage = item.stage
      ? item.stage.icon
        ? `${item.stage.icon} ${item.stage.label}`
        : item.stage.label
      : ""
    // Same refresh vocabulary the GitHub row has always had, which this branch
    // returned before ever reaching: a row arriving coalesces, a row leaving
    // dissolves, and either way it says which in words. Without it a refresh on
    // a task-only surface (`life`) repainted silently — the list changed and
    // nothing on screen admitted it.
    //
    // The glyph gets a fixed cell of its own, present even when empty, for the
    // reason the GitHub row puts it in the health cell: every key and title on
    // screen is aligned off this column, so a marker that appears and vanishes
    // would shift the very row being watched.
    // Pending outranks the ramp. The ramp says where the row went; `◌` says
    // the server has not yet agreed it went anywhere, which is the one thing
    // the reader cannot otherwise tell from a row that simply moved.
    const transitIcon = pending
      ? PENDING_GLYPH
      : !transient
        ? " "
        : isDeparture(transient)
          ? (TRANSIT_OUT_FRAMES[rampAt(TRANSIT_OUT_FRAMES.length)] as string)
          : isArrival(transient)
            ? (TRANSIT_IN_FRAMES[rampAt(TRANSIT_IN_FRAMES.length)] as string)
            : "\u25C9"
    if (narrow)
      return (
        <NarrowTaskRow
          item={item}
          cols={cols}
          active={active}
          selected={selected}
          selectionBg={selBg}
          gap={gap}
          prefix={prefix}
          transit={
            pending
              ? { glyph: transitIcon }
              : transient
                ? { glyph: transitIcon, color: TRANSIT_COLOUR[transient] }
                : undefined
          }
          motion={motion}
          farewell={
            farewellLabel
              ? { label: farewellLabel, color: TRANSIT_COLOUR.out }
              : undefined
          }
        />
      )
    // The prefix term is new here and easy to miss: a task row had no indent
    // to price until stories became tasks hanging under an epic, so this
    // budget never carried one and a depth-1 story overflowed by exactly its
    // three columns. The pill terms are the same trap one release later: priced
    // by their labels alone they overflow by exactly the two caps each, which
    // the frame answers by scrolling the whole panel rather than clipping the
    // row.
    //
    // Floored at 1, never at a legible minimum. A floor above what is left is a
    // row wider than its container, and Ink answers that by compressing every
    // flexible child in it rather than clipping — the key, the title and the pill
    // all shrink together and wrap into a column of fragments, taking the frame's
    // whole layout with them. A one-character title is a bad row; a row that folds
    // the frame is a bad screen. The GitHub row gives up its trailing context
    // instead, having context worth giving up; this one has only a note.
    // Width is still charged for a suppressed pill. A row that reflowed as the
    // overlay opened would move under the panel that just appeared over it.
    //
    // The fixed ten covers the cursor gutter, the transit cell, the ticket key's
    // two-column trail and the row's margins. It used to be twelve: the ticket
    // row once charged an opener cell ("┬ ") between the tree run and the
    // transit cell, and when it went — so a child ticket's key could share one
    // identity column with its PR siblings' `#n` — the two columns went back
    // to the title, priced nothing.
    const titleMax = Math.max(
      1,
      cols -
        item.key.length -
        note.length -
        // The type pill lives in the gutter now, priced once for the list.
        (typeGutter ? TYPE_GUTTER_COLS : 0) -
        (stage ? pillWidth(stage) + 1 : 0) -
        (warning ? warning.length + 3 : 0) -
        (farewellLabel ? pillWidth(farewellLabel) + 2 : 0) -
        prefix.length -
        (markerCols > 0 ? markerCols + 1 : 0) -
        // The focus gutter, priced only when it is drawn: two columns on every
        // url-bearing row while a focus is on screen, none at all without one.
        (focus !== undefined ? 2 : 0) -
        10,
    )
    // Resolved once for the row: the mark on the row `g` would land on, blanks
    // on every other url-bearing row while a focus is on screen, nothing at
    // all without one — see `focusCellFor`.
    const focusCell = focusCellFor(focus, item.url)
    return (
      <Box marginTop={gap ? 1 : 0} width={cols} backgroundColor={selBg}>
        <Text color={colors.info}>{selectionGutter(active, selected)}</Text>
        {/* The focus gutter sits directly after the cursor, BEFORE the tree
            run: the stem then just precedes the row's own first mark, the
            marked row is found on the same scan that reads `❯`, and the tree
            is the parent-child relationship only — the opener cell `┬ ` that
            used to draw here, announcing a branch, went with this move, which
            is why a child ticket's key now shares one identity column with
            its PR siblings' `#n` and the stem "─" reaches the child row's
            first glyph. The opener went on 2026-10-26 because it existed only
            on ticket rows, so a child ticket was pushed two columns right of
            the PR siblings it sits under. A fixed cell either way, so the
            mark never moves the title it is pointing at. */}
        {focusCell !== undefined ? (
          focusCell ? (
            <Text color={focusCell.color} bold>{`${focusCell.mark} `}</Text>
          ) : (
            <Text>{"  "}</Text>
          )
        ) : null}
        {/* The type gutter: after the lead cell, before the tree, so the type
            is read on the same scan as the cursor and the tree keeps one
            column across task and PR rows. Blank behind an overlay — `Pill`
            renders `@kud/ink-ui`'s own `Text`, which the backdrop cannot
            shade — but still drawn, so the row does not reflow under it. */}
        {typeGutter ? (
          item.pill && !backdropped ? (
            <>
              <Pill
                tone="soft"
                variant={item.pillVariant ?? "muted"}
                {...(item.pillColor ? { color: item.pillColor } : {})}
              >
                {typeGutterLabel(item.pill)}
              </Pill>
              <Text>{typeGutterPad(item.pill)}</Text>
            </>
          ) : (
            <Text>{typeGutterBlank}</Text>
          )
        ) : null}
        {/* An idle child row runs its stem through the empty transit cell up
            to the priority mark (`├─── ⌃`), so the branch visibly reaches the
            row it names, and marks with `┬` the joint where its own child drops from
            it. A top-level row its children hang from roots them with `⊙` in
            the same cell, directly above their stems. A transit glyph, when
            there is one, takes the cell back. */}
        {prefix && !pending && !transient ? (
          <Text dimColor>
            {prefix.slice(0, -1) + (opensBranch ? "─┬ " : "── ")}
          </Text>
        ) : !prefix && opensBranch && !pending && !transient ? (
          <Text dimColor>{TREE_ROOT + " "}</Text>
        ) : (
          <Text dimColor>{prefix}</Text>
        )}
        {!pending && !transient && (prefix || opensBranch) ? null : pending ? (
          <Text dimColor>{transitIcon + " "}</Text>
        ) : (
          <Text bold color={transient ? TRANSIT_COLOUR[transient] : undefined}>
            {transitIcon + " "}
          </Text>
        )}
        {/* The host's mark — a priority arrow — in its own fixed cell, never
            folded into the transit cell: transit is refresh choreography that
            is blank between refreshes, and a mark that vanished for the length
            of an arrival animation is exactly the shift the cell exists to
            prevent. Where the board draws it too: after the stem, before the
            key, so the eye learns one place. */}
        {markerCols > 0 ? (
          <Text color={item.markerColor}>
            {(item.marker ?? "").padEnd(markerCols) + " "}
          </Text>
        ) : null}
        {/* Stated in full every time, including when the same ticket heads two
            bands. Its PRs genuinely straddle them — the band reads each PR, not
            the ticket — and a dimmed key-only repeat was tried and dropped: it
            made the second band's heading harder to read for a duplication that
            was never actually confusing. */}
        {/* The key wears its own bold purple on every row — see
            `taskKeyStyle`. */}
        <Text {...taskKeyStyle()}>{item.key + "  "}</Text>
        <Text
          bold={active || (!!transient && isArrival(transient))}
          dimColor={!!transient && isDeparture(transient)}
          strikethrough={transient === "out"}
        >
          {truncate(item.summary, titleMax)}
        </Text>
        {/* The stage: chrome, so the quietest filled form — tonal, muted —
            beside the note rather than instead of it. Suppressed behind an
            overlay like every `Pill`, with its width still charged. */}
        {stage && !backdropped ? (
          <>
            <Text> </Text>
            <Pill tone="tonal" variant="muted">
              {stage}
            </Pill>
          </>
        ) : null}
        {/* Right after the stage: the stage says where the row is, the warning
            says what is wrong with it, and the note is only where it hangs.
            The strip's own warn mark and colour, so one mark means one thing
            across the cockpit; the mark bold, the words not. Plain `Text`
            rather than a `Pill`, so it is not suppressed behind an overlay —
            and a warning is not a classification, so it takes no fill. */}
        {warning ? (
          <Text color={WARNING_INK}>
            {" "}
            <Text bold>{WARNING_MARK}</Text>
            {` ${warning}`}
          </Text>
        ) : null}
        {note ? <Text dimColor>{` ${note}`}</Text> : null}
        {farewellLabel && !backdropped ? (
          <>
            <Text>{"  "}</Text>
            <Pill color={TRANSIT_COLOUR.out}>{farewellLabel}</Pill>
          </>
        ) : null}
        {/* No REFRESH word on the row, deliberately. It sat inside the width
            budget, so a row that gained one paid for it by shedding its note or
            squeezing its summary — reflowing at the exact moment you were
            reading it. The header carries the wording now, where a changing
            width costs nothing, and the tab pulses to say where. What stays here
            is free: the glyph in its reserved cell, bold for arriving, dim and
            struck through for leaving. */}
      </Box>
    )
  }

  // Everything from here is choreography — what the refresh, a merge or your own
  // close is doing to this row THIS frame. The row itself is `PrRow`, which knows
  // none of it: it is handed the conclusions (a glyph, how the title reads, what
  // the row is announcing) and lays out a PR. Keeping the two apart is what lets
  // a second surface draw the same row without inheriting a clock.
  //
  // The sparkle replaces the health glyph rather than sitting beside it: the
  // health column is one cell wide and every row's title is aligned off it, so
  // an extra glyph here would shift the title of exactly the row you are
  // watching. Health is also no longer the story — the PR is merged.
  // A leaving row dissolves and an arriving one coalesces, in the health cell,
  // for the same reason the merge sparkle does: that cell is one wide and every
  // title on screen is aligned off it, so a marker anywhere else would shift the
  // title of exactly the row being watched. `changed` deliberately KEEPS its
  // health glyph - the health is usually the thing that changed, and hiding it
  // to announce that it changed is the one substitution that costs information,
  // which is why it names the health glyph explicitly rather than passing no
  // override: it wants that glyph in the transit colour, not the health one.
  //
  // Pending takes the same cell, and outranks the ramp for the reason it does on
  // a task row: the ramp says where the row went, `◌` says the server has not
  // yet agreed it went anywhere. Muted rather than coloured, as the task row's
  // is dimmed — it is the frame before anything has happened. Only a merge
  // outranks it, and the two never meet: a merge is not taken optimistically.
  //
  // A verb's activity sits between the two: it is the newest thing the reader
  // asked for, so it outranks a patch in flight and the refresh ramps, and a
  // merge outranks it because a merge is how a landing ends.
  const activityIcon =
    !merged && activity ? activityIconOf(activity, activityFrame) : undefined
  const activityWords =
    !merged && activity ? activityWordsOf(activity, promptTyped) : undefined
  const icon = merged
    ? {
        glyph: MERGED_FRAMES[sparkFrame % MERGED_FRAMES.length] as string,
        color: MERGED_COLOUR,
      }
    : activityIcon
      ? activityIcon
      : pending
        ? { glyph: PENDING_GLYPH, color: colors.muted }
        : transient
          ? {
              glyph: isDeparture(transient)
                ? (TRANSIT_OUT_FRAMES[
                    rampAt(TRANSIT_OUT_FRAMES.length)
                  ] as string)
                : isArrival(transient)
                  ? (TRANSIT_IN_FRAMES[
                      rampAt(TRANSIT_IN_FRAMES.length)
                    ] as string)
                  : displayFor(item.health).glyph,
              color: TRANSIT_COLOUR[transient],
            }
          : undefined
  // Never both: a row merged from here is already being announced, and stacking
  // GONE onto MERGED would report one departure twice. Both are built anyway
  // rather than one being chosen, because the budget on the other side charges
  // for what it is given, and a list that relies on the invariant above is one
  // edit away from being wrong about its own widths.
  //
  // Only these two. The refresh wording moved to the header, where a changing
  // width costs nothing — on the row it cost columns the row did not have, so a
  // row that gained one paid for it by squeezing the very title you were reading.
  const announcements: RowAnnouncement[] = [
    ...(merged ? [{ label: "merged", color: MERGED_COLOUR }] : []),
    ...(activityWords ? [activityWords] : []),
    ...(farewellLabel
      ? [{ label: farewellLabel, color: TRANSIT_COLOUR.out }]
      : []),
  ]

  if (narrow)
    return (
      <NarrowPrRow
        item={item}
        cols={cols}
        active={active}
        selected={selected}
        selectionBg={selBg}
        login={login}
        prefix={prefix}
        parent={parent}
        numberCols={numberCols}
        icon={icon}
        motion={motion}
        announcements={announcements}
      />
    )

  return (
    <PrRow
      item={item}
      active={active}
      selected={selected}
      login={login}
      cols={cols}
      selectionBg={selBg}
      prefix={prefix}
      uniformLabels={uniformLabels}
      columns={columns}
      shed={shed}
      numberCols={numberCols}
      icon={icon}
      motion={motion}
      announcements={announcements}
      focusCell={focusCellFor(focus, "url" in item ? item.url : undefined)}
      typeGutter={typeGutter}
    />
  )
}

// The menu's whole state machine: cursor movement, descent into a confirm
// sub-menu, and dismissal. Shared by the inbox and the PR drill — a second
// hand-rolled copy would drift the first time one grew a case the other lacked.
// handleKey reports whether it consumed the key, so a host can bail out of its
// own keymap while the menu is up.
//
// Rows arrive grouped (`Action.group`) and are laid out in group order — Act,
// Open, Switch, Copy, Quiet, Close — with one blank row between groups. The
// sort is stable, so rows the builder already ordered (and rows a host appends
// ad hoc, like the drill's Delegate pair) keep their relative order inside a
// group, and ungrouped rows (Jira transitions) never move at all.
const GROUP_RANK: Record<ActionGroup, number> = {
  act: 0,
  open: 1,
  switch: 2,
  copy: 3,
  quiet: 4,
  close: 5,
  confirm: 6,
}

const groupRank = (action: Action): number =>
  action.group === undefined ? 7 : GROUP_RANK[action.group]

export const menuRowsOf = (actions: Action[]): MenuRow[] => {
  const sorted = byGroup(actions)
  const rows: MenuRow[] = []
  sorted.forEach((action, i) => {
    if (i > 0 && sorted[i - 1]!.group !== action.group) rows.push({ gap: true })
    rows.push(action)
  })
  return rows
}

// Display order for a top-level menu: grouped Act → Open → Switch → Copy →
// Quiet → Close, stable within a group so the builder's own order (and the
// relative order of anything a host appends) survives. `menuRowsOf` is this
// plus the blank rows; `useActionMenu.open` applies that again defensively.
export const byGroup = (actions: Action[]): Action[] =>
  [...actions].sort((a, b) => groupRank(a) - groupRank(b))

// A sub-menu of close confirmations, whose cursor starts on the safe row
// rather than on the destructive one. Every other sub-menu (Jira transitions
// and their resolutions) starts at the top, as it always has.
const isConfirmRows = (rows: MenuRow[]): boolean =>
  rows.length > 0 &&
  rows.every((row) => isMenuGap(row) || row.group === "confirm")

/**
 * What tone a menu row wears: `"error"` for the close rows (top-level and
 * confirm alike, never `Cancel`), nothing for everything else. The menu's one
 * meaningful colour, and the only one — every other distinction on the menu
 * is glyph, word or weight, never hue alone.
 */
export const menuTone = (row: Action): "error" | undefined =>
  row.group === "close" || (row.group === "confirm" && row.label !== "Cancel")
    ? "error"
    : undefined

export const useActionMenu = () => {
  const [actions, setActions] = useState<MenuRow[] | null>(null)
  const [cursor, setCursor] = useState(0)

  const open = (next: Action[]) => {
    if (next.length === 0) return
    setCursor(0)
    setActions(menuRowsOf(next))
  }

  const handleKey = (key: {
    upArrow?: boolean
    downArrow?: boolean
    return?: boolean
    escape?: boolean
  }): boolean => {
    if (!actions) return false
    // The cursor never stands on a gap: steps land on the next live row, and a
    // run of gaps at the edge holds position rather than wrapping.
    //
    // The edges hold too. Stepping off either end used to read `actions[-1]` or
    // `actions[length]` and throw inside the state updater, which took the
    // whole inbox down on an ↑ at the top row or a ↓ at the bottom one.
    const live = (n: number) =>
      n >= 0 && n < actions.length && !isMenuGap(actions[n]!)
    if (key.upArrow)
      setCursor((c) => {
        let n = c - 1
        while (n > 0 && isMenuGap(actions[n]!)) n -= 1
        return live(n) ? n : c
      })
    if (key.downArrow)
      setCursor((c) => {
        let n = c + 1
        while (n < actions.length - 1 && isMenuGap(actions[n]!)) n += 1
        return live(n) ? n : c
      })
    if (key.return) {
      const row = actions[cursor]
      if (!row || isMenuGap(row)) return true
      if (row.subActions) {
        const rows = menuRowsOf(row.subActions)
        setCursor(isConfirmRows(rows) ? rows.length - 1 : 0)
        setActions(rows)
      } else {
        setActions(null)
        row.run()
      }
    }
    if (key.escape) setActions(null)
    return true
  }

  return { actions, cursor, open, close: () => setActions(null), handleKey }
}

const TITLE_SLACK = 1

/**
 * The menu grows to fit the row's title on one line, then stops at
 * MENU_MAX_WIDTH; it never goes below 40 nor past `cols - 4`. It used to size
 * from the action rows alone, so a typical menu sat at the 40-column floor
 * and a ticket-prefixed PR title kept a dozen characters of itself.
 */
const MENU_MAX_WIDTH = 88
export const menuWidthFor = (
  cols: number,
  contentWidth: number,
  titleWidth: number,
): number =>
  Math.min(
    Math.max(contentWidth + 4, titleWidth + 4, 40),
    MENU_MAX_WIDTH,
    Math.max(20, cols - 4),
  )

export const ActionMenu = ({
  item,
  actions,
  cursor,
  cols,
}: {
  item: AnyItem
  actions: MenuRow[]
  cursor: number
  /**
   * Content columns the menu may take. The width is fixed from the longest
   * row and the title — see `menuWidthFor` — so it never
   * resizes as the cursor moves. A host beside a rail passes what the list
   * has; everywhere else the frame's own width is the right answer, read live
   * rather than from the load-time sample — see `useFrameCols`.
   */
  cols?: number
}) => {
  const frameCols = useFrameCols()
  // Nerd glyphs are PUA codepoints: two cells wide in the terminal, invisible
  // anywhere else. The column exists only when some row brings an icon AND the
  // host opted into nerd mode — otherwise it is dropped completely, no
  // stand-in, and the labels shift left by exactly its width.
  const showIcons =
    getIconMode() === "nerd" &&
    actions.some((row) => !isMenuGap(row) && row.icon !== undefined)
  const keyWidth = Math.max(
    0,
    ...actions.flatMap((row) =>
      isMenuGap(row) ? [] : [[...(row.hint ?? "")].length],
    ),
  )
  const contentWidth = Math.max(
    0,
    ...actions.flatMap((row) =>
      isMenuGap(row)
        ? []
        : [
            2 +
              (showIcons ? 2 : 0) +
              [...row.label].length +
              (keyWidth > 0 ? 1 + keyWidth : 0),
          ],
    ),
  )
  const confirming = isConfirmRows(actions)

  const number =
    item.kind === "pr" || item.kind === "issue" ? item.number : null
  // The number (or key) is fixed; the title gives up the tail. `truncate`
  // elides the middle, which would eat the join between two halves that both
  // matter — a title truncates at the end, with the … saying so.
  const leadNum =
    item.kind === "task" ? item.key : number !== null ? `#${number}` : ""
  const lead = leadNum ? `${leadNum} · ` : ""
  const rest = confirming
    ? `Close #${number}?`
    : item.kind === "task"
      ? item.summary
      : item.kind === "pr" || item.kind === "issue"
        ? item.title
        : ""
  // Code points, not cells: a commit-type emoji ("🐛") draws two cells but
  // counts one. TITLE_SLACK keeps that one cell spare so the title line never
  // wraps — on 2026-10-23 "#2995 · ACC-11511: 🐛 fix(command-la…" broke onto a
  // second line in a 40-column menu.
  const titleWidth = [...lead].length + [...rest].length + TITLE_SLACK

  const width = menuWidthFor(cols ?? frameCols, contentWidth, titleWidth)
  const inner = Math.max(1, width - 4)
  const restText =
    [...lead].length + [...rest].length + TITLE_SLACK <= inner
      ? rest
      : [...rest]
          .slice(0, Math.max(0, inner - [...lead].length - 1 - TITLE_SLACK))
          .join("") + "…"

  // Close rows wear the error tone, and nothing else on the menu wears any
  // tone at all: it is the only meaningful colour here. `Cancel` shares the
  // confirm group (it must, or a gap would split the pair) but keeps the
  // default colour — matched by label, the same way the builder writes it.
  //
  // Pure so it stays pinnable: the test frame carries no escape codes, so a
  // frame cannot assert a colour — see `selectionBackground` for the same rule.
  const isCloseRow = (row: Action): boolean => menuTone(row) === "error"

  // Never shrinks. Hosts draw the menu in flow under a board that already fills
  // a fixed-height Page, and Yoga took the missing rows out of the menu: on
  // 2026-10-02 its rows collapsed onto one line, an action vanished under
  // another and left stale glyphs such as `cew` behind. Shrinking is the
  // board's job, not the menu's.
  return (
    <Box
      flexDirection="column"
      flexShrink={0}
      width={width}
      borderStyle="round"
      borderColor={colors.info}
      backgroundColor={OVERLAY_BG}
      paddingX={1}
      marginTop={1}
    >
      {confirming ? (
        <Text color={colors.error} bold>
          {restText}
        </Text>
      ) : (
        <Text>
          <Text color={colors.info} bold>
            {leadNum}
          </Text>
          {leadNum ? <Text dimColor>{" · "}</Text> : null}
          <Text>{restText}</Text>
        </Text>
      )}
      <Text dimColor>{"─".repeat(inner)}</Text>
      {actions.map((row, i) =>
        isMenuGap(row) ? (
          <Text key={`gap-${i}`}> </Text>
        ) : (
          <Box key={`${i}:${row.label}`} width={inner}>
            <Box width={2} flexShrink={0}>
              <Text color={colors.info}>{i === cursor ? "❯ " : "  "}</Text>
            </Box>
            {showIcons ? (
              <Box width={2} flexShrink={0}>
                {row.icon ? (
                  <Text dimColor>{row.icon}</Text>
                ) : (
                  <Text>{"  "}</Text>
                )}
              </Box>
            ) : null}
            <Box flexGrow={1}>
              <Text
                bold={i === cursor}
                color={
                  row.tone === "error"
                    ? colors.error
                    : isCloseRow(row)
                      ? colors.error
                      : undefined
                }
                dimColor={row.tone === "dim" ? true : undefined}
              >
                {row.label}
              </Text>
            </Box>
            {keyWidth > 0 ? (
              <Box width={keyWidth} flexShrink={0} justifyContent="flex-end">
                <Text color={colors.secondary}>{row.hint ?? ""}</Text>
              </Box>
            ) : null}
          </Box>
        ),
      )}
      <Text dimColor>{"─".repeat(inner)}</Text>
      <FooterHints
        hints={[
          ["↑↓", "move"],
          ["↵", "run"],
          ["esc", "close"],
        ]}
      />
    </Box>
  )
}

// `?` legend: what the row glyphs mean, plus the full key map (including the
// context hotkeys that never fit in the footer). Two columns so it stays short
// vertically. Purely informational — any key closes it.
// The turn column's vocabulary, kept beside healthLegend so the two read as
// one system in the modal.
// One row, not two: `→` is a blank now (see the turn cell), so a legend line
// for it would teach a glyph the list never draws. The pin has never had a line
// here at all, while sitting in this very column — the legend documented ten
// health states and two arrows and said nothing about the `+` beside them.
// Labels stay at or under ~30 columns. They share the modal's Status column with
// `healthLegend`, whose longest is 26, so the widest label here sets that
// column's width — and past about 32 the three-column layout stops fitting at
// 130 and silently drops to two. `help-modal.test.ts` pins the three-column
// case; if it starts failing after an edit here, this is why.
const TURN_LEGEND: [string, string, string][] = [
  ["←", colors.accent, "They spoke last · reply owed"],
  [PIN_MARK, colors.accent, "Pinned · stays under Your move"],
]

// Tab meanings are supplied by the caller rather than hardcoded: home's tabs are
// GitHub searches, work's are Jira statuses, and a list baked in here would be
// wrong in one of the two cockpits at all times.
type LegendRow = {
  cell: string
  label: string
  color?: string
  bold?: boolean
}
type LegendColumn = { title: string; rows: LegendRow[] }

const CELL_GUTTER = 2
const COL_GAP = 3

// The gutter between a row's cell and its label is derived from the widest cell
// in that column, never hardcoded. The three columns used to spell the same
// intent as `padEnd(10)` and `padEnd(11)`, so a longer key or tab name silently
// ate its own separator.
const cellWidthOf = (col: LegendColumn) =>
  Math.max(0, ...col.rows.map((r) => r.cell.length)) + CELL_GUTTER

const widthOf = (col: LegendColumn) =>
  Math.max(
    col.title.length,
    ...col.rows.map((r) => cellWidthOf(col) + r.label.length),
  )

const groupWidth = (group: LegendColumn[]) => Math.max(0, ...group.map(widthOf))

const layoutWidth = (groups: LegendColumn[][]) =>
  groups.reduce((total, g) => total + groupWidth(g), 0) +
  COL_GAP * Math.max(0, groups.length - 1)

// Three columns of legend need ~118 terminal columns, and nothing here used to
// say so: below that Ink wrapped every row mid-word and the modal came apart —
// borders out of step, labels split across lines, each row silently two rows
// tall. Rather than truncate, fall down a ladder of layouts: three across, then
// Status and Tabs stacked beside Keys, then everything in one column. Only the
// last is tall, and only a terminal too narrow for two columns ever sees it.
const legendLayout = (
  cols: LegendColumn[],
  available: number,
): LegendColumn[][] => {
  const across = cols.map((c) => [c])
  if (layoutWidth(across) <= available) return across
  const stacked = [cols.slice(0, -1), cols.slice(-1)]
  if (layoutWidth(stacked) <= available) return stacked
  return [cols]
}

// A group is flattened to its printed lines before anything renders it, because
// the modal has to be able to show a WINDOW of itself: a terminal short enough
// clips the panel from the top (Ink overflows upward inside the frame), which
// eats the "Legend" heading and the first rows without leaving any sign it did.
// Slicing a line list is the only way to scroll a layout whose columns each
// carry their own headings — margins cannot be sliced, so the blank line
// between stacked columns becomes a line of its own here.
type LegendLine =
  | { kind: "gap" }
  | { kind: "title"; text: string }
  | { kind: "row"; row: LegendRow; cellWidth: number }

const groupLines = (group: LegendColumn[]): LegendLine[] =>
  group.flatMap((col, index) => {
    const cellWidth = cellWidthOf(col)
    const head: LegendLine[] = index === 0 ? [] : [{ kind: "gap" }]
    return [
      ...head,
      { kind: "title", text: col.title } as LegendLine,
      ...col.rows.map((row): LegendLine => ({ kind: "row", row, cellWidth })),
    ]
  })

// On a narrow terminal a label longer than its column goes on beneath itself
// rather than being cut: the legend is the one place that spells a thing out, so
// `your tickets, ready to st…` defeats it. Each continuation is a line of its
// own, so the window scrolls over it like any other.
const wrapLabels = (lines: LegendLine[], width: number): LegendLine[] =>
  lines.flatMap((line): LegendLine[] => {
    if (line.kind !== "row") return [line]
    const max = Math.max(1, width - line.cellWidth)
    const parts: string[] = [""]
    for (const word of line.row.label.split(" ")) {
      const last = parts[parts.length - 1]!
      const next = last ? `${last} ${word}` : word
      if (!last || next.length <= max) parts[parts.length - 1] = next
      else parts.push(word)
    }
    return parts.map((label, i) => ({
      ...line,
      row: { ...line.row, cell: i === 0 ? line.row.cell : "", label },
    }))
  })

// Which column heading the window has scrolled PAST, so it can be reprinted
// above the slice. Without it a scrolled legend is a wall of glyphs and letters
// with nothing left saying which column is which — shorter, and no easier to
// read, which was the whole complaint.
const scrolledPastTitle = (lines: LegendLine[], offset: number) => {
  let seen: string | null = null
  for (let i = 0; i <= offset && i < lines.length; i++) {
    const line = lines[i]!
    if (line.kind === "title") seen = i === offset ? null : line.text
  }
  return seen
}

const LegendGroup = ({
  lines,
  pinned,
  width,
  marginRight,
}: {
  lines: LegendLine[]
  // null still renders a blank row: every group has to reserve the same height
  // or the columns beside it slide out of step with each other.
  pinned?: string | null
  width: number
  marginRight: number
}) => (
  <Box flexDirection="column" width={width} marginRight={marginRight}>
    {pinned !== undefined ? (
      <Text bold dimColor>
        {pinned ?? " "}
      </Text>
    ) : null}
    {lines.map((line, index) =>
      line.kind === "gap" ? (
        <Text key={index}> </Text>
      ) : line.kind === "title" ? (
        <Text key={index} bold dimColor>
          {line.text}
        </Text>
      ) : (
        <Box key={index}>
          <Text color={line.row.color as any} bold={line.row.bold}>
            {line.row.cell.padEnd(line.cellWidth)}
          </Text>
          <Text wrap="truncate-end">{line.row.label}</Text>
        </Box>
      ),
    )}
  </Box>
)

const LEGEND_FOOTNOTE =
  "Each item lands in the FIRST tab that claims it, so counts are residuals rather than totals."

export const HelpModal = ({
  extensions,
  hasJira,
  hasFocus,
  rail,
  tabHelp,
  maxRows,
  scroll = 0,
  onScrollRange,
}: {
  // The extensions themselves, not a `hasCi` boolean. A flag could only ever say
  // "Jenkins exists", which is why a second extension went unlisted here.
  extensions?: InboxExtension[]
  hasJira?: boolean
  // A live focus target: without one `g` does nothing, and a legend is the one
  // place a reader goes to find out what they can press — so the row is
  // advertised only where it acts, the way `t` is Jira's.
  hasFocus?: boolean
  // The rail's title where the host supplies one, so `i` and `I` are listed
  // only where they act, in the rail's own words.
  rail?: string
  tabHelp?: [string, string][]
  // Rows the panel may occupy — the caller's list budget, not the terminal's
  // height, since the modal sits inside the frame with the header and tabs above
  // it. Absent (a standalone mount) it takes the terminal.
  maxRows?: number
  scroll?: number
  onScrollRange?: (maxScroll: number, bodyRows: number) => void
}) => {
  // Read live rather than through the module-level COLS, which is sampled once at
  // import and so cannot answer after a resize — the one thing this modal has to
  // get right.
  const { columns, rows } = useWindowSize()
  const narrow = isNarrow(columns)
  const available = Math.max(
    20,
    columns - (narrow ? 0 : FRAME_CHROME_COLS) - MODAL_CHROME_COLS,
  )

  const keys: [string, string][] = [
    ["↑ ↓", "navigate"],
    ["← → · tab", "switch tab"],
    // The multi-select, beside the movement it extends — a range is anchored on
    // navigation and read over it, so nothing else on the list reads as
    // naturally in the legend.
    ["⇧↑↓", "select range"],
    ["space", "select row"],
    ["↵ · d", "open / drill in · repo: checkout"],
    ["m", "actions · close"],
    ["e", "explain this row"],
    ["o", "open in browser"],
    ["O", "open tree · whole repo group"],
    ["c", "copy URL"],
    ["C", "copy tree · whole repo group"],
    ["b", "copy branch"],
    ["s", "switch to branch here"],
    ["j", "open repo in new tab"],
    ["p", "open repo in new pane"],
    ["u", "unsubscribe from this item"],
    ["x", "remove yourself as reviewer"],
    ...(hasJira
      ? ([["t", "Jira: move / open ticket"]] as [string, string][])
      : []),
    ["⌃K", "launch · open a ticket or PR by name"],
    ["/", "search · author: repo:"],
    ["f", "filter by repo"],
    ["r", "refresh"],
    ["w", "restore a change that failed"],
    ...(hasFocus
      ? ([[FOCUS_JUMP_KEY, "jump to focus"]] as [string, string][])
      : []),
    ...(rail
      ? ([
          ["i", `show / hide ${rail}`],
          ["I", `${rail} · first that wants you`],
        ] as [string, string][])
      : []),
    ...extensionLegend(extensions),
    ["?", "this help"],
    ["q", "quit"],
  ]

  const statusColumn: LegendColumn = {
    title: "Status",
    rows: [
      ...healthLegend.map(([health, label]) => ({
        cell: healthDisplay[health].glyph,
        color: healthDisplay[health].color,
        bold: true,
        label,
      })),
      ...TURN_LEGEND.map(([cell, color, label]) => ({
        cell,
        color,
        bold: true,
        label,
      })),
      {
        cell: "\u{f086}",
        color: colors.accent,
        bold: true,
        label: "Open-thread count",
      },
    ],
  }

  const cols: LegendColumn[] = [
    statusColumn,
    ...(tabHelp
      ? [
          {
            title: "Tabs",
            rows: tabHelp.map(([tab, meaning]) => ({
              cell: tab,
              color: colors.accent,
              label: meaning,
            })),
          },
        ]
      : []),
    {
      title: "Keys",
      rows: keys.map(([key, label]) => ({ cell: key, color: "cyan", label })),
    },
  ]

  const groups = legendLayout(cols, available)
  const widths = groups.map((g) => Math.min(groupWidth(g), available))
  const contentWidth = Math.min(available, layoutWidth(groups))

  // The width ladder cannot help here: every rung is exactly as tall as its
  // tallest column, and the narrow rungs are the TALLER ones. So once the height
  // runs out there is nothing left to lay out differently — the panel shows a
  // window of itself and says so, rather than being silently topped.
  const lines = groups.map((group, i) =>
    narrow
      ? wrapLabels(groupLines(group), widths[i] ?? available)
      : groupLines(group),
  )
  const totalRows = Math.max(0, ...lines.map((l) => l.length))
  const footnoteRows = tabHelp
    ? Math.ceil(LEGEND_FOOTNOTE.length / Math.max(1, contentWidth))
    : 0
  const chromeRows =
    2 /* border */ + 1 /* Legend */ + 1 /* blank */ + 1 /* esc */
  // Measured twice, because the panel spends its rows differently once it turns
  // out to be scrolling — and whether it is scrolling depends on how it spent
  // them. Roomy, it keeps the footnote; cramped, that gloss on the tab counts
  // gives up its two or three rows to the reprinted column heading, which is
  // load-bearing where the footnote is not.
  const fitWithin = (extra: number) => {
    const body = Math.max(3, (maxRows ?? rows) - chromeRows - extra)
    return { body, max: Math.max(0, totalRows - body) }
  }
  const loose = fitWithin(footnoteRows)
  const { body: bodyRows, max: maxScroll } =
    loose.max > 0 ? fitWithin(1) : loose
  const offset = Math.min(scroll, maxScroll)
  const scrollable = maxScroll > 0
  // When every group's window opens ON its own heading — the top of the legend,
  // and only there — the reprinted row IS that heading, so the slice starts past
  // it. Anywhere else the groups disagree about what sits at `offset`, and
  // skipping a line in one but not its neighbour slides the columns out of step.
  const headAligned =
    scrollable && lines.every((l) => l[offset]?.kind === "title")
  const pinnedOf = (l: LegendLine[]) => {
    const at = l[offset]
    return headAligned && at?.kind === "title"
      ? at.text
      : scrolledPastTitle(l, offset)
  }
  const bodyStart = offset + (headAligned ? 1 : 0)
  const shown = Math.min(totalRows - offset, bodyRows + (headAligned ? 1 : 0))

  // The window's bounds are reported UP rather than the keys being handled here,
  // the way RepoPicker's cursor already works: the inbox owns the one useInput
  // in this tree, and a second one inside a modal would need raw mode the moment
  // it mounted — which a test harness renders without, taking the whole panel
  // down to a blank line rather than failing where the mistake is.
  useEffect(() => {
    onScrollRange?.(maxScroll, bodyRows)
  }, [maxScroll, bodyRows])

  return (
    <Box
      flexDirection="column"
      borderStyle="round"
      borderColor={colors.info}
      backgroundColor={OVERLAY_BG}
      paddingX={1}
      width={contentWidth + MODAL_CHROME_COLS}
    >
      <Box>
        <Text color={colors.info} bold>
          Legend
        </Text>
        {scrollable ? (
          <Text dimColor>
            {`   ${offset + 1}–${offset + shown} of ${totalRows}`}
          </Text>
        ) : null}
      </Box>
      <Box marginTop={1} width={contentWidth}>
        {groups.map((group, index) => (
          <LegendGroup
            key={group[0]?.title ?? index}
            lines={lines[index]!.slice(bodyStart, bodyStart + bodyRows)}
            pinned={scrollable ? pinnedOf(lines[index]!) : undefined}
            width={widths[index]!}
            marginRight={index === groups.length - 1 ? 0 : COL_GAP}
          />
        ))}
      </Box>
      {tabHelp && !scrollable ? <Text dimColor>{LEGEND_FOOTNOTE}</Text> : null}
      <Text dimColor>
        {scrollable ? "↑↓ scroll · esc · ? close" : "esc · ? close"}
      </Text>
    </Box>
  )
}

const ExplainModal = ({ item, login }: { item: GHItem; login: string }) => {
  const frameCols = useFrameCols()
  return (
    <Box
      flexDirection="column"
      borderStyle="round"
      borderColor={colors.info}
      backgroundColor={OVERLAY_BG}
      paddingX={1}
      width={Math.min(frameCols, 78)}
    >
      <Text color={colors.accent} bold>
        {`#${item.number} · ${item.repo}`}
      </Text>
      <Text>{item.title}</Text>
      {explainItem(item, login).map((section) => (
        <Box key={section.heading} flexDirection="column" marginTop={1}>
          <Text bold dimColor>
            {section.heading}
          </Text>
          {section.lines.map((line, i) => (
            <Text key={i}>{"  " + line}</Text>
          ))}
        </Box>
      ))}
      <Box marginTop={1}>
        <Text dimColor>esc · e close</Text>
      </Box>
    </Box>
  )
}

const RepoPicker = ({
  repos,
  selected,
  cursor,
}: {
  repos: string[]
  selected: Set<string>
  cursor: number
}) => {
  const { rows } = useWindowSize()
  const budget = Math.max(6, rows - 12)
  const start = Math.max(
    0,
    Math.min(cursor - Math.floor(budget / 2), repos.length - budget),
  )
  const visible = repos.slice(start, start + budget)
  return (
    <Box
      flexDirection="column"
      borderStyle="round"
      borderColor={colors.info}
      backgroundColor={OVERLAY_BG}
      paddingX={1}
      minWidth={42}
    >
      <Text color={colors.info} bold>
        {`Filter by repo  (${selected.size} on)`}
      </Text>
      <Text dimColor>{"─".repeat(36)}</Text>
      {visible.map((repo, i) => {
        const idx = start + i
        const on = selected.has(repo)
        const active = idx === cursor
        return (
          <Box key={repo}>
            <Text color={colors.info}>{active ? "❯ " : "  "}</Text>
            <Text color={on ? "green" : undefined}>{on ? "◉ " : "○ "}</Text>
            <Text bold={active}>{repo}</Text>
          </Box>
        )
      })}
      {repos.length > budget ? (
        <Text dimColor>{`  … ${repos.length} repos total`}</Text>
      ) : null}
      <Text dimColor>{"─".repeat(36)}</Text>
      <Text dimColor>space toggle · a clear all · ↵/esc done</Text>
    </Box>
  )
}

// Which extension a keypress opens, if any. Split out of the input handler so the
// empty-input guard is testable rather than incidental: Ink reports arrow keys,
// Tab and Escape with `input` as an empty string, so a matcher without the guard
// would fire any extension that declared `key: ""` on every single cursor move.
export const extensionFor = (
  input: string,
  extensions?: InboxExtension[],
): InboxExtension | undefined =>
  input ? extensions?.find((e) => e.key === input) : undefined

// Which extension is the in-tree view for a row, if any — the `drills`
// declaration answered. Item-scoped only: a global extension is by its own
// account not something you do TO a row, so it cannot be what ↵ on one opens,
// whatever it declares.
export const drillExtensionFor = (
  item: AnyItem,
  extensions?: InboxExtension[],
): InboxExtension | undefined =>
  extensions?.find(
    (e) => e.scope === "item" && (e.drills?.includes(item.kind) ?? false),
  )

// The `?` legend, derived rather than hand-written. It used to hardcode
// `["J", "jenkins"]` behind a `ciStatus`/`hasCi` flag, so honouring `key` in the
// dispatch left `a` working and undiscoverable — the mechanism was generic and
// everything that ADVERTISED it still named one domain. The footer strip no longer
// lists extensions: it is fixed-width orientation, and every extension added would
// otherwise widen it until it wrapped.
export const extensionHints = (
  extensions?: InboxExtension[],
): [string, string][] =>
  (extensions ?? []).map((e) => [e.key, e.hint ?? e.title.toLowerCase()])

export const extensionLegend = (
  extensions?: InboxExtension[],
): [string, string][] => (extensions ?? []).map((e) => [e.key, e.title])

// Extensions that belong in a row's action menu. `scope` defaults to "global", so
// an extension has to opt IN to being listed against an item — a host that has not
// thought about it does not get Jenkins offered as something to do to a PR.
export const itemExtensions = (
  extensions?: InboxExtension[],
): InboxExtension[] => (extensions ?? []).filter((e) => e.scope === "item")

const BrowseScreen = ({
  sections,
  login,
  jiraBase,
  jiraKeyRe,
  jiraSetupHint,
  jiraTransitions,
  jiraTransitionsFor,
  jiraStatusIcon,
  onRefresh,
  onActed,
  onSettled,
  refreshing,
  hasPending,
  pendingSummary,
  appliedSummary,
  fetchedAt,
  refreshError,
  hidden,
  overlayBody,
  peelRef,
  onTyping,
  onOpenPr,
  onOpenIssue,
  onOpenExt,
  extensions,
  activities,
  onActivityDismiss,
  quitGuardRef,
  ciStatusState,
  ciJob,
  stripState,
  stripLabel,
  focus,
  focusLabel,
  focusEmpty,
  tabHelp,
  origin,
  budget,
  skippedForBudget,
  brand,
  mergedUrls,
  leavingUrls,
  transitSince,
  onLeave,
  transients,
  onTabChange,
  sidebar,
  liveLabel,
  optimisticMove,
  optimistic,
  departing,
  pendingKeys,
  failure,
  onRestore,
}: {
  brand: string
  sections: Section[]
  login: string
  /**
   * A rail of containers standing beside the list — initiatives, epics, whatever
   * the host groups its work under. Absent draws no rail and costs no columns.
   *
   * Deliberately not folded into `sections`: a tab answers "what state is this
   * in", and the whole reason the rail exists is that a container has no state of
   * its own to answer with.
   */
  sidebar?: Rails
  /** The host's words for a row's `live` count — see `SidePanel`. */
  liveLabel?: LiveLabel
  /** URLs of rows merged from this cockpit, still inside their hold. */
  mergedUrls?: string[]
  /** URLs of rows closed or dismissed from here, still inside their hold. */
  leavingUrls?: string[]
  /**
   * When each animating row's transit began, keyed by URL, so its ramp can play
   * once from there rather than looping off the shared counter.
   *
   * App's to own for the same reason `onLeave` is: a departure's origin is the
   * keypress, and a refresh mark's is the moment the reader arrived on the tab
   * holding it — both are events App sees and the list does not.
   */
  transitSince?: Map<string, number>
  /**
   * This row has been dismissed — closed, or you off its reviewer list. The host
   * owns what happens next, because the row has to keep being RENDERED for the
   * length of its farewell, and the sections it is rendered from are App's.
   */
  onLeave?: (item: GHItem) => void
  /** What the refresh just did to each row, for the length of the hold. */
  transients?: Map<string, Transient>
  /** Which tab is on screen, so the host can spend the hold per tab. */
  onTabChange?: (sectionId: string) => void
  origin?: OriginSplit
  /** Last known API budget, for the header warning. */
  budget?: InboxBudget | null
  /** An automatic refresh declined itself to preserve the budget. */
  skippedForBudget?: boolean
  tabHelp?: [string, string][]
  jiraBase?: string
  jiraKeyRe?: RegExp
  // How to get Jira configured, in the host's own words (`jira config`), shown
  // after "Jira not configured" in the launcher. The host owns the words because
  // it owns the config; the shell only knows that `jiraBase` is absent.
  jiraSetupHint?: string
  jiraTransitions?: JiraTransition[]
  // The live transitions for a ticket, asked lazily when its move submenu
  // opens. Present, the submenu offers only what the workflow allows (ordered
  // against `jiraTransitions` above, which keeps naming the labels); absent,
  // the static list is the whole submenu, exactly as before.
  jiraTransitionsFor?: JiraTransitionsFor
  jiraStatusIcon?: JiraStatusIcon
  onRefresh?: () => void
  /** A mutation landed: drop the cached glance now, refresh shortly. */
  onActed?: () => void
  /**
   * A mutation settled (succeeded or failed). Called exactly once per
   * invocation of the three optimistic actions: "Remove me as reviewer",
   * "Close issue" → "Close #N", and "Close PR" → "Close #N".
   *
   * On success: `{ ok: true }`. On failure: `{ ok: false; reason }` where
   * `reason` is the first line of the error message/stderr, trimmed and
   * non-empty.
   *
   * When absent, behaviour is identical — the host simply does not receive
   * the settlement signal.
   */
  onSettled?: (item: GHItem, result: SettledResult) => void
  refreshing?: boolean
  hasPending?: boolean
  pendingSummary?: string
  /** What the refresh you just applied did, held for as long as its marks are. */
  appliedSummary?: string
  fetchedAt?: number | null
  // A background revalidate that failed. Carries `at` so two identical failures
  // in a row are still two distinct values — a bare string would compare equal
  // and the flash would fire only once, reading as "it recovered".
  refreshError?: { message: string; at: number }
  // Don't act on keys: an App-level overlay (a drill-in view or an extension
  // body) is open above this screen and owns them. Rendering continues — the
  // frame, the title row and the footer stay on screen with the overlay in the
  // content area — so this gates only input, never output. The pulse re-arm
  // above the gate stays outside it for the same reason it always has: a key
  // pressed at a hidden screen is still evidence of a person at the keyboard.
  hidden?: boolean
  /**
   * The App-level overlay to show in the content area, if one is open: a
   * drill-in view or an extension body. Present, the frame/header/footer below
   * stay mounted and this takes the list's place between them; absent, the
   * browse list renders exactly as it always has.
   */
  overlayBody?: ReactNode
  /**
   * Where this screen publishes its PEEL — close the topmost layer it owns and
   * report whether there was one. The app root binds `esc` / `backspace` once
   * (`useAppKeys`) and calls through this, because Ink runs every active
   * `useInput` on every key with no order and no propagation: "who gets esc" is
   * only ever settled by there being one claimant.
   *
   * A ref rather than a callback prop so the closure stays current without
   * re-registering, and a plain function rather than a stack because the layers
   * here are a PRIORITY ORDER over this screen's own booleans, not a history of
   * what was pushed.
   */
  peelRef?: React.MutableRefObject<(() => boolean) | null>
  /** True while a text field owns the keyboard, so the root stands its keys down. */
  onTyping?: (typing: boolean) => void
  onOpenPr?: (item: GHItem) => void
  onOpenIssue?: (item: GHItem) => void
  onOpenExt?: (id: string, target?: ExtensionTarget) => void
  // Needed only to read each extension's `key`; the bodies are mounted by App,
  // not here. Without it BrowseScreen cannot dispatch on `key` at all, which is
  // what confined extensions to the hardcoded Jenkins arm.
  extensions?: InboxExtension[]
  /** Verbs running on rows, by url — drawn on the row, see `RowActivity`. */
  activities?: ReadonlyMap<string, LiveActivity>
  /** Clear a row's finished activity: `esc` on the row, the refusal read. */
  onActivityDismiss?: (url: string) => void
  /**
   * Where this screen publishes its quit guard: true means it held the quit
   * (a run is in flight and this is the first `q`), and the root stays put.
   */
  quitGuardRef?: React.MutableRefObject<(() => boolean) | null>
  // The CI line renders here, between the inbox header and the tabs. Its
  // full poll state (loading / error / ready) is passed so the row is always
  // present once wired; undefined means "no CI row at all" (home's cockpit).
  ciStatusState?: CiStatusState
  ciJob?: string
  // The status strip renders under the CI line, same contract: its poll state
  // once wired, undefined for no strip at all.
  stripState?: StripStatusState
  stripLabel?: string
  /**
   * The focus slot's current answer: what the reader should look at next.
   * `undefined` (no focus feature on this host) draws no row at all; `null`
   * draws the dim empty line; a value draws the slot. Unlike the strip it
   * arrives with the fetch rather than on its own poller, because it goes
   * stale the same way the rows do.
   */
  focus?: FocusSlot | null
  /**
   * What to call the focus row. Passing this (or `focusEmpty`) reserves the
   * row from the first paint, so it shows a spinner until the fetch lands
   * rather than appearing late and shoving the tabs down.
   */
  focusLabel?: string
  /** The empty sentence, drawn dim after the label when focus is null. */
  focusEmpty?: string
  /**
   * Take a ticket move optimistically: the host patches its rows and hands back
   * where to report the answer, or undefined to leave the move pessimistic.
   * See `TabForStatus`.
   */
  optimisticMove?: (
    task: TaskRow,
    to: { name: string; category?: string },
  ) => OptimisticHandle | undefined
  /**
   * Take any other row action optimistically — a close, dropping your review
   * request. Absent, those actions keep their pessimistic flashes and refresh.
   */
  optimistic?: (
    item: AnyItem,
    change: OptimisticChange,
  ) => OptimisticHandle | undefined
  /**
   * Rows a patch has taken out of their tab, by row key, to where they went:
   * a section id for a move, null for a remove. Read only by the counts.
   */
  departing?: ReadonlyMap<string, string | null>
  /** Rows whose patch is still waiting on its request, by row key — drawn `◌`. */
  pendingKeys?: ReadonlySet<string>
  /**
   * The failure line, and which failure it currently names — the sequence is
   * what tells a new failure from the one already dismissed.
   */
  failure?: { notice: string; seq: number }
  /** `w`: restore the newest failed patch. */
  onRestore?: () => void
}) => {
  const { rows, columns } = useWindowSize()
  const frameCols = useFrameCols()
  const narrow = isNarrow(columns)
  // Both directions are the same filter with `keep` flipped, so the host supplies
  // one predicate rather than two filters. No predicate — or no side asked for —
  // and there is no split: every section stands.
  //
  // This used to be state behind a `w` toggle. It is a launch-time value now
  // because the answer comes from the directory the command was run in, and by
  // the time the inbox is on screen that is settled: a toggle could only ever
  // disagree with the scope you actually chose.
  const applyWork = (secs: Section[]): Section[] =>
    origin ? filterByOrigin(secs, origin.show, origin.match, login) : secs
  const initialSections = applyWork(sections)

  const [localSections, setLocalSections] = useState(initialSections)
  const [tabIdx, setTabIdx] = useState(0)

  // Keyed by section id, NOT by position. filterByOrigin drops sections that end
  // up empty, so the work ⇄ home switch changes the section SET, not just its
  // contents — position n is a different tab on the other side. Index-keyed state
  // meant flipping the switch handed you another tab's saved cursor.
  const [cursors, setCursors] = useState<Record<string, number>>(() =>
    Object.fromEntries(initialSections.map((s) => [s.id, firstSelectable(s)])),
  )
  const [viewStarts, setViewStarts] = useState<Record<string, number>>({})

  const safeTabIdx = Math.min(tabIdx, Math.max(0, localSections.length - 1))
  const activeId = localSections[safeTabIdx]?.id ?? ""
  // Which tab is being read, told to whoever owns the transit hold. The tab
  // lives here — App only ever knew the whole list — so the news a refresh
  // brought could expire in a tab nobody had opened.
  useEffect(() => {
    onTabChange?.(activeId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId])
  /*
   * The multi-select: the selected rowKeys, the range anchor (a rowKey too, so
   * a refresh that reorders the list cannot move it), and the base the range
   * is unioned onto, captured when the anchor is set so a ⇧-run keeps the rows
   * space picked before it. One tab's selection only: leaving the tab clears
   * it, because a verb acting on rows the reader can no longer see is the
   * surprise this feature must never spring.
   */
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const [anchor, setAnchor] = useState<string | null>(null)
  const [base, setBase] = useState<Set<string>>(() => new Set())
  // Two callers: the peel's esc arm and the tab switch below.
  const clearSelection = () => {
    setSelected(new Set())
    setAnchor(null)
    setBase(new Set())
  }
  useEffect(() => {
    clearSelection()
  }, [activeId])
  const [flash, setFlash] = useState<string | null>(null)
  const menu = useActionMenu()
  const [repoFilter, setRepoFilter] = useState<Set<string>>(new Set())
  const [repoPicker, setRepoPicker] = useState(false)
  const [help, setHelp] = useState(false)
  // Only ever non-zero on a terminal too short for the whole legend; the modal
  // reports what it can actually show and this follows it.
  const [helpScroll, setHelpScroll] = useState(0)
  const [helpRange, setHelpRange] = useState({ max: 0, page: 1 })
  const [explain, setExplain] = useState(false)
  // The launcher (Ctrl+K). `null` is closed; a string is the query as typed,
  // held here rather than in the palette because the rows are DERIVED from it
  // — a ticket key becomes two verbs — and the derivation is this screen's.
  const [palette, setPalette] = useState<string | null>(null)
  // The search, as ink-ui's `useFilterMode`: `/` types, `↵` or `esc` keeps the
  // filter and hands the letter keys back as hotkeys, `/` again goes back into
  // the term, `⌃u` empties it, and `esc` on a kept filter clears it through
  // the peel, so two presses clear it from the field. Extracted from this
  // screen on 2026-09-30 so every @kud TUI filters the same way. Stood down under every overlay, where `/`
  // is not a search — the legend dismisses on any key, the repo picker and the
  // launcher own their own keys.
  const filter = useFilterMode({
    isActive:
      !hidden &&
      palette === null &&
      !help &&
      !explain &&
      !repoPicker &&
      menu.actions === null,
  })
  const search = filter.term
  const searchInput = filter.typing
  const filterActive = search != null || repoFilter.size > 0
  // The CI row occupies 2 rows (content + margin); reserve them out of the
  // list's height budget so the tree never grows taller than the terminal
  // (Ink clips overflow from the top, which would eat the CI line).
  const reserveCiRow = ciStatusState != null
  // The strip costs two: its one line and the margin. The strip is one row in
  // every state, so the reservation never moves. It used to cost three, when
  // the fine services had a second row to themselves under a `success` title.
  const reserveStripRow = stripState != null
  // The focus slot costs the same two rows once it is drawn — or reserved by
  // either label prop, so the row shows a spinner from the first paint rather
  // than appearing late and shoving the tab strip down. One height across all
  // three states, so the tabs never jump between them.
  const reserveFocusRow =
    focusLabel !== undefined || focusEmpty !== undefined || focus !== undefined
  const ciStatus = ciStatusState?.kind === "ready" ? ciStatusState.status : null
  const listHeight = Math.max(
    5,
    // -10 rather than -8: the extra 2 are the frame's top and bottom border
    // rows, so the tree never grows taller than the terminal inside the frame.
    // A narrow terminal has no frame to pay for, and its header and strip stand
    // on two consecutive lines.
    rows -
      10 +
      (narrow ? FRAME_BORDER_ROWS : 0) +
      (narrow && reserveStripRow ? 1 : 0) -
      (filterActive ? 2 : 0) -
      (reserveCiRow ? 2 : 0) -
      (reserveStripRow ? 2 : 0) -
      (reserveFocusRow ? 2 : 0) -
      (skippedForBudget ? 2 : 0),
  )

  // Pull in fresh data when App applies it (no longer via a loading remount).
  useEffect(() => {
    setLocalSections(applyWork(sections))
  }, [sections])

  /*
   * The cursor follows the ROW it was on, not the position it was at.
   *
   * A refetch reshapes the list — rows arrive, rows leave, a group grows — so an
   * index is a promise about a list that no longer exists. Pressing `r` while
   * standing on something would silently land you on whatever had moved into
   * that slot, which is a worse outcome than not restoring at all: nothing on
   * screen says you were moved, and the next key acts on the wrong row.
   *
   * Resolved against the PREVIOUS items rather than a key tracked alongside the
   * cursor, because the cursor is written from half a dozen places and a
   * parallel field would only give them half a dozen chances to disagree.
   */
  const prevItems = useRef<Record<string, AnyItem[]>>({})
  useEffect(() => {
    // Read into a local BEFORE the updater is queued. `setCursors` defers its
    // callback, while the assignment below runs immediately — so a closure over
    // the ref would resolve every anchor against the list that just replaced the
    // one the cursor was standing in, and restore the index unchanged.
    const before = prevItems.current
    setTabIdx((prev) => Math.min(prev, Math.max(0, localSections.length - 1)))
    setCursors((prev) =>
      Object.fromEntries(
        localSections.map((s) => {
          const wasAt = prev[s.id]
          const anchor = wasAt === undefined ? undefined : before[s.id]?.[wasAt]
          const moved = anchor
            ? s.items.findIndex((i) => rowKey(i) === rowKey(anchor))
            : -1
          // The row is still here — follow it wherever it went. Otherwise fall
          // back to holding position, which is the best available answer once
          // the thing you were looking at has genuinely gone.
          if (moved >= 0) return [s.id, moved]
          const c = Math.min(
            prev[s.id] ?? firstSelectable(s),
            s.items.length - 1,
          )
          if (c < 0) return [s.id, 0]
          // No stepping off headers here: both kinds are selectable rows — a
          // fence opens the repo, a band header copies the band — so a cursor
          // restored onto one is standing somewhere the keys understand.
          // (This stepped off subgroup-headers back when the arrows refused to
          // stand on them, and off repo-headers before that.)
          return [s.id, c]
        }),
      ),
    )
    prevItems.current = Object.fromEntries(
      localSections.map((s) => [s.id, s.items]),
    )
    setViewStarts((prev) =>
      Object.fromEntries(
        localSections.map((s) => [
          s.id,
          Math.min(prev[s.id] ?? 0, maxViewStart(s.items, listHeight)),
        ]),
      ),
    )
  }, [localSections, listHeight])

  // Handed up rather than done here: a dismissed row now stays on screen for a
  // beat wearing GONE, and this screen cannot hold it — App re-supplies
  // `sections` on every applied fetch, so a row this screen had quietly dropped
  // would reappear anyway. The fallback keeps the old instant behaviour for a
  // host that has not wired the hold, which is worse than the farewell but far
  // better than a keypress that does nothing.
  const dismissItem = (target: GHItem) =>
    onLeave
      ? onLeave(target)
      : setLocalSections((prev) => withoutItem(prev, target))

  const rawSection = localSections[safeTabIdx] ?? {
    id: "empty",
    label: "",
    items: [],
  }
  const searched =
    search != null ? filterBySearch([rawSection], search, login) : [rawSection]
  const filtered =
    repoFilter.size > 0 ? filterByRepos(searched, repoFilter, login) : searched
  const shown = filterActive
    ? { ...rawSection, items: filtered[0]?.items ?? [] }
    : rawSection
  // A row with nothing above it to hang from draws at the top level rather
  // than borrowing whatever header is nearest as a parent — see `rootOrphans`.
  // Every reader below (the window, the gaps, the corners, the cursor) sees the
  // same answer, because they all read `section`.
  const rooted = rootOrphans(shown.items)
  const section =
    rooted.items === shown.items
      ? shown
      : { ...shown, items: rooted.items as AnyItem[] }
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return
    for (const orphan of rooted.orphans)
      console.warn(
        `gh-ink: ${rowKey(orphan)} in ${shown.id} hangs at depth ${depthOf(orphan)} under nothing; drawn at the top level`,
      )
  }, [rooted.orphans.map(rowKey).join("|"), shown.id])

  // A new query puts the cursor on the first MATCH, not on index 0. Index 0 of a
  // filtered tab is the band header the matches landed under, which is not
  // itself a match, so resetting to it left no row selected at all: ↵ and
  // every row binding went nowhere until an arrow nudged the cursor onto a row.
  useEffect(() => {
    setCursors((p) => ({ ...p, [activeId]: firstSelectable(section) }))
    setViewStarts((p) => ({ ...p, [activeId]: 0 }))
  }, [search])

  /*
   * The count is derived from the drawn list at render, so a row a refresh
   * removes stops counting at once. The SET is pruned here as well, against
   * the tab's full list rather than the drawn one (a search must not drop a
   * hidden row's membership): otherwise a row that left and a later fetch
   * brought back would come back selected, which nobody asked for.
   */
  useEffect(() => {
    const live = new Set(rawSection.items.filter(isSelectable).map(rowKey))
    setSelected((prev) =>
      [...prev].every((k) => live.has(k))
        ? prev
        : new Set([...prev].filter((k) => live.has(k))),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawSection.items])

  const allRepos = reposInSections(localSections)

  // The one cursor in this file useListCursor fits: a flat list with a uniform
  // step and no memory. The main tree's cursor is one entry in a per-tab map,
  // restored by row identity across refetches — see the note on the tree's
  // handlers. vimKeys off keeps the picker's keymap byte-for-byte what it was.
  const { cursor: repoCursor, setCursor: setRepoCursor } = useListCursor(
    allRepos.length,
    { vimKeys: false, isActive: repoPicker },
  )
  const cursor = cursors[activeId] ?? 0
  // Indexes of ticket rows whose key already appeared higher up THIS tab. A
  // ticket with one PR needing you and another in review lands in both bands,
  // which is right — the band reads each PR, not the ticket. What was wrong was
  // drawing the second one identically to the first.
  //
  // Over section.items rather than the visible slice, so scrolling past the
  // first occurrence does not promote the second into a fresh-looking ticket.
  const viewStart = viewStarts[activeId] ?? 0
  const visibleCount = windowCount(section.items, viewStart, listHeight)
  const visibleItems = section.items.slice(viewStart, viewStart + visibleCount)
  // Over the whole section, not the visible window: a marker cell that came
  // and went as the list scrolled would shift every key in it.
  const markerCols = section.items.reduce(
    (w, i) =>
      i.kind === "task" ? Math.max(w, [...(i.marker ?? "")].length) : w,
    0,
  )
  // The type gutter, on every row or none, and over the whole section for the
  // same reason: a list whose task rows carry no type pays no columns for one.
  const typeGutter = section.items.some((i) => i.kind === "task" && !!i.pill)
  /*
   * Labels every row in this section carries, and which therefore classify
   * nothing — the section header repeated once per row.
   *
   * `impliedLabels` already does this, keyed on REPO, which is the right axis
   * for a repo convention (`kud/plans` puts `plan` on everything) and cannot
   * catch uniformity that comes from the QUERY. A `label:plan` view spanning
   * five repos draws `plan` on all sixty rows while only the one repo in the
   * config is exempt. Same fact, different axis, so it is computed here and
   * unioned with the repo's own inside the row.
   *
   * The cost of getting it wrong is not a wasted cell, it is a wasted TIER. The
   * row has exactly three neutrals — default for the answer, `secondary` for
   * context, `dimColor` for furniture — and the label cell spends the middle
   * one. A tone the eye meets on every single row is calibrated to and filed as
   * background, so a uniform label does not merely say nothing, it teaches the
   * reader that `secondary` means nothing, and the varied labels further down
   * the list inherit that.
   *
   * Over the whole section rather than the visible window, for the same reason
   * `markerCols` above is: a cell that appears as you scroll is worse than one
   * that is always there.
   *
   * Only when the section has more than one row — one row makes every label
   * trivially uniform, and suppressing there would hide the only classification
   * on screen.
   */
  const labelBearing = section.items.filter(
    (i): i is GHItem => i.kind === "pr" || i.kind === "issue",
  )
  const uniformLabels =
    labelBearing.length > 1
      ? (labelBearing[0]?.labels ?? []).filter((name: string) =>
          labelBearing.every((i) => (i.labels ?? []).includes(name)),
        )
      : []

  const hasMore = viewStart + visibleCount < section.items.length
  const activeItem = section.items[cursor]

  // The flash takes the footer hints' place, so every millisecond it stays is a
  // millisecond the key map is hidden. 1.5s reads a short confirmation
  // comfortably; health-panel's note uses the same number so one kind of message
  // has one tempo. The previous timer is cleared first: without that, a second
  // confirmation inside the window was wiped early by the first one's timer.
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const showFlash = (msg: string) => {
    setFlash(msg)
    if (flashTimer.current) clearTimeout(flashTimer.current)
    flashTimer.current = setTimeout(() => setFlash(null), 1500)
  }

  // The failure line takes the same slot and outranks the flash, because it
  // carries a way back the flash never does. It stays until `w`, `esc` or
  // FAILURE_NOTICE_MS — dismissed by the sequence of the failure it showed, so a
  // NEW failure, or the next one surfacing after a `w`, shows again rather
  // than inheriting the dismissal.
  const [dismissedSeq, setDismissedSeq] = useState<number | null>(null)
  const noticeUp = !!failure && dismissedSeq !== failure.seq
  useEffect(() => {
    if (!failure) return
    const seq = failure.seq
    const timer = setTimeout(() => setDismissedSeq(seq), FAILURE_NOTICE_MS)
    return () => clearTimeout(timer)
  }, [failure?.seq])

  // What the tab pills and the header total count — see `countedSections`.
  const counted = useMemo(
    () => countedSections(localSections, departing),
    [localSections, departing],
  )
  const countOf = (id: string): number => {
    const s = counted.find((c) => c.id === id)
    return s ? workCount(s) : 0
  }
  const warningOf = (id: string): number => {
    const s = counted.find((c) => c.id === id)
    return s ? warningCount(s) : 0
  }

  // Which tabs are still holding news nobody has read. The marker itself lives
  // on the row, in a tab that may not be open — so without this the hold keeps
  // its promise perfectly and nothing ever tells you to go and collect on it.
  const markedTabs = useMemo(() => {
    const out = new Set<string>()
    if (!transients?.size) return out
    for (const s of localSections)
      if (s.items.some((item) => transientOf(transients, item, s.id)))
        out.add(s.id)
    return out
  }, [localSections, transients])

  // ONE interval for every sparkling row, not one per row: the frame is shared,
  // so N timers would only produce N chances to fall out of step.
  //
  // The paragraph that stood here said the ticker was "scoped to what this tab
  // draws, not to the marks as a whole". That stopped being true the day the
  // marker moved to the tab bar and the gate widened to `markedTabs`, and it was
  // left behind saying the opposite of what the code did — which is how the
  // unbounded pulse survived review. The ticker is gated on the marks as a whole
  // and bounded by PULSE_SETTLE_MS instead; see it for what that cost.
  // Closed by default, even where a host supplies one. The rail costs
  // railWidth(frameCols) out of the list, and the list is what the cockpit is opened for —
  // a roadmap consulted now and then does not get to narrow every row all day.
  // `i` brings it in, and the footer advertises that key while it is away.
  const [railOpen, setRailOpen] = useState(false)
  // A stack with no sections is no rail: `[]` from a host is the same claim as
  // leaving it out, and must not earn a key that opens an empty column.
  const rails = railsOf(sidebar)
  const hasRail = rails.length > 0
  const railTitle = rails.map((s) => s.title.toLowerCase()).join(" · ")
  const showRail = railOpen && hasRail
  // Which half of the screen owns the arrow keys. Two regions, one at a time —
  // the alternative is a second visible cursor and no way to tell which one ↵
  // would act on.
  const [railFocus, setRailFocus] = useState(false)
  const [railCursor, setRailCursor] = useState(0)
  const railRows = railRowsOf(sidebar)
  // Focus cannot outlive what it was pointing at: a rail closed while focused,
  // or one that came back shorter, would otherwise leave the arrows driving a row
  // nobody can see.
  const railActive = showRail && railFocus && railRows.length > 0
  const railAt = Math.min(railCursor, Math.max(0, railRows.length - 1))

  /*
   * THE PEEL — close the topmost layer this screen owns, innermost first, and
   * say whether there was one. The app root owns `esc` / `backspace` and calls
   * this; nothing here binds either key.
   *
   * `searchInput` has NO ARM and that is deliberate rather than an omission: the
   * root hook is inactive while the field has focus, so esc there never reaches
   * this function and the field's own branch stays the live handler.
   *
   * The menu sits ABOVE search and the repo filter, which fixes a live ordering
   * bug — with the action menu open and a filter set, esc used to clear the
   * filter and leave the menu standing.
   *
   * Re-published on every render rather than memoised: it closes over state that
   * changes constantly, and a stale peel closes the wrong layer.
   */
  const peel = (): boolean => {
    if (palette !== null) return (setPalette(null), true)
    if (help) return (setHelp(false), true)
    if (explain) return (setExplain(false), true)
    if (repoPicker) return (setRepoPicker(false), true)
    if (railActive) return (setRailFocus(false), true)
    // `menu.handleKey` keeps its own esc arm — it is exported and PrView mounts
    // it too, so this double-closes by one idempotent state update rather than
    // buying surgery on a two-caller hook.
    if (menu.actions !== null) return (menu.close(), true)
    // Dismissing, not restoring: the row stays where the failed patch put it,
    // and `w` still restores it with the line gone.
    if (noticeUp && failure) return (setDismissedSeq(failure.seq), true)
    // A finished run on the selected row — a failure waiting to be looked at,
    // or a notice still standing — is the nearest thing to close. A running one
    // is not dismissible: the run goes on whatever the row says.
    const settledActivity =
      activeItem && "url" in activeItem
        ? activities?.get(activeItem.url)
        : undefined
    if (
      settledActivity &&
      !isRunning(settledActivity) &&
      !settledActivity.prompt &&
      activeItem &&
      "url" in activeItem
    )
      return (onActivityDismiss?.(activeItem.url), true)
    // Before the search filter: `esc` first stops selecting, then unfilters.
    // With nothing selected it peels on exactly as it did before.
    if (selected.size > 0) {
      clearSelection()
      return true
    }
    if (search != null) return (filter.clear(), true)
    if (repoFilter.size > 0) return (setRepoFilter(new Set()), true)
    return false
  }
  useEffect(() => {
    if (!peelRef) return
    peelRef.current = peel
    return () => {
      peelRef.current = null
    }
  })

  // The palette's query field owns the keyboard exactly as the search box does,
  // so the root stands `q`/`esc`/`backspace` down for both.
  // A row's confirm prompt takes the keyboard the same way, so `q` typed
  // towards a word cannot quit and `esc` reaches the prompt rather than a peel.
  // One at a time: the newest wins, and the shell cancels any older one.
  const promptEntry = useMemo(() => {
    let found: [string, LiveActivity] | undefined
    for (const entry of activities ?? [])
      if (entry[1].prompt && (!found || entry[1].since > found[1].since))
        found = entry
    return found
  }, [activities])
  const [promptTyped, setPromptTyped] = useState("")
  const promptId = promptEntry
    ? `${promptEntry[0]}@${promptEntry[1].since}`
    : ""
  useEffect(() => setPromptTyped(""), [promptId])
  useEffect(() => {
    onTyping?.(searchInput || palette !== null || !!promptEntry)
  }, [searchInput, palette, onTyping, promptEntry])

  // The activity clock: ticks only while a row spins or shakes, so an idle
  // board costs nothing — see ACTIVITY_FRAME_MS.
  const [activityFrame, setActivityFrame] = useState(0)
  const animatingActivity = [...(activities?.values() ?? [])].some(
    (a) =>
      isRunning(a) ||
      (a.nudgedAt != null &&
        Date.now() - a.nudgedAt < NUDGE_FRAME_MS * NUDGE_FRAMES),
  )
  useEffect(() => {
    if (!animatingActivity) return
    const id = setInterval(
      () => setActivityFrame((f) => f + 1),
      ACTIVITY_FRAME_MS,
    )
    return () => clearInterval(id)
  }, [animatingActivity])

  // The first `q` while a run is in flight is held and explained; a second
  // inside QUIT_CONFIRM_MS leaves anyway. Published like the peel, so the root
  // that owns `q` asks this screen rather than knowing about activities.
  const quitArmedAt = useRef(0)
  const quitGuard = (): boolean => {
    const live = [...(activities?.values() ?? [])].filter(isRunning).length
    if (live === 0) return false
    if (Date.now() - quitArmedAt.current < QUIT_CONFIRM_MS) return false
    quitArmedAt.current = Date.now()
    showFlash(
      `${live === 1 ? "A run is" : `${live} runs are`} still going · q again to quit anyway`,
    )
    return true
  }
  useEffect(() => {
    if (!quitGuardRef) return
    quitGuardRef.current = quitGuard
    return () => {
      quitGuardRef.current = null
    }
  })
  // What the LIST has, which is the frame minus whatever the rail took. Computed
  // once here and handed down: a row cannot see the rail, and a budget that does
  // not know about it overflows by exactly the rail's width.
  //
  // Narrow, the two take turns on the whole width instead: the rail is never
  // under `MIN_SIDEBAR_COLS`, which is already more than the terminal has. It is
  // drawn while it holds the arrows, and an overlay brings the list back since
  // that is what the overlay stands on.
  const railCols = narrow ? frameCols : railWidth(frameCols)
  const listCols = showRail && !narrow ? frameCols - railCols : frameCols
  /*
   * The trailing block's column widths, over EVERY section the inbox holds
   * rather than the one on screen: a column that widens as you scroll moves
   * every number under the cursor, and one measured per tab moved the titles
   * and the ages sideways on every tab switch — `#1234` in one tab and `#157`
   * in the next put them a column apart. Drops stay per section and are decided
   * here, once, so a column is gone from every row or from none — see
   * `sectionShedOf`.
   */
  const { trailingColumns, numberCols } = listColumnsOf(localSections)
  // What a PR row gets of `listCols`: all of it on a narrow frame, never more
  // than `ROW_MAX_COLS` on a wide one. The shed ladder budgets against this too,
  // so a column is given up for the line the row is actually drawn on.
  const rowCols = Math.min(listCols, ROW_MAX_COLS)
  const trailingShed = sectionShedOf(
    section.items.flatMap((item, i) =>
      item.kind === "pr" || item.kind === "issue"
        ? [{ item, prefix: treePrefix(section.items, i) }]
        : [],
    ),
    {
      login,
      cols: rowCols,
      uniformLabels,
      columns: trailingColumns,
      numberCols,
      // Presence only: every row holds the same two gutter columns while a
      // focus is on screen, so the shed ladder prices the cost once for all.
      focusGutter: focus !== undefined,
      typeGutter,
    },
  )

  const [sparkFrame, setSparkFrame] = useState(0)
  const sparkling =
    (mergedUrls?.length ?? 0) > 0 ||
    (leavingUrls?.length ?? 0) > 0 ||
    // Any MARKED TAB, not just rows on screen. The scope used to be this tab's
    // own items, which was right while the animation lived on the rows and is
    // exactly wrong now it lives on the bar: a tab you are not looking at is the
    // whole case the pulse exists for — a marker inside it cannot be seen at all
    // — and a ticker gated on the visible tab would leave that dot sitting still.
    markedTabs.size > 0 ||
    (!!transients?.size &&
      section.items.some((item) => transientOf(transients, item, section.id)))
  // What the ticker is currently pulsing ABOUT, not merely whether it should be.
  // The restart is the whole reason this is a string: `sparkling` stays true from
  // the first uncollected mark to the last, so news arriving on a second tab
  // while the first is still marked would never re-arm a settled pulse — the
  // ceiling below would have silenced the marker for everything that came after
  // it. Keyed this way, each new thing worth pulsing about buys its own minute.
  const sparkKey = sparkling
    ? [
        [...markedTabs].sort().join(","),
        mergedUrls?.length ?? 0,
        leavingUrls?.length ?? 0,
      ].join("|")
    : ""
  // The second thing that arms a window, beside news: somebody arriving. A
  // counter rather than a timestamp, because two arms inside one millisecond
  // would collide and React bails on a set-to-same-value — a timestamp can
  // silently fail to re-arm, a counter cannot.
  const [pulseArm, setPulseArm] = useState(0)
  // A ref, not state: a keypress that does NOT arm has to cost nothing, and a
  // state write would re-render on every key and defeat the whole exercise.
  const lastKeyAt = useRef(Date.now())
  // `sparkKey` kept INSIDE the token rather than replaced by it: its empty
  // string is what stops the ticker dead when nothing is marked, and keying off
  // the arm alone would lose that and pulse about nothing.
  const pulseKey = sparkKey ? `${sparkKey}#${pulseArm}` : ""
  const [pulseSettled, setPulseSettled] = useState(false)
  useEffect(() => {
    if (!pulseKey) return
    setPulseSettled(false)
    // Counted here rather than off `sparkFrame`, which is shared with the row
    // animations and does not reset between runs — reading the ceiling off a
    // counter that only ever climbs would settle the pulse instantly on the
    // second thing to happen in a long session.
    let frames = 0
    const id = setInterval(() => {
      frames += 1
      if (frames >= PULSE_MAX_FRAMES) {
        clearInterval(id)
        // The flag, never `setSparkFrame` — see PULSE_SETTLED_FRAME. Landing on
        // the shared counter would snap whatever row happened to be mid-ramp.
        setPulseSettled(true)
        return
      }
      setSparkFrame((f) => f + 1)
    }, MERGED_FRAME_MS)
    return () => clearInterval(id)
  }, [pulseKey])

  // Changing tab arms a window too: that is the moment the reader is scanning
  // the bar, which is the one place a mark on a tab they are NOT on can be seen.
  // Gated on something being marked, so walking a quiet board costs nothing.
  useEffect(() => {
    if (sparkKey) setPulseArm((n) => n + 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabIdx])

  // A failed background refresh used to be swallowed: the list kept rendering
  // from cache with no hint it had gone stale, and the only thing the user saw
  // was whatever the fetcher's child process leaked to stderr — outside the
  // frame, where nothing can lay it out. It belongs in the flash, inside the
  // border, like every other transient outcome in this UI.
  useEffect(() => {
    if (refreshError) showFlash(`✗ ${refreshError.message}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshError])

  // What an extension body is handed, built in one place so the key dispatch
  // and the ↵ drill cannot disagree about it. ExtensionTarget.item has always
  // been documented as absent on a header row, and until the fence became
  // selectable that was true for free. Now it has to be said: every extension
  // body narrows on `kind` for a pr / issue / task and none of them expect a
  // repo-header.
  const extensionTargetFor = (item: AnyItem | undefined): ExtensionTarget => ({
    item: item && !isHeader(item) ? item : undefined,
    ciJob: ciStatus?.job,
    login,
    onRemove: (row) => dismissItem(row as GHItem),
    showFlash,
  })

  const openDrillView = (item: AnyItem): boolean => {
    const open = (fn: (i: GHItem) => void, i: GHItem): boolean => {
      menu.close()
      fn(i)
      return true
    }
    // A row a verb is running on opens that verb's own view of the run, not
    // the PR: the run is what the row is saying, so it is what ↵ shows.
    const live = "url" in item ? activities?.get(item.url) : undefined
    if (live && !live.prompt && onOpenExt) {
      menu.close()
      onOpenExt(live.extId, extensionTargetFor(item))
      return true
    }
    if (item.kind === "pr" && onOpenPr) return open(onOpenPr, item)
    if (item.kind === "issue" && onOpenIssue) return open(onOpenIssue, item)
    // The generic arm: a row kind the host has claimed through an extension's
    // `drills` mounts that extension, through the same door its key would.
    // Below the two built-ins so a host cannot accidentally shadow PrView.
    const ext = drillExtensionFor(item, extensions)
    if (ext && onOpenExt) {
      menu.close()
      onOpenExt(ext.id, extensionTargetFor(item))
      return true
    }
    return false
  }

  // Whether the action menu is on screen, mirrored out of `menu.actions` so the
  // lazy move submenu's late answer can check it. A fetch that outlives its
  // menu (esc while loading) must drop its rows, not pop the menu back open.
  const menuActionsRef = useRef<MenuRow[] | null>(null)
  useEffect(() => {
    menuActionsRef.current = menu.actions
  })

  // One door for both move-submenu openings: the `t` key below and the
  // "Move status" row's run. Without the hook this is never called and both
  // stay on the static list they have always built.
  const openMoveFor = (task: TaskRow) => {
    if (!task.ticket || !jiraTransitionsFor) return
    const fetch = jiraTransitionsFor
    openJiraMoves({
      ticket: task.ticket,
      status: task.status,
      fetch,
      configured: jiraTransitions,
      open: (rows) => menu.open(rows),
      isOpen: () => menuActionsRef.current !== null,
      showFlash,
      onActed,
      optimistic: optimisticMove ? (to) => optimisticMove(task, to) : undefined,
      statusIcon: jiraStatusIcon,
    })
  }

  const actionsFor = (item: AnyItem, flash: (msg: string) => void) =>
    buildActions(
      item,
      login,
      flash,
      jiraBase,
      jiraKeyRe,
      jiraTransitions,
      onRefresh,
      dismissItem,
      openDrillView,
      {
        extensions,
        onOpenExt,
        onActed,
        onSettled,
        optimistic,
        onOpenMove: jiraTransitionsFor ? openMoveFor : undefined,
      },
    )

  const openMenu = () => {
    if (
      !activeItem ||
      activeItem.kind === "repo-header" ||
      activeItem.kind === "subgroup-header"
    )
      return
    menu.open(
      actionsFor(activeItem, (msg) => {
        menu.close()
        showFlash(msg)
      }),
    )
  }

  /*
   * The selection as the verbs and the footer see it: the selected rows still
   * drawn, minus any a refresh is walking off screen. A departing row stays
   * drawn for TRANSIT_HOLD_MS so the reader sees it go, but it is no longer on
   * the board, so it neither counts nor gets opened, copied or muted.
   */
  const visibleSelection = selectedRows(section.items, selected, rowKey).filter(
    (i) => {
      const t = transientOf(transients, i, section.id)
      return (
        t !== "out" &&
        t !== "moved-out" &&
        !("url" in i && leavingUrls?.includes(i.url))
      )
    },
  )

  // One cursor step with its viewStart walk, shared by the plain and the ⇧
  // arrows so a range lands with its last row on screen exactly as a plain
  // press would. ↑ snaps up past any header above the row; ↓ crawls down.
  const moveViewed = (dir: 1 | -1): number => {
    const next = moveCursor(section.items, cursor, dir)
    let newVs = viewStart
    if (dir === -1)
      newVs = Math.min(viewStart, withHeaders(section.items, next))
    else
      while (next >= newVs + windowCount(section.items, newVs, listHeight))
        newVs++
    setCursors((p) => ({ ...p, [activeId]: next }))
    setViewStarts((p) => ({ ...p, [activeId]: newVs }))
    return next
  }

  useInput((input, key) => {
    // ABOVE both guards below, deliberately. They exist to stop a key ACTING on
    // the list; neither is a reason to miss the reader coming back — a swallowed
    // Ctrl+D is still evidence of a person at the keyboard, and so is a key
    // pressed at a hidden tab. Re-arming only where something is actually
    // marked, so an idle return to a quiet board buys no render at all.
    const idleFor = Date.now() - lastKeyAt.current
    lastKeyAt.current = Date.now()
    if (idleFor >= PULSE_IDLE_MS && sparkKey) setPulseArm((n) => n + 1)

    if (hidden) return
    // A row's confirm prompt owns the keyboard while it is open. Keys inside
    // PROMPT_GUARD_MS of it appearing are dropped; `esc` cancels; anything that
    // does not spell the word is ignored rather than taken as a no, because a
    // stray key cancelling a confirm the reader meant to give is the worse
    // failure of the two.
    if (promptEntry) {
      const [, live] = promptEntry
      const prompt = live.prompt
      if (!prompt || Date.now() - live.since < PROMPT_GUARD_MS) return
      if (key.escape) return prompt.onCancel()
      if (prompt.word.length === 1) {
        if (input === prompt.word) prompt.onConfirm()
        return
      }
      if (key.return) {
        if (promptTyped === prompt.word) prompt.onConfirm()
        return
      }
      if (key.backspace || key.delete)
        return setPromptTyped((t) => t.slice(0, -1))
      const next = promptTyped + input
      if (input && prompt.word.startsWith(next)) setPromptTyped(next)
      return
    }
    // The one chord this screen answers, carved out ABOVE the guard below that
    // swallows every other ctrl/meta press. Toggles: a second Ctrl+K with the
    // launcher up closes it, the way `?` closes the legend.
    if (key.ctrl && input === "k") {
      setPalette((open) => (open === null ? "" : null))
      return
    }
    // Every shortcut below is a bare letter/arrow with no modifier — none of
    // them are meant to fire on a ctrl/meta chord. Without this, a Ctrl+<key>
    // press (e.g. the very common Ctrl+D shell reflex) is indistinguishable
    // from the plain key at the `input` level (readline reports it as the
    // same letter with key.ctrl set), so it'd silently trigger that letter's
    // action — including drilling into whatever row is active.
    if (key.ctrl || key.meta) return
    // The launcher owns the keyboard while it is up: its own field takes the
    // typing, its own cursor takes ↑↓, and `esc` reaches it through the root's
    // peel. Nothing here may act on the list underneath.
    if (palette !== null) return

    // Help legend is a pure overlay: any key dismisses it, and nothing else
    // is processed while it's up — bar the four that scroll it, and only while
    // it is actually taller than the room it was given.
    if (help) {
      if (helpRange.max > 0) {
        const step = (n: number) =>
          setHelpScroll((s) => Math.min(helpRange.max, Math.max(0, s + n)))
        if (key.upArrow) return step(-1)
        if (key.downArrow) return step(1)
        if (key.pageUp) return step(-helpRange.page)
        if (key.pageDown) return step(helpRange.page)
      }
      setHelp(false)
      return
    }
    if (input === "?") {
      setHelpScroll(0)
      setHelp(true)
      return
    }

    if (explain) {
      setExplain(false)
      return
    }

    if (repoPicker) {
      // ↑↓ belong to useListCursor above, gated on repoPicker. `esc` is the
      // root's (see the peel); `↵` closes it from here because confirming is not
      // the same gesture as backing out.
      if (key.return) return setRepoPicker(false)
      if (input === "a") return setRepoFilter(new Set())
      if (input === " ") {
        const repo = allRepos[repoCursor]
        if (repo)
          setRepoFilter((prev) => {
            const next = new Set(prev)
            if (next.has(repo)) next.delete(repo)
            else next.add(repo)
            return next
          })
      }
      return
    }

    // While the field is open the hook owns every key but ↑↓, which fall
    // through to the list below so you can walk the matches without leaving
    // the query. `/` itself is the hook's too, in both modes.
    if (searchInput && !key.upArrow && !key.downArrow) return
    // Above the rail and every row binding, because it is about neither: it
    // answers the failure line, wherever focus happens to be. Live only while
    // a failed patch exists, so an extension that claims `w` keeps it the
    // rest of the time.
    if (input === "w" && failure && onRestore) {
      onRestore()
      return
    }
    if (input === "f" && allRepos.length > 0) {
      setRepoCursor(0)
      setRepoPicker(true)
      return
    }
    // Only where there is a rail to open. A key that visibly does nothing is
    // worse than an absent one — it reads as a broken feature rather than as a
    // surface that does not have it.
    if (input === "i" && hasRail) {
      // Narrow, an open rail without the arrows is a rail nobody sees, so the
      // key opens it with them.
      if (narrow) {
        setRailOpen(!railActive)
        setRailFocus(!railActive)
        return
      }
      setRailOpen((open) => {
        // Closing it hands the arrows back. Focus left behind on a hidden rail is
        // the one state where nothing on screen says which region ↵ would act on.
        if (open) setRailFocus(false)
        return !open
      })
      return
    }
    // `I` is "show me what wants me": the rail opened, focused, and the cursor
    // already on the first row asking for you, so the question costs one key
    // rather than `i`, tab and a scan. With nothing asking, the top row.
    if (input === "I" && hasRail && railRows.length > 0) {
      setRailOpen(true)
      setRailFocus(true)
      setRailCursor(
        Math.max(
          0,
          railRows.findIndex((row) => row.wantsYou),
        ),
      )
      return
    }
    // Tab crosses between the two regions, and only ever between them: it is the
    // one key in this UI that means "somewhere else on this screen", where ←→
    // already mean "another tab" and ↑↓ mean "another row".
    if (key.tab && showRail) {
      setRailFocus((f) => !f)
      return
    }

    // From here down the rail owns the keyboard. Placed after the modal branches
    // above — help, search and the repo picker are overlays and outrank a focus
    // region — and before every list binding below, which would otherwise move a
    // cursor the reader is not looking at.
    if (railActive) {
      if (key.upArrow || input === "k") {
        setRailCursor((c) => Math.max(0, c - 1))
        return
      }
      if (key.downArrow || input === "j") {
        setRailCursor((c) => Math.min(railRows.length - 1, c + 1))
        return
      }
      if (key.return || input === "o") {
        const row = railRows[railAt]
        if (!row) return
        // ↵ opens the initiative the way ↵ opens a row: through whichever
        // extension claims task rows — the ticket drill, on a Jira cockpit. A
        // rail row IS a container of work, so it is handed over as one, and
        // the drill it lands in is the same screen its children open. Only
        // where no extension claims tasks does ↵ fall through to the browser,
        // which `o` reaches directly on any host.
        if (
          key.return &&
          openDrillView({
            kind: "task",
            key: row.key,
            ticket: row.key,
            summary: row.label,
            url: row.url ?? "",
            status: "",
            age: "",
            indent: false,
          })
        )
          return
        // Silent where the host gave no URL. That is a fact about the surface
        // rather than a failure the reader can act on, and a flash saying so
        // would be noise on every press.
        if (row.url) {
          quietly`open ${row.url}`.catch(() => {})
          showFlash(`↗ Opened ${row.key}`)
        }
        return
      }
      // `c` copies the same URL `o` opens, as it does on a list row — the rail
      // is the same vocabulary at a different distance. Silent with no URL, for
      // the reason `o` is.
      if (input === "c") {
        const row = railRows[railAt]
        if (!row?.url) return
        clipboard(row.url)
        showFlash(`✓ Copied URL for ${row.key}`)
        return
      }
      // `O` is the row's other place, as it is the wider `o` on a list row.
      // Silent without one, for the reason `o` is.
      if (input === "O") {
        const row = railRows[railAt]
        if (!row?.alt) return
        quietly`open ${row.alt.url}`.catch(() => {})
        showFlash(`↗ Opened ${row.alt.label} for ${row.key}`)
        return
      }
      // Everything the rail does not claim still works while it holds focus —
      // `r`, `q`, `?`, `i`, tab — because those are about the screen, not about
      // whichever half of it you are standing in. Only the row-level bindings
      // below are shut out.
      if (input !== "r" && input !== "q" && !key.leftArrow && !key.rightArrow)
        return
    }
    if (menu.handleKey(key)) return

    // Not useListCursor / useTabs, and not an oversight. The cursor is one entry
    // in a per-tab map restored by row identity across refetches, and tabIdx
    // stays a position with its own clamp while useTabs owns a tab VALUE —
    // adopting either would add a derived index and a clamp effect on top, to
    // replace four correct lines. The repo picker above is the fit; this is not.
    //
    // ⇧↑ / ⇧↓ (ESC[1;2A/B, which Ink reports as the arrow plus `shift`) used to
    // fall into the plain arms and just move. Now they extend a range: the
    // first press anchors on the row the cursor stood on, and the selection is
    // the base plus every selectable row from the anchor to the cursor. ABOVE
    // the plain arms and returning, or the cursor would move twice.
    if (key.shift && (key.upArrow || key.downArrow)) {
      if (section.items.length === 0) return
      const from = cursor
      const next = moveViewed(key.downArrow ? 1 : -1)
      // Found by identity on every press, never kept as an index: a refresh
      // applied mid-run reorders the list, and an index would then anchor on
      // whichever row moved into the slot. A filtered-out anchor starts afresh.
      const anchorIdx =
        anchor === null
          ? -1
          : section.items.findIndex((i) => rowKey(i) === anchor)
      // A header under the cursor cannot anchor; the row the move landed on can.
      const startIdx =
        anchorIdx >= 0
          ? anchorIdx
          : isSelectable(section.items[from])
            ? from
            : next
      const runBase = anchorIdx >= 0 ? base : new Set(selected)
      if (anchorIdx < 0) {
        setBase(runBase)
        setAnchor(rowKey(section.items[startIdx]!))
      }
      setSelected(
        new Set([
          ...runBase,
          ...rangeKeys(section.items, startIdx, next, rowKey),
        ]),
      )
      return
    }
    if (key.upArrow) {
      moveViewed(-1)
    }
    if (key.downArrow) {
      moveViewed(1)
    }
    // ←→ and Tab are one gesture on the ring, wrapping at both ends — the
    // arrows used to clamp while Tab wrapped four lines below, two end
    // behaviours for one bar. Same contract as ink-ui's useTabs, which this
    // screen does not mount because its tab is a position over sections that
    // come and go, clamped separately above.
    const step =
      key.leftArrow || (key.tab && key.shift)
        ? -1
        : key.rightArrow || key.tab
          ? 1
          : 0
    if (step !== 0)
      setTabIdx((i) => (i + step + localSections.length) % localSections.length)
    // Ink's exit, not process.exit: it unmounts and hands the terminal back
    // (alternate screen included) instead of leaving whatever was on it.
    if (input === "r") {
      onRefresh?.()
      return
    }
    // `g`: jump to whatever the focus slot is pointing at — the tab it names,
    // the row it carries the url of. Below the row bindings' guards but above
    // any arm that reads the active row, because the jump switches tabs first
    // and the row under the cursor is not the row it is for.
    //
    // A host extension on `g` keeps working where there is no focus to jump
    // to: this arm fires only with one on screen, and the extension arm below
    // still answers when it stands down. (No built-in key is shadowed — `g`
    // appears in neither the handler above nor the legend below.)
    if (input === FOCUS_JUMP_KEY && focus) {
      const tabId = focus.target.tab
      const at = localSections.findIndex((s) => s.id === tabId)
      if (at === -1) return
      // The row as DRAWN, not as stored: a search or repo filter may be hiding
      // it, and the cursor indexes the drawn list.
      const drawn = (s: Section): AnyItem[] => {
        const one = search != null ? filterBySearch([s], search, login) : [s]
        const two =
          repoFilter.size > 0 ? filterByRepos(one, repoFilter, login) : one
        return filterActive ? (two[0]?.items ?? []) : s.items
      }
      const urlOf = (i: AnyItem): string | undefined =>
        "url" in i ? i.url : undefined
      let items = localSections[at]!.items
      if (!items.some((i) => urlOf(i) === focus.target.url)) {
        // A collapsed tail is not a gap in the tree, it IS the rest of it —
        // the same reasoning `treeUrls` copies hidden rows by. So the jump
        // opens the tail its row is folded into rather than reporting it
        // missing, mirroring the ↵ expansion above row for row.
        const tail = items.find(
          (i): i is ShowMore =>
            i.kind === "show-more" &&
            i.hidden.some((h) => h.url === focus.target.url),
        )
        // Nowhere to land: the slot still named a real tab, so switch to it
        // and leave the cursor where the restore logic left it rather than
        // planting it on a row nobody can see.
        if (!tail) {
          setTabIdx(at)
          return
        }
        items = [
          ...items.slice(0, items.indexOf(tail)),
          ...tail.hidden,
          {
            kind: "show-less" as const,
            toHide: tail.hidden,
            // The depth of the row it replaces, never a constant — a collapsed
            // row under a story sits deeper than 1, and pinning it breaks the
            // `treeUrls` walk exactly as the comment there warns.
            depth: depthOf(tail),
          },
          ...items.slice(items.indexOf(tail) + 1),
        ]
        const expanded = items
        setLocalSections((prev) =>
          prev.map((s) => (s.id === tabId ? { ...s, items: expanded } : s)),
        )
        // The cursor resyncs by row identity off this ref on the next commit —
        // hand it the expanded list now, so the row it resolves the new cursor
        // against is the one the cursor was just placed in rather than the
        // collapsed list it was standing in.
        prevItems.current = { ...prevItems.current, [tabId]: expanded }
      }
      setTabIdx(at)
      const shown = drawn({ ...localSections[at]!, items })
      const dit = shown.findIndex((i) => urlOf(i) === focus.target.url)
      if (dit === -1) return
      setCursors((p) => ({ ...p, [tabId]: dit }))
      setViewStarts((p) => {
        // The down-arrow's own walk, so the landing row is on screen: up past
        // any header standing above it, down while it sits below the window.
        let vs = Math.min(p[tabId] ?? 0, withHeaders(shown, dit))
        while (dit >= vs + windowCount(shown, vs, listHeight)) vs++
        return { ...p, [tabId]: vs }
      })
      return
    }
    /*
     * THE BATCH ARM. While any selected row is on screen, `o` and `c` act on
     * all of them, and so does an extension that declared `batch`. Above the
     * header arms and every single-row arm, so the footer's promise holds
     * wherever the cursor stands. Only the cheap, reversible verbs: merge, land
     * and `x` each run a confirm with a per-PR preview and head check, which a
     * batch would have to throw away, so they stay single-row on purpose.
     *
     * Read over `section.items`, the DRAWN list: a selected row a search hides
     * is not acted on, so the verb never reaches further than the count says.
     * With nothing selected on screen, every key falls through unchanged.
     */
    if (visibleSelection.length > 0) {
      const urls = selectedUrls(visibleSelection)
      if (input === "o" && urls.length > 0) {
        quietly`open ${urls}`.catch(() => {})
        showFlash(`↗ Opened ${urls.length} tab${urls.length === 1 ? "" : "s"}`)
        return
      }
      if (input === "c" && urls.length > 0) {
        clipboard(urls.join("\n"))
        showFlash(`✓ Copied ${urls.length} link${urls.length === 1 ? "" : "s"}`)
        return
      }
      // `item` stays the cursor row; `items` is the batch. An extension that did
      // not opt in falls through to the single-row arm below, untouched.
      const batch = extensionFor(input, extensions)
      if (batch?.batch) {
        onOpenExt?.(batch.id, {
          ...extensionTargetFor(activeItem),
          items: visibleSelection,
        })
        return
      }
    }
    // Any extension whose declared key is pressed opens it. This used to be a
    // hardcoded `input === "J"` arm calling onOpenExt("jenkins", …), which made
    // InboxExtension.key decorative — the field existed, BrowseScreen never
    // received the array, and a second extension could declare a key that nothing
    // would ever read. The position is deliberate: below every built-in binding,
    // so a declared key cannot shadow navigation, refresh or quit, and above the
    // activeItem guard, so a domain-scoped extension still opens on an empty tab.
    // Both contexts travel in the target and the body takes what it needs —
    // Jenkins reads ciJob, a row-scoped extension reads item.
    const ext = extensionFor(input, extensions)
    if (ext) {
      onOpenExt?.(ext.id, extensionTargetFor(activeItem))
      return
    }
    // The fence is a row now, so it answers for itself here — above the guard
    // that drops every header, and below the extension arm for the same reason
    // every built-in binding sits there. Deliberately the same letters a PR row
    // uses, one level up: ↵ opens the thing, o puts it in a browser, c copies
    // every URL under it, C and O take everything under it. Nothing new to
    // learn, and the block returns unconditionally — u, x, b, s and t have no
    // meaning for a repo, and a key that quietly did nothing to the row below
    // would be worse than one that does nothing at all.
    if (activeItem?.kind === "repo-header") {
      const { repo } = activeItem
      const repoUrl = `https://github.com/${repo}`
      // "Open the project" is the checkout, not the repo page — the same jump
      // `j` performs from a row, minus the branch, since a fence names no
      // branch to switch to. The GitHub page is what `o` has always meant.
      if (key.return || input === "d" || input === "j") {
        showFlash(`⋯ Opening ${repo}…`)
        void jumpToRepo(repo, "", login)
          .then(() => showFlash(`↗ Opened ${repo} in new tab`))
          .catch(() => showFlash("✗ Jump failed"))
        return
      }
      if (input === "o") {
        quietly`open ${repoUrl}`.catch(() => {})
        showFlash(`↗ Opened ${repo}`)
        return
      }
      if (input === "c") {
        const urls = copyUrls(section.items, cursor)
        if (urls.length === 0) return
        clipboard(urls.join("\n"))
        showFlash(`✓ Copied ${urls.length} link${urls.length === 1 ? "" : "s"}`)
        return
      }
      // treeUrls resolves a fence to its whole group, so C and O read exactly
      // as they do on a row: the same key, over whatever the cursor is standing
      // in. Named in the flash, because "12 URLs" from a tab holding six repos
      // is not enough to know which twelve you are about to paste.
      if (input === "C" || input === "O") {
        const urls = treeUrls(section.items, cursor)
        if (urls.length === 0) return
        const n = `${urls.length} URL${urls.length === 1 ? "" : "s"}`
        if (input === "C") {
          clipboard(urls.join("\n"))
          showFlash(`✓ Copied ${n} from ${repo}`)
        } else {
          quietly`open ${urls}`.catch(() => {})
          showFlash(`↗ Opened ${n} from ${repo}`)
        }
        return
      }
      return
    }

    // A band header answers for itself the way a fence does — above the guard
    // that drops headers, and returning unconditionally. It names no repo and
    // no single URL, so only `c` does anything here: the whole band, which is
    // the count the header already carries.
    if (activeItem?.kind === "subgroup-header") {
      if (input === "c") {
        const urls = copyUrls(section.items, cursor)
        if (urls.length === 0) return
        clipboard(urls.join("\n"))
        showFlash(`✓ Copied ${urls.length} link${urls.length === 1 ? "" : "s"}`)
      }
      return
    }

    // Both header kinds are consumed whole by the blocks above — TS calls a
    // leftover arm dead, and leaving one in would read as a second line of
    // defence that no longer exists.
    if (!activeItem) return

    if (key.return && activeItem.kind === "show-more") {
      setLocalSections((prev) =>
        prev.map((s) => ({
          ...s,
          items: s.items.flatMap((i) =>
            i === activeItem
              ? [
                  ...activeItem.hidden,
                  {
                    kind: "show-less" as const,
                    toHide: activeItem.hidden,
                    // The depth of the row it replaces, never a constant. A
                    // collapsed row sitting under a story is at depth 2, and
                    // pinning it to 1 makes the walk in `treeUrls` stop one
                    // level early and drop every row it holds — silently, since
                    // nothing on screen reports what the clipboard missed.
                    depth: depthOf(activeItem),
                  },
                ]
              : [i],
          ),
        })),
      )
      return
    }

    if (key.return && activeItem.kind === "show-less") {
      setLocalSections((prev) =>
        prev.map((s) => ({
          ...s,
          items: s.items
            .filter((i) => !activeItem.toHide.includes(i as GHItem))
            .flatMap((i) =>
              i === activeItem
                ? [
                    {
                      kind: "show-more" as const,
                      hidden: activeItem.toHide,
                      // Same reasoning as the show-less above: carry the depth
                      // of the row being replaced, not a constant.
                      depth: depthOf(activeItem),
                    },
                  ]
                : [i],
            ),
        })),
      )
      return
    }

    if (activeItem.kind === "show-more" || activeItem.kind === "show-less")
      return

    if (key.return) {
      // ↵ goes straight into the item's screen (PR / issue mount, or the
      // extension a host declared for the row kind); only a row with no mounted
      // view falls back to the action menu.
      if (openDrillView(activeItem)) return
      // A row with no ticket behind it has nothing to drill into, so the menu
      // would hold open and copy and nothing else — one keystroke in front of
      // the only thing anyone pressed ↵ for.
      if (activeItem.kind === "task" && !activeItem.ticket) {
        void quietly`open ${activeItem.url}`.catch(() => {})
        showFlash("↗ Opened in browser")
        return
      }
      openMenu()
      return
    }

    // `m` is the only way into the action menu for a PR or an issue: ↵ mounts
    // their drill view above, so the close/jump/copy actions buildActions has
    // always returned were unreachable for exactly the two kinds that have the
    // most of them. Not Shift+↵ — terminals send a bare CR for it, so Ink
    // cannot tell the two apart without terminal-specific key protocols.
    if (input === "m") {
      openMenu()
      return
    }

    // Space toggles the cursor row and drops the range anchor, so the next ⇧
    // press starts a fresh range from wherever the cursor is then. Down here,
    // below the search branch, for the reason `e` had to move: while the field
    // is up, a space is a query character like any letter.
    if (input === " " && isSelectable(activeItem)) {
      const spotKey = rowKey(activeItem)
      setSelected((prev) => {
        const next = new Set(prev)
        if (next.has(spotKey)) next.delete(spotKey)
        else next.add(spotKey)
        return next
      })
      setAnchor(null)
      return
    }

    // Both of these must stay BELOW the search and repo-picker branches: those
    // return early to consume typed characters, and a letter bound above them
    // fires instead of reaching the search field. `e` was briefly bound next to
    // `?` and swallowed every "e" typed into a search.
    if (
      input === "e" &&
      activeItem &&
      (activeItem.kind === "pr" || activeItem.kind === "issue")
    ) {
      setExplain(true)
      return
    }

    if (input === "o") {
      // Opening a URL in the browser doesn't need the terminal, so stay in the
      // inbox — you can open several PRs without relaunching.
      quietly`open ${activeItem.url}`.catch(() => {})
      const label =
        activeItem.kind === "task" ? activeItem.key : `#${activeItem.number}`
      showFlash(`↗ Opened ${label}`)
      return
    }
    // Shift+O is `o` over the same tree Shift+C copies — the ticket and its
    // PRs, which is what you actually want open when you pick a row up. One
    // `open` call with every URL rather than one per row: macOS takes them all
    // and the shell spawns once, though it makes no promise about tab ORDER,
    // so nothing here should be read as opening them left to right.
    if (input === "O") {
      const urls = treeUrls(section.items, cursor)
      if (urls.length === 0) return
      quietly`open ${urls}`.catch(() => {})
      showFlash(`↗ Opened ${urls.length} tab${urls.length === 1 ? "" : "s"}`)
      return
    }
    if (input === "c") {
      clipboard(activeItem.url)
      const label =
        activeItem.kind === "task" ? activeItem.key : `#${activeItem.number}`
      showFlash(`✓ Copied URL for ${label}`)
      return
    }
    // Shift+C is the whole tree, not a second copy of the row: a ticket is
    // rarely useful to hand over without the PRs hanging off it, and pasting
    // them one `c` at a time is the thing this replaces. Newline-separated
    // because every destination that matters — a Slack message, a PR body, a
    // handoff note — treats one URL per line as a list already.
    if (input === "C") {
      const urls = treeUrls(section.items, cursor)
      if (urls.length === 0) return
      clipboard(urls.join("\n"))
      showFlash(`✓ Copied ${urls.length} URL${urls.length === 1 ? "" : "s"}`)
      return
    }
    if (input === "d") {
      if (openDrillView(activeItem)) return
      const cmd = drillCmd(activeItem)
      if (cmd) {
        void runInPane(cmd).catch(() => {})
        showFlash(`↗ ${drillLabel(activeItem)}`)
      }
      return
    }
    if (
      input === "u" &&
      (activeItem.kind === "pr" || activeItem.kind === "issue")
    ) {
      showFlash(`⋯ Unsubscribing from #${activeItem.number}…`)
      void unsubscribeFrom(activeItem)
        .then(() => showFlash(`✓ Unsubscribed from #${activeItem.number}`))
        .catch((e) =>
          showFlash(`✗ #${activeItem.number}: ${explainGhAction(e)}`),
        )
      return
    }
    // Mirrors the menu entry's guard exactly. A hint that renders on a row the
    // keymap will not act on is worse than no hint — it reads as a broken key.
    if (
      input === "x" &&
      activeItem.kind === "pr" &&
      activeItem.standing === "queued" &&
      login
    ) {
      // The menu row's own run, not a second copy of it: this used to be one,
      // and the copy was exactly the half that would have stayed pessimistic.
      actionsFor(activeItem, showFlash)
        .find((a) => a.label === REMOVE_ME_AS_REVIEWER)
        ?.run()
      return
    }
    if (input === "b" && activeItem.kind === "pr" && activeItem.branch) {
      clipboard(activeItem.branch)
      showFlash(`✓ Copied ${activeItem.branch}`)
      return
    }
    if (activeItem.kind !== "task") {
      if (input === "s" && activeItem.kind === "pr" && activeItem.branch) {
        // Through runHere's ITERM_CMD, never into the AppleScript source: the
        // branch is the PR author's to name, and it used to be spliced in
        // between double quotes. See lib/shell.ts.
        let cmd: string
        try {
          cmd = switchCmd(activeItem.branch!)
        } catch {
          showFlash("✗ Not a branch name this can switch to")
          return
        }
        runHere(cmd)
        process.exit(0)
      }
      if (
        input === "j" &&
        (activeItem.kind === "pr" || activeItem.kind === "issue")
      ) {
        const { repo } = activeItem
        const branch = activeItem.kind === "pr" ? (activeItem.branch ?? "") : ""
        showFlash(`⋯ Opening ${repo}…`)
        void jumpToRepo(repo, branch, login)
          .then(() => showFlash(`↗ Opened ${repo} in new tab`))
          .catch(() => showFlash("✗ Jump failed"))
        return
      }
    }
    if (
      input === "t" &&
      activeItem &&
      activeItem.kind === "task" &&
      activeItem.ticket &&
      (jiraTransitionsFor ?? (jiraTransitions && jiraTransitions.length > 0))
    ) {
      // The lazy submenu when the host wired the hook; the static list exactly
      // as before when it did not. Mirrors the `m` menu's guard in buildActions.
      if (jiraTransitionsFor) {
        openMoveFor(activeItem)
        return
      }
      // Reached only when the hook is absent, where the guard above required a
      // non-empty static list — the `?? []` is for the typechecker, not a path.
      const jiraKey = activeItem.ticket
      const actions: Action[] = (jiraTransitions ?? []).map(
        ({ label, transition, resolutions }) =>
          resolutions && resolutions.length > 0
            ? {
                label,
                hint: "",
                run: () => {},
                subActions: resolutions.map((resolution) => ({
                  label: resolution,
                  hint: "",
                  run: () => {
                    menu.close()
                    showFlash(`⋯ ${label} · ${resolution}…`)
                    quietly`jira issue move ${jiraKey} ${transition} --resolution ${resolution}`
                      .then(() => {
                        showFlash(`✓ ${label} · ${resolution}`)
                        onActed?.()
                      })
                      .catch(() => showFlash(`✗ Move to ${label} failed`))
                  },
                })),
              }
            : {
                label,
                hint: "",
                run: () => {
                  menu.close()
                  showFlash(`⋯ Moving to ${label}…`)
                  quietly`jira issue move ${jiraKey} ${transition}`
                    .then(() => {
                      showFlash(`✓ Moved to ${label}`)
                      onActed?.()
                    })
                    .catch(() => showFlash(`✗ Move to ${label} failed`))
                },
              },
      )
      menu.open(actions)
    }
  })

  // What the strip advertises depends on where the cursor is, because on a
  // header half of it would be a lie: `m` opens nothing there, and the key
  // that matters — copy the links under it — is exactly the one a fixed strip
  // would leave unnamed. A selectable row that advertises nothing is a row
  // nobody presses.
  //
  // How many links `c` would take from where the cursor stands, named in the
  // strip so a header says what the key will do before it is pressed. Read off
  // `copyUrls` rather than counted separately, so the hint and the key cannot
  // disagree about it.
  const headerLinks =
    activeItem?.kind === "repo-header" || activeItem?.kind === "subgroup-header"
      ? copyUrls(section.items, cursor).length
      : 0
  const headerHint: [string, string] = [
    "c",
    `copy ${headerLinks} link${headerLinks === 1 ? "" : "s"}`,
  ]
  /*
   * While a selection is on screen the footer is the selection's, wholesale,
   * the way the rail's is: `o` and `c` mean the batch in every arm above, so
   * `m actions` beside them would name a key that still acts on one row. The
   * count is the drawn rows, so a search or refresh that narrows it narrows
   * the number with no keystroke.
   */
  const batchHints = (extensions ?? [])
    .filter((e) => e.batch)
    .map((e) => [e.key, e.hint ?? e.title.toLowerCase()] as [string, string])
  const selectedHints: [string, string][] = [
    [String(visibleSelection.length), "selected"],
    ["o", "open"],
    ["c", "copy"],
    ...batchHints,
  ]
  const hints: [string, string][] = railActive
    ? // The rail's own keymap while it holds focus, not the list's with a line
      // bolted on. A footer advertising `m actions` beside a cursor that cannot
      // reach a row is worse than a short footer: it names a key that does
      // nothing where you are standing.
      [
        ["↑↓", "row"],
        ["↵", "open"],
        ["o", "browser"],
        ...(railRows[railAt]?.alt
          ? ([["O", railRows[railAt]!.alt!.label]] as [string, string][])
          : []),
        ["c", "copy url"],
        ["⇥/esc", "back to list"],
        ["?", "help"],
        ["q", "quit"],
      ]
    : visibleSelection.length > 0
      ? selectedHints
      : activeItem?.kind === "repo-header"
        ? [
            ["↑↓", "nav"],
            ["←→", "tab"],
            ["↵", "open repo"],
            ["o", "browser"],
            headerHint,
            ["?", "help"],
            ["q", "quit"],
          ]
        : activeItem?.kind === "subgroup-header"
          ? [
              ["↑↓", "nav"],
              ["←→", "tab"],
              headerHint,
              ["?", "help"],
              ["q", "quit"],
            ]
          : [
              ["↑↓", "nav"],
              ["←→", "tab"],
              ["↵/d", "open"],
              ["m", "actions"],
              // Always, now that the launcher opens a pasted PR or issue too. It was
              // shown only where Jira was configured, when a ticket key was all it
              // could take and without one it could only apologise.
              ["⌃K", "launch"],
              // Advertised only where it does something, and named for what it
              // shows rather than for the furniture: nobody wants "a sidebar".
              ...(showRail
                ? ([["⇥", railTitle]] as [string, string][])
                : hasRail
                  ? ([["i", railTitle]] as [string, string][])
                  : []),
              ["?", "help"],
              ["q", "quit"],
            ]
  const matchCount = section.items.filter(
    (i) => i.kind !== "repo-header" && i.kind !== "subgroup-header",
  ).length
  // The search bar's two states, read at render time like every other
  // `getIconMode()` consumer: typing is lit and caret-bearing, a kept filter
  // is dimmed furniture with its own words. See search-bar.ts.
  const searchBar = searchBarState({
    typing: searchInput,
    nerd: getIconMode() === "nerd",
  })

  /*
   * Above the `hidden` early return below because it is a hook: a drill that
   * hides and un-hides the list would otherwise change the hook count between
   * renders, and React blanks the tree rather than guess.
   *
   * THE LAUNCHER'S ROWS, derived from the query on every keystroke rather than
   * filtered from a preset list: what you typed decides what the rows ARE. Host
   * rows first, in a fixed order — open here, through the extension that drills
   * `task` rows (the same door ↵ takes on a ticket row, so a host that has not
   * claimed the kind gets no such row), then open in Jira, the row menu's own
   * rule — then whatever each extension's `commands` adds, appended in
   * declaration order. Extensions can add verbs; they cannot reorder these.
   *
   * The key is matched ONCE, here, and handed down normalised. Typing is
   * case-insensitive because a key is shouted in Jira and muttered at a
   * keyboard; the host's `jiraKeyRe` is what says which shape counts, so gh-ink
   * still holds no idea of what a ticket looks like.
   *
   * The message is composed here too, because this screen holds both facts: no
   * `jiraBase` means Jira is not configured, and the host says how to fix that
   * in its own words; a query that matches nothing is "nothing matches". An
   * extension returning `[]` is never a row and never a message.
   *
   * A REFERENCE outranks all of it: a PR or issue GitHub's resolver recognises,
   * or whatever an extension's `resolve` claims, draws its rows first — and,
   * while its lookup is in flight or has failed, alone, so no other row can take
   * the Enter meant for the wait. Its rows keep the launcher open when chosen,
   * which is why `keepOpen` rides out beside `run`: the answer lands here, and a
   * miss or a failure leaves the input as typed. The phases and what each draws
   * live in launcher-lookup.tsx.
   */
  const launcherLookup = useLauncherLookup(palette, (item) => {
    if (!openDrillView(settle(localSections, item))) return false
    setPalette(null)
    return true
  })
  const launcher = useMemo(() => {
    const run = new Map<string, () => void | Promise<void>>()
    const keepOpen = new Set<string>()
    if (palette === null)
      return { items: [] as PaletteItem[], run, keepOpen, message: undefined }
    const query = palette.trim()
    const ticketKey = jiraKeyRe
      ? query.toUpperCase().match(jiraKeyRe)?.[0]
      : undefined
    const commands: Command[] = []
    const rich = (key: string, where: string) => (
      <Text>
        Open <Text color={colors.accent}>{key}</Text>{" "}
        <Text color={colors.info}>{where}</Text>
      </Text>
    )
    const labels = new Map<string, ReactNode>()
    const claim = claimFor(
      query,
      {
        activeRepo:
          activeItem?.kind === "pr" || activeItem?.kind === "issue"
            ? activeItem.repo
            : undefined,
        repos: reposInSections(localSections),
        sections: localSections,
      },
      extensions,
    )
    const claimed = claim
      ? lookupRows(
          claim,
          launcherLookup.lookup,
          palette,
          launcherLookup.start,
          (url, label) => {
            quietly`open ${url}`.catch(() => {})
            showFlash(`↗ Opened ${label} in browser`)
          },
        )
      : undefined
    for (const row of claimed?.rows ?? []) {
      commands.push({ id: row.id, title: row.title, run: row.run })
      labels.set(row.id, row.label)
      if (row.keepOpen) keepOpen.add(row.id)
    }
    if (ticketKey && jiraBase) {
      const row: AnyItem = {
        kind: "task",
        key: ticketKey,
        ticket: ticketKey,
        summary: "",
        url: `${jiraBase}/${ticketKey}`,
        status: "",
        age: "",
      }
      if (drillExtensionFor(row, extensions)) {
        commands.push({
          id: "launcher:here",
          title: `Open ${ticketKey} here`,
          run: () => void openDrillView(row),
        })
        labels.set("launcher:here", rich(ticketKey, "here"))
      }
      commands.push({
        id: "launcher:jira",
        title: `Open ${ticketKey} in Jira`,
        run: () => openInJira(jiraBase, ticketKey, showFlash),
      })
      labels.set("launcher:jira", rich(ticketKey, "in Jira"))
    }
    const target: ExtensionTarget = {
      ...extensionTargetFor(activeItem),
      query: palette,
      ticketKey,
    }
    for (const ext of extensions ?? []) {
      for (const command of ext.commands?.(target) ?? []) {
        commands.push({ ...command, id: `${ext.id}:${command.id}` })
      }
    }
    if (claimed?.exclusive) commands.splice(claimed.rows.length)
    for (const command of commands) run.set(command.id, command.run)
    const message = claimed
      ? claimed.message
      : !jiraBase
        ? `Jira not configured${jiraSetupHint ? ` · ${jiraSetupHint}` : ""}`
        : query && !ticketKey
          ? `nothing matches "${query}"`
          : undefined
    const items: PaletteItem[] = commands.map((command) => ({
      id: command.id,
      title: command.title,
      group: command.group,
      label: labels.get(command.id),
    }))
    return { items, run, keepOpen, message }
    // `extensionTargetFor`, `openDrillView` and `showFlash` are re-created every
    // render and deliberately not listed: the query changes on every keystroke,
    // so the memo already recomputes at least as often as they do. Neither is
    // `launcherLookup.start`, which reaches only refs and a state setter.
  }, [
    palette,
    activeItem,
    extensions,
    jiraBase,
    jiraKeyRe,
    jiraSetupHint,
    localSections,
    launcherLookup.lookup,
  ])

  // The App-level overlay (a drill-in view or an extension body) takes the
  // list's place between the same header and footer: the frame never unmounts,
  // so `hidden` above gates only the keys, never this render. The browse list
  // underneath is simply not drawn while one is open.
  const chrome = useContext(InboxChromeContext)
  const overlayOpen = overlayBody != null

  // The four overlays are mutually exclusive and now FLOAT over the browse list
  // instead of replacing it, so pressing `?` no longer blanks the app to show its
  // own legend — the list stays put underneath, dimmed, the way a modal reads.
  const overlay =
    palette !== null ? (
      <CommandPalette
        items={launcher.items}
        query={palette}
        onQueryChange={(query) => {
          // A lookup answers the query it was asked for, never the next one.
          launcherLookup.reset()
          setPalette(query)
        }}
        onSelect={(id) => {
          // Close first, then run: a command that mounts a drill wants the list
          // to be the top layer again, and one that opens a browser tab wants
          // the palette gone before the flash lands under it. A lookup row is
          // the exception — its answer lands in the palette, so it stays up.
          const run = launcher.run.get(id)
          if (!launcher.keepOpen.has(id)) setPalette(null)
          void run?.()
        }}
        onClose={() => setPalette(null)}
        message={launcher.message}
        placeholder="ticket, PR, owner/repo#N or URL…"
        width={Math.min(60, Math.max(30, listCols - 2))}
        maxRows={Math.max(3, listHeight - 6)}
        hints={[
          ["↑↓", "move"],
          ["⏎", "open"],
          ["esc", "close"],
        ]}
      />
    ) : help ? (
      <HelpModal
        extensions={extensions}
        hasJira={!!jiraBase}
        hasFocus={focus != null}
        rail={hasRail ? railTitle : undefined}
        tabHelp={tabHelp}
        maxRows={listHeight}
        scroll={helpScroll}
        onScrollRange={(max, page) => setHelpRange({ max, page })}
      />
    ) : explain &&
      activeItem &&
      (activeItem.kind === "pr" || activeItem.kind === "issue") ? (
      <ExplainModal item={activeItem} login={login} />
    ) : repoPicker ? (
      <RepoPicker
        repos={allRepos}
        selected={repoFilter}
        cursor={Math.min(repoCursor, Math.max(0, allRepos.length - 1))}
      />
    ) : menu.actions && activeItem && activeItem.kind !== "repo-header" ? (
      <ActionMenu
        item={activeItem}
        actions={menu.actions}
        cursor={menu.cursor}
        cols={listCols}
      />
    ) : null

  const railInstead =
    narrow && showRail && !overlay && (railActive || railRows.length === 0)
  const drawRail = narrow ? railInstead : showRail

  return (
    <Box flexDirection="column" marginTop={1} {...frameStyle(narrow)}>
      <InboxHeader
        tight={reserveStripRow}
        brand={brand}
        sections={counted}
        login={login}
        // Inside an overlay the breadcrumb names the open item; on browse, the
        // host's scope. The counts, the login and the freshness never leave.
        scopeLabel={
          overlayOpen ? (chrome?.scope ?? origin?.label) : origin?.label
        }
        budgetLabel={budgetNotice(budget)?.label}
        budgetCritical={budgetNotice(budget)?.critical}
        refreshing={refreshing}
        hasPending={hasPending}
        pendingSummary={pendingSummary}
        appliedSummary={appliedSummary}
        fetchedAt={fetchedAt}
      />

      {ciStatusState ? (
        <CiStatusLine state={ciStatusState} job={ciJob} />
      ) : null}
      {stripState ? (
        <StatusStripLine
          strip={stripState.kind === "ready" ? stripState.strip : undefined}
          label={stripLabel}
          width={frameCols}
          narrow={narrow}
        />
      ) : null}
      {/* The focus slot, directly above the tab strip with the strip's own
          blank line above it (its marginBottom). Reserved — never conditional
          on the answer — so loading, ready and empty all spend the same row. */}
      {reserveFocusRow && narrow ? (
        <NarrowFocusLine
          focus={focus}
          label={focusLabel ?? DEFAULT_FOCUS_LABEL}
          empty={focusEmpty ?? DEFAULT_FOCUS_EMPTY}
          cols={frameCols}
        />
      ) : reserveFocusRow ? (
        <FocusSlotLine
          focus={focus}
          label={focusLabel}
          empty={focusEmpty}
          width={frameCols}
          jumpKey={FOCUS_JUMP_KEY}
        />
      ) : null}

      {/* Said out loud, because silence here is indistinguishable from a cockpit
          that simply has nothing new — and the reader would go on waiting for
          rows that were never coming. Names the way out in the same breath:
          declining to spend the budget on your behalf is not the same as
          refusing what you ask for, and `r` is never gated. */}
      {skippedForBudget ? (
        <Box marginBottom={1} height={1} overflow="hidden">
          <Text bold color={colors.accent}>
            {narrow
              ? "⚡ auto-refresh paused"
              : "  ⚡ auto-refresh paused to save API budget"}
          </Text>
          <Text dimColor>
            {narrow ? " · r refreshes" : "   r refreshes anyway"}
          </Text>
        </Box>
      ) : null}

      {overlayOpen ? null : (
        <Box marginBottom={1}>
          <Tabs
            active={section.id}
            // The frame's own width, not the terminal's: the fallback prices
            // against the terminal and overshoots by the frame chrome, so the
            // strip would fold late and spill past the border.
            width={frameCols}
            items={localSections.map((s) => ({
              value: s.id,
              label: s.label,
              icon: s.icon,
              count: countOf(s.id),
              warning: warningOf(s.id),
              /*
               * The denominator, and only where it can still be true.
               *
               * `sampled.total` is what the SEARCHES matched; `count` is what this
               * frame draws. A filter moves the numerator and cannot move the
               * denominator, so `20/97` under an active search would be a fraction
               * of two different populations — worse than no fraction, because it
               * reads as precise. Dropping it here rather than upstream is the
               * whole reason the total arrives as a number instead of baked into
               * the label: this is the only layer that knows a filter is on.
               */
              total: filterActive ? undefined : s.sampled?.total,
              // Its own cell, always two wide, so news arriving never slides the
              // bar — and free to animate for exactly that reason.
              // The ticker undivided — see TAB_PULSE. The row marks' /3 buys quiet
              // for motion sitting beside text, and this is not that.
              marker: tabMarker(
                markedTabs,
                s.id,
                pulseSettled ? PULSE_SETTLED_FRAME : sparkFrame,
              ),
              markerColor: colors.accent,
              group: s.group,
            }))}
          />
        </Box>
      )}

      {!overlayOpen && search != null ? (
        <Box marginBottom={1} height={1} overflow="hidden">
          <Text color={searchBar.glyphColor}>{`  ${searchBar.glyph} `}</Text>
          <Text>{search.slice(0, filter.caret)}</Text>
          {/* Mid-term the caret is a block, the character under it inverted,
              as ink-ui's FilterBar draws it: a bar would take a cell and
              split the term. At the end it stays the bar. */}
          {searchBar.caret && filter.caret < search.length ? (
            <>
              <Text inverse>{search[filter.caret]}</Text>
              <Text>{search.slice(filter.caret + 1)}</Text>
            </>
          ) : (
            <>
              {searchBar.caret ? <Text color={colors.info}>▏</Text> : null}
              <Text>{search.slice(filter.caret)}</Text>
            </>
          )}
          <Text dimColor>{`   ${matchCount} match${matchCount !== 1 ? "es" : ""}${
            narrow
              ? ""
              : `  ${
                  searchInput
                    ? filter.hints
                        .map(([k, label]) => `${k} ${label}`)
                        .join(" · ")
                    : searchBar.hints
                }`
          }`}</Text>
        </Box>
      ) : !overlayOpen && repoFilter.size > 0 ? (
        <Box marginBottom={1}>
          <Text color={colors.accent}>{"  ◉ "}</Text>
          <Text>{`${repoFilter.size} repo${
            repoFilter.size !== 1 ? "s" : ""
          }`}</Text>
          <Text dimColor>{"   f edit · esc clear"}</Text>
        </Box>
      ) : null}

      {/* The rail stands BESIDE the list rather than above or below it, and takes
          a fixed width out of the row: the list is the thing that has to give,
          because it is the only half that can truncate. `width` is stated rather
          than left to flexGrow — a row long enough to overflow compresses every
          flexible sibling, and the rail is exactly the sort of narrow column that
          would collapse first.

          `listCols` UNCONDITIONALLY, and the rail branch belongs to it alone.
          This used to read `showRail ? listCols : undefined`, applying the same
          ternary twice and withholding the width in exactly the case where
          `listCols` is already the right answer. With no width and an overlay up,
          the column's only IN-FLOW child is the panel — the list is absolute and
          contributes nothing to its parent's intrinsic size — so the column sized
          itself to the panel. `width="100%"` on the backdrop then resolved
          against the panel's width, truncating every row behind to about twelve
          columns and spilling the remains outside the frame, and
          `alignItems="center"` centred the panel inside a box that WAS the panel,
          which is no centring at all. Both bugs, one missing number. */}
      <Box>
        {overlayOpen ? (
          // The overlay owns this band: the same frame, the same header above
          // and footer below, the body where the list was. Fixed to the list's
          // own height so the frame holds still between browse and drill, and
          // clipped rather than spilling past the footer on a long body.
          //
          // Plus the rows the overlay hides: the tab strip and, when a filter
          // is on, its bar. `listHeight` already paid for both, so a band of
          // exactly `listHeight` left the frame three rows short of the
          // terminal under every drill and extension body, five with a filter
          // kept — the bottom border floating above the screen's edge.
          <Box
            flexDirection="column"
            height={
              listHeight + TAB_STRIP_ROWS + (filterActive ? FILTER_BAR_ROWS : 0)
            }
            overflow="hidden"
          >
            {overlayBody}
          </Box>
        ) : railInstead ? null : (
          <Box
            flexDirection="column"
            minHeight={listHeight}
            width={listCols}
            flexShrink={0}
          >
            {/* Dimmed by the rail as well as by an overlay, and for the same
              reason: the arrows are somewhere else. The keymap already shuts the
              list out while the rail holds focus (see the railActive branch in
              useInput), but nothing on screen said so — two lit cursors, one of
              them inert, and no way to tell which ↵ would act on. Recessing the
              list answers that without taking the row you will come back to off
              the screen: its ❯ is still there, in the backdrop's tone. */}
            <Backdrop
              dimmed={!!overlay || railActive}
              absolute={!!overlay}
              height={listHeight}
            >
              <Box flexDirection="column" flexGrow={1}>
                {visibleItems.map((item, i) => (
                  <ItemRow
                    // Prefix the absolute index so keys stay unique even when the
                    // same repo header recurs down a time-sorted list (Done). The
                    // sum viewStart + i is stable per underlying item across scroll.
                    key={`${viewStart + i}:${rowKey(item)}`}
                    item={item}
                    active={viewStart + i === cursor}
                    selected={selected.has(rowKey(item))}
                    login={login}
                    merged={
                      (item.kind === "pr" || item.kind === "issue") &&
                      !!mergedUrls?.includes(item.url)
                    }
                    leaving={
                      (item.kind === "pr" || item.kind === "issue") &&
                      !!leavingUrls?.includes(item.url)
                    }
                    transient={transientOf(transients, item, section.id)}
                    pending={!!pendingKeys?.has(keyOf(item) ?? "")}
                    transitAt={
                      "url" in item ? transitSince?.get(item.url) : undefined
                    }
                    // Computed against section.items, never the visible slice: a
                    // window boundary is not the end of a group, and slicing first
                    // would draw a closing corner wherever the scroll happens to cut.
                    prefix={treePrefix(section.items, viewStart + i)}
                    opensBranch={opensBranch(section.items, viewStart + i)}
                    opensBands={opensBands(section.items, viewStart + i)}
                    sparkFrame={sparkFrame}
                    activity={
                      "url" in item ? activities?.get(item.url) : undefined
                    }
                    activityFrame={activityFrame}
                    promptTyped={
                      promptEntry &&
                      "url" in item &&
                      promptEntry[0] === item.url
                        ? promptTyped
                        : ""
                    }
                    // The PR rows end at `ROW_MAX_COLS`, and so do the two header
                    // kinds, so every band ends on the same column — see
                    // `rowCols` and `RepoHeaderRow`. Tasks and the show-more/less
                    // rows join them now that the cursor paints a band: on the
                    // list's full width theirs ran 40-odd columns past the rest on
                    // a wide terminal. A task row budgets its title off this, so
                    // its title loses the same columns.
                    cols={
                      item.kind === "pr" ||
                      item.kind === "issue" ||
                      item.kind === "repo-header" ||
                      item.kind === "subgroup-header" ||
                      item.kind === "task" ||
                      item.kind === "show-more" ||
                      item.kind === "show-less"
                        ? rowCols
                        : listCols
                    }
                    markerCols={markerCols}
                    // Computed against section.items for the same reason as
                    // markerCols and prefix above: uniformity is a property of the
                    // group, not of whatever the scroll happens to be showing.
                    uniformLabels={uniformLabels}
                    columns={trailingColumns}
                    shed={trailingShed}
                    numberCols={numberCols}
                    // The narrow rows draw neither gutter — see narrow-rows.tsx.
                    focus={narrow ? undefined : focus}
                    typeGutter={typeGutter && !narrow}
                    narrow={narrow}
                    parent={
                      narrow
                        ? parentTaskOf(section.items, viewStart + i)
                        : undefined
                    }
                    // `i > 0` is window-relative and stays that way: the window's
                    // first row never draws its gap, and fitCount does not charge
                    // for one. The rule itself is gapsAbove, shared with fitCount so
                    // the two cannot drift.
                    gap={i > 0 && gapsAbove(section.items, viewStart + i)}
                  />
                ))}
              </Box>
              {hasMore && (
                <Text dimColor>
                  {"  "}↓ {section.items.length - viewStart - visibleCount} more
                </Text>
              )}
            </Backdrop>
            {overlay ? (
              <Box
                flexGrow={1}
                flexDirection="column"
                justifyContent="center"
                alignItems="center"
              >
                {overlay}
              </Box>
            ) : null}
          </Box>
        )}
        {drawRail && !overlayOpen ? (
          <SidePanel
            sidebar={rails}
            liveLabel={liveLabel}
            width={railCols}
            height={listHeight}
            focused={railActive}
            cursor={railAt}
          />
        ) : null}
      </Box>

      {/* One row, always: `listHeight` pays for one. See `fitHints`. */}
      <Box marginTop={1} height={1} overflow="hidden">
        {noticeUp && failure ? (
          <Text color={colors.error} wrap="truncate-middle">
            {failure.notice}
          </Text>
        ) : flash ? (
          <Text color={colors.success} wrap="truncate-middle">
            {flash}
          </Text>
        ) : overlayOpen ? (
          // The overlay's own verbs, plus the way back. `page="nested"` is what
          // appends `⌫ back` and `q quit`, so a body passes only its own keys
          // through `useChrome` — the same contract ink-ui's `Page` offers its
          // nested pages, without re-laying-out the browse frame as one.
          <FooterHints
            hints={fitHints(
              [...(chrome?.hints ?? []), ...tailHints("nested", false)],
              frameCols,
            )}
          />
        ) : (
          <FooterHints hints={fitHints(hints, frameCols)} />
        )}
      </Box>
    </Box>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────

// The body of the frame when the first fetch left nothing to browse. Both
// reasons render here rather than printing, and they SAY WHICH ONE — "nothing
// is open" and "the fetch died" are different answers, and a screen showing
// neither is indistinguishable from a third thing that also went wrong (a scope
// resolved somewhere you did not mean).
//
// It owns its own `useInput` because App cannot: App's hooks all sit above the
// early return that renders this, so a handler there would stay mounted under
// BrowseScreen and fight it for `q` and `r`.
const NoRowsScreen = ({
  reason,
  detail,
  onRetry,
}: {
  reason: "empty" | "failed"
  // What was actually looked at (empty) or what went wrong (failed). Optional on
  // the empty side because only the host knows how to describe its own scope.
  detail?: string
  onRetry: () => void
}) => {
  // `r` only. `q` belongs to the app root's `useAppKeys`, which is mounted above
  // this screen and stays mounted through every phase — including `loading`,
  // where nothing used to bind it at all and a cold fetch could only be left
  // with ctrl+c.
  useInput((input) => {
    if (input === "r") onRetry()
  })
  return (
    <Box flexDirection="column">
      <StatusMessage variant={reason === "empty" ? "info" : "error"}>
        {reason === "empty"
          ? "Nothing open."
          : `Fetch failed — ${detail ?? "no reason reported"}`}
      </StatusMessage>
      {reason === "empty" && detail ? (
        <Box marginTop={1}>
          <Text dimColor>{detail}</Text>
        </Box>
      ) : null}
      <Box marginTop={1}>
        <FooterHints
          hints={[
            ["r", "retry"],
            ["q", "quit"],
          ]}
        />
      </Box>
    </Box>
  )
}

type AppState =
  | { phase: "loading" }
  // The two ways a first fetch ends with no list to browse. They are states
  // rather than a console.log + process.exit because the host may be running us
  // under `alternateScreen: true`, where Ink restores the primary buffer on
  // teardown WITHOUT replaying anything written to the alternate one — so the
  // message was printed and then thrown away, leaving a screen that said
  // nothing at all. A rendered state is the only surface that survives, and it
  // is the right answer for a non-alternate host too.
  | { phase: "empty" }
  | { phase: "failed"; message: string }
  | { phase: "browse"; sections: Section[]; login: string }
  | { phase: "pr"; item: GHItem; sections: Section[]; login: string }
  | { phase: "issue"; item: GHItem; sections: Section[]; login: string }
  | {
      phase: "ext"
      extId: string
      target?: ExtensionTarget
      sections: Section[]
      login: string
    }

// `age` excluded: it's relative ("3d") and drifts each fetch, so it would flag
// "new" as PRs merely get older.
// Every RELATIVE time is stripped, not just `age`. These are strings like "5m"
// and "2d" rendered from a timestamp, so they drift on their own while nothing
// on GitHub moves — and a signature that counts them turns the clock into a
// change. `activityAge` was left in until 2026-08-27, which is why a cockpit
// left open kept lighting up "● new · r apply" over an inbox nobody had touched:
// a row that said 5m now said 6m, and that was the whole of it. `ts` stays in,
// deliberately — it is the underlying timestamp, and when THAT moves something
// really did happen.
const RELATIVE_TIME_KEYS = new Set(["age", "activityAge"])

export const signatureOf = (sections: Section[]): string =>
  JSON.stringify(sections, (k, v) =>
    RELATIVE_TIME_KEYS.has(k) ? undefined : v,
  )

export const App = ({
  fetcher,
  cacheKey,
  title = "inbox",
  detailFor,
  origin,
  jiraBase,
  jiraKeyRe,
  jiraSetupHint,
  jiraTransitions,
  jiraTransitionsFor,
  jiraStatusIcon,
  tabForStatus,
  hasCiStatus,
  ciJob,
  ciFetcher,
  ciPollMs = 60_000,
  stripFetcher,
  stripLabel,
  stripPollMs = 300_000,
  focusLabel,
  focusEmpty,
  watchPath,
  watchDebounceMs = 400,
  // Zero by default, deliberately. A package that adds randomness to its own
  // timing makes every host's tests flaky — this one's went green locally on a
  // lucky draw and red in CI. It is also a host concern: only somebody running
  // several cockpits at once needs the stagger, and only they know how many.
  watchJitterMs = 0,
  extensions,
  tabHelp,
  emptyHint,
  liveLabel,
  onSettled,
  rowFetcher,
  livePollMs = LIVE_POLL_MS,
  liveQuietMs = LIVE_QUIET_MS,
  changeProbe,
  changeProbeMs = CHANGE_PROBE_MS,
  autoApply = false,
}: {
  fetcher: () => Promise<{
    sections: Section[]
    login: string
    ciStatus?: CiStatus | null
    /**
     * What that fetch cost and what is left, if the host's query asked. GitHub
     * answers `rateLimit { cost remaining resetAt }` inside the response for
     * free, so a host that asks pays nothing to know — and an inbox that knows
     * can decline to spend the last of it on a refresh nobody requested.
     */
    budget?: InboxBudget
    /**
     * A rail of containers to stand beside the list — initiatives, epics,
     * whatever this host groups its work under. Omit it and no rail exists: no
     * key, no hint, no columns spent.
     *
     * Part of the fetch result rather than a static prop because it is data, and
     * data that goes stale the same way the rows do.
     */
    sidebar?: Rails
    /**
     * What the reader should look at next, in the host's words — see
     * `FocusSlot`. Part of the fetch result for the same reason the rail is:
     * it goes stale with the rows, and the cache paints it beside them.
     *
     * Absent means the host has no focus feature and no row is drawn; `null`
     * means nothing to point at and draws the dim empty line.
     */
    focus?: FocusSlot | null
  }>
  cacheKey?: string
  /**
   * What the rail calls a row's `live` count, in this host's words — `4 on
   * board` / `off board` on a ticket cockpit. A prop rather than part of the
   * fetch result because it is vocabulary, not data: it never goes stale, and
   * a function would not survive the cache the sidebar is painted from.
   */
  liveLabel?: LiveLabel
  /**
   * Re-read only the rows still settling — PRs whose checks are running — and
   * answer with the whole list laid out again around what they say now.
   *
   * The cheap half of a live inbox. A host keeps the raw data of its last
   * fetch, asks `nodes(ids:)` about these rows alone (`buildHealthQueries`,
   * `mergeHealth` in `@kud/gh`), and lays the merged data out exactly as it
   * would a full fetch — so a row whose verdict now belongs to another band
   * comes back in that band, and the inbox decides when it is allowed to go
   * there. Return `budget` from the response's `rateLimit` so the same guard
   * that pauses auto-refresh pauses this. `null` means nothing to report.
   *
   * Called every `livePollMs` while a row is settling and never otherwise, so
   * leaving it out changes nothing and an idle board spends nothing.
   */
  rowFetcher?: (rows: GHItem[]) => Promise<{
    sections: Section[]
    login: string
    budget?: InboxBudget
  } | null>
  /** How often settling rows are re-read — see `LIVE_POLL_MS`. */
  livePollMs?: number
  /** How long the keyboard must rest before a row may change group or auto-apply — see `LIVE_QUIET_MS`. */
  liveQuietMs?: number
  /**
   * Cheap change probe (e.g. `createNotificationsProbe()` from `@kud/gh` using
   * REST `/notifications` with `If-Modified-Since`). Polled every
   * `changeProbeMs` while browsing and within budget; triggers a background
   * full `fetcher()` only when it resolves to `true`.
   */
  changeProbe?: () => Promise<boolean>
  /** How often `changeProbe` runs — see `CHANGE_PROBE_MS`. */
  changeProbeMs?: number
  /**
   * Apply background fetches automatically once the keyboard has been quiet
   * for `liveQuietMs` (and no drill is open), using the existing transit marks
   * and cursor anchoring instead of parking behind `r apply`. Manual `r`
   * remains as an immediate apply / forced refresh. Default `false`.
   */
  autoApply?: boolean
  // What this inbox is called, for the loading line. The shell is host-agnostic;
  // only the host knows whether it is a cockpit, a board, or something else.
  title?: string
  // The full-screen view for a drilled-into row. Host-supplied for the same
  // reason `extensions` is: the shell knows a row was opened, not what a PR or a
  // mission should look like once it is.
  detailFor?: (ctx: DetailContext) => React.ReactNode
  /** A two-way repo split, and what to call the side on screen. See OriginSplit. */
  origin?: OriginSplit
  // One-line meaning per tab, for the ? legend. Supplied by the host because the
  // tabs themselves are: one cockpit's are GitHub searches, another's are board
  // stages — and only the host knows which it built.
  tabHelp?: [string, string][]
  // One line naming what came back empty, shown under "Nothing open." Host-
  // supplied for the same reason `title` is: the shell knows the list is empty,
  // not which question it asked to get there — and on a scoped run that question
  // is exactly what the reader needs confirmed.
  emptyHint?: string
  jiraBase?: string
  jiraKeyRe?: RegExp
  // How to get Jira configured, in the host's own words (`jira config`), shown
  // after "Jira not configured" in the launcher. The host owns the words because
  // it owns the config; the shell only knows that `jiraBase` is absent.
  jiraSetupHint?: string
  jiraTransitions?: JiraTransition[]
  // The live transitions for a ticket — see BrowseScreen. Threaded straight
  // through to it; App never calls it, it only carries it.
  jiraTransitionsFor?: JiraTransitionsFor
  // Each move's glyph in that submenu, by the status it lands in — see
  // JiraStatusIcon. Absent, the rows stay bare.
  jiraStatusIcon?: JiraStatusIcon
  /**
   * Which tab a moved ticket lands in — see TabForStatus. Supplying it makes
   * moves through `jiraTransitionsFor` optimistic; leaving it out keeps every
   * move waiting on the next fetch, as before.
   */
  tabForStatus?: TabForStatus
  // Reserves a standing CI status row above everything else — loading until
  // the first fetch resolves, then ready/error — so callers that don't wire a
  // job (home's cockpit) see no row at all rather than one that never fills in.
  hasCiStatus?: boolean
  // Name of the job the row is glancing at — shown in the loading/error states,
  // where there's no fetched status to read it from.
  ciJob?: string
  // Optional independent poller for the CI line: the build result moves on its
  // own schedule (a pipeline can start/finish while you sit in the inbox), so
  // it refreshes on its own timer rather than waiting for a full inbox refresh.
  ciFetcher?: () => Promise<CiStatus | null>
  ciPollMs?: number
  /**
   * A standing status strip under the CI line — one row of things and the
   * state each is in, polled on its own timer like the CI line and for the
   * same reason: it is a glance at something that moves on its own schedule.
   * Wiring a fetcher reserves the row; leaving it out draws nothing. `null`
   * from the fetcher means "nothing configured" and is drawn as such, while a
   * rejected poll keeps the last strip up.
   */
  stripFetcher?: () => Promise<StatusStrip | null>
  /** What to call the row before its first answer arrives with a title. */
  stripLabel?: string
  stripPollMs?: number
  /**
   * What to call the focus row. Passing this (or `focusEmpty`) reserves the
   * row from the first paint — a spinner until the fetch lands — while a
   * host that never wires the feature passes neither and draws nothing.
   * Vocabulary, not data: it never goes stale, so it is a prop rather than
   * part of the fetch result.
   */
  focusLabel?: string
  /** The empty sentence, drawn dim after the label when focus comes back null. */
  focusEmpty?: string
  /**
   * A file something else touches when it has changed GitHub on your behalf —
   * a Claude session closing an issue, a script merging a PR. Touching it makes
   * the inbox refetch; it never repaints on its own.
   */
  watchPath?: string
  /** Bursts of writes to collapse into one refetch. */
  watchDebounceMs?: number
  /**
   * Random spread added to `watchDebounceMs`, so several cockpits woken by one
   * signal take turns instead of stampeding. The first to wake fetches and
   * writes the shared cache; the others adopt it and pay nothing.
   *
   * Defaults to 0 — no randomness unless a host asks for it. Set it to comfortably
   * more than one round trip when you expect several instances to be open.
   */
  watchJitterMs?: number
  // Domain extensions the host can mount as full-screen overlays (their -ink
  // assembled bodies). Proven with Jenkins; the browse glances follow.
  extensions?: InboxExtension[]
  /**
   * A mutation settled (succeeded or failed). Called exactly once per
   * invocation of the three optimistic actions: "Remove me as reviewer",
   * "Close issue" → "Close #N", and "Close PR" → "Close #N".
   *
   * On success: `{ ok: true }`. On failure: `{ ok: false; reason }` where
   * `reason` is the first line of the error message/stderr, trimmed and
   * non-empty.
   *
   * When absent, behaviour is identical — the host simply does not receive
   * the settlement signal.
   */
  onSettled?: (item: GHItem, result: SettledResult) => void
}) => {
  // App's own, because the loading and empty frames render HERE rather than in
  // BrowseScreen and need the same height budget it uses — otherwise the frame
  // hugs one line until the fetch lands and then snaps open.
  const { rows } = useWindowSize()
  const frameCols = useFrameCols()
  const narrow = isNarrow(useWindowSize().columns)

  /* The cache is read DURING the first render, not in an effect after it.
     Read in the mount effect, it cost every launch one frame of the loading
     screen — warm cache included — before the board replaced it some 80ms
     later: the header's counts, the tab strip and every row arrived at once
     under a spinner that had just been drawn, which reads as the whole frame
     jumping. Read here, a trusted cache's first frame IS the board. Every
     piece of state the paint seeds (phase, freshness, rail, slot, the
     displayed refs) initialises from this one read. */
  const [launchCache] = useState(() => (cacheKey ? readCache(cacheKey) : null))
  const launchPainted = !!launchCache && launchCache.sections.length > 0

  const [state, setState] = useState<AppState>(() =>
    launchPainted && launchCache
      ? {
          phase: "browse",
          sections: launchCache.sections,
          login: launchCache.login,
        }
      : { phase: "loading" },
  )

  /*
   * `q`, `esc` and `backspace` belong to the APP, not to a screen — mounted
   * once, here, at the only place that is above every phase.
   *
   * Ink runs every active `useInput` on every key, with no order and no
   * propagation, so "who gets esc" cannot be settled by layering handlers: it is
   * settled by there being one claimant. Before this there were five for `q` and
   * eight for `esc`, and a gap nobody had noticed — during `phase: "loading"`
   * NOTHING bound `q`, because App returns above BrowseScreen and NoRowsScreen
   * only mounts on empty or failed, so a cold fetch could be left only with
   * ctrl+c. Mounting here closes that for free.
   *
   * `onQuit` is deliberately not passed: its default is Ink's own `exit()`,
   * which unmounts and hands the terminal back — byte-for-byte what the two
   * bindings this replaces did, minus two `useApp()` calls. `atRoot` is left at
   * its default `"ignore"`, because a key that sometimes quits is a key you
   * flinch from.
   *
   * The peels are refs rather than a registry: each screen owns a priority order
   * over its OWN booleans and publishes it as a plain function. That is not a
   * back stack, and `@kud/ink-ui`'s own manual is explicit that it must not
   * become one.
   */
  const browsePeel = useRef<(() => boolean) | null>(null)
  const drillPeel = useRef<(() => boolean) | null>(null)
  const [typing, setTyping] = useState(false)

  // What the open overlay claims in the persistent chrome: the header
  // breadcrumb and the footer's verbs, set through `useChrome` by whatever is
  // mounted in the content area. Owned here rather than in BrowseScreen because
  // the overlay is mounted by App and the chrome outlives any one screen —
  // BrowseScreen only reads it. See `sameChrome` for why the setter compares.
  const [chromeSpec, setChromeSpec] = useState<ChromeSpec>({})
  const setChrome = useCallback(
    (next: ChromeSpec) =>
      setChromeSpec((prev) => (sameChrome(prev, next) ? prev : next)),
    [],
  )
  const chromeValue = useMemo<ChromeState>(
    () => ({ scope: chromeSpec.scope, hints: chromeSpec.hints, setChrome }),
    [chromeSpec, setChrome],
  )

  // The list's quit guard (see BrowseScreen's `quitGuardRef`): asked first, so a
  // run in flight costs one more `q` rather than a half-landed pull request.
  const quitGuard = useRef<(() => boolean) | null>(null)
  const { exit } = useApp()

  useAppKeys({
    isActive: !typing,
    onQuit: () => {
      if (quitGuard.current?.()) return
      exit()
    },
    onBack: () => {
      // Inside a drill the drill's own layers peel first; when it reports none
      // left, closing the drill IS the next layer out. An `ext` body registers
      // no peel, so it closes on the first press, which is what it did before.
      if (
        state.phase === "pr" ||
        state.phase === "issue" ||
        state.phase === "ext"
      ) {
        if (drillPeel.current?.()) return true
        setState({
          phase: "browse",
          sections: state.sections,
          login: state.login,
        })
        return true
      }
      return browsePeel.current?.() ?? false
    },
  })
  const [pending, setPending] = useState<{
    sections: Section[]
    login: string
  } | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [fetchedAt, setFetchedAt] = useState<number | null>(
    launchPainted && launchCache ? launchCache.at : null,
  )
  const [refreshError, setRefreshError] = useState<{
    message: string
    at: number
  } | null>(null)
  // Unlike sections (gated behind "r apply" so the list doesn't shift under
  // you mid-browse), CI status updates the moment a fresh fetch resolves —
  // it's a glance, not something you're navigating. Only updated on a
  // *successful* fetch (see revalidate) — a transient revalidate error leaves
  // the last-known status up rather than flashing to "unavailable".
  const [ciStatusState, setCiStatusState] = useState<CiStatusState>({
    kind: "loading",
  })
  // Apply a CI result without re-rendering when nothing meaningful changed —
  // returning the previous state reference makes React bail out, so a poll that
  // finds the same build (the common case) causes no repaint at all.
  const applyCiStatus = (status: CiStatus | null) =>
    setCiStatusState((prev) => {
      const next = toCiStatusState(status)
      return sameCiStatusState(prev, next) ? prev : next
    })
  const hasStrip = !!stripFetcher
  // Either label prop reserves the focus row, drawn as a spinner until the fetch
  // lands.
  const hasFocusSlot = focusLabel !== undefined || focusEmpty !== undefined
  const [stripState, setStripState] = useState<StripStatusState>({
    kind: "loading",
  })
  // Same bail-out as the CI line: a poll that says what the last one said is
  // the common case and must not repaint the screen. Compared on the marks
  // rather than the age, which drifts every poll by construction.
  const applyStrip = (strip: StatusStrip | null) =>
    setStripState((prev) => {
      const next: StripStatusState = { kind: "ready", strip }
      if (prev.kind !== "ready") return next
      return stripSignature(prev.strip) === stripSignature(strip) ? prev : next
    })
  // Serialised sections currently on screen — so "is fresh different?" compares
  // against what the user is looking at, not against the (already-stale) cache.
  const displayedKey = useRef<string>(
    launchPainted && launchCache ? signatureOf(launchCache.sections) : "",
  )
  // The sections themselves, for the same reason one level finer: the key says
  // THAT the list moved, these say which rows did. A ref rather than reading
  // `state`, because showData is called from callbacks that closed over an
  // older render and would diff against a list nobody is looking at.
  const displayedSections = useRef<Section[]>(
    launchPainted && launchCache ? launchCache.sections : [],
  )
  const [transients, setTransients] =
    useState<Map<string, Transient>>(NO_TRANSIENTS)
  // Which tab each marked row sits in. A ref, not state: it is read inside the
  // hold's effect, which already reruns whenever the marks themselves change.
  const transitTabs = useRef<Map<string, string>>(new Map())
  // When each tab's hold started — the moment the reader first arrived on it
  // while it held marks. State rather than a ref: the settling effect has to
  // rerun when a clock starts, and a tab with no entry has no clock at all.
  const [heldSince, setHeldSince] = useState<Map<string, number>>(NO_HOLDS)
  // The tab the reader is actually looking at, reported up by BrowseScreen.
  const [visibleTab, setVisibleTab] = useState("")

  /* The one funnel where the displayed list changes, which makes it the one
     place that can say what changed. Applying used to swap one list for another
     and leave you to spot the difference against a frame the terminal had
     already scrolled away — the reason the manual gate felt like a cost rather
     than a control. */
  const showData = (
    sections: Section[],
    login: string,
    fetched = true,
    narrate = true,
  ) => {
    const before = displayedSections.current
    displayedSections.current = sections
    displayedKey.current = signatureOf(sections)
    // A patch is not a fetch. It must not stamp the list as fresh, and it must
    // not discard a fetch still waiting behind `r` — that one has the patch
    // laid over it separately, in `hold`.
    if (fetched) {
      setPending(null)
      deferredRegroup.current = null
      setFetchedAt(Date.now())
    }

    // First paint has nothing to have changed FROM. Every row is technically
    // new and flagging them all says nothing, so it opens quiet.
    if (before.length === 0) {
      transitTabs.current = new Map()
      setTransients(NO_TRANSIENTS)
      setState({ phase: "browse", sections, login })
      return
    }

    const { transients: fresh, union, counts } = diffSections(before, sections)
    // The same words the pending indicator used a keypress ago, now in the past
    // tense. Set before the early return below, so a refresh whose marks all
    // settle instantly still leaves nothing stale behind it.
    setAppliedSummary(narrate ? summariseDiff(counts) : "")
    // Marks no tab has shown yet survive into this refresh. The hold is spent
    // per tab, so an unseen marker is a promise the cockpit has not kept —
    // dropping it here would make a second `r` the way to lose the news the
    // first one brought.
    const marks = new Map(fresh)
    for (const [key, mark] of transients)
      if (!marks.has(key)) marks.set(key, mark)
    // A carried-forward mark whose row is nowhere in the new union has no tab
    // left to settle it, and nothing on screen to attach to. Drop it.
    const tabs = tabsOfMarks(union, marks)
    for (const key of [...marks.keys()]) if (!tabs.has(key)) marks.delete(key)

    if (marks.size === 0) {
      transitTabs.current = new Map()
      setAppliedSummary("")
      setTransients(NO_TRANSIENTS)
      setState({ phase: "browse", sections, login })
      return
    }

    // Render the union — departing rows still standing where they were. Each
    // tab settles onto the real list on its own clock, once it has been seen.
    transitTabs.current = tabs
    setTransients(marks)
    setState({ phase: "browse", sections: union, login })
  }

  /* Spend one tab's hold and settle it.
     Only the departing rows separate the union from the real list, so settling
     is dropping them — not restoring the section wholesale, which would also
     undo any optimistic removal made during the hold. */
  const settleTab = (tabId: string, marks: Map<string, Transient>) => {
    const keys = [...transitTabs.current]
      .filter(([, tab]) => tab === tabId)
      .map(([key]) => key)
    for (const key of keys) transitTabs.current.delete(key)
    // Both kinds of departure settle the same way: what separates the union
    // from the real list is a row standing in a tab it has left, whether it left
    // the board or only moved to another tab.
    const gone = new Set(
      keys
        .filter((key) => {
          const mark = marks.get(key)
          return !!mark && isDeparture(mark)
        })
        .map(rowKeyOfMark),
    )
    setTransients((prev) => {
      const next = new Map(prev)
      for (const key of keys) next.delete(key)
      return next.size === 0 ? NO_TRANSIENTS : next
    })
    setState((prev) =>
      prev.phase !== "browse"
        ? prev
        : {
            ...prev,
            sections: prev.sections.map((section) =>
              section.id !== tabId
                ? section
                : {
                    ...section,
                    items: section.items.filter((item) => {
                      const key = keyOf(item)
                      return !(key && gone.has(key))
                    }),
                  },
            ),
          },
    )
  }

  /* Arriving on a tab starts its clock — and nothing stops it again.
     Arriving is the whole event the hold exists for: a marker has to survive
     being noticed, not be waited out. Standing on the tab for the full hold to
     watch news you have already read expire is the reader serving the
     animation, so the stamp is taken once, on arrival, and the tab settles on
     wall time wherever you happen to be by then.

     A tab nobody has opened has no entry here and no clock, which is the half
     of the promise that still stands: unread news keeps its marker for as long
     as it takes you to come and collect it. */
  useEffect(() => {
    const held = new Set(transitTabs.current.values())
    const arrived =
      state.phase === "browse" && !!visibleTab && held.has(visibleTab)
    setHeldSince((prev) => {
      // A tab that no longer holds marks loses its clock, so the next news to
      // land there gets a fresh hold rather than inheriting a spent one.
      const next = new Map([...prev].filter(([tab]) => held.has(tab)))
      if (arrived && !next.has(visibleTab)) next.set(visibleTab, Date.now())
      const same =
        next.size === prev.size && [...next.keys()].every((t) => prev.has(t))
      return same ? prev : next.size === 0 ? NO_HOLDS : next
    })
  }, [transients, visibleTab, state.phase])

  /* Spend every clock that has run out, on whatever tab it belongs to.
     Not scoped to the visible tab: leaving is not a reason to freeze a hold,
     only a reason never to have started one. Behind a drill view there is no
     list to settle onto, so the timer waits — but the clock does not, so coming
     back to a hold that expired in there settles it at once. */
  useEffect(() => {
    if (transients.size === 0 || heldSince.size === 0) return
    if (state.phase !== "browse") return
    const held = new Set(transitTabs.current.values())
    const running = [...heldSince].filter(([tab]) => held.has(tab))
    if (running.length === 0) return
    const remaining = (at: number) => at + TRANSIT_HOLD_MS - Date.now()
    const timer = setTimeout(
      () => {
        for (const [tab, at] of running)
          if (remaining(at) <= 0) settleTab(tab, transients)
      },
      Math.max(0, Math.min(...running.map(([, at]) => remaining(at)))),
    )
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transients, heldSince, state.phase])

  // What is waiting behind `r`, in words, so the indicator is worth its keypress.
  const pendingSummary = useMemo(
    () =>
      pending
        ? summariseDiff(
            diffSections(displayedSections.current, pending.sections).counts,
          )
        : "",
    [pending],
  )

  /**
   * Whether an UNREQUESTED fetch is affordable. Manual `r` is never gated: the
   * budget is a reason to stop spending it on your behalf, never a reason to
   * refuse what you asked for.
   *
   * Priced in whole fetches, because that is the unit that runs out — the query
   * costs ~73 points and the pool is 5,000, so "some points left" and "another
   * fetch left" are different questions and only the second one matters.
   */
  const canAffordAuto = (): boolean => {
    const known = budget ?? (cacheKey ? readCache(cacheKey)?.budget : null)
    if (!known) return true
    if (new Date(known.resetAt).getTime() <= Date.now()) return true
    // Two, not one: the last fetch in the window should be yours to spend.
    return known.remaining >= Math.max(known.cost, 1) * 2
  }

  const revalidate = (manual = false, apply = false) => {
    // The FIRST fetch is never gated, whatever the budget. There is nothing on
    // screen to preserve yet, and declining it strands the app on "loading"
    // with no rows, no error and no way forward — the pause notice renders in
    // BrowseScreen, which is not even mounted in that phase. A budget is a
    // reason to stop refreshing something you can already see; it is never a
    // reason to show you nothing at all.
    const gated = !manual && !!displayedKey.current
    if (gated && !canAffordAuto()) {
      setSkippedForBudget(true)
      return
    }
    setSkippedForBudget(false)
    if (manual) setRefreshing(true)
    fetcher()
      .then((fetched) => {
        // Rows the search went quiet about are carried forward before anything
        // reads the fetch — the cache included, so a held row survives a
        // relaunch with its `heldSince` and the hold still expires on time.
        const fresh = {
          ...fetched,
          sections: reconcile(
            displayedSections.current,
            fetched.sections,
            Date.now(),
          ),
        }
        if (fresh.budget) setBudget(fresh.budget)
        // The focus arrives with the fetch and goes stale with it, so it is
        // applied the moment a fresh one resolves — a glance, not something
        // navigated, exactly like the rail one line below. An answer that omits
        // it leaves the last one standing rather than blanking the row.
        if (fresh.focus !== undefined) setFocus(fresh.focus)
        // Applied at once rather than through the manual-apply gate. That gate
        // exists so the LIST cannot reshuffle under you mid-read; the rail holds
        // no cursor and nothing is being read down it, so holding it back would
        // only leave a stale roadmap standing beside fresh rows.
        if (fresh.sidebar !== undefined) setSidebar(fresh.sidebar)
        if (cacheKey) writeCache(cacheKey, fresh)
        setRefreshing(false)
        setFetchedAt(Date.now())
        setRefreshError(null)
        if (hasCiStatus) applyCiStatus(fresh.ciStatus ?? null)
        receive(fresh, apply)
      })
      .catch((err) => {
        setRefreshing(false)
        // The same mapper the actions use, for what gh itself said. It matters
        // more here than there: an action failure flashes beside a list that
        // already proves gh works, whereas this is the FIRST thing a new host
        // ever renders, and `gh auth login` is the single likeliest thing it
        // needs to say. The raw line survives on the end either way.
        const message = explainFetchFailure(err)
        // Nothing on screen yet, so there is no list to flash the error beside —
        // it becomes the whole screen instead. It must NOT be printed and exited:
        // see AppState, where the alternate buffer eats exactly that.
        if (!displayedKey.current) {
          setState({ phase: "failed", message })
          return
        }
        setRefreshError({ message, at: Date.now() })
      })
  }

  /**
   * What to do with a result, wherever it came from — our own fetch, or a
   * sibling cockpit's, adopted off the shared cache. One function, because the
   * two must behave identically: a result adopted from disk still has to pass
   * the manual-apply gate rather than reshuffling the list under you.
   */
  const receive = (
    truth: { sections: Section[]; login: string },
    apply = false,
  ) => {
    // The server's answer first decides which patches it has caught up with,
    // then wears the rest. Everything below — the gate, the diff, the marks —
    // sees only the patched list, which is how a fetch that predates a move
    // cannot narrate the row bouncing back.
    overrides.current = pruneOverrides(
      overrides.current,
      truth.sections,
      Date.now(),
    )
    setOverrideRev((n) => n + 1)
    const fresh = {
      ...truth,
      sections: applyOverrides(truth.sections, overrides.current),
    }
    const freshKey = signatureOf(fresh.sections)
    if (apply && displayedKey.current) {
      showData(fresh.sections, fresh.login)
      return
    }
    if (!displayedKey.current) {
      if (fresh.sections.length === 0) {
        setState({ phase: "empty" })
        return
      }
      showData(fresh.sections, fresh.login)
    } else if (freshKey !== displayedKey.current) {
      // A changed signature is necessary but not sufficient. Belt and
      // braces for the class of bug `activityAge` was one instance of: if
      // the diff finds nothing entering, leaving or moving, then whatever
      // drifted is something the reader cannot see, and asking them to
      // press `r` to apply it spends attention on nothing. Swap silently
      // and keep the fresher data.
      const { counts } = diffSections(displayedSections.current, fresh.sections)
      if (counts.added + counts.removed + counts.changed === 0)
        showData(fresh.sections, fresh.login)
      else setPending(fresh)
    } else {
      setPending(null)
    }
  }

  const applyOrRefresh = () => {
    if (pending) showData(pending.sections, pending.login)
    else revalidate(true)
  }

  /*
   * Live rows: a verdict ticks where it stands, a regroup waits for a pause.
   *
   * Two speeds, because the two changes cost the reader different things. A
   * status going from running to passed moves nothing — the row keeps its line,
   * the cursor keeps its row — so it lands the moment the answer does, marked
   * `updated` with the same ramp any refreshed row plays. A verdict that also
   * changes whose move it is would shift every row below it, and doing that
   * between two keypresses is the reshuffle the `r apply` gate exists to stop.
   * So that half is HELD: the row shows its new status in its old place, and
   * once the keyboard has been quiet for `liveQuietMs` (and no drill is open)
   * the regroup lands through `showData` like any applied fetch — `moved-out`
   * dissolving where it stood, `moved-in` filling in where it went, the tab
   * pulsing if that is somewhere else. No new motion, and nothing silent.
   *
   * Never through `receive`. That path parks anything with a changed health
   * token behind `r apply`, which would make the cheap poll pay to learn
   * something and then hide it.
   */
  const deferredRegroup = useRef<{
    sections: Section[]
    login: string
    // When the verdict ticked in place. The regroup never lands in the same
    // beat: the reader sees WHY the row is about to move (running → passed)
    // before it moves, so the travel reads as a consequence rather than a jump.
    at: number
  } | null>(null)
  const [regroupRev, setRegroupRev] = useState(0)
  // Any key, whatever it does — a key swallowed by a prompt is still a person
  // at the keyboard, and the regroup is waiting on exactly that person.
  const lastTouchAt = useRef(0)
  useInput(() => {
    lastTouchAt.current = Date.now()
  })

  const receiveLive = (truth: {
    sections: Section[]
    login: string
    budget?: InboxBudget
  }) => {
    if (truth.budget) setBudget(truth.budget)
    const next = applyOverrides(
      reconcile(displayedSections.current, truth.sections, Date.now()),
      overrides.current,
    )
    // A full fetch waiting behind `r` predates this answer. Applying it later
    // must not tick the row back to running.
    setPending((p) =>
      p ? { ...p, sections: patchInPlace(p.sections, next) } : p,
    )
    // Not narrated: "1 moved" over a row that did not move is the header
    // telling a small lie, and the `updated` mark already says which row.
    if (samePlacement(displayedSections.current, next)) {
      deferredRegroup.current = null
      showData(next, truth.login, false, false)
      return
    }
    showData(
      patchInPlace(displayedSections.current, next),
      truth.login,
      false,
      false,
    )
    deferredRegroup.current = {
      sections: next,
      login: truth.login,
      at: Date.now(),
    }
    setRegroupRev((n) => n + 1)
  }

  // Through refs, because both run from timers that closed over an older
  // render, and `showData` reads the marks from state.
  const liveInFlight = useRef(false)
  const liveTick = useRef<() => void>(() => {})
  liveTick.current = () => {
    if (!rowFetcher || liveInFlight.current) return
    // The auto-refresh guard, unchanged: when the pool cannot afford two full
    // fetches, background spend stops and the inbox says it is paused. The
    // last points are the reader's to spend on `r`, not a timer's.
    if (!canAffordAuto()) {
      setSkippedForBudget(true)
      return
    }
    const rows = settlingRows(displayedSections.current)
    if (rows.length === 0) return
    liveInFlight.current = true
    rowFetcher(rows)
      .then((answer) => {
        if (answer) receiveLive(answer)
      })
      // Silent on purpose: the row keeps its last known verdict, which is true
      // as of the last answer, and the next full fetch reconciles it.
      .catch(() => {})
      .finally(() => {
        liveInFlight.current = false
      })
  }
  const landRegroup = useRef<() => boolean>(() => true)
  landRegroup.current = () => {
    const held = deferredRegroup.current
    if (!held) return true
    // Landing calls setState({ phase: "browse" }) — from a drill that would
    // throw the reader out of the PR they opened.
    if (state.phase !== "browse") return false
    deferredRegroup.current = null
    showData(
      applyOverrides(held.sections, overrides.current),
      held.login,
      false,
    )
    return true
  }

  // Keyed on WHICH rows are settling, so the timer exists only while there is
  // something to ask about and stops the moment the last check finishes.
  const settlingKey =
    rowFetcher && state.phase === "browse"
      ? settlingRows(state.sections)
          .map((row) => row.url)
          .join("\n")
      : ""
  useEffect(() => {
    if (!settlingKey) return
    const timer = setInterval(() => liveTick.current(), livePollMs)
    return () => clearInterval(timer)
  }, [settlingKey, livePollMs])

  useEffect(() => {
    if (!deferredRegroup.current) return
    let timer: ReturnType<typeof setTimeout>
    const attempt = () => {
      const wait = regroupWait(
        Math.max(lastTouchAt.current, deferredRegroup.current?.at ?? 0),
        Date.now(),
        liveQuietMs,
      )
      if (wait === 0 && landRegroup.current()) return
      timer = setTimeout(attempt, Math.max(wait, 250))
    }
    timer = setTimeout(
      attempt,
      regroupWait(
        Math.max(lastTouchAt.current, deferredRegroup.current?.at ?? 0),
        Date.now(),
        liveQuietMs,
      ),
    )
    return () => clearTimeout(timer)
  }, [regroupRev, liveQuietMs])

  /*
   * Layer 2: cheap change probe (e.g. conditional REST /notifications).
   * Polled on `changeProbeMs` while browsing and within budget; triggers a
   * full background `revalidate(false)` only when the probe says something
   * moved. Errors stay silent so a transient blip leaves the board standing.
   */
  const probeInFlight = useRef(false)
  const probeTick = useRef<() => void>(() => {})
  probeTick.current = () => {
    if (!changeProbe || probeInFlight.current) return
    if (!canAffordAuto()) {
      setSkippedForBudget(true)
      return
    }
    probeInFlight.current = true
    changeProbe()
      .then((changed) => {
        if (changed) revalidate(false)
      })
      .catch(() => {})
      .finally(() => {
        probeInFlight.current = false
      })
  }
  const probeActive = Boolean(changeProbe) && state.phase === "browse"
  useEffect(() => {
    if (!probeActive) return
    const timer = setInterval(() => probeTick.current(), changeProbeMs)
    return () => clearInterval(timer)
  }, [probeActive, changeProbeMs])

  /*
   * Layer 3: auto-apply full background fetches once the keyboard rests.
   * Holds `pending` while keys are being pressed or a drill is open (so `r`
   * can still force an immediate apply), then lands it through `showData` with
   * the existing transit marks, tab pulse, and cursor-key anchor.
   */
  const landPending = useRef<() => boolean>(() => true)
  landPending.current = () => {
    if (!pending) return true
    if (state.phase !== "browse") return false
    showData(pending.sections, pending.login)
    return true
  }
  useEffect(() => {
    if (!autoApply || !pending) return
    let timer: ReturnType<typeof setTimeout>
    const attempt = () => {
      const wait = regroupWait(lastTouchAt.current, Date.now(), liveQuietMs)
      if (wait === 0 && landPending.current()) return
      timer = setTimeout(attempt, Math.max(wait, 250))
    }
    timer = setTimeout(
      attempt,
      regroupWait(lastTouchAt.current, Date.now(), liveQuietMs),
    )
    return () => clearTimeout(timer)
  }, [autoApply, pending, liveQuietMs, state.phase])

  /*
   * Patches the reader made ahead of the server, keyed by row. A ref because
   * `receive` reads it from callbacks that closed over an older render; the
   * revision is only there to repaint what is derived from it — the `◌` rows
   * and the failure line.
   */
  const overrides = useRef<Map<string, Override>>(new Map())
  const [overrideRev, setOverrideRev] = useState(0)
  const failureSeq = useRef(0)
  const pendingKeys = useMemo(
    () =>
      new Set(
        [...overrides.current]
          .filter(([, o]) => o.phase === "inflight")
          .map(([key]) => key),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [overrideRev],
  )
  const failure = useMemo(() => {
    const failed = failedOverrides(overrides.current)
    const notice = failureNotice(failed)
    const seq = failed[0]?.[1].failure?.seq
    return notice && seq != null ? { notice, seq } : undefined
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overrideRev])

  /*
   * Lay a new patch over what is on screen, and over a fetch waiting behind
   * `r` if there is one — applying that later must not undo the move. Laid
   * over the DISPLAYED list rather than a remembered fetch because every patch
   * names an end state, so laying one twice is the same as laying it once.
   */
  const hold = (key: string, override: Override): OptimisticHandle => {
    overrides.current = new Map(overrides.current).set(key, override)
    setOverrideRev((n) => n + 1)
    const one = new Map([[key, override]])
    if (state.phase === "browse")
      showData(
        applyOverrides(displayedSections.current, one),
        state.login,
        false,
      )
    setPending((p) =>
      p ? { ...p, sections: applyOverrides(p.sections, one) } : p,
    )
    // Answers land on THIS patch only. A newer move on the same row has
    // replaced it in the map, and a late answer from the older request is not
    // news about the newer one.
    const answer = (next: Partial<Override>) => {
      if (overrides.current.get(key) !== override) return
      overrides.current = new Map(overrides.current).set(key, {
        ...override,
        ...next,
      })
      setOverrideRev((n) => n + 1)
    }
    return {
      // Answered yes: only now does the hold clock matter — see OVERRIDE_HOLD_MS.
      settled: () => answer({ phase: "sent", since: Date.now() }),
      failed: (err) =>
        answer({
          phase: "failed",
          failure: { reason: explainGhAction(err), seq: ++failureSeq.current },
        }),
    }
  }

  const optimisticMove = tabForStatus
    ? (
        task: TaskRow,
        to: { name: string; category?: string },
      ): OptimisticHandle | undefined => {
        const key = keyOf(task)
        const toSection = tabForStatus(to)
        if (!key || !toSection) return undefined
        return hold(key, {
          patch: { kind: "move", toSection, fields: { status: to.name } },
          action: "move",
          label: task.ticket ?? task.key,
          since: Date.now(),
          phase: "inflight",
        })
      }
    : undefined

  /*
   * Every other row action, through the same hold. Unlike a move it needs
   * nothing from the host: a close names its end state (off the board) without
   * knowing how the host lays out its tabs, so there is no prop to gate it on.
   * Merge is deliberately NOT routed here — see `markMerged`, which waits for
   * GitHub's yes before it celebrates.
   */
  const optimistic = (
    item: AnyItem,
    change: OptimisticChange,
  ): OptimisticHandle | undefined => {
    const key = keyOf(item)
    if (!key) return undefined
    return hold(key, {
      patch: change.patch,
      action: change.action,
      label: rowLabelOf(item),
      since: Date.now(),
      phase: "inflight",
    })
  }

  // Where each row a patch has taken out of its tab now belongs: the target tab
  // for a move, null for a remove. The tab it left stops counting it at once —
  // see `countedSections`.
  const departing = useMemo(
    () =>
      new Map<string, string | null>(
        [...overrides.current].flatMap(
          ([key, { patch }]): [string, string | null][] =>
            patch.kind === "remove"
              ? [[key, null]]
              : patch.kind === "move"
                ? [[key, patch.toSection]]
                : [],
        ),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [overrideRev],
  )

  /*
   * `w`: drop the newest failed patch and ask the server where the row really
   * is. Never a replay of the list from before the action — that list is as
   * old as the action, and anything else that moved meanwhile would move back
   * with it. Applied straight through rather than parked behind `r`: the
   * reader asked for exactly this list, so the gate has nothing to protect.
   */
  const restore = () => {
    const newest = failedOverrides(overrides.current)[0]
    if (!newest) return
    const next = new Map(overrides.current)
    next.delete(newest[0])
    overrides.current = next
    setOverrideRev((n) => n + 1)
    if (cacheKey) invalidateCache(cacheKey)
    revalidate(true, true)
  }

  /* Drop the cache the instant a mutation lands, then refresh once GitHub has
     had a moment to settle. The delay used to sit at each call site as a bare
     `setTimeout(…, 1500)`; the drop has to be synchronous and here, because the
     window between acting and refreshing is exactly when a quit would strand
     pre-action rows on disk. */
  const onActed = () => {
    if (cacheKey) invalidateCache(cacheKey)
    setTimeout(() => applyOrRefresh(), 1500)
  }

  useEffect(() => {
    /* The whole point of the cache, and it was missing. This used to revalidate
       unconditionally, so the cached paint bought a fast first frame and saved
       nothing — 73 GraphQL points on every launch, however recently the last
       one ran. `r` still refetches on demand (`revalidate(true)`), and an action
       drops the entry outright, so nothing here can strand you on stale rows. */
    if (!launchPainted || !isFresh(launchCache)) revalidate()
  }, [])

  // Poll the CI status on its own timer (independent of the gated inbox
  // refresh), applying each result immediately — it's a glance, not something
  // you navigate. A failed poll leaves the last-known status up rather than
  // flashing to "unavailable"; a null result (no build / not configured) is a
  // real "error" state. Only runs when a fetcher is wired and the row is shown.
  useEffect(() => {
    if (!hasCiStatus || !ciFetcher) return
    let live = true
    const poll = () => {
      ciFetcher()
        .then((status) => {
          if (!live) return
          applyCiStatus(status)
        })
        .catch(() => {})
    }
    poll()
    const id = setInterval(poll, ciPollMs)
    return () => {
      live = false
      clearInterval(id)
    }
  }, [hasCiStatus, ciFetcher, ciPollMs])

  // The strip polls the same way, on its own (slower) clock — the host's
  // provider is expected to cache behind this, so a poll that arrives inside
  // its TTL costs one function call.
  useEffect(() => {
    if (!stripFetcher) return
    let live = true
    const poll = () => {
      stripFetcher()
        .then((strip) => {
          if (!live) return
          applyStrip(strip)
        })
        .catch(() => {})
    }
    poll()
    const id = setInterval(poll, stripPollMs)
    return () => {
      live = false
      clearInterval(id)
    }
  }, [stripFetcher, stripPollMs])

  /* The signal path, and where it deliberately stops.
   *
   * A poller asks "has anything changed?" on a fixed beat and is wrong twice:
   * it burns quota on the long stretches where nothing has, and it is still up
   * to a full interval late when something does. A stamp file inverts it — the
   * thing that made the change says so, and this fires only then.
   *
   * It ends at `revalidate()`, NOT `onActed()`. The fetch is free to happen in
   * the background; the REPAINT is not, and stays behind `r`. A list that
   * reshuffles itself while you are reading it is the thing the manual gate
   * exists to prevent, and a signal that bypassed the gate would reintroduce
   * exactly that, just with better timing.
   *
   * Watch the DIRECTORY, not the file. A file that does not exist yet cannot be
   * watched at all, and an atomic write (write-temp-then-rename, which is what
   * anything careful does) replaces the inode — so a file watch goes deaf after
   * the first signal it receives, which is the worst available failure: it works
   * once, in testing, and never again.
   */
  useEffect(() => {
    if (!watchPath) return
    const dir = dirname(watchPath)
    const name = basename(watchPath)
    if (!existsSync(dir)) return
    let timer: ReturnType<typeof setTimeout> | null = null
    let live = true
    let watcher: ReturnType<typeof watch>
    try {
      watcher = watch(dir, (_event, changed) => {
        if (!live || (changed && changed !== name)) return
        // Coalesce: one `touch` raises several events, and a burst of closed
        // issues should cost one fetch, not one each.
        if (timer) clearTimeout(timer)
        const firedAt = Date.now()
        // Jitter, or the sharing below buys nothing: every cockpit hears the
        // same signal and debounces by the same fixed amount, so all of them
        // would check the cache in the same millisecond, all miss, and all
        // fetch — which is the behaviour this is meant to replace. Spread out,
        // the first to wake pays and the rest find its answer waiting.
        //
        // Worst case is a lost race and today's behaviour, never worse.
        const delay =
          watchDebounceMs + Math.floor(Math.random() * watchJitterMs)
        timer = setTimeout(() => {
          if (!live) return
          // One signal wakes EVERY running cockpit, and each used to pay the
          // full query for the same answer — three open cockpits turned one
          // closed issue into three fetches. The cache is shared on disk and
          // keyed per scope, so a sibling that already refetched since the
          // signal has exactly what we would pay for.
          //
          // Strictly AFTER the signal: a cache entry written before it is stale
          // by definition, because the signal is what says the world moved.
          const shared = cacheKey ? readCache(cacheKey) : null
          if (shared && shared.at > firedAt) {
            receive({ sections: shared.sections, login: shared.login })
            if (shared.sidebar) setSidebar(shared.sidebar)
            if (shared.focus !== undefined) setFocus(shared.focus)
            setFetchedAt(shared.at)
            return
          }
          revalidate()
        }, delay)
      })
    } catch {
      // An unwatchable directory costs the signal, never the inbox.
      return
    }
    return () => {
      live = false
      if (timer) clearTimeout(timer)
      watcher.close()
    }
  }, [watchPath, watchDebounceMs])

  // Merged rows live here rather than in BrowseScreen because the row has to
  // survive the trip back from the drill view, and BrowseScreen is remounted by
  // that navigation — state parked there would be gone before the first frame.
  // Seeded from disk so a cold launch knows the budget BEFORE its first fetch —
  // the one moment it has no response to read it from, and the moment a third
  // cockpit opening on an exhausted account does the most damage.
  const [budget, setBudget] = useState<InboxBudget | null>(() =>
    cacheKey ? (readCache(cacheKey)?.budget ?? null) : null,
  )
  // Its own state rather than a field on the browse phase: the rail is not rows.
  // It never enters the diff, never joins the union, and never waits on a tab's
  // hold — putting it in there would have meant threading it through every
  // setState that only ever meant to change the list.
  // What the applied refresh did, in the same words the pending indicator used a
  // keypress earlier. Kept in App rather than derived in the header because only
  // the apply knows it: by the time the header renders, the diff that produced it
  // has been folded into the marks and the counts are gone.
  const [appliedSummary, setAppliedSummary] = useState("")
  // The rail paints with the rows it was cached beside. Left out, a fresh
  // cache — the case where nothing refetches — launched with no rail at
  // all: `i` was gated on a sidebar that had not arrived, and would not.
  const [sidebar, setSidebar] = useState<Rails | undefined>(
    launchPainted ? launchCache?.sidebar : undefined,
  )
  // The focus slot's current answer. Its own state rather than a field on the
  // browse phase, for the same reason the rail is: it is not rows, never
  // enters the diff, and never waits on a tab's hold.
  // The slot seeds the same way: a launch that trusts the cache never
  // refetches, so a focus left out of the paint is a slot stuck on
  // a spinner. Carried as read — `null` is the real "nothing to focus on"
  // and must survive the paint as one.
  const [focus, setFocus] = useState<FocusSlot | null | undefined>(
    launchPainted ? launchCache?.focus : undefined,
  )
  // An automatic refresh declined itself. Worth saying: silence here is
  // indistinguishable from a cockpit that simply has nothing new, and the reader
  // would keep waiting for rows that were never coming.
  const [skippedForBudget, setSkippedForBudget] = useState(false)

  const [mergedUrls, setMergedUrls] = useState<string[]>([])
  const [leavingUrls, setLeavingUrls] = useState<string[]>([])
  // When each departure began. A ref rather than state: it is written in the
  // keypress handler immediately before the `setLeavingUrls` that causes the
  // render which reads it, so it is never the thing a repaint is waiting on.
  const leavingSince = useRef<Map<string, number>>(new Map())
  /**
   * Where every animating row is counting from, in one map for the list.
   *
   * Two origins, because the two kinds of transit begin at different moments. A
   * departure starts when you pressed the key. A REFRESH mark starts when you
   * arrived on the tab holding it — not when the refresh found it, which may
   * have been minutes ago behind a tab you were not on, and a ramp that played
   * out unwatched would leave you the last frame and nothing else. That is the
   * same instant `heldSince` already stamps for the hold, so the ramp and the
   * hold now start together rather than merely overlapping.
   */
  const transitSince = useMemo(() => {
    const out = new Map(leavingSince.current)
    for (const [url, tab] of transitTabs.current) {
      const at = heldSince.get(tab)
      if (at != null && !out.has(url)) out.set(url, at)
    }
    return out
  }, [heldSince, transients, leavingUrls])
  // One list for both holds: they are the same kind of promise — a row kept on
  // screen past the moment its state changed — and two refs would only give the
  // unmount two chances to miss one.
  const holdTimers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => holdTimers.current.forEach(clearTimeout), [])
  /**
   * Start a hold, and take it off the roster when it fires.
   *
   * The list exists to be cleared on unmount, so a FIRED timer has no business
   * still being in it — and every entry retains its own callback closure, which
   * captures the `GHItem` it was holding. Pushing without ever removing made the
   * roster grow for the life of the process, one entry per merge or close, each
   * pinning a row that left the screen seconds later.
   */
  // Verbs running on rows (see `RowActivity`), by url. Held here rather than in
  // BrowseScreen because a run outlives every overlay: its own view opens and
  // closes over it, and the row has to say the same thing either side.
  const [activities, setActivities] = useState<
    ReadonlyMap<string, LiveActivity>
  >(() => new Map())
  const dismissActivity = (url: string) =>
    setActivities((prev) => {
      if (!prev.has(url)) return prev
      const next = new Map(prev)
      next.delete(url)
      return next
    })
  // Built per open rather than once: the handle stamps which verb is speaking,
  // and that is what ↵ on the row later routes by.
  const activityHandle = (extId: string): RowActivityHandle => ({
    set: (url, activity) => {
      if (!activity) return dismissActivity(url)
      setActivities((prev) => {
        const old = prev.get(url)
        const now = Date.now()
        const next = new Map(prev)
        next.set(url, {
          ...activity,
          extId,
          since: now,
          nudgedAt:
            activity.nudge != null && activity.nudge !== old?.nudge
              ? now
              : old?.nudgedAt,
        })
        return next
      })
    },
    // markMerged's hold without its `toBrowse`: a run finishes on its own
    // clock, and yanking the reader out of whatever they opened meanwhile to
    // watch it would undo the whole point of running on the row. The row
    // drops from every phase's copy of the list, not just the browse one.
    merged: (url) => {
      dismissActivity(url)
      setMergedUrls((prev) => (prev.includes(url) ? prev : [...prev, url]))
      holdFor(() => {
        setMergedUrls((prev) => prev.filter((u) => u !== url))
        setState((s) => {
          if (!("sections" in s)) return s
          const row = s.sections
            .flatMap((section) => section.items)
            .find((i) => "url" in i && i.url === url)
          return row && (row.kind === "pr" || row.kind === "issue")
            ? { ...s, sections: withoutItem(s.sections, row) }
            : s
        })
        // A merge moves more than its own row: the host's script may have
        // moved the ticket it hangs under (the last PR on a ticket sends it to
        // QA). Dropping the row alone left that ticket in its old column until
        // someone pressed `r`, which read as the land having skipped Jira.
        // Refetched after the sparkle, not during it, so the hold plays out on
        // the list it started on.
        onActed()
      }, MERGED_HOLD_MS)
    },
  })
  // A notice stands for its hold and then steps aside; a newer word on the
  // same row (a later `since`) keeps its own clock.
  useEffect(() => {
    const timers = [...activities]
      .filter(([, a]) => isNotice(a))
      .map(([url, a]) =>
        setTimeout(
          () =>
            setActivities((prev) => {
              if (prev.get(url)?.since !== a.since) return prev
              const next = new Map(prev)
              next.delete(url)
              return next
            }),
          Math.max(0, a.since + noticeHoldOf(a) - Date.now()),
        ),
      )
    return () => timers.forEach(clearTimeout)
  }, [activities])
  // A refetch that no longer lists the row settles whatever finished on it:
  // the failure was about a pull request that has since merged or gone. A run
  // still in flight, or a confirm still asked, is kept — the run is real
  // whether or not the list has caught up.
  const listed = "sections" in state ? state.sections : undefined
  useEffect(() => {
    if (!listed) return
    const urls = new Set(
      listed.flatMap((section) =>
        section.items.flatMap((i) => ("url" in i ? [i.url] : [])),
      ),
    )
    setActivities((prev) => {
      const gone = [...prev].filter(
        ([url, a]) => !isRunning(a) && !a.prompt && !urls.has(url),
      )
      if (gone.length === 0) return prev
      const next = new Map(prev)
      for (const [url] of gone) next.delete(url)
      return next
    })
  }, [listed])

  const holdFor = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      holdTimers.current = holdTimers.current.filter((t) => t !== id)
      fn()
    }, ms)
    holdTimers.current.push(id)
  }

  // The three list-less states share the browse screen's frame so that whichever
  // one you land on, the header still says what was looked at — which under
  // `--here` is the scope itself, the thing a blank screen leaves you guessing.
  // The `w` indicator is dropped on the two settled ones: nothing there handles
  // the key, and a switch that does not switch is worse than no switch.
  if (
    state.phase === "loading" ||
    state.phase === "empty" ||
    state.phase === "failed"
  )
    return (
      <Box flexDirection="column" marginTop={1} {...frameStyle(narrow)}>
        <InboxHeader
          tight={hasStrip}
          brand={brandOf(title)}
          sections={[]}
          login=""
          scopeLabel={state.phase === "loading" ? origin?.label : undefined}
          loading={state.phase === "loading"}
          quiet={state.phase !== "loading"}
        />
        {hasCiStatus ? (
          <CiStatusLine state={ciStatusState} job={ciJob} />
        ) : null}
        {hasStrip ? (
          <StatusStripLine
            strip={stripState.kind === "ready" ? stripState.strip : undefined}
            label={stripLabel}
            width={frameCols}
            narrow={narrow}
          />
        ) : null}
        {/* The reserved slot shows a spinner here the way the strip does —
            before any answer exists, the reservation is the whole state. Once
            the fetch is over it shows what the fetch answered, in the narrow
            form where the board would use it, and after a failure it holds its
            row without spinning. */}
        {hasFocusSlot &&
        narrow &&
        state.phase === "empty" &&
        focus !== undefined ? (
          <NarrowFocusLine
            focus={focus}
            label={focusLabel ?? DEFAULT_FOCUS_LABEL}
            empty={focusEmpty ?? DEFAULT_FOCUS_EMPTY}
            cols={frameCols}
          />
        ) : hasFocusSlot ? (
          <FocusSlotLine
            focus={state.phase === "empty" ? focus : undefined}
            settled={state.phase !== "loading"}
            label={focusLabel}
            empty={focusEmpty}
            width={frameCols}
          />
        ) : null}
        {/* Sized so the frame fills the alternate screen from the first paint,
            rather than hugging one line and snapping open when the fetch lands.
            On a cold launch this is the ONLY thing on screen.

            Its OWN chrome, not BrowseScreen's. Copying that view's `rows - 10`
            reserved rows for a tab strip, a filter line and a footer that do not
            exist here, so the frame stopped short and left the terminal visibly
            unfilled underneath — which reads as "not fullscreen" even though the
            host is running us with alternateScreen: true.

            Five: one margin above the frame, its two border rows, and the
            header and its margin. It used to be six, counting a footer line
            NoRowsScreen draws — but that footer sits INSIDE this box, so the
            box already pays for it. Every list-less frame ran one row short of
            the board, and the bottom border dropped a row when the fetch
            landed. Exactly the terminal height, the same total BrowseScreen
            draws, is the only height that does not move. Not a row more:
            Ink clips overflow from the TOP, so guessing high eats the header.

            Every row drawn above the body comes out of it: the CI line two
            rows, the focus slot two, the strip two — its one line plus the
            margin — the same reservations BrowseScreen's listHeight makes.
            Only the CI line used to, so a cold cockpit with a strip and a
            focus slot ran rows past the terminal: Ink cleared and repainted
            the whole screen on every spinner tick with the header scrolled
            off, and the frame dropped back into place when the fetch landed. */}
        <Box
          flexDirection="column"
          minHeight={Math.max(
            5,
            rows -
              5 +
              (narrow ? FRAME_BORDER_ROWS : 0) +
              (narrow && hasStrip ? 1 : 0) -
              (hasCiStatus ? 2 : 0) -
              (hasStrip ? 2 : 0) -
              (hasFocusSlot ? 2 : 0),
          )}
        >
          {state.phase === "loading" ? (
            <LoadingScreen label={`Fetching ${title}…`} />
          ) : (
            <NoRowsScreen
              reason={state.phase === "empty" ? "empty" : "failed"}
              detail={state.phase === "failed" ? state.message : emptyHint}
              onRetry={() => revalidate(true)}
            />
          )}
        </Box>
      </Box>
    )

  const overlay =
    state.phase === "pr"
      ? { kind: "pr" as const, item: state.item }
      : state.phase === "issue"
        ? { kind: "issue" as const, item: state.item }
        : state.phase === "ext"
          ? {
              kind: "ext" as const,
              extId: state.extId,
              target: state.target,
            }
          : null
  const toBrowse = () => {
    // The overlay's chrome goes with it. Every chrome-setting view sets on
    // mount, so the only moments that need a clear are the shell's own
    // transitions — closing here, opening below.
    setChromeSpec({})
    setState({ phase: "browse", sections: state.sections, login: state.login })
  }

  // Closing from a drill hands back to the inbox, so the row has to go from
  // App's own sections — returning to a list that still shows what you just
  // closed is the lag the optimistic update exists to remove. It goes on a
  // delay rather than at once, so the removal happens where you can watch it:
  // the row dissolves in place wearing GONE, then drops.
  //
  // Same shape as markMerged. This is only the farewell: a close taken from the
  // menu has already laid its patch through `optimistic`, which is what keeps a
  // refused close off the board with the failure line and `w`. A drill view's
  // close reaches here only after GitHub said yes.
  const markLeaving = (target: GHItem) => {
    // Only when there is something to come back FROM. In browse this would swap
    // `sections` for an identical copy, and BrowseScreen resyncs off that prop
    // identity — collapsing every expanded group at the moment you closed a row.
    if (state.phase !== "browse") toBrowse()
    // Stamped before the state that renders it, so the ramp's first frame is
    // drawn against an origin rather than against a missing one.
    if (!leavingSince.current.has(target.url))
      leavingSince.current.set(target.url, Date.now())
    setLeavingUrls((prev) =>
      prev.includes(target.url) ? prev : [...prev, target.url],
    )
    holdFor(() => {
      leavingSince.current.delete(target.url)
      setLeavingUrls((prev) => prev.filter((u) => u !== target.url))
      setState((s) =>
        s.phase === "browse"
          ? { ...s, sections: withoutItem(s.sections, target) }
          : s,
      )
    }, LEAVING_HOLD_MS)
  }

  // Back to the list first, so the sparkle happens where you can see it — the
  // drill view is still up at the moment the merge resolves, and a celebration
  // behind an overlay is no celebration.
  const markMerged = (target: GHItem) => {
    toBrowse()
    setMergedUrls((prev) =>
      prev.includes(target.url) ? prev : [...prev, target.url],
    )
    holdFor(() => {
      setMergedUrls((prev) => prev.filter((u) => u !== target.url))
      setState((s) =>
        s.phase === "browse"
          ? { ...s, sections: withoutItem(s.sections, target) }
          : s,
      )
    }, MERGED_HOLD_MS)
  }
  // The overlay renders in the content area of the same frame, header and
  // footer — BrowseScreen stays mounted throughout, and `hidden` gates only
  // its keys. What used to be a full-screen swap (frame, title row and footer
  // all unmounting) is now a band between chrome that never leaves.
  const overlayBody =
    overlay?.kind === "pr" || overlay?.kind === "issue"
      ? detailFor?.({
          item: overlay.item,
          kind: overlay.kind,
          login: state.login,
          registerPeel: (peel) => {
            drillPeel.current = peel
          },
          onTyping: setTyping,
          onBack: toBrowse,
          onRefresh: applyOrRefresh,
          onRemove: markLeaving,
          onMerged: markMerged,
        })
      : overlay?.kind === "ext"
        ? extensions
            ?.find((e) => e.id === overlay.extId)
            ?.body(toBrowse, overlay.target)
        : null
  return (
    <InboxChromeContext.Provider value={chromeValue}>
      <BrowseScreen
        brand={brandOf(title)}
        sections={state.sections}
        login={state.login}
        jiraBase={jiraBase}
        jiraKeyRe={jiraKeyRe}
        jiraSetupHint={jiraSetupHint}
        jiraTransitions={jiraTransitions}
        jiraTransitionsFor={jiraTransitionsFor}
        jiraStatusIcon={jiraStatusIcon}
        optimisticMove={optimisticMove}
        optimistic={optimistic}
        departing={departing}
        pendingKeys={pendingKeys}
        failure={failure}
        onRestore={restore}
        onRefresh={applyOrRefresh}
        onActed={onActed}
        onSettled={onSettled}
        refreshing={refreshing}
        hasPending={pending !== null}
        pendingSummary={pendingSummary}
        appliedSummary={transients.size > 0 ? appliedSummary : ""}
        fetchedAt={fetchedAt}
        refreshError={refreshError ?? undefined}
        origin={origin}
        budget={budget}
        skippedForBudget={skippedForBudget}
        // `hidden` gates ONLY the keys now — the screen stays rendered with the
        // overlay in its content area (see `overlayBody`). It looks like one
        // boolean doing one thing, but the listen half is not simply `isActive`:
        // four lines above that guard re-arm the idle pulse, deliberately,
        // because a key pressed at a hidden tab is still evidence of a person
        // at the keyboard. Gate the handler itself and an idle return to a
        // hidden tab stops re-arming.
        hidden={overlay !== null}
        overlayBody={overlayBody ?? undefined}
        peelRef={browsePeel}
        onTyping={setTyping}
        mergedUrls={mergedUrls}
        leavingUrls={leavingUrls}
        transitSince={transitSince}
        onLeave={markLeaving}
        transients={transients}
        onTabChange={setVisibleTab}
        sidebar={sidebar}
        liveLabel={liveLabel}
        ciStatusState={hasCiStatus ? ciStatusState : undefined}
        ciJob={ciJob}
        stripState={hasStrip ? stripState : undefined}
        stripLabel={stripLabel}
        focus={focus}
        focusLabel={focusLabel}
        focusEmpty={focusEmpty}
        tabHelp={tabHelp}
        onOpenPr={(item) => {
          setChromeSpec({})
          setState({
            phase: "pr",
            item,
            sections: state.sections,
            login: state.login,
          })
        }}
        onOpenIssue={(item) => {
          setChromeSpec({})
          setState({
            phase: "issue",
            item,
            sections: state.sections,
            login: state.login,
          })
        }}
        onOpenExt={(id, target) => {
          // One verb per row at a time, across verbs: a row that is running
          // or asking a confirm answers a second verb with a flash, never a
          // second run. Its own verb gets through and mounts its view below.
          const item = target?.item
          const url = item && "url" in item ? item.url : undefined
          const live = url ? activities.get(url) : undefined
          if (live && live.extId !== id && (isRunning(live) || live.prompt)) {
            target?.showFlash?.("This row is busy · wait for its run to finish")
            return
          }
          const withActivity = target && {
            ...target,
            activity: activityHandle(id),
          }
          // A verb that runs on the row starts there, and the list stays
          // live. Once the row carries its activity, the same key (and ↵)
          // mounts its body instead: the full view of that run.
          const ext = extensions?.find((e) => e.id === id)
          if (ext?.run && withActivity && !live) {
            ext.run(withActivity)
            return
          }
          setChromeSpec({})
          setState({
            phase: "ext",
            extId: id,
            target: withActivity,
            sections: state.sections,
            login: state.login,
          })
        }}
        extensions={extensions}
        activities={activities}
        onActivityDismiss={dismissActivity}
        quitGuardRef={quitGuard}
      />
    </InboxChromeContext.Provider>
  )
}
