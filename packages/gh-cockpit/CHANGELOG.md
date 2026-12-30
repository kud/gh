# @kud/gh-cockpit

## 0.18.1

### Patch Changes

- Updated dependencies [3b166f3]
  - @kud/gh-ink@0.92.0

## 0.18.0

### Minor Changes

- 2343883: Run without an argument, the three CLIs asked `gh` which pull request or repository they were standing in before drawing anything. A slow answer left an empty terminal, and `q` did nothing until it came. They now open on a loading screen at once, and `q` and `ctrl+c` leave straight away. When nothing is found, the message is still printed on the normal screen with exit code 1, and now carries the reason `gh` gave under it. The screen is exported from `@kud/gh-ink` and `@kud/gh-cockpit` as `Lookup`, with `renderLookup` to mount it and see the process out.
- 495ae7f: Pressing `q` in the three CLIs while comments, checks or webhooks were still loading closed the screen, but the shell only came back once `gh` had answered. It now comes back at once. Something you asked to change is never cut that way: a reply, a resolve, a merge, a retrigger, a review request or a replay still in flight is named on the terminal and waited for, and if it fails the reason is printed and the exit code is 1. `ctrl+c` abandons the wait. `@kud/gh-ink` and `@kud/gh-cockpit` export what does this: `launch` runs a screen and sees the process out, `trackWrite` registers a change, and `pendingWrites` lists the ones in flight for a host with its own way out. The list includes the inbox's Unsubscribe from the keypress on, while it is still looking up the id and has not started the change itself. `renderLookup` takes the CLI's name first.

### Patch Changes

- 2343883: The check log view worked through the whole log again each time the cockpit redrew, and its way of trimming trailing space took the square of a line's length. One 50,000-column padded line held the screen for over a second per redraw. The log is now worked through once, when it arrives, and a line costs only its length.
- 86e772f: The four packages that ship `@kud/ink-ui` now pin 0.51.0, up from 0.50.1, all on the one version so the workspace still resolves a single copy. The visible change is the tab strip in a terminal too narrow for every tab: it says `tab 1 of 7` where it said `1 of 7`.
- 2343883: On a narrow terminal the inbox flashed on every key. The footer wrapped onto a second line once its hints no longer fitted, the frame came out a row taller than the terminal, and Ink clears the whole screen on every render of a frame that tall. The footer now stays on one line: it drops hints from the right until the rest fit, and never drops the way back, `? help` or `q quit`. The same thing happened in three other places. A long breadcrumb wrapped the header inside a drill, and is now shortened in the middle so the item's number survives. The search line, the failure line and the CI line could wrap too, and now hold one row. The "auto-refresh paused" line was never counted in the frame's height at all, at any width, and now comes out of the list.
- Updated dependencies [2343883]
- Updated dependencies [86e772f]
- Updated dependencies [2343883]
- Updated dependencies [495ae7f]
  - @kud/gh-ink@0.91.0

## 0.17.1

### Patch Changes

- ffb3750: The four packages that ship `@kud/ink-ui` now pin 0.47.0, up from 0.43.0, all on the one version so the workspace still resolves a single copy. The visible change is the tab strip: a tab's warning tally, which was drawn as a loose `⚠ N` after the count chip and could read as belonging to the next tab, now sits inside the chip after the count, as `Review 2 ⚠ 1`. Nothing in this repository draws it differently; the placement is ink-ui's, and the inbox test that pinned the old position now pins the new one.
- 52ac4ef: Both packages now build with TypeScript 7. Their type declarations used to be bundled into one `dist/index.d.ts` by tsup, which drives `rollup-plugin-dts` through the TypeScript compiler API, and TypeScript 7 ships no such API, so the build stopped before writing them. Declarations now come from TypeScript's own `tsc`, one `.d.ts` per source file beside the JavaScript, with `dist/index.d.ts` (and `dist/extensions/index.d.ts` for cockpit) re-exporting them. Every name the bundled files exported still resolves from the same entrypoints, so an import that type-checked before still does.
- Updated dependencies [52ac4ef]
  - @kud/gh-ink@0.90.1

## 0.17.0

### Minor Changes

- 700b93c: An item extension can now say which rows it belongs on. `appliesTo(item, login)` is asked each time a row's action menu is built, and `false` keeps the verb out of that menu. Until now every item extension was listed on every row, so a verb that only makes sense on some, such as approving a pull request that is not yours, sat in the menu of your own PRs as a row that could only refuse. The check is sync and reads the row already in hand. It filters the menu only: the extension's key still reaches it on any row, so a verb that can be refused still says why when pressed. An extension that declares nothing is listed everywhere, as before.

### Patch Changes

- Updated dependencies [700b93c]
  - @kud/gh-ink@0.90.0

## 0.16.0

### Minor Changes

- 53b9d7a: A tab can now stay out of the header's whole-board total. Mark its `Section` with `inTotal: false` and its own badge still counts its rows, but the header's `N items` skips it. This is for a tab whose rows are copies of rows other tabs already hold, such as a short "what only you can do" list built from the stage tabs, which would otherwise count every item twice. `totalCount(sections)` is the header's sum, exported from `@kud/gh-ink` and `@kud/gh-cockpit`.

### Patch Changes

- 32debcb: A pull request's head branch reached the shell line the inbox types into iTerm2 without quoting. Git allows `;`, `$`, `|` and backticks in a branch name, so a branch named by any contributor to a watched repository could run commands on the owner's machine when they pressed "Switch here", opened the PR in a new tab or pane, or launched an agent on it from cockpit; two of those paths also spliced the name straight into AppleScript source. Every remote value in those lines — branch, repo slug, fork name, checkout path — now goes through one shared `shellQuote`, refs sit behind `--`, a branch name git itself would refuse is refused before anything is typed, and "Switch here" travels through the same `ITERM_CMD` route as `runHere` instead of the AppleScript string. The quoting helpers and the pure line builders (`shellQuote`, `isSafeBranchName`, `checkoutCmdFor`, `switchCmd`) are exported from both packages.
- Updated dependencies [32debcb]
- Updated dependencies [53b9d7a]
  - @kud/gh-ink@0.89.0
  - @kud/gh-workflow@0.22.0

## 0.15.10

### Patch Changes

- Updated dependencies [bef4ff1]
  - @kud/gh-ink@0.88.0

## 0.15.9

### Patch Changes

- Updated dependencies [1db865f]
  - @kud/gh@0.23.0
  - @kud/gh-ink@0.87.1
  - @kud/gh-workflow@0.21.4

## 0.15.8

### Patch Changes

- Updated dependencies [f451b9d]
  - @kud/gh-ink@0.87.0

## 0.15.7

### Patch Changes

- Updated dependencies [d517a3e]
  - @kud/gh-ink@0.86.7

## 0.15.6

### Patch Changes

- Updated dependencies [defacc8]
  - @kud/gh-workflow@0.21.3
  - @kud/gh-ink@0.86.6

## 0.15.5

### Patch Changes

- Updated dependencies [85c251d]
  - @kud/gh-ink@0.86.5

## 0.15.4

### Patch Changes

- Updated dependencies [1ad275d]
  - @kud/gh-workflow@0.21.2
  - @kud/gh-ink@0.86.4

## 0.15.3

### Patch Changes

- Updated dependencies [60f6c1d]
  - @kud/gh-workflow@0.21.1
  - @kud/gh-ink@0.86.3

## 0.15.2

### Patch Changes

- f8027f3: A ticket's PR rows now move and leave with it, so none are left behind under the wrong heading. Moving a ticket to another stage, or landing it, used to take the ticket alone: its PRs stayed in the tab it left, drawn as tree branches under a band heading, and two PRs from different tickets could end up joined as siblings. The tab count went on including them too. Now a ticket and the PRs under it are one block that travels together and keeps its shape in the new tab, refresh marks treat it as one move, and an epic's stories still stay where their own status puts them. A nested row that ever turns up with nothing above it is drawn at the top level rather than hung from the nearest heading. `blockEnd` is exported for hosts that need the same span.
- Updated dependencies [f8027f3]
  - @kud/gh-ink@0.86.2

## 0.15.1

### Patch Changes

- Updated dependencies [2c14ec8]
  - @kud/gh-ink@0.86.1

## 0.15.0

### Minor Changes

- 9b72666: Re-exports `layoutSides` from `@kud/gh-ink`, keeping the published surface in step with it.

### Patch Changes

- Updated dependencies [e225d1b]
- Updated dependencies [4b68d6b]
- Updated dependencies [9b72666]
  - @kud/gh@0.22.0
  - @kud/gh-workflow@0.21.0
  - @kud/gh-ink@0.86.0

## 0.14.17

### Patch Changes

- Updated dependencies [d6d556b]
  - @kud/gh-ink@0.85.0

## 0.14.16

### Patch Changes

- Updated dependencies [5bbd684]
  - @kud/gh-ink@0.84.0

## 0.14.15

### Patch Changes

- 5725fd9: Bump `@kud/ink-ui` to 0.43.0 so hosts on the new release share one copy.

## 0.14.14

### Patch Changes

- Updated dependencies [7e4418e]
  - @kud/gh-ink@0.83.1

## 0.14.13

### Patch Changes

- Updated dependencies [5c43f5e]
  - @kud/gh-workflow@0.20.0
  - @kud/gh-ink@0.83.0

## 0.14.12

### Patch Changes

- Updated dependencies [51349c4]
  - @kud/gh-ink@0.82.0

## 0.14.11

### Patch Changes

- Updated dependencies [7a14596]
  - @kud/gh-ink@0.81.1

## 0.14.10

### Patch Changes

- Updated dependencies [005484a]
  - @kud/gh-ink@0.81.0

## 0.14.9

### Patch Changes

- Updated dependencies [20edd64]
  - @kud/gh-ink@0.80.5

## 0.14.8

### Patch Changes

- Updated dependencies [61c3ede]
  - @kud/gh-ink@0.80.4

## 0.14.7

### Patch Changes

- Updated dependencies [5a020ae]
  - @kud/gh-ink@0.80.3

## 0.14.6

### Patch Changes

- Updated dependencies [e0625d7]
  - @kud/gh-ink@0.80.2

## 0.14.5

### Patch Changes

- Updated dependencies [0767190]
  - @kud/gh-ink@0.80.1

## 0.14.4

### Patch Changes

- Updated dependencies [28942d3]
  - @kud/gh-ink@0.80.0
  - @kud/gh-workflow@0.19.0

## 0.14.3

### Patch Changes

- Updated dependencies [430c986]
  - @kud/gh@0.21.2
  - @kud/gh-ink@0.79.2
  - @kud/gh-workflow@0.18.1

## 0.14.2

### Patch Changes

- Updated dependencies [28b31f9]
  - @kud/gh-ink@0.79.1

## 0.14.1

### Patch Changes

- Updated dependencies [791e4e8]
  - @kud/gh-ink@0.79.0

## 0.14.0

### Minor Changes

