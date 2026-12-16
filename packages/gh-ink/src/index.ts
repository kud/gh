// @kud/gh-ink — controlled Ink components for rendering GitHub PR domain objects.
// Presentation-first: data comes in as props (the consuming surface owns the
// fetch, so it can show counts and share a cache), mutations run against @kud/gh.
// Built on @kud/ink-ui primitives; fed by @kud/gh types. Compose into a full CLI
// or a single pane of a larger dashboard alike.
export {
  CommentsPanel,
  type CommentsPanelProps,
} from "./components/comments-panel.js"
export {
  HealthPanel,
  type HealthPanelProps,
} from "./components/health-panel.js"
export {
  Lookup,
  renderLookup,
  type LookupProps,
} from "./components/lookup.js"
export { launch } from "./lib/launch.js"
export { pendingWrites, trackWrite, type PendingWrite } from "./lib/writes.js"
export {
  SidePanel,
  SIDEBAR_COLS,
  MIN_SIDEBAR_COLS,
  railWidth,
  type LiveLabel,
  railCapacity,
  railHeights,
  railsOf,
  railRowsOf,
  counts,
  type Rails,
  type Sidebar,
  type SidebarRow,
} from "./components/side-panel.js"
export {
  numberColumnsOf,
  PrRow,
  type PrRowProps,
  sectionShedOf,
  trailingColumnsOf,
  type TrailingColumns,
  type TrailingShed,
  type RowAnnouncement,
  type RowMotion,
} from "./components/pr-row.js"
export {
  StatusStripLine,
  stripGlyph,
  stripRows,
  type StripRows,
  type StripSpan,
  ageLabel,
  type StatusStrip,
  type StripItem,
  type StripState,
} from "./components/status-strip.js"
export { renderMarkdown } from "./lib/markdown.js"
export {
  shellQuote,
  isSafeBranchName,
  isSafeRepoSlug,
  checkoutCmdFor,
  fetchAndSwitchCmd,
  switchCmd,
  type CheckoutPlan,
} from "./lib/shell.js"
export {
  healthDisplay,
  healthGlyph,
  healthColor,
  healthLegend,
} from "./lib/health-display.js"

// The inbox shell — see ./inbox for what the host supplies.
export * from "./inbox/index.js"