- d56cbdd: A task row had no way to say something about it was wrong. Its only trailing text was `note`, which is dim by contract because it is a breadcrumb, and a dimmed warning is a missed one, so a ticket sitting in a column its own PRs contradict looked exactly like one that was fine. `TaskRow` now takes an optional `warning`, a sentence drawn right after the pill in the warning colour and led by the status strip's warn mark (`SHOP-1234  Round statement totals  story  ⚠ PR merged · move to QA?`). The host decides what counts as wrong; the words are always there, never the mark alone. The tab holding such rows shows how many after its count, `Review 2 ⚠ 1`, through `@kud/ink-ui`'s new `TabItem.warning`. That figure is counted off the rows themselves, by the new `warningCount`, over distinct keys, so a tab can never warn about a row that says nothing, and one ticket drawn twice still counts once. Every package moves to `@kud/ink-ui` 0.42.0 together, and `@kud/gh-ink`'s peer range now starts there.

### Patch Changes

- Updated dependencies [d56cbdd]
  - @kud/gh-workflow@0.18.0
  - @kud/gh-ink@0.78.0

## 0.13.0

### Minor Changes

- 4f7e894: The services strip was one roll call of every service, each behind its own coloured mark, with a fire beside a tick for a red build and a solid pill for a failure. Thirteen of those in a line could not be read: the reader had to decode every mark to find the two that mattered. It is two rows now, both always drawn. The first names only what needs a look, worst first, as `name: mark cause · build ✕` (`billing: ✕ alerting   search: ⚠ slow · build ✕   web: ? no data`), and says `✓ all N fine` on a calm day. The second, `success`, is one shared tick followed by every service that is fine. Items take an optional `cause` word drawn after the mark, and a strip takes an optional `note`: when every item is unknown for one shared reason, the first row becomes a single sentence (`? no data for all 13 · monitoring unreachable`) and still names any red builds. Every name is bold in the default foreground whatever its state; the pill and the fire are gone. On a narrow terminal the first row folds no-data items into a count first, then the healthy services with red builds, then the warnings, and drops the age before it stops naming any failure; the second row is the whole list or the count, never a partial list. The strip reserves three rows instead of two, in every state, and its loading row shows a live spinner. `stripLayout` is replaced by `stripRows`, which returns both rows as text and as styled runs.

### Patch Changes

- Updated dependencies [4f7e894]
  - @kud/gh-ink@0.77.0

## 0.12.6

### Patch Changes

- Updated dependencies [a425e60]
  - @kud/gh@0.21.1
  - @kud/gh-ink@0.76.3
  - @kud/gh-workflow@0.17.1

## 0.12.5

### Patch Changes

- Updated dependencies [9b12d6b]
  - @kud/gh-ink@0.76.2

## 0.12.4

### Patch Changes

- 0bebe36: A PR's Conversation tab drew its first author rule over an empty pane, with the scroll indicator reading `1–1 / 53`. Inside the inbox shell the drill's body box hugged its content instead of filling the band the shell gives it, and the conversation's scroll view, which starts one row tall and grows only into room its parent offers, measured one row and stayed there. The drill body now fills the band, so the conversation, and any other scrolling drill such as a check's log, uses the whole height.
- Updated dependencies [9daa288]
- Updated dependencies [3bac480]
  - @kud/gh-ink@0.76.1

## 0.12.3

### Patch Changes

- Updated dependencies [4367349]
- Updated dependencies [fa85b1e]
  - @kud/gh-ink@0.76.0

## 0.12.2

### Patch Changes

- 7341b31: The focus row's slot label now rides a tonal accent pill. The mark and the word `focus` used to sit as a bold glyph beside dim text, which read as one more run of prose; they are now one `Pill tone="tonal"`, the design system's quietest filled form, for what the frame says about itself rather than row data. The row's width budget prices the pill with `pillWidth`, so its two cap columns are counted and the title still truncates to exactly the room left instead of overflowing and folding the frame. A host's `markColor` still tints the list gutter but no longer reaches the pill, which takes its accent from its variant. Every package that bundles `@kud/ink-ui` moves from 0.39.0 to 0.41.0 together, which also draws the tab counts as tonal pills.
- Updated dependencies [4c65682]
- Updated dependencies [7341b31]
  - @kud/gh-ink@0.75.2

## 0.12.1

### Patch Changes

- f46aed3: gh-cockpit's public surface now re-exports FOCUS_JUMP_KEY from @kud/gh-ink, which its exports test requires, so hosts can reference the same key constant as the legend and hint.
- Updated dependencies [9fce3c6]
- Updated dependencies [6c9b18d]
  - @kud/gh-ink@0.75.1

## 0.12.0

### Minor Changes

- 258f366: The inbox knew every row but could not point at one. A host with an opinion
  about what the reader should look at next — the ticket whose payout totals are
  wrong, the PR with two threads waiting — had no channel for it: the rows were
  all equally lit, and the reader re-triaged the whole board on every glance to
  find the one thing that mattered.

  `App` now draws a focus slot, one fixed-height row directly above the tab
  strip. The fetch result carries `focus` beside the rows (and the cache keeps it
  beside them, so a trusted launch paints the slot with the rows); `focusLabel`
  and `focusEmpty` name the row in the host's words, and passing either reserves
  it from the first paint. The matching row wears the mark in its gutter, `g`
  jumps the tab and cursor to it — opening the collapsed tail it is folded into —
  and the `?` legend names the key only while there is somewhere to jump to. A
  host that wires nothing draws byte-identical output.

  Sections also gain an optional `icon`, passed through to the tab strip, where
  an inactive tab folds down to it when the strip does not fit. Every package
  now builds against `@kud/ink-ui` 0.39.0, the release the tab icons shipped
  in, and `gh-ink`'s peer range moves to `>=0.39.0 <1` because an older host
  has no `TabItem.icon` to pass the glyph to. `gh-cockpit` re-exports the slot,
  its mark and its defaults so a host can build on them.

### Patch Changes

- Updated dependencies [258f366]
  - @kud/gh-ink@0.75.0
  - @kud/gh-workflow@0.17.0

## 0.11.12

### Patch Changes

- 9548253: Built against `@kud/ink-ui` 0.37.0. A launcher lookup that fails (a `gh` error, a 502) used to draw as an extra red row, `✗ couldn't look up acme/api-gateway#2926 · <reason>`, with the cursor sitting on it so Enter could retry. It was a row only because the palette's message line had a single muted ink, and a failure dressed as a selectable row read as something to open. The failure now takes the message line in the palette's error tone, behind its `✗`, where every other launcher verdict already lands; the input keeps the query as typed and Enter still asks again. The `@kud/ink-ui` peer range moves to `>=0.37.0 <1`, because an older palette has no error tone and no way to retry from the message line.
- Updated dependencies [0e20ef2]
- Updated dependencies [9548253]
- Updated dependencies [91e7154]
  - @kud/gh-ink@0.74.0

## 0.11.11

### Patch Changes

- 894f9ae: Built against `@kud/ink-ui` 0.36.0. Ticket keys now take their yellow from ink-ui's `ticket` token rather than a hex of their own, so every TUI draws a key alike; the `@kud/ink-ui` peer range moves to `>=0.36.0 <1` because an older host has no such token and would draw the key uncoloured. The inbox search also follows the new `useFilterMode`: `esc` while typing used to clear the term on the way out, throwing away the query a reflexive press was only meant to step out of, and now it keeps the filter just as `↵` does. `⌃u` empties the term inside the field, and `esc` on a kept filter still clears it, so two presses clear it from anywhere.
- Updated dependencies [894f9ae]
- Updated dependencies [160ee2d]
  - @kud/gh-ink@0.73.0

## 0.11.10

### Patch Changes

- 2e31325: The Ctrl+K launcher opens a PR or issue by reference, whether or not the inbox lists it. Paste a github.com URL, type `acme/api-gateway#2926`, or a bare `#2926`, which is tried against the active row's repo and then the inbox's, and Enter opens the item's own drill with every action working. Until now the launcher took only ticket keys, and anything not on screen meant a trip to the browser. While the lookup runs the launcher says so and stays open; a miss lands in its message line and a failure in the error tone, with the input kept as typed. An item the inbox already holds opens as the listed row, and one it does not carries a `not in inbox` tag in its header. Underneath, `@kud/gh` gains `parseRef` and `fetchItemNode` (one item, with the inbox's own health and conversation selections), `@kud/gh-workflow` gains `resolveRef`, and `InboxExtension` gains `resolve`, so a host can make the launcher open its own kinds of thing by name; GitHub is asked first, then each extension in declaration order. The `/` filter is unchanged and still never leaves the list.
- db66ba6: Ticket keys are bold November type yellow.
- Updated dependencies [2e31325]
- Updated dependencies [db66ba6]
  - @kud/gh@0.21.0
  - @kud/gh-workflow@0.16.0
  - @kud/gh-ink@0.72.0

## 0.11.9

### Patch Changes

- 89c8768: Sections can declare an optional `group`; the inbox tab strip draws a divider where it changes. Requires @kud/ink-ui 0.35.0.
- Updated dependencies [89c8768]
  - @kud/gh-workflow@0.15.0
  - @kud/gh-ink@0.71.0

## 0.11.8

### Patch Changes

- a928dff: Ticket keys are bold November purple. `taskKeyStyle` no longer takes the active flag.
- Updated dependencies [a928dff]
  - @kud/gh-ink@0.70.0

## 0.11.7

### Patch Changes

- a3b36f4: Ticket keys use the November pink.
- Updated dependencies [a3b36f4]
  - @kud/gh-ink@0.69.4

## 0.11.6

### Patch Changes

- 6742835: Ticket keys use a clearer sky blue instead of ANSI cyan.
- Updated dependencies [6742835]
  - @kud/gh-ink@0.69.3

## 0.11.5

### Patch Changes

- f7f019e: Ticket keys render in info blue so they read apart from PR numbers.
- Updated dependencies [f7f019e]
  - @kud/gh-ink@0.69.2

## 0.11.4

### Patch Changes

- Updated dependencies [6691c5c]
  - @kud/gh-ink@0.69.1

## 0.11.3

### Patch Changes

- 1d40c2f: Built against `@kud/ink-ui` 0.34.0, whose command palette paints its whole box, so rows underneath no longer show through the launcher.
- 4257f4a: `@kud/ink-ui` is now a peer dependency of gh-ink (`^0.33.0`) rather than a pinned dependency, so a host and gh-ink always share one copy. ink-ui keeps the icon mode in module state, and a second nested copy meant a host's `setIconMode("nerd")` never reached it. The CLIs move to ink-ui 0.33.2.
- 76f3c35: The Jira move submenu used to offer a static list of transitions per ticket, with no idea what the ticket's workflow currently allows. Picking a transition the workflow does not offer from that state is a silent no-op — `jira issue move` matches nothing and the row simply does not budge — so the menu could confidently offer moves that cannot work.

  A host can now pass `jiraTransitionsFor`, a `(ticket) => Promise<...>` hook alongside `jiraTransitions`. When present, opening the move submenu asks the workflow for that ticket's live transitions instead of listing the static set: known transitions keep their place, label and resolution step from the static list, anything else is still offered after them alphabetically, and the answer is cached per ticket and status for the session (dropped after a move lands). Failures open a retry row rather than falling back to the static list. Without the hook the submenu is byte-for-byte the static list it always was.

- Updated dependencies [1d40c2f]
- Updated dependencies [4257f4a]
- Updated dependencies [76f3c35]
- Updated dependencies [33ed15e]
- Updated dependencies [e8f6bef]
  - @kud/gh-ink@0.69.0

## 0.11.2

### Patch Changes

- Updated dependencies [b297163]
- Updated dependencies [4a3e58c]
  - @kud/gh-ink@0.68.1

## 0.11.1

### Patch Changes

- Updated dependencies [81a8b5d]
  - @kud/gh-ink@0.68.0

## 0.11.0

### Minor Changes

- ef989ca: Drilling into a pull request or an issue keeps the cockpit around it now: the frame, the title row and the footer persist, and the detail — health, conversation, file list, check log, AI launcher — renders inside them instead of on a bare screen. Each view hands its title up as the header breadcrumb and its keys down to the persistent footer through `useChrome`, so the same component still draws its own frame when mounted outside the inbox. Nothing else moves: the tabs, rows and keys inside each view are unchanged.

### Patch Changes

- 245cdbe: The row action menu is grouped now instead of one long list: host verbs that act, then opens, checkouts, copies, quiet verbs and the close pair last, with a blank row between groups and the cursor stepping over them. Each row shows its key on the right and, on nerd-font terminals, its glyph on the left; closing rows and their confirmations wear the error tone, and the confirmation starts on Cancel rather than on the destructive verb. Host extensions declare their group and glyph through the new `menuGroup` and `icon` fields, and anything that claims nothing still lands with the quiet verbs. No keys change and no verbs were added or removed — "Close PR + Delete branch" reads "Close PR and delete branch" now, and that is the only rename.
- 85fcc5e: Passes through the new `fetchInbox`, so a host fetching the inbox through this package gets every one of its own open pull requests instead of the first window of them, with no change at its own layer.
- Updated dependencies [245cdbe]
- Updated dependencies [ae1877e]
- Updated dependencies [25a8d82]
  - @kud/gh-ink@0.67.0
  - @kud/gh@0.20.0
  - @kud/gh-workflow@0.14.1

## 0.10.4

### Patch Changes

- 1cddb18: Closing a pull request is the last thing in its action menu again. Actions a host contributes, such as Land and Submit, were appended after "Close PR" and "Close PR + Delete branch", so the one verb that cannot be taken back sat between you and the one you opened the menu for. Host actions now come before the close pair, and nothing else in the menu moves.
- 5425c86: Switching tabs no longer shifts the list sideways. The `#n` cell and the trailing columns were measured over the tab on screen, so a tab holding `#1234` started its titles a column to the right of one holding `#157`, and the ages moved with them. Both are now measured once over every tab's pull requests and issues, so the columns stay put; which columns a narrow tab gives up is still decided per tab.
- Updated dependencies [1cddb18]
- Updated dependencies [5425c86]
  - @kud/gh-ink@0.66.1

## 0.10.3

### Patch Changes

- 923462b: Every package moves to `@kud/ink-ui` 0.33.0 together. A host that also draws with ink-ui at that version — the Jira board does — was loading a second copy beside these packages' 0.31.0, and two copies of the component library in one process configure one instance and read the other. The skeleton rows also pick up 0.33.0's shimmer.
- Updated dependencies [923462b]
- Updated dependencies [28ead82]
  - @kud/gh-ink@0.66.0

## 0.10.2

### Patch Changes

- 39ba347: The row under the cursor no longer says so by turning its title orange. Selection is a recessed wash across the full row instead — darker than the terminal ground rather than lighter, so it reads as a track the row sits in rather than a second raised panel arguing with the overlay — while the ❯ gutter and the title's bold stay, since state is never colour alone. Task keys step down to the default foreground on every row as part of the same move; the PR number keeps its accent, which was always a reference rather than a selection signal. The wash stands down behind an overlay, and the header bands end on the same column as the PR rows they head.
- Updated dependencies [39ba347]
  - @kud/gh-ink@0.65.1

## 0.10.1

### Patch Changes

- Updated dependencies [833ea47]
  - @kud/gh-ink@0.65.0

## 0.10.0

### Minor Changes

- 9e6b595: A host can now grow a first tab that answers "what needs you". The inbox query selects labels on every pull request source, exactly as it already did on issues, so a host reading a decision label off a PR row no longer pays a round trip per row to learn what the row already knew. Rows carry an optional host-supplied `needsYou` marker — the package never derives it — and the needs-you section lays itself out around it in two bands, Decide then Merge, with the decision line drawn in place of the title so the tab reads as a list of questions rather than a list of branches. Drilling in pins a Decision block under the summary, and the drill views grow the keys the moment calls for: answer posts a comment and hands follow-through to the host's `answered` hook, diff pages the PR in the viewer's pager, merge and close ask first and then do it, and ready marks a draft for review. Typing a search still finds the decision's own words.

### Patch Changes

- 8767c43: PR rows line up better on both ends. The `#n` cell was a fixed seven cells, so `#31805` sat one cell from its title while `#172` sat three, and a six-digit number would have run straight into its title; it is now as wide as the section's widest number plus a two-cell gutter, so every title starts on one column (exported as `numberColumnsOf`, with a matching `numberCols` prop on `PrRow`). On a wide window the inbox also stops each PR row at 140 cells, so threads, size and age right-align to a line you can read across rather than to the far edge of the terminal; the header rule and tab strip still span the frame, and narrower windows are unchanged.
- Updated dependencies [86e66de]
- Updated dependencies [9e6b595]
- Updated dependencies [8767c43]
  - @kud/gh@0.19.0
  - @kud/gh-workflow@0.14.0
  - @kud/gh-ink@0.64.0

## 0.9.2

### Patch Changes

- Updated dependencies [cbf874c]
  - @kud/gh-ink@0.63.0

## 0.9.1

### Patch Changes

- Updated dependencies [a59cb98]
  - @kud/gh-ink@0.62.1

## 0.9.0

### Minor Changes

- 789375a: A PR row's thread count, size and age now sit in columns pinned to the right edge instead of running straight on from the title. Before, they started somewhere different on every row, so finding which PR had open threads meant reading each line. Now each column is as wide as the widest value in its section, numbers are right-aligned so the digits line up, and a column no row uses takes no space at all. When a narrow terminal forces a column out, it goes from every row in the section at once, because a gap in one row would read as "nothing here". `trailingColumnsOf` and `sectionShedOf` are exported for any other surface that draws `PrRow`s in a list.

### Patch Changes

- 6bbad1a: Every package moves to `@kud/ink-ui` 0.31.0 together, so the workspace still carries a single copy. The release adds `useFilterMode`, the shared list filter the inbox now runs on.
- Updated dependencies [8a93ae5]
- Updated dependencies [6bbad1a]
- Updated dependencies [789375a]
- Updated dependencies [14176ff]
  - @kud/gh-ink@0.62.0

## 0.8.3

### Patch Changes

- Updated dependencies [3b0156d]
  - @kud/gh-ink@0.61.3

## 0.8.2

### Patch Changes

- Updated dependencies [83efb59]
  - @kud/gh-ink@0.61.2

## 0.8.1

### Patch Changes

- Updated dependencies [7400832]
  - @kud/gh@0.18.0
  - @kud/gh-ink@0.61.1
  - @kud/gh-workflow@0.13.1

## 0.8.0

### Minor Changes

- 8f92f1f: The PR row is a component now, and anything holding a `GHItem` can draw one.

  Until now the only way to render a pull request the way the inbox renders one was to be the inbox. The layout — the aligned health, turn and number cells, the give-up ladder that sheds author, then a label, then size, then threads, then the repo, then the age rather than flooring the title, the two-tier age, the label cell, the diff-size colouring — lived inside a 700-line `ItemRow` in `inbox.tsx`, reachable only through `App`. Any second surface wanting the same row had the choice of mounting the whole inbox or writing the ladder again, and a second copy of that arithmetic is a second place for a row to overflow its container, which Ink answers by compressing every flexible child until the list wraps into a column of fragments.

  `PrRow` is that branch, lifted whole and exported: `item`, `active`, `login` and the `cols` it may actually use. It holds no timers and reads no clock. Everything the inbox does to a row over time — the merge sparkle, the transit ramps, the one-shot arrival and departure frames, how long GONE is held — stays in the inbox and reaches the row as three props after the decisions are made: `icon` puts a caller's glyph in the health cell, `motion` says whether the title is arriving, departing or struck off, and `announcements` are the solid pills the row ends on. That is the whole seam, and it is what lets the choreography stay in one place while the layout is shared.

  Two things moved with it. `truncate` is its own module, since both row renderers measure against the same budget. The backdrop — the `DimContext` that dims the list behind an overlay, its `Text` wrapper and `backdropStyle` — is its own module too, and that one is load-bearing: the context has to be a single instance, and two modules each calling `createContext` would compile, render, and silently never dim. Both keep their existing addresses on `@kud/gh-ink`.

  One behaviour changed on the way. A row wearing GONE was charged two columns for its pill's caps but nothing for the word inside them, so its title was priced eight columns wider than the row it was about to draw — invisible at a normal width and an overflow at a narrow one. Announcements are now charged in full, the same as MERGED always was.

### Patch Changes

- Updated dependencies [8f92f1f]
  - @kud/gh-ink@0.61.0

## 0.7.2

### Patch Changes

- Updated dependencies [9a13a32]
  - @kud/gh-ink@0.60.0

## 0.7.1

### Patch Changes

- Updated dependencies [d6c99c9]
  - @kud/gh-workflow@0.13.0
  - @kud/gh-ink@0.59.1

## 0.7.0

### Minor Changes

- 71c7833: A standing status strip, a stack of rails, and `c` on a rail row.

  `App` takes a `stripFetcher`: a row of things and the state each is in — `ok` / `warn` / `fail` / `unknown`, drawn as `✓ ! ✗ ○` so the shape survives a monochrome terminal — polled on its own clock like the CI line and drawn beneath it. Wide, every item is named; narrow, what is fine is counted and what is not is named, worst first, so a small terminal loses the roll call and never the failures. An item can carry an `alarm` beside its state (`▲`), for a fire that is independent of the reading, and the row ends with the snapshot's age. `null` from the fetcher draws "no signal / not configured"; a rejected poll keeps the last strip up.

  `sidebar` accepts `Rails` — one section or an array — and `SidePanel` draws them stacked under one rule, each with its heading and its own window, the height shared so a short section hands its surplus down. The cursor is one number across the stack, so `↵` / `o` work on a row in any section. An empty stack is no rail. The cache format bumps to 5 for the shape.

  `c` on a focused rail row copies the URL `o` would open, and says so.

### Patch Changes

- Updated dependencies [71c7833]
  - @kud/gh-ink@0.59.0

## 0.6.2

### Patch Changes

- 095ccfd: Ctrl+K opens a launcher: type a ticket key, pick where it opens.

  A ticket that was not a row could not be reached without leaving the cockpit — ↵ on a row mounted the ticket in-tree, but there was no way to name one. Ctrl+K now floats a centred palette over the list, dimming it the way the legend does. Typing a key yields two rows, the first already under the cursor: `Open KEY here`, through whichever extension declares `drills: ["task"]` (the same door ↵ takes on a ticket row, so a host that has not claimed the kind gets no such row), and `Open KEY in Jira`, through the one rule the row menu's `t` already used — extracted to `openInJira` so the two cannot drift. `/` stays "narrow the list in place"; the launcher is a different verb and does not share its key. The footer and the `?` legend advertise `⌃K` only where `jiraBase` is set, because without it the palette can only say `Jira not configured`, followed by the host's own words on how (`jiraSetupHint`, a new prop beside `jiraBase`). A key that matches nothing says `no ticket matches "…"` on one muted line and makes ⏎ a no-op.

  `InboxExtension` gains `commands?: (target) => Command[]`, called on every keystroke, sync and pure; the host draws its own rows first and appends whatever comes back, so an extension can add verbs but never reorder the built-ins. `ExtensionTarget` carries `query` and `ticketKey` — the key matched once by the host against its `jiraKeyRe` and handed down normalised, so no extension parses the query itself. Nothing in the fleet produces a command yet; a spec with a stub extension pins the append and its ordering until something does.

- 095ccfd: `@kud/ink-ui` 0.29.0 → 0.30.0 on every package at once, which is what brings `CommandPalette` in. All five pins move together so npm keeps one deduped copy: two copies of a component library in one process is a module-level singleton configured in one instance and read from the other.
- Updated dependencies [095ccfd]
- Updated dependencies [095ccfd]
  - @kud/gh-ink@0.58.0

## 0.6.1

### Patch Changes

- 94e6cd9: `o` on a rail row opens the initiative's URL again.

  The commit that moved ↵ onto the drill lost the two interpolations behind `o` on the way in: it ran a bare `open` with no argument, and the flash read "↗ Opened " with no key after it, so the press looked acknowledged and did nothing. Both are restored, and a spec now pins the exact shell the key spawns and the key the flash names, against a mocked zx so the suite never opens a real browser tab.

- Updated dependencies [94e6cd9]
  - @kud/gh-ink@0.57.1

## 0.6.0

### Minor Changes

- 2367989: The PR summary line degrades by dropping the least valuable cell rather than the only elastic one, so a narrow terminal no longer wraps a line the module says never wraps.

  The header has always claimed "the numbers are never truncated and the line never wraps". The first half held; the second did not. The ladder was **one rung** — the head branch went, and everything else stayed — so there was no step at all between fitting and wrapping: once `kud · opened 3 months ago` exceeded the width on its own, nothing could give and the line wrapped.

  The ranking, most expendable first, which is now the order cells are dropped: the **author**, because it is `kud` on very nearly every row of a solo cockpit; **`opened Nd ago`**, because staleness is the inbox's question and by the time you have drilled in you have already decided to look; then the **head branch**; and `→ base` is kept longest, because since the previous release it is drawn only when it is _not_ the repo default — so its presence already means it is the notable fact on the line.

  That inverts what the old single rung sacrificed. It gave up the branch name and kept both provenance cells, which is backwards: it protected the two facts you can most afford to lose.

  The size, file count and draft marker are never dropped. The numbers are never truncated, and a draft changes the meaning of the whole panel below the line.

  `trail` on the returned `Summary` splits into `author` and `opened`, since dropping them independently is the whole point.

- 4c8bc86: The PR summary line draws `→ base` only when the base is not the repo's default branch, and draws it a tier brighter than the provenance around it. The arrow's presence is now the signal.

  A pull request onto `develop`, or onto a stacked base, read identically to an ordinary one in every other cell on that line — which made it exactly the fact you can be wrong about and never notice. The line exists to answer "what IS this pull request" before you start reading CI results, and it was silent on the one thing that changes the answer.

  Suppression alone would not have done it. Presence cannot fire from inside the dim tier: `→ develop` wedged between two branch-shaped tokens, in a run already littered with `·`, at identical luminance, gives the eye no reason to stop — and this module's own header defines dim as "provenance you look at deliberately or not at all". So `base` comes back as its own cell and is drawn at the plain tier while the head branch stays dim. Two channels, presence and luminance, both already in this screen's vocabulary, and no hue spent: there is no "notable" colour token, a PR onto `develop` on a repo with a develop flow is entirely correct rather than wrong, and colour is the one channel a colourblind reader cannot use alone.

  Why suppress rather than always draw it brighter: the draft marker's own rationale says a cell that is usually empty teaches you to skip past it. A cell that is usually **identical** teaches the same skip, faster. `→ main` on every pull request is the most efficient way there is to train a reader out of looking at that cell, so by the time it says `develop` they stopped weeks ago. Always-shown-and-dim was not the neutral option — it manufactured the blindness.

  `@kud/gh` gains `fetchDefaultBranch`, a `gh repo view --json defaultBranchRef` call in its own module. It is a second call rather than a field on the health projection because `gh pr view --json` has no default-branch field at all — checked against the live field list on gh 2.100.0 — and because it is a per-repo fact that caches on a different key from anything per-PR. Cockpit keys it by repo through the drill cache, so the answer paints from disk immediately, revalidates behind it, and a repo that renames its default heals itself on the next drill-in. The call is mounted beside the health fetch and adds no wall clock.

  It **throws** on a failed lookup rather than resolving `undefined`, and the distinction is load-bearing. `undefined` already means _draw the base_, so against a caller that revalidates on every mount a swallowed failure would redraw a cell that had been correctly suppressed — one network blip flickering `→ main` back onto a pull request it had been absent from. Answered-with-no-default and did-not-answer are now different outcomes.

  The line was deliberately **not** given a new overflow ladder. It still has the one rung it has always had — the head branch goes, everything else stays — which remains right now that `→ base` appears only when it is notable. That the ladder is one step at all, so a narrow enough terminal wraps a line the module claims never wraps, is true today with no suppression anywhere near it, and is tracked separately.

- 2e307ca: The drill views hand `q` and `esc` back to the app. `esc` goes back one level, `q` quits from any depth, and the footers say so.

  This is the second half of the navigation contract. `@kud/ink-ui`'s manual puts it plainly: _a view exported from a `*-ink` package takes `onBack` and never binds `esc` or `q` itself_ — the host's peel routes to it. Five views were binding both, which is why `q` inside a drill went _back_ rather than quitting, and why leaving the app from three levels down meant three presses of a key labelled "quit".

  Each drill now publishes a **peel** through `DetailContext.registerPeel` — its own layers, innermost first, reporting whether there was one to close. When a drill says no, closing the drill is the root's next layer out. `FilePicker` and `CheckLogView` publish nothing at all, because they are leaves: they push no layers, so the drill above closes them.

  `AiLauncher` is the exception that proves the shape. It is not a leaf — agent → placement is two screens — so it publishes just the step it can pop itself, and backing out of the placement returns to the agent list rather than throwing the launcher away. Its `step` stays inside it, where it belongs; lifting it into both callers would have put the launcher's internal state in two places that do not own it.

  **What you will notice:** `q` in a drill now quits instead of going back, and every drill footer reads `esc back` rather than `q/esc back`. A reply box is unaffected — the root stands its keys down while a text field has focus, so `q` types a `q` and backspace deletes.

  The `process.exit(0)` after `runHere()` in the AI panel is deliberately untouched. It is not a quit binding: a shell command is taking the terminal over, and Ink's async unmount would race the handover.

### Patch Changes

- Updated dependencies [c1115f3]
- Updated dependencies [4d5f45b]
- Updated dependencies [4c8bc86]
- Updated dependencies [2e307ca]
- Updated dependencies [cac544b]
- Updated dependencies [7f5a616]
- Updated dependencies [a59a289]
  - @kud/gh@0.17.0
  - @kud/gh-workflow@0.12.1
  - @kud/gh-ink@0.57.0

## 0.5.6

### Patch Changes

- c02824c: ↵ on a rail row opens the initiative in the drill; the rail carries a mark.

  An initiative is a container of work, and ↵ on it now hands it to whichever extension claims task rows — the ticket drill on a Jira cockpit — the same screen its children open, instead of the browser. Only where no extension claims tasks does ↵ still fall through to the browser; `o` reaches it directly on any host, and the rail's footer says so.

  `SidebarRow` gains `marker` / `markerColor`, the same pair `TaskRow` takes, drawn in the facts line's indent immediately before the key — a priority arrow on an epic, drawn where the list draws it on a story.

- Updated dependencies [c02824c]
  - @kud/gh-ink@0.56.0

## 0.5.5

### Patch Changes

- Updated dependencies [76199aa]
  - @kud/gh-ink@0.55.1

## 0.5.4

### Patch Changes

- e451025: Your own PRs band by what kind of move, not only whose.

  From a review queue "your move" is one verb. On the tab of PRs you wrote it is three — merge it, work on it, finish writing it — and seven of yours under one `Your move (7)` header was true while saying nothing about which: two were green, one red, three were drafts sitting at the top because `sortItems` sinks drafts only within their repo. On the `authored` standing the two ends now peel off, ordered by cost to clear: `Ready to merge` (`approved`, which the health ladder already guarantees is green and quiet; or `waiting` on a repo you own), then `Your move`, `Unclassified`, `Their move`, and `Drafts` last. Repo grouping restarts inside each band as it always has; the review standings are untouched.

  `bandOf` is exported beside `whoseMove` — the same six arguments, answering `Band`, which is `Move` plus `"merge"` and `"draft"`. The token beats the turn arrow for the two carve-outs (an approved PR whose reviewer said "squash please" is answered by merging; a commented-on draft is still a draft) and the pin beats both.

- e72aee1: A row the search index forgets is held for five minutes.

  GitHub's search is eventually consistent: a PR being re-indexed after a burst of updates — an `atlantis apply`, a status churn — drops out of `search` results for a fetch or two and comes back, with nothing about it changed. The inbox read every fetch as the whole truth, so one such fetch announced the row as gone and the next as new. Found 2026-09-15 on an open PR with two approvals and six green checks that one fetch omitted while a direct query returned it.

  `reconcile` in gh-ink's diff carries forward any `pr` or `issue` row that was on the board and appears in no fresh section, in the section it had and beside the neighbour it had, stamped `GHItem.heldSince` on the first absence, until `HOLD_MS` (five minutes) has passed. Present anywhere in the fetch — another tab, or `done`, the positive sign it merged — and it is not held. Nothing marks a held row; the diff reads it as unchanged and the apply gate does not fire. Expiry leaves through the ordinary `out` at the fetch where the inbox stops believing. The hold survives a relaunch: the cache is written after reconciliation. Task rows and sampled sections are not held.

- e72aee1: A task row can carry a one-cell mark before its key.

  `TaskRow.marker` and `markerColor` — ink-ui `Tabs`' pair, meaning-named so the package grows no Jira vocabulary — draw in a fixed cell after the tree stem and before the key, where jira-ink's board draws its priority arrow. The list measures the cell once, over the whole section: every task row draws the same width or none, so a mark on one row never shifts the keys of the others, and a surface that marks nothing is drawn exactly as before.

- Updated dependencies [e451025]
- Updated dependencies [e72aee1]
- Updated dependencies [e72aee1]
  - @kud/gh-workflow@0.12.0
  - @kud/gh-ink@0.55.0

## 0.5.3

### Patch Changes

- 8fc48e3: The rail is there on a launch painted from the cache, and takes a third of a wide frame.

  The sidebar arrived only with a fetch. A launch that trusted a fresh cache painted the rows and never refetched, so on exactly that launch `i` did nothing and the footer did not even offer it — "sometimes I can't see the initiatives". The cache now carries the rail beside the rows and the launch paints both; a cockpit woken by a sibling's shared cache takes its rail the same way. Pinned by a test that mounts from a seeded cache and presses `i`.

  Because the sidebar now goes through JSON, the host's words for `live` move off the data: `Sidebar.liveLabel` becomes a `liveLabel` prop on `App` and on `SidePanel` (`LiveLabel` is exported), vocabulary being configuration rather than a fetch result. A host on 0.53.0 that set it on the sidebar moves one line.

  The rail's width follows the frame: `railWidth(cols)` is a third of it, floored at the 52 the grid was laid out for and capped at `SIDEBAR_COLS`, now 64. On a 200-column terminal an epic title keeps its last words; on a 120-column one the list keeps its.

- Updated dependencies [8fc48e3]
  - @kud/gh-ink@0.54.0

## 0.5.2

### Patch Changes

- fa57f75: ←→ on a tab bar wrap, and belong to the hook.

  `@kud/ink-ui` 0.29.0's `useTabs` binds ←→ itself, so the PR drill's own arrow binding comes out — left in, every press would have switched tabs twice. The inbox does not mount the hook (its tab is a position over sections that come and go), but its arrows now wrap at the ends exactly as Tab already did four lines below: one bar, one end behaviour.

  Every package pins `@kud/ink-ui` 0.29.0 together, per the one-copy rule.

- Updated dependencies [fa57f75]
- Updated dependencies [3f96740]
  - @kud/gh-ink@0.53.0

## 0.5.1

### Patch Changes

- 947407c: `q` hands the terminal back.

  The inbox quit with `process.exit(0)` from the browse screen and from the empty-and-failed screen, which killed the process under Ink before it could unmount — the alternate screen was left up and whatever was on it stayed on the user's terminal. Both now call Ink's own `exit()`, which unmounts, restores the screen and then lets the process end. The drills still close on `q` as well as `esc`; making `q` quit from inside them waits on their text fields reporting focus, or a letter typed into a reply would end the app.

  Every package pins `@kud/ink-ui` 0.28.2 together, per the one-copy rule: it brings `useAppKeys`, `Page` and the footer tail that the rest of the fleet has moved to, so cockpit's hosts can adopt them without a second copy of the library in the process.

- da4c77c: An unreviewed PR on a repo you own is yours, and the login the bands read against is no longer optional.

  `waiting` — "awaiting review" — was deliberately absent from what is yours on an authored PR, because the ball is with the reviewer. That is right wherever a reviewer exists and wrong on a repo you own with nobody asked: no review is outstanding because none was requested, the only action that advances the row is you merging it, and the band filed it under Their move for as long as it stayed open. `whoseMove` takes a sixth argument, `ownsRepo`, which `layoutGHItems` computes as the `login/` prefix of the row's repo, and `waiting` from `authored` is yours when it holds. `pending` stays theirs on any repo — a check still running is the machine's turn — and ownership is the prefix and nothing looser: `viewerPermission` would have claimed every PR on an employer's org, where WRITE is ordinary and a review is expected.

  `login` is now required on `layoutGHItems`, `filterByOrigin`, `filterBySearch` and `filterByRepos`. It was optional so an un-updated host would degrade rather than break, and one did exactly that for weeks: ambre's work/home split called `filterByOrigin` without it, the re-layout read every row against nobody, and a PR somebody had replied to on your own repo came out under Their move with the turn arrow beside it still pointing at you. Nothing failed; one band was simply wrong. A host without a viewer yet shows its loading state rather than bands laid out against nobody, and a host that forgets now fails at typecheck instead of in front of you.

- Updated dependencies [947407c]
- Updated dependencies [da4c77c]
  - @kud/gh-ink@0.52.1
  - @kud/gh-workflow@0.11.0

## 0.5.0

### Minor Changes

- 1897583: A row's labels now read as their own tier, and a repo can declare the labels
  its convention puts on every issue so rows there stop repeating the header.

  Labels and age both inked in `dimColor`, so the row that was designed with
  three tiers — title, labels, furniture — rendered two, and the labels read as
  noise beside the date. The cell now takes `@kud/ink-ui`'s new
  `colors.secondary`, measured one clear step above the faint; the turn arrow
  and the answered thread count, which were the same register in a hand-picked
  `#888888`, move to the same token, so the row has exactly three neutrals.

  `configureInbox` gains `impliedLabels`, keyed by `owner/name`: a worklist repo
  whose every issue carries `plan` names it once, and rows under that header omit
  it — filtered before the rank and the two-slot cut, so it never takes a slot and
  then vanishes. A row whose only label was implied draws no cell at all, which is
  what an unlabelled row draws. The same label still shows on a repo that did not
  imply it, where it is exactly what separates a plan from a bug report. Every
  package's `@kud/ink-ui` pin moves to 0.26.0 together.

### Patch Changes

- Updated dependencies [1897583]
  - @kud/gh-workflow@0.10.0
  - @kud/gh-ink@0.52.0

## 0.4.32

### Patch Changes

- Updated dependencies [854b8ac]
  - @kud/gh-workflow@0.9.0
  - @kud/gh-ink@0.51.2

## 0.4.31

### Patch Changes

- Updated dependencies [17c1553]
  - @kud/gh-ink@0.51.1

## 0.4.30

### Patch Changes

- Updated dependencies [65628c9]
  - @kud/gh-ink@0.51.0

## 0.4.29

### Patch Changes

- 5bab71b: The diff size is coloured, additions green and deletions red, on the inbox row and the PR header alike.

  It had been plain on the row and a single orange on the header, both on the argument that a hue per sign hands a colourblind reader two near-identical hues with nothing else to tell them apart. That argument treated colour as the discriminator, and it never was: the `+`/`-` sign and the fixed `+`-first order carry the meaning, and colour on top of them is reinforcement — the contract `health-display.ts` had been applying to `✓` and `✗` on the same row all along, in the same two tokens. So `+9470 -124` now reads the way every diffstat since `git` has, with no new hue on the screen.

  `@kud/gh-workflow` gains `sizePartsOf`, the same string split into its two halves so a surface can paint each without re-deriving the compaction or the sign; `sizeOf` is now built on it, so the two forms cannot drift.

- Updated dependencies [5bab71b]
  - @kud/gh-workflow@0.8.0
  - @kud/gh-ink@0.50.2

## 0.4.28

### Patch Changes

- Updated dependencies [bc80007]
  - @kud/gh-workflow@0.7.1
  - @kud/gh-ink@0.50.1

## 0.4.27

### Patch Changes

- befcc51: A PR row by someone else now says how big the diff is.

  A review queue of forty rows gave no way to tell a six-line config bump from a
  forty-file rewrite without opening each one; the size sat one keypress away in
  the PR header, which is too late to decide whether to press the key. Every
  open-PR search in `@kud/gh` now selects `additions deletions changedFiles` —
  three scalars on nodes already fetched, measured at zero cost — in the base
  identity list rather than the health set, so the `minimal` overflow tier
  carries them too. `GHItem` gains the three fields, `toGHItem` sets them when
  the node has them and leaves them undefined otherwise, and `sizeOf` and
  `filesOf` move into `@kud/gh-workflow` beside `relativeTime` so the row and the
  header format one string. The inbox row draws `+18 -4` at the head of its
  trailing group on any PR not your own — plain, undimmed, one colour, magnitude
  carried by width — and gives it up after the author and before the thread
  count when the frame narrows. `@kud/gh-cockpit` re-exports `sizeOf` from its
  summary view so existing imports keep resolving.

- Updated dependencies [befcc51]
  - @kud/gh@0.16.0
  - @kud/gh-workflow@0.7.0
  - @kud/gh-ink@0.50.0

## 0.4.26

### Patch Changes

- fed8509: A row's pill is now a soft fill; event pills stay solid.

  The outline shipped this morning was a step too far: on a dark ground a
  hue-only ring loses the label it exists to carry, and the point of a type pill
  is to be read at a glance on every row. What was wrong was the colour, not the
  fill. The law now reads: the column says where it sits, soft says what it is,
  solid says something happened. `TaskRow.pill` takes `@kud/ink-ui`'s new
  `tone="soft"` — a quiet, measured fill from `softColors` with white ink —
  while `merged`, `NEW` and `GONE` keep the loud solid fill that marks news.
  `pillVariant` also accepts the new `group` variant, for an epic that holds the
  rows beneath it. Every package's `@kud/ink-ui` pin moves to 0.25.0 together.

- Updated dependencies [fed8509]
  - @kud/gh-ink@0.49.0

## 0.4.25

### Patch Changes

- Updated dependencies [61bfa03]
  - @kud/gh-ink@0.48.0
  - @kud/gh-workflow@0.6.1

## 0.4.24

### Patch Changes

- Updated dependencies [29e5587]
- Updated dependencies [1170b7d]
  - @kud/gh-workflow@0.6.0
  - @kud/gh-ink@0.47.0

## 0.4.23

### Patch Changes

- Updated dependencies [aa5cded]
  - @kud/gh@0.15.0
  - @kud/gh-ink@0.46.3
  - @kud/gh-workflow@0.5.1

## 0.4.22

### Patch Changes

- Updated dependencies [c20b3b9]
  - @kud/gh-workflow@0.5.0
  - @kud/gh-ink@0.46.2

## 0.4.21

### Patch Changes

- Updated dependencies [66f058d]
  - @kud/gh@0.14.0
  - @kud/gh-ink@0.46.1
  - @kud/gh-workflow@0.4.1

## 0.4.20

### Patch Changes

- Updated dependencies [b490782]
  - @kud/gh-ink@0.46.0

## 0.4.19

### Patch Changes

- Updated dependencies [2d3564b]
- Updated dependencies [c391557]
  - @kud/gh@0.13.0
  - @kud/gh-workflow@0.4.0
  - @kud/gh-ink@0.45.10

## 0.4.18

### Patch Changes

- 689c2b8: The PR header's summary line gets a hierarchy: bold orange size, plain file count, dim provenance.

  ```
  #1496 · acme/api-gateway
  Title: keep the turn arrow clearing on a bot comment
  +412 -38 · 12 files · fix/turn-arrow → main · kud · opened 3d ago
  ▔▔▔▔▔▔▔▔   ▔▔▔▔▔▔▔▔   ─────────────────────────────────────────
  bold orange  plain      dim
  ```

  The line shipped with the size undimmed and everything else dim, which was nominally a hierarchy and did not read as one: default white against dim grey is a small step across five characters with nothing framing it. Five facts of two different kinds in one flat run, and flatness — not hue — was the fault.

  **One colour across both numbers, never one per sign.** The original ruling here was "deliberately uncoloured", and the trap it named is still real: colour `+412` and `-38` differently and a colourblind reader gets a near-identical pair of hues, leaving the signs as the only channel carrying anything — noise added, nothing taken away. Nothing here asks hue to separate the two numbers. They share one colour, so that failure is structurally impossible rather than merely avoided. What the colour does instead is separate the answer from the provenance, which hue is good at.

  It separates on **luminance**, which survives every deficiency type, with bold weight and leftmost position as two further non-colour channels. Same `#FF8700` as the `#number` two lines above, so the header reads as one identity block — this PR, this big.

  **No magnitude banding.** A hue that changes at 400 lines is a traffic light nobody asked for: it needs a legend and puts a boundary between 399 and 401. The digits already say the size exactly; what they lacked was pre-attentive weight, not precision.

  `summaryOf` now returns the file count as its own cell rather than joined into `rest` — a tier cannot be expressed inside one string. The draft marker consequently leads the dim run and follows the file count on screen, still ahead of every fact it qualifies, and keeps the health vocabulary's muted `~`: one glyph, one colour, across screens is worth more than one line's emphasis.

  Known weak spot, stated rather than solved: `#FF8700` on a light terminal is about 2.3:1 and the hue goes quiet. Bold, position and the dim/undimmed split all survive the inversion, so the hierarchy holds in a softer form. If a light background ever becomes real the fix is a darker orange, not a new scheme.

- Updated dependencies [de054f1]
  - @kud/gh-workflow@0.3.4
  - @kud/gh-ink@0.45.9

## 0.4.17

### Patch Changes

- a853ce5: The PR detail view says what the pull request actually is, in one line under the title.

  ```
  Title: fix: keep the turn arrow clearing on a bot comment
  +412 -38 · 12 files · fix/turn-arrow → main · kud · opened 3d ago

  Health   Conversation (2 unresolved)
  ```

  Health and Conversation answered "is this blocked" and "what has been said", and nothing answered "what is this". Health being the DEFAULT tab meant it had quietly become the about-this-PR screen while having no idea what the PR was — so this is the missing half, and nothing leaves Health to make room for it. CI, reviews and mergeability all correctly answer "is this blocked, does it want me".

  **A header, not a third tab**, and the distinction is the whole design. A tab is a place you go and do something: Health has `r`, `m`, `↵`; Conversation has `x`, `r`, `R`. A metadata tab would have no verbs at all — you would arrive, read six words and press a key to leave, which is a modal built out of navigation. It would also turn `←→` from a flip into a cycle, so the frequent path pays two presses to serve the rare one. And these facts are worth most BEFORE you start reading CI results, not after you go looking for them: "oh, this is 900 lines" changes whether you open it at all.

  **Size is deliberately uncoloured**, and this is the counter-intuitive part. The trap is subtler than "do not use red and green": colour those two numbers and a colourblind reader gets a near-identical pair of hues, leaving the signs as the only channel carrying anything — so the colour has added noise and taken nothing away, which is worse than plain text rather than merely no better. The `+` and `-` already do all the work. `+` always precedes `-`, never reordered by magnitude, so position is a second channel. ASCII hyphen rather than U+2212, which is ambiguous-width in some fonts and is what `git diff --stat` uses anyway.

  **Five facts survived, and the ruling-out matters more than the list.** Labels are a triage tool for the LIST — you filter by them, you do not read them once inside — and their variable width would wreck a fixed row. Milestone, assignees and project cards carry zero bits in a solo cockpit. The file list is already a destination (`e` opens a picker that does it properly). `updatedAt` is free and still a no: two dates in one row means neither gets read, and staleness is the inbox's question.

  A draft leads with `~ draft`, reusing the glyph the inbox row already speaks, because it changes the meaning of everything in Health below it — "6 passed, ready to merge" on a draft is a genuine misread. Prefixed rather than columnar since it is rare, and a cell that is usually empty teaches you to skip past it.

  The branch pair is the only elastic element and so the only one that gives way: when the line will not fit, the head branch is dropped and `→ base` kept, because under pressure what am I merging INTO outranks what it is called. The numbers are never truncated and the line never wraps.

  Cost is four field names on an existing `gh pr view`. That call is already per-PR and on demand, so they ride along for nothing where a second call would cost a round trip on every drill-in — and it gives `author` a use at last, having been fetched all along only to filter self-reviews and never displayed.

- Updated dependencies [a853ce5]
  - @kud/gh@0.12.3
  - @kud/gh-ink@0.45.8
  - @kud/gh-workflow@0.3.3

## 0.4.16

### Patch Changes

- 4702393: Opening a failing check's log works again when the log carries colour, which is most of them.

  Drilling into a check returned an error instead of a log:

  ```
  Error: the response contains terminal escape sequences;
  pass --allow-escape-sequences to output it anyway
  exit code: 1
  ```

  `gh` will not print escape sequences without being told to, which is a sensible default for a CLI whose output might be piped anywhere — and a CI log is written BY programs that colour their own output, so arriving full of them is the normal case rather than an edge. That made this broken for almost every failing check rather than occasionally, and the failure surfaced as a raw `gh` error message inside the log view, where it read as the log itself having gone wrong.

  The fetch asks for them now, and the view strips them before drawing. That is not a contradiction: the flag is `gh` declining to decide on our behalf, and stripping is the decision. They cannot reach the frame for a second reason anyway — they are someone else's styling arriving inside a view that does its own, and `processLog` already colours errors, warnings and group headers itself. A `\x1b[2J` in a build log would clear the frame drawn around it.

  The pattern covers CSI sequences and OSC strings, the two forms that end with a terminator rather than a fixed length. OSC matters more than it looks: `\x1b]8;;…` hyperlinks are common in modern build tools, and a pattern written only for `\x1b[…` leaves the URL and its BEL behind as visible junk in the middle of a line.

  Stripping happens before the split on newlines, and a spec pins that it eats none — swallowing one would merge two log lines and silently shorten the log.

## 0.4.15

### Patch Changes

- a8ce59a: The delegated agent is seeded with plain prose carrying the URL, so every agent can be offered again.

  `registerPrompts` was introduced because four hardcoded `/k-pr` templates once shipped inside this package: a stranger pressing `a` launched an agent with a command it would refuse, and the failure surfaced inside the agent rather than here. Lifting them out fixed **who supplies** the prompt and left a subtler version standing — whoever supplies it writes it in some dialect, and the launcher hands that one string to whichever agent was chosen.

  A slash command is the sharpest case. Codex accepts a positional argument perfectly well and cannot resolve `/k-pr 733`, so it passed every check the code made and opened on a string it could not read — failing minutes later, inside the agent, with nothing in the cockpit looking wrong. opencode at least declared its cold start on screen.

  The first repair was to narrow the agent table to the one agent whose vocabulary the seed happened to suit. **That was wrong and is reverted.** A published package offering only the agent its author uses is the same defect as shipping that author's slash commands, approached from the other end — and it is tempting precisely because it makes the symptom disappear. A spec now guards against it.

  The right repair is to the seed. `DEFAULT_SEED` is prose — _"Review the pull request at &lt;url&gt;. Its branch is already checked out here."_ — which belongs to no agent's idiom, so there is nothing left to fail to understand and the table can stay general.

  That also changes what silence means. An unregistered host used to get a cold start, correct while any fallback would have had to invent a command. It no longer has to, so a fresh install now gets a working handoff rather than an empty one, and a host with a genuine vocabulary can still register `seed` and take on the matching problem knowingly.

  `acceptsPrompt` comes back with all three agents, because it was answering an honest question: whether the binary takes a positional prompt at all. opencode's positional is a path, and that is true of every install. What it never answered — whether the prompt means anything once it arrives — is the question prose retires. The distinction is now written where the flag is, since deleting it was the wrong lesson to draw from the bug.

  `portablePromptFor` is untouched. The clipboard is pasted by hand into a session that is already open, so the host knows which agent is receiving it; the launcher picks from a list and does not.

## 0.4.14

### Patch Changes

- effa9ac: The AI launcher offers only agents that understand the prompt it hands them, which today means Claude Code alone.

  The launch table carried three agents behind an `acceptsPrompt` flag, and the flag modelled the wrong question. It said whether a binary takes a positional argument at all — `claude [prompt]` and `codex [PROMPT]` do, while opencode's positional is a path, so appending a prompt made it try to start in a directory called `/k-pr 42`. All true, and beside the point: **taking an argument is not understanding one.**

  The seed comes from the host via `registerPrompts`, written in the host's own vocabulary. ambre seeds `/k-pr 733` — a Claude Code slash command. So:

  ```
  claude    takes a positional, understands the prompt   → worked
  opencode  positional is a PATH, no prompt at all       → started cold, and said so
  codex     takes a positional, understands nothing      → opened on a string it could not resolve
  ```

  Codex was the bad one _because_ it passed the flag. opencode's limitation was declared on screen; Codex's failure landed inside the agent, minutes later, with nothing in the cockpit looking wrong — which is the exact failure mode `prompts.ts`' own header was written about, shipped again one layer down. That header generalised **who supplies** the prompt and never addressed that one string was being handed to agents with different command vocabularies.

  So the flag is gone and the table holds one row. The invariant that replaces it is stated where the table is, and pinned by a spec that fails the moment a second row appears: **every agent here understands the host's seed.** Adding one means answering that question, not checking whether the binary accepts an argument.

  The general fix is a host-registered agent table paired with the prompt forms, since a prompt and the vocabulary it is written in are one fact. Deliberately not built: standing machinery for a package with no installers, serving a divergence that does not exist while the list has one row in it.

  **The prompt line is drawn only where it will be used.** It used to render unconditionally and then apologise underneath — `opencode takes no prompt — starts cold` — putting a value and its retraction on screen at the same dim weight, so the line that mattered was the one styled as skippable. A seed that is not going to be sent is simply not drawn, which also covers `Shell (no AI)`, where the old panel showed a prompt it was never going to pass on.

  Nothing changes for the copy-prompt path, which was always the half that worked: it addresses a session already warm elsewhere, and `portablePromptFor` is untouched.

## 0.4.13

### Patch Changes

- Updated dependencies [8c0c4f2]
  - @kud/gh-ink@0.45.7

## 0.4.12

### Patch Changes

- Updated dependencies [cd62fd9]
  - @kud/gh@0.12.2
  - @kud/gh-ink@0.45.6
  - @kud/gh-workflow@0.3.2

## 0.4.11

### Patch Changes

- Updated dependencies [9dd17b8]
  - @kud/gh@0.12.1
  - @kud/gh-ink@0.45.5
  - @kud/gh-workflow@0.3.1

## 0.4.10

### Patch Changes

- Updated dependencies [d58b360]
  - @kud/gh-ink@0.45.4

## 0.4.9

### Patch Changes

- c81de33: The tab badge counts the work again, at whatever depth the board files it. `topLevelCount` is now `workCount`.

  A tab showing seven rows read `Review (0)`, and contributed nothing to the header total either. Two rules were cancelling each other out, and each was correct when it was written.

  `depthOf(i) === 0` was a straight translation of an older `!i.indent`, from when `indent` meant "a PR hanging under its parent ticket" and a ticket was always top level. It meant _count the parent, not its children_. Then epics arrived and brought `role: "container"`, because counting an epic alongside its stories "reported five things to do where there were four". On a tab where every block has an epic, the only depth-0 rows ARE containers — so one rule said count the parent and the other said don't count the parent, and the answer was nobody.

  The fix is not simply deleting the depth clause. That would count a story AND each of its PRs, which is the same inflation one level down: take a single PR sitting on a tab of its own, let its ticket become parseable from the branch so the board can file it under a story, and the total goes from 1 to 2. Nothing was created — the board merely got tidier — and the header now claims you have more to do.

  So the predicate is **leaves**: a row counts when nothing hangs under it. That is the only rule under which a piece of work counts once wherever it sits. It also settles the 0-to-1 case the right way round — a story with no PRs is its own leaf and counts one, because a ticket in review with nothing to show is real work; it gains its first PR and still counts one, the story having become a name for what hangs under it. A row earns container-hood by HAVING children, which is why this belongs in the predicate rather than in a flag the host must remember to set.

  A collapsed `+N more` contributes what it hides. That line is load-bearing rather than tidy: pressing return on one splices its rows into the list in place, so without it the badge would rise on expanding and fall on collapsing — a key that only changes what is drawn would change how much work you have.

  Renamed because the name is why this survived review. "Top level" reads as a fact about the tree, so nobody re-asked whether the tree still meant what it had; the doc comment now states the invariant instead of narrating two dead eras.

  One behaviour worth knowing about: leaf-ness is read off the rendered list, so a search that hides a story's PRs turns that story back into a leaf and it counts itself. That is deliberate — the badge describes what is on screen to act on.

- Updated dependencies [c81de33]
  - @kud/gh-ink@0.45.3

## 0.4.8

### Patch Changes

- Updated dependencies [02a44d2]
- Updated dependencies [89bbec5]
- Updated dependencies [c69d97f]
- Updated dependencies [31d78d9]
  - @kud/gh-ink@0.45.2

## 0.4.7

### Patch Changes

- Updated dependencies [142abc6]
  - @kud/gh-ink@0.45.1

## 0.4.6

### Patch Changes

- Updated dependencies [5e4b549]
  - @kud/gh@0.12.0
  - @kud/gh-workflow@0.3.0
  - @kud/gh-ink@0.45.0

## 0.4.5

### Patch Changes

- Updated dependencies [b18d54a]
  - @kud/gh-ink@0.44.5

## 0.4.4

### Patch Changes

- Updated dependencies [19330e4]
  - @kud/gh-workflow@0.2.1
  - @kud/gh-ink@0.44.4

## 0.4.3

### Patch Changes

- b5512f9: Extract the workflow semantics into `@kud/gh-workflow`, a pure package a browser can import.

  `whoseMove`, `sortItems`, `layoutGHItems`, the filters, the row types and the GraphQL node → row mapping were spread across `gh-ink`'s 5,600-line `inbox.tsx` and `gh-cockpit`'s shared layer, entangled with Ink, `zx`, iTerm pane launching and a `mkdirSync` that ran on import. None of it was ever terminal-specific — only its address was.

  `@kud/gh` splits `fetchHealth` out of `health.ts` so the health derivation is importable without `execa`, and gains `./health` and `./inbox` subpath exports for consumers that must not pull the CLI path. The terminal surfaces re-export by name, so nothing on their public API moves.

  Purity is asserted against the built output rather than the source: in the workspace every forbidden dependency is installed, so an accidental import compiles, typechecks and only fails in a consumer's bundle.

  Note for consumers: `@kud/gh-workflow@0.1.0` was published against `@kud/gh@0.9.0`, which predates the `./health` subpath it imports, so it fails to resolve outside this workspace. `0.1.1` pins the version that actually exports it.

- Updated dependencies [9e67e56]
- Updated dependencies [b5512f9]
  - @kud/gh-ink@0.44.3
  - @kud/gh-workflow@0.2.0
  - @kud/gh@0.11.0

## 0.4.2

### Patch Changes

- 089678d: The list actually recedes behind an overlay now. It was already meant to — the backdrop set `dimColor` on every `Text` in the subtree — and the mechanism did not survive contact with a terminal. SGR 2 is a single binary attribute whose meaning the terminal decides, and on iTerm2 it barely moves a 24-bit foreground: dumping the escape codes for one row either side of the overlay gave the same `38;2;255;135;0` orange both times. The panel had a modal over a list that was still shouting, and there was no "more dim" available to apply.

  So the backdrop **replaces** the colour rather than attenuating it, and drops faint on the way out. Both together would be worse than either — a flat colour with SGR 2 still on hands the result back to whatever this terminal does with faint, which is the failure being fixed one layer along.

  Two planes, not one, because a single tone collapses the list to a mat and the point of a backdrop is that something structured is behind the panel. `dimColor` at the call site is reused as the plane selector rather than re-encoded: every element that had already declared itself furniture — prefixes, repo, age, author — says so again, one step further back. Not one call site changed, which is the same trick as the original shadow, one turn further.

  The health glyphs and the turn arrows lose their hues while an overlay is up, and that is `health-display.ts`'s contract being spent rather than broken: the glyph distinguishes the state and colour only ever reinforced it, every one of those glyphs passes a silhouette test, and nobody diagnoses a PR through the list behind a dialog they are operating. It returns with the next frame.

  Pills stop being drawn behind an overlay. `Pill` is `@kud/ink-ui`'s and renders that package's `Text`, so it cannot see the context and keeps its fill — harmless while the backdrop merely lost its bold, and the loudest cell on screen once everything around it flattens. A pill is an announcement and there is nobody to announce to. Its width is still charged, so no row reflows as the panel opens over it.

  `backdropStyle` is exported so the decision can be pinned without rendering: chalk emits colour only when the runner is a TTY, so a spec grepping a frame for escape codes would pass vacuously wherever the suite is piped.

- Updated dependencies [089678d]
  - @kud/gh-ink@0.44.2

## 0.4.1

### Patch Changes

- a634508: An overlay no longer takes the list down with it. Opening the actions menu on a cockpit with no rail showing truncated every row behind it to about a dozen columns, spilled the remains outside the frame, and put the panel hard against the left edge instead of the middle — all four overlays, one code path.

  The list column was sized `showRail ? listCols : undefined`, applying the rail ternary a second time after `listCols` had already answered it, and withholding the width in exactly the case where `listCols` is `COLS` and correct. With no width and an overlay up, the column's only in-flow child is the panel — the list sits in an absolutely-positioned backdrop and contributes nothing to its parent's intrinsic size — so the column measured itself against the panel. `width="100%"` on the backdrop then resolved to the panel's width rather than the list's, and `alignItems="center"` centred the panel inside a box that WAS the panel. Two symptoms, one missing number.

  The general shape is worth carrying out of here: an absolutely-positioned child pays nothing towards its parent's size, so a percentage width inside it measures whatever the in-flow siblings happen to be. A layout can look obviously right and still have no width to resolve against.

  `HelpModal` is why this survived three existing overlay tests. It is nearly as wide as the frame, so a column collapsed to the panel is close enough to a column sized to the list that both "rows still visible" and "opaque over rows" held. The two new tests press `m` instead: `ActionMenu` is the narrowest of the four, and it measures the row's own content extent rather than the line length, since the frame's border pads every line to the terminal's width whatever the row did.

- 8be6855: `@kud/ink-ui@0.22.0`, which takes the sliding underline off the tab bar. The rule lands under the active tab on the frame the tab changes, and the highlight lands with it — no travel, no lead-and-follow.

  It reaches the cockpit through this bump rather than through anything here, and it is worth a line because the tab bar is the one component drawn across the top of every screen: a half-tuned animation there is the first thing the eye goes to and the last thing that should be asking for attention. The slide was three releases of tuning that had not converged, so it was parked whole on `feat/tabs-underline-animation` upstream — step count, ease shape and the lead/follow split intact — to be finished rather than rewritten. Tab markers are untouched.

  All six packages move together, which is the invariant this repo now states outright: a second copy of the component library in one process is a module-level singleton configured in one instance and read from the other.

- Updated dependencies [a634508]
- Updated dependencies [8be6855]
  - @kud/gh-ink@0.44.1

## 0.4.0

### Minor Changes

- 21cc38e: Rows say what KIND of thing they are, not only what state it is in. Health had eleven states, a glyph each and a legend on `?`; labels had nothing at all, so a `plan`-labelled issue and an ordinary one were indistinguishable in the list — on a cockpit whose whole worklist _is_ `plan`-labelled issues. The data was already being fetched and thrown away: `@kud/gh`'s inbox query has carried `labels(first: 10)` in `full` mode all along, under a comment reading "Nothing here renders labels."

  At most two per row, chosen against the host's new `labelPriority` — an ordered list where an entry ending in `*` matches by prefix, so `app:*` need not be enumerated — and by name after that. The cap is the design rather than a concession to width: a row showing every label has stopped being a row. `labelPriority` is empty in the library like every other default here, and that is load-bearing rather than tidy — `plan` and `app:*` are one reader's filing conventions, and a library that shipped them would be ranking a stranger's labels by a scheme they have never seen.

  Alphabetical was the obvious ordering and it is wrong on the exact case this exists for: on a repo where every issue carries `plan` plus `app:<name>`, `app:cockpit` sorts first and the label saying what KIND of thing the row is gets dropped. That is the ranking's whole job.

  The cell sits immediately after the title rather than out with the trailing furniture, because a label is read as part of the subject rather than scanned down a column. One tag glyph then the names, dim, verbatim casing, no per-label colour — GitHub's label hues are authored in a repo that knows nothing of this palette, and it would be the one place on the row where colour alone did the discriminating, which is the failure `health-display.ts` exists to prevent. There is no `+2` overflow marker: it would spend three columns to say something you cannot act on, on precisely the rows whose titles are already the most squeezed.

  It takes **two** rungs on the row's give-up ladder rather than one, degrading two labels → one → none, because the second label is the most speculative thing on the row and the first is what the row _is_. The repo still outlives both: on a nested row the repo is positional — it says the row is not where the header above it claims — so dropping it misattributes the row, where a dropped label is only less to go on.

  `GHItem` gains `labels`, and `CockpitItem` — which existed solely to widen `GHItem` with it — collapses to an alias.

### Patch Changes

- Updated dependencies [21cc38e]
  - @kud/gh-ink@0.44.0

## 0.3.16

### Patch Changes

- Updated dependencies [0f9e7ae]
  - @kud/gh-ink@0.43.3

## 0.3.15

### Patch Changes

- Updated dependencies [608e7db]
  - @kud/gh-ink@0.43.2

## 0.3.14

### Patch Changes

- Updated dependencies [154daf6]
  - @kud/gh-ink@0.43.1

## 0.3.13

### Patch Changes

- Updated dependencies [07dd4f5]
  - @kud/gh-ink@0.43.0

## 0.3.12

### Patch Changes

- Updated dependencies [c426058]
  - @kud/gh-ink@0.42.1

## 0.3.11

### Patch Changes

- Updated dependencies [cbcbd71]
  - @kud/gh-ink@0.42.0

## 0.3.10

### Patch Changes

- Updated dependencies [9caaa21]
- Updated dependencies [9caaa21]
  - @kud/gh-ink@0.41.0

## 0.3.9

### Patch Changes

- Updated dependencies [1eccd9f]
  - @kud/gh-ink@0.40.0

## 0.3.8

### Patch Changes

- Updated dependencies [3d39e01]
  - @kud/gh-ink@0.39.0

## 0.3.7

### Patch Changes

- Updated dependencies [5c5ac59]
  - @kud/gh-ink@0.38.1

## 0.3.6

### Patch Changes

- Updated dependencies [9a8b4f4]
  - @kud/gh-ink@0.38.0

## 0.3.5

### Patch Changes

- Updated dependencies [734b44b]
  - @kud/gh-ink@0.37.0

## 0.3.4

### Patch Changes

- Updated dependencies [bbd0093]
  - @kud/gh-ink@0.36.0

## 0.3.3

### Patch Changes

- Updated dependencies [a172214]
  - @kud/gh-ink@0.35.0

## 0.3.2

### Patch Changes

- 6de6467: Two things the package knew and never said.

  It shells out to the GitHub CLI for every fetch and every action, and neither
  README mentioned `gh` anywhere — not that it must be installed, not that it must
  be authenticated. A reader following the Quick Start had no way to learn the
  prerequisite except by hitting it.

  And `engines` claimed Node 20 while `@kud/gh`, which it depends on, requires 22.
  Anyone who believed the looser number got an `EBADENGINE` from a transitive
  dependency after being told their runtime was supported.

  The Quick Start now leads with what has to be true before `npm install`, and
  `engines` agrees with the dependency it cannot run without.

- Updated dependencies [73ae70c]
- Updated dependencies [6de6467]
  - @kud/gh-ink@0.34.0

## 0.3.1

### Patch Changes

- Updated dependencies [84bfccd]
  - @kud/gh-ink@0.33.0

## 0.3.0

### Minor Changes

- 7db3723: The published package exports what it always claimed to — and knows a turn can be settled by a reaction.

  `export * from "@kud/gh-ink"` sat in `lib.ts` for the package's whole life and
  never once worked outside the workspace. esbuild cannot put a star re-export of
  an EXTERNAL package into ESM's static export list, so tsup degraded it to a
  runtime `__reExport` shim copying properties onto an object nothing re-exports.
  The `.d.ts` kept the star, so every consumer's `tsc` agreed the symbols were
  there. 0.2.2 shipped 17 exports against about 26 documented; `App`,
  `configureInbox`, `layoutGHItems` and `whoseMove` were all `undefined`. A host
  adopting it got a green typecheck and `Element type is invalid … got: undefined`
  at first render.

  Inside the monorepo the same star resolves from source and works perfectly,
  which is exactly why it survived: the bug existed only in the artefact, and
  every local check passed throughout. Same shape as the build-order trap already
  recorded in this repo's CLAUDE.md — invisible locally, fatal once published.

  Values are now named one by one. Types stay a star, deliberately: type-only
  re-exports are erased before esbuild sees them, so they never hit the
  degradation, and only the value list needs maintaining by hand.

  `exports.test.ts` reads the BUILT `dist/index.js` and compares its keys against
  gh-ink's own — never a hardcoded copy, which would drift silently in the same
  direction as the bug. It needs no `npm pack` and no install: the degradation is
  in the emitted module's export list rather than in resolution, so it is visible
  from anywhere, which is what keeps the check offline and fast enough to run on
  every commit. A missing `dist` fails it rather than skipping it.

  Also, and separately: `conversationOf` and `toGHItem` now read the viewer's own
  reactions, which had been living in one host's fork rather than here. 👀 on the
  last comment settles that comment's turn — event-scoped, so a newer comment
  brings the turn back, which is what makes it safe to use freely. 👍 on the PR
  body sets `pinned`, which `whoseMove` honours above everything inferred. The
  case both exist for: a bot commenting after the last push, on a green PR with no
  open thread, produced a turn clearable by neither words nor a push.

### Patch Changes

- Updated dependencies [7db3723]
  - @kud/gh-ink@0.32.2

## 0.2.2

### Patch Changes

- Updated dependencies [ea0cf29]
  - @kud/gh-ink@0.32.1

## 0.2.1

### Patch Changes

- Updated dependencies [2abcca7]
- Updated dependencies [2abcca7]
  - @kud/gh-ink@0.32.0
  - @kud/gh@0.9.0

## 0.2.0

### Minor Changes

- 20ba290: What a delegated agent is told to do is now the host's to say.

  `seedPromptFor` and `portablePromptFor` wrote four templates naming `/k-pr` and
  `/k-project`. Those are slash commands this package's author has and nobody else
  does, so `a` on a fresh install launched an agent and handed it a command it
  would refuse. The failure surfaced inside the agent, in a pane that had just
  opened, rather than in the cockpit — so nothing here looked wrong, and the
  reader was left to work out that the TUI had seeded the nonsense.

  Same class as the repo priority and checkout layout taken out of `gh-ink` in
  0.20.0, and missed in the same sweep for the same reason: an opinion in a string
  does not read as an opinion. A constant gets audited; a template literal in the
  middle of a launcher does not.

  The obvious fix was to delete the panel, and it was the wrong size. Twenty lines
  of `ai-panel.tsx` were personal out of two hundred and sixty-seven. The rest —
  detecting which of `claude`, `opencode` and `codex` are actually on PATH, the
  two-step agent-then-placement choice, iTerm pane and tab placement, the notice
  that opencode takes no prompt and starts cold — carries no opinion about anyone's
  tooling and is the part worth having. Dropping it to remove the templates would
  have cost every future reader a working launcher to spare them a bad string.

  So `registerPrompts({ seed, portable })`, shaped exactly like
  `registerCheckDrills` beside it. Two forms rather than one because they are
  addressed to different places: `seed` reaches an agent the cockpit has already
  `cd`'d into the checkout, so a repo-relative reference is safe, while `portable`
  lands on the clipboard and gets pasted somewhere unknown, where a bare number
  resolves against whatever repo the reader happens to be sitting in.

  The defaults are the point. Nothing registered means `seed` returns nothing and
  the agent opens cold in the right checkout, which is a real feature rather than
  a degraded one. `portable` falls back to the row's URL — a link pasted into a
  session that is already warm is the habit `y` exists to serve, it is portable by
  construction, and an agent handed a URL can fetch the rest itself.

  `registerPrompts` is the fourth way a host configures this package, after
  `configureInbox`, `registerCheckDrills` and `defineCockpit`'s config object.
  That is one too many and the honest consolidation is folding the registries into
  the config object that already exists. Not here: this release fixes published
  code that misbehaves for everyone but its author, and the tidy is a separate
  change with a separate blast radius.

## 0.1.20

### Patch Changes

- Updated dependencies [dc24239]
  - @kud/gh-ink@0.31.0

## 0.1.19

### Patch Changes

- Updated dependencies [b21b0d3]
- Updated dependencies [bed906b]
  - @kud/gh@0.8.0
  - @kud/gh-ink@0.30.0

## 0.1.18

### Patch Changes

- Updated dependencies [66f4202]
  - @kud/gh-ink@0.29.1

## 0.1.17

### Patch Changes

- Updated dependencies [6da6332]
  - @kud/gh-ink@0.29.0

## 0.1.16

### Patch Changes

- Updated dependencies [9838fef]
  - @kud/gh-ink@0.28.0

## 0.1.15

### Patch Changes

- Updated dependencies [e4c3104]
  - @kud/gh-ink@0.27.0

## 0.1.14

### Patch Changes

- Updated dependencies [27ee390]
- Updated dependencies [f7f2386]
  - @kud/gh-ink@0.26.5
  - @kud/gh@0.7.1

## 0.1.13

### Patch Changes

- 230f4f0: Let the account-wide inbox be asked for in several requests instead of one.

  GitHub's proxy answers a request, not a query, so the ceiling on the inbox is wall clock rather than cost. Measured against an account-wide inbox on 2026-08-28: the eight-source query returns HTTP 502 on roughly two runs in three, after 10–30s, while the same eight sources asked one at a time return 200 every time — for the same 73 points and the same ~16,870 nodes. Adding sources one at a time shows a clean gradient: five is reliable, six starts failing, eight mostly fails. Repo-scoped queries were never affected, because `repo:` narrows what the search index has to walk and `author:@me` across an account does not.

  - `buildInboxQuery` takes `sources`, so any subset can be asked for. Every subset is still a complete document carrying its own `rateLimit` and `viewer`.
  - `buildInboxQueries` splits the inbox into independent queries — two sources each by default (`INBOX_SOURCES_PER_QUERY`) — to be issued in parallel.
  - `mergeInboxData` reassembles them: aliases merge by assignment, `cost` and `nodeCount` sum, and `remaining`/`resetAt` take the scarcest reading.
  - `INBOX_SOURCES` and the `InboxSource` type name the eight sources.

  `buildInboxQuery()` with no arguments emits the same query it always did, byte for byte.

- Updated dependencies [230f4f0]
  - @kud/gh@0.7.0
  - @kud/gh-ink@0.26.4

## 0.1.12

### Patch Changes

- Updated dependencies [c040209]
  - @kud/gh-ink@0.26.3

## 0.1.11

### Patch Changes

- Updated dependencies [03960d1]
  - @kud/gh-ink@0.26.2

## 0.1.10

### Patch Changes

- Updated dependencies [8ad4867]
  - @kud/gh-ink@0.26.1

## 0.1.9

### Patch Changes

- Updated dependencies [d06a81b]
- Updated dependencies [aa9ae55]
  - @kud/gh-ink@0.26.0
  - @kud/gh@0.6.0

## 0.1.8

### Patch Changes

- Updated dependencies [189b758]
- Updated dependencies [e0c7f1a]
  - @kud/gh-ink@0.25.0

## 0.1.7

### Patch Changes

- Updated dependencies [90abb23]
  - @kud/gh-ink@0.24.0

## 0.1.6

### Patch Changes

- Updated dependencies [4295ada]
- Updated dependencies [48d06d8]
  - @kud/gh-ink@0.23.3

## 0.1.5

### Patch Changes

- Updated dependencies [352a7e9]
  - @kud/gh-ink@0.23.2

## 0.1.4

### Patch Changes

- Updated dependencies [fd2a3ca]
  - @kud/gh-ink@0.23.1

## 0.1.3

### Patch Changes

- Updated dependencies [09c027c]
- Updated dependencies [e8bb5d2]
  - @kud/gh-ink@0.23.0

## 0.1.2

### Patch Changes

- Updated dependencies [bf0b639]
  - @kud/gh-ink@0.22.1

## 0.1.1

### Patch Changes

- 6e1cf11: Export `DrillView`

  A host registering its own `CheckDrill` renders inside the cockpit's frame and
  needs the same chrome the built-in drills use. Without it the only way to match
  them is to reimplement the border, title and footer by eye.

- Updated dependencies [812676e]
- Updated dependencies [d670704]
  - @kud/gh-ink@0.22.0
