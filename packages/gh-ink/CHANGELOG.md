# @kud/gh-ink

## 0.92.0

### Minor Changes

- 3b166f3: When the first fetch failed, the inbox could print its reason twice and kept a spinner turning beside it. A host that retries and explains its own fetch hands the inbox a finished sentence, and the inbox ran it through its own table again, so the screen read "gh is not authenticated (gh is not authenticated. Run `gh auth login`. …)". Only what `gh` itself wrote on stderr is mapped now; an error the host built is shown as the host wrote it, which also stops another source's `401` being blamed on `gh`. The reserved focus row no longer spins once the fetch is over: after a failure it keeps its place and its label, and when nothing is open it shows the answer the fetch brought. `FocusSlotLine` takes a `settled` prop for hosts that draw the row themselves.

## 0.91.0

### Minor Changes

- 2343883: Run without an argument, the three CLIs asked `gh` which pull request or repository they were standing in before drawing anything. A slow answer left an empty terminal, and `q` did nothing until it came. They now open on a loading screen at once, and `q` and `ctrl+c` leave straight away. When nothing is found, the message is still printed on the normal screen with exit code 1, and now carries the reason `gh` gave under it. The screen is exported from `@kud/gh-ink` and `@kud/gh-cockpit` as `Lookup`, with `renderLookup` to mount it and see the process out.
- 86e772f: Under 60 columns the board kept every column it reserves on a wide screen and squeezed the words instead: a title read `Plat…ning`, the services line folded `build` over two rows, and the header ran into its own dashes. It now has a form of its own below that width. The frame goes and its columns go to the text. The header is one line, the title and count on the left and the age on the right. The services line names what needs you, counts the rest in words (`2 more need you`, `1 not checked`), and never says how many are fine without saying how many were not checked. A pull request that only repeats its ticket's title shows its number, size and age instead. Titles are cut between words, the help wraps rather than cutting, and the rail opened with `i` takes the whole width until `esc`.
  
  What goes is said less often than it is read: the type pill, the repository name, the reason beside the focus and its `g jump` hint, which `?` still lists. From 60 columns up nothing changes, except that `truncate` with `keep: "head"` no longer cuts inside a word.
- 495ae7f: Pressing `q` in the three CLIs while comments, checks or webhooks were still loading closed the screen, but the shell only came back once `gh` had answered. It now comes back at once. Something you asked to change is never cut that way: a reply, a resolve, a merge, a retrigger, a review request or a replay still in flight is named on the terminal and waited for, and if it fails the reason is printed and the exit code is 1. `ctrl+c` abandons the wait. `@kud/gh-ink` and `@kud/gh-cockpit` export what does this: `launch` runs a screen and sees the process out, `trackWrite` registers a change, and `pendingWrites` lists the ones in flight for a host with its own way out. The list includes the inbox's Unsubscribe from the keypress on, while it is still looking up the id and has not started the change itself. `renderLookup` takes the CLI's name first.

### Patch Changes

- 2343883: On a narrow terminal the inbox flashed on every key. The footer wrapped onto a second line once its hints no longer fitted, the frame came out a row taller than the terminal, and Ink clears the whole screen on every render of a frame that tall. The footer now stays on one line: it drops hints from the right until the rest fit, and never drops the way back, `? help` or `q quit`. The same thing happened in three other places. A long breadcrumb wrapped the header inside a drill, and is now shortened in the middle so the item's number survives. The search line, the failure line and the CI line could wrap too, and now hold one row. The "auto-refresh paused" line was never counted in the frame's height at all, at any width, and now comes out of the list.

## 0.90.1

### Patch Changes

- 52ac4ef: Both packages now build with TypeScript 7. Their type declarations used to be bundled into one `dist/index.d.ts` by tsup, which drives `rollup-plugin-dts` through the TypeScript compiler API, and TypeScript 7 ships no such API, so the build stopped before writing them. Declarations now come from TypeScript's own `tsc`, one `.d.ts` per source file beside the JavaScript, with `dist/index.d.ts` (and `dist/extensions/index.d.ts` for cockpit) re-exporting them. Every name the bundled files exported still resolves from the same entrypoints, so an import that type-checked before still does.

## 0.90.0

### Minor Changes

- 700b93c: An item extension can now say which rows it belongs on. `appliesTo(item, login)` is asked each time a row's action menu is built, and `false` keeps the verb out of that menu. Until now every item extension was listed on every row, so a verb that only makes sense on some, such as approving a pull request that is not yours, sat in the menu of your own PRs as a row that could only refuse. The check is sync and reads the row already in hand. It filters the menu only: the extension's key still reaches it on any row, so a verb that can be refused still says why when pressed. An extension that declares nothing is listed everywhere, as before.

## 0.89.0

### Minor Changes

- 53b9d7a: A tab can now stay out of the header's whole-board total. Mark its `Section` with `inTotal: false` and its own badge still counts its rows, but the header's `N items` skips it. This is for a tab whose rows are copies of rows other tabs already hold, such as a short "what only you can do" list built from the stage tabs, which would otherwise count every item twice. `totalCount(sections)` is the header's sum, exported from `@kud/gh-ink` and `@kud/gh-cockpit`.

### Patch Changes

- 32debcb: A pull request's head branch reached the shell line the inbox types into iTerm2 without quoting. Git allows `;`, `$`, `|` and backticks in a branch name, so a branch named by any contributor to a watched repository could run commands on the owner's machine when they pressed "Switch here", opened the PR in a new tab or pane, or launched an agent on it from cockpit; two of those paths also spliced the name straight into AppleScript source. Every remote value in those lines — branch, repo slug, fork name, checkout path — now goes through one shared `shellQuote`, refs sit behind `--`, a branch name git itself would refuse is refused before anything is typed, and "Switch here" travels through the same `ITERM_CMD` route as `runHere` instead of the AppleScript string. The quoting helpers and the pure line builders (`shellQuote`, `isSafeBranchName`, `checkoutCmdFor`, `switchCmd`) are exported from both packages.
- Updated dependencies [53b9d7a]
  - @kud/gh-workflow@0.22.0

## 0.88.0

### Minor Changes

- bef4ff1: Rows in the inbox can now be selected several at a time: shift+↑/↓ sweeps a range from where you started, space toggles one row, and esc clears the lot. While a selection is on screen, `o` opens every selected row in the browser and `c` copies their links one per line, where both used to reach one row per keypress. A selected row shows `●` beside the cursor gutter and a quieter wash, the footer reads `3 selected · o open · c copy`, and the selection belongs to one tab, so switching tabs clears it. The count is what is still on the board: a row a search hides, or a refresh moves away, stops counting and is not acted on. Merge, land and remove-me stay single-row, since each runs a confirm a batch would have to skip. Extensions can opt in with `batch: true` and then receive every selected row in `target.items`.

## 0.87.1

### Patch Changes

- Updated dependencies [1db865f]
  - @kud/gh@0.23.0
  - @kud/gh-workflow@0.21.4

## 0.87.0

### Minor Changes

- f451b9d: PR rows carry a weight meter just ahead of `+adds -dels`: four cells that rise as a staircase, `▁▁▁▁` for a typo fix up to `▂▄▆█` for a sprawling change. The weight is the heavier of the lines touched and the files touched, so a forty-file rename no longer reads as small because each file changed one line, and the file count reaches the row for the first time. A diff confined to one or two files tops out at large, since that shape is usually a lockfile, a vendored SDK or a snapshot. Huge rows light up in amber; a row whose size was never fetched leaves the meter blank rather than claiming it is tiny.

## 0.86.7

### Patch Changes

- d517a3e: The status strip says a long-running alert is known in words, not only in a dimmer colour: `worker: ✕ alerting 31h · known`, and `✕ N known` when folded.

## 0.86.6

### Patch Changes

- defacc8: In the folded layout each side is named once, on its own line above its bands, instead of on every band.
- Updated dependencies [defacc8]
  - @kud/gh-workflow@0.21.3

## 0.86.5

### Patch Changes

- 85c251d: A folded band's side reads as a small muted block (`Mine`, `Others`) instead of faint text with a dot separator, so it no longer fades into the repo lines.

## 0.86.4

### Patch Changes

- Updated dependencies [1ad275d]
  - @kud/gh-workflow@0.21.2

## 0.86.3

### Patch Changes

- 60f6c1d: Sides can now fold into their bands, so a tab split into Mine and Others needs one heading level instead of two. A stage tab used to stack three headings before its first row, a side rule, a band stepped in under it and then the repo fence, and on a quiet tab two of them only repeated the tab's own count. `layoutSides` takes a `fold` option that draws each band as `» Mine · Their move (2)`, with the side as a quiet prefix, and draws a heading only where it separates something: always when both sides hold rows, and otherwise only when there are two or more bands and one of them is something for you to do, the rule the board already follows. Sides can also carry host-built groups after their bands (`tail`), so a side holding nothing but those keeps its heading without the host building one by hand. Without `fold`, layouts are unchanged.
- Updated dependencies [60f6c1d]
  - @kud/gh-workflow@0.21.1

## 0.86.2

### Patch Changes

- f8027f3: A ticket's PR rows now move and leave with it, so none are left behind under the wrong heading. Moving a ticket to another stage, or landing it, used to take the ticket alone: its PRs stayed in the tab it left, drawn as tree branches under a band heading, and two PRs from different tickets could end up joined as siblings. The tab count went on including them too. Now a ticket and the PRs under it are one block that travels together and keeps its shape in the new tab, refresh marks treat it as one move, and an epic's stories still stay where their own status puts them. A nested row that ever turns up with nothing above it is drawn at the top level rather than hung from the nearest heading. `blockEnd` is exported for hosts that need the same span.

## 0.86.1

### Patch Changes

- 2c14ec8: Refresh the list once a row's merge sparkle ends, so a ticket the merge moved (the last PR sending it to QA) shows in its new column without pressing `r`.

## 0.86.0

### Minor Changes

- 9b72666: The inbox draws two-level headers. A side with bands beneath it renders as a section rule, a bold label with a rule out to the fence column, and its bands step in under `›`, sitting flush under the side. `c` on a side copies every row in it, header identity follows `id` when one is set, and closing a row no longer drops a side's header while the side still holds rows. Band headers no longer count as tree depth, so the last PR of a band keeps its closing corner. Single-level tabs draw exactly as before. `layoutSides` is re-exported.

### Patch Changes

- Updated dependencies [e225d1b]
- Updated dependencies [4b68d6b]
  - @kud/gh@0.22.0
  - @kud/gh-workflow@0.21.0

## 0.85.0

### Minor Changes

- d6d556b: Verbs can run on the row. An `InboxExtension` with `run` keeps the list live while it works: `target.activity` draws a spinner, a confirm prompt, a nudge or a trailing word on the row, and `merged(url)` plays the merged hold. ↵ on a row with a run opens the verb's own view; a second verb on a busy row is refused; `q` asks once before quitting mid-run.

## 0.84.0

### Minor Changes

- 5bbd684: Status strip: a failure can carry `since`, drawn as its age after the cause (`alerting 3d`), and `settled`, which keeps the cross but draws it dim and ranks it after fresh trouble and red builds. Items with no data are always counted as `? N no data` rather than named. Rail rows gain `alt`, a second link opened with `O`, and a new global `I` opens the rail focused on the first row that wants you.

## 0.83.1

### Patch Changes

- 7e4418e: Align the `+N more` and `show less` tree corners with their siblings' stem while the focus gutter is drawn.

## 0.83.0

### Minor Changes

- 5c43f5e: The inbox search takes GitHub-style qualifiers: `author:` (with `@me`, and bot logins matched in either spelling) and `repo:`, a leading `-` to exclude any term, and quoted phrases. A single plain word filters exactly as before.

### Patch Changes

- Updated dependencies [5c43f5e]
  - @kud/gh-workflow@0.20.0

## 0.82.0

### Minor Changes

- 51349c4: The PR action menu can now flip your own pull request between draft and ready for review (`D`), refreshing the row once GitHub confirms.

## 0.81.1

### Patch Changes

- 7a14596: The tree's root mark is now `┬`, which joins the stem below it instead of floating above it like `⊙`.

## 0.81.0

### Minor Changes

- 005484a: Add `jiraStatusIcon`: the host can give each move in the status submenu a glyph, chosen by the status the move lands in.

## 0.80.5

### Patch Changes

- 20edd64: The move-status menu now runs in the order work moves: transitions landing in a to-do status first, then in-progress, then done. Within each group the configured moves keep their place and the rest follow the workflow's own order instead of the alphabet.

## 0.80.4

### Patch Changes

- 61c3ede: Titles drop the emoji presentation selector before they are drawn. An emoji like `🏗️` or `♻️` measured two columns but was drawn as one by most terminals, which shifted the rest of its line a column left and broke the frame of any overlay drawn across it.

## 0.80.3

### Patch Changes

- 5a020ae: A top-level task row with rows hanging under it now carries a `⊙` in the cell its children's stems drop from, so each block reads as a root with its branches.

## 0.80.2

### Patch Changes

- e0625d7: A child task row with rows of its own now marks the joint on its stem with `┬` (`└──┬ ▲`), directly above the stem its first child hangs from.

## 0.80.1

### Patch Changes

- 0767190: A child task row now runs its tree stem through the empty transit cell up to its priority mark (`├─── ▲`), so the branch visibly reaches the row it belongs to. A pending or animating row still shows its transit glyph there.

## 0.80.0

### Minor Changes

- 28942d3: A task row's type pill (`epic`, `story`, `subtask`) now sits in a fixed column ahead of the tree instead of after the summary, where it drifted with every title's length. While any task row in a list carries one, every row reserves the column, PR rows included, so ticket keys and `#n`s still line up; a list without one draws nothing extra. Task rows also gain an optional `stage`, the board column the row sits in, drawn as a quiet grey pill after the summary, beside the note and ahead of any warning.

### Patch Changes

- Updated dependencies [28942d3]
  - @kud/gh-workflow@0.19.0

## 0.79.2

### Patch Changes

- Updated dependencies [430c986]
  - @kud/gh@0.21.2
  - @kud/gh-workflow@0.18.1

## 0.79.1

### Patch Changes

- 28b31f9: Loading is a spinner and nothing else. The header's item count, the status strip, the focus slot and the CI line each show a spinner in place of `loading…` until their first answer lands. The strip's `✓ N fine` count now takes the item names' colour instead of a muted grey, so the same kind of text reads the same way on the row.

## 0.79.0

### Minor Changes

- 791e4e8: The status strip is a single row. The `success` row is gone: a busy row now ends with a quiet `✓ N fine` before the age, and a calm one reads `✓ all N fine`. The count's width is reserved first, so a narrow terminal drops problem items, never the total. Item names are regular weight, because some terminals repaint bold default-foreground text in a custom colour and the names turned into a state of their own.
  
  In the board tree, the focus mark `⌖` now sits beside the cursor, ahead of the tree, and the ticket-only `┬ ` opener is gone. A child ticket's key lines up with its PR siblings' numbers, and each `─` reaches its row.

## 0.78.0

### Minor Changes

- d56cbdd: A task row had no way to say something about it was wrong. Its only trailing text was `note`, which is dim by contract because it is a breadcrumb, and a dimmed warning is a missed one, so a ticket sitting in a column its own PRs contradict looked exactly like one that was fine. `TaskRow` now takes an optional `warning`, a sentence drawn right after the pill in the warning colour and led by the status strip's warn mark (`SHOP-1234  Round statement totals  story  ⚠ PR merged · move to QA?`). The host decides what counts as wrong; the words are always there, never the mark alone. The tab holding such rows shows how many after its count, `Review 2 ⚠ 1`, through `@kud/ink-ui`'s new `TabItem.warning`. That figure is counted off the rows themselves, by the new `warningCount`, over distinct keys, so a tab can never warn about a row that says nothing, and one ticket drawn twice still counts once. Every package moves to `@kud/ink-ui` 0.42.0 together, and `@kud/gh-ink`'s peer range now starts there.

### Patch Changes

- Updated dependencies [d56cbdd]
  - @kud/gh-workflow@0.18.0

## 0.77.0

### Minor Changes

- 4f7e894: The services strip was one roll call of every service, each behind its own coloured mark, with a fire beside a tick for a red build and a solid pill for a failure. Thirteen of those in a line could not be read: the reader had to decode every mark to find the two that mattered. It is two rows now, both always drawn. The first names only what needs a look, worst first, as `name: mark cause · build ✕` (`billing: ✕ alerting   search: ⚠ slow · build ✕   web: ? no data`), and says `✓ all N fine` on a calm day. The second, `success`, is one shared tick followed by every service that is fine. Items take an optional `cause` word drawn after the mark, and a strip takes an optional `note`: when every item is unknown for one shared reason, the first row becomes a single sentence (`? no data for all 13 · monitoring unreachable`) and still names any red builds. Every name is bold in the default foreground whatever its state; the pill and the fire are gone. On a narrow terminal the first row folds no-data items into a count first, then the healthy services with red builds, then the warnings, and drops the age before it stops naming any failure; the second row is the whole list or the count, never a partial list. The strip reserves three rows instead of two, in every state, and its loading row shows a live spinner. `stripLayout` is replaced by `stripRows`, which returns both rows as text and as styled runs.

## 0.76.3

### Patch Changes

- a425e60: The runtime moves to Ink 8, React 19.3 and execa 10. Nothing you see changes on purpose, but Ink 8 brings its own rendering fixes along: a frame that shrinks with the terminal is redrawn instead of leaving stale rows behind, multi-line text truncates line by line, and stray terminal replies such as focus or cursor reports no longer reach the key handlers as if they had been typed. Node 22 or later is now required across the family, since both Ink 8 and execa 10 demand it; the Ink package and the three CLIs still said Node 20, which is past its end of life.
- Updated dependencies [a425e60]
  - @kud/gh@0.21.1
  - @kud/gh-workflow@0.17.1

## 0.76.2

### Patch Changes

- 9b12d6b: Resizing the terminal narrower after launch left the frame measured for the window it started in. Every render path priced itself off `COLS`, sampled from `process.stdout` when the module loads and never read again — so the header's segments and the tab strip overflowed and wrapped onto a second line, the frame ran a row past its terminal again, and Ink clips overflow from the top, which ate the header. Frame widths are read live through Ink's `useWindowSize` now, threaded to the header rule, the tab strip, the strip and focus lines, the list's row budgets, the action menu's default and every overlay. Nothing in a render path reads the load-time sample any more; `COLS` stays exported for the host, and a regression test mounts at 70 columns against a module loaded with 120 — by mount and by the resize event.

## 0.76.1

### Patch Changes

- 9daa288: The row action menu took its width from its action rows alone, so most menus sat on the 40-column floor and the row's title kept about a dozen characters before its ellipsis; one with a commit-type emoji in it wrapped onto a second line, since the emoji draws two cells but was counted as one. The menu now widens to fit the title on one line, up to 88 columns and never past the terminal less its margins, keeping a spare cell for a wide glyph. A title longer than that still truncates at the end, as before.
- 3bac480: Opening a drill or an extension body left the frame three rows short of the terminal, five with a filter kept, so the bottom border floated above the screen's edge. The overlay band took the list's height, and the list's height had already paid for the tab strip and the filter bar, both of which the overlay hides. The band now takes those rows back, and every state draws a frame exactly as tall as the terminal, pinned by a new test across board, filter, help, drill, extension, empty, failed and loading states at three terminal heights.

## 0.76.0

### Minor Changes

- fa85b1e: A failing service used to sit on the status strip as a red cross beside its name, the same shape as every other state with only the hue doing the work. On a row of thirteen names that left the one fire to find by colour, which is exactly the channel a colourblind reader and a piped terminal do not have. A failing service now draws as a solid error pill with its cross inside it, so the failure reads as one object whatever the terminal takes away; every other state draws exactly as before, and under NO_COLOR the pill degrades to brackets around the same words.

### Patch Changes

- 4367349: A section of only your own PRs with no unresolved threads drew its titles short. The trailing widths are measured over every section at once so columns never move, which meant the section still paid for the longest foreign login and the widest thread count anywhere — blank cells on every row, each charging its width against the title. A section where no row fills the author or threads column now sheds that column outright, so the title takes back the cells; size and age are untouched, and the pinned-right trailing block keeps every column that draws.

## 0.75.2

### Patch Changes

- 4c65682: A cockpit launch no longer jumps. The inbox read its cache in an effect after the first render, so every launch, warm cache included, drew one frame of the loading screen and then snapped to the board about 80ms later; the cache is now read during the first render, and a trusted cache's first frame is the board. The loading, empty and failed frames also ran one row short of the board, because their body budgeted a footer line that already sits inside it, so the bottom border dropped a row when the fetch landed. They are now exactly the terminal height, the same as the board.
- 7341b31: The focus row's slot label now rides a tonal accent pill. The mark and the word `focus` used to sit as a bold glyph beside dim text, which read as one more run of prose; they are now one `Pill tone="tonal"`, the design system's quietest filled form, for what the frame says about itself rather than row data. The row's width budget prices the pill with `pillWidth`, so its two cap columns are counted and the title still truncates to exactly the room left instead of overflowing and folding the frame. A host's `markColor` still tints the list gutter but no longer reaches the pill, which takes its accent from its variant. Every package that bundles `@kud/ink-ui` moves from 0.39.0 to 0.41.0 together, which also draws the tab counts as tonal pills.

## 0.75.1

### Patch Changes

- 9fce3c6: The focus row now says how to reach what it points at. Pressing `g` already jumped to the focus item, but nothing on screen mentioned it, so the key was discoverable only from the help modal. The ready row ends with a quiet `g jump` after the reason, the key in the accent beside the focus mark and the word dim. The hint is priced into the row's width budget and spent last: the title truncates first, then the reason, and the hint drops only when even that cannot fit, so the row stays one line. The key is a single exported constant shared by the legend, the input handler and the hint, so they cannot drift.
- 6c9b18d: The loading frame no longer runs past the bottom of the terminal when the host draws a status strip and a focus slot. Its body took two rows off for the CI line but none for the strip or the slot, so a cold launch with both drew four rows more than it budgeted and three more than the screen: Ink cleared and repainted the whole terminal on every spinner tick with the header scrolled out of view, and the frame dropped back into place when the fetch landed. Both rows now come out of the body, the same reservations the browse list makes, so the loading frame is the height of the loaded one and nothing moves when the rows arrive.

## 0.75.0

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
  - @kud/gh-workflow@0.17.0

## 0.74.0

### Minor Changes

- 91e7154: Closing a PR or an issue, and dropping your own review request, now go through the same patch layer Jira moves use. The row leaves on the keypress wearing `◌` until GitHub answers, and the patch is laid over every fetch, so a refetch that predates the close cannot put it back. It clears as soon as a fetch agrees. A refusal used to bounce the row straight back through a refresh, which read as the keypress having done nothing; it now keeps the row off the board and says so in the footer, `✗ Couldn't close #412: <reason>  w restore`, and `w` drops the patch and refetches. The `x` key takes the same path as the menu row it mirrors rather than keeping its own pessimistic copy. Closing a PR and deleting its branch patches only the close: a branch that will not delete gets its own flash, since the PR it belonged to really is closed. Merge is unchanged and still waits for GitHub.

  The `◌` marker now draws on PR and issue rows as well as tickets, in the health cell, so the title does not move. And a tab's count pill drops the moment your own move or close takes a row out of it, rather than after the departing row's transit hold; the header total agrees with it. A refresh departure still counts until its hold ends, because there the pill is reporting news you have not read yet.

  The action menu no longer crashes the inbox when the cursor is pushed past its first or last row.

### Patch Changes

- 0e20ef2: PR rows draw their `+N -N` diff counts in ink-ui's new `added` and `removed` colours: a more vivid green and a lifted red that no longer sinks into the grey repo and age columns. The `@kud/ink-ui` peer range moves to `>=0.38.0 <1`, where those two colours first exist.
- 9548253: Built against `@kud/ink-ui` 0.37.0. A launcher lookup that fails (a `gh` error, a 502) used to draw as an extra red row, `✗ couldn't look up acme/api-gateway#2926 · <reason>`, with the cursor sitting on it so Enter could retry. It was a row only because the palette's message line had a single muted ink, and a failure dressed as a selectable row read as something to open. The failure now takes the message line in the palette's error tone, behind its `✗`, where every other launcher verdict already lands; the input keeps the query as typed and Enter still asks again. The `@kud/ink-ui` peer range moves to `>=0.37.0 <1`, because an older palette has no error tone and no way to retry from the message line.

## 0.73.0

### Minor Changes

- 160ee2d: Moving a Jira ticket no longer leaves the row standing in its old tab until the next fetch. A host that passes the new `tabForStatus` prop, which maps a transition's destination status to a tab, now sees the row land in that tab the moment the move is chosen, marked `◌` until Jira answers, and the tab counts move with it. The move is held as a patch laid over every fetch, so a refetch that predates Jira's index cannot bounce the row back; it clears as soon as a fetch agrees, and after 30 seconds at the latest. If Jira refuses, the row stays where it was put and the footer says so, `✗ Couldn't move SHOP-1234: <reason>  w restore`, until `w`, `esc` or eight seconds; `w` drops the patch and refetches the real position. Without `tabForStatus`, or when it returns null, moves behave exactly as before.

### Patch Changes

- 894f9ae: Built against `@kud/ink-ui` 0.36.0. Ticket keys now take their yellow from ink-ui's `ticket` token rather than a hex of their own, so every TUI draws a key alike; the `@kud/ink-ui` peer range moves to `>=0.36.0 <1` because an older host has no such token and would draw the key uncoloured. The inbox search also follows the new `useFilterMode`: `esc` while typing used to clear the term on the way out, throwing away the query a reflexive press was only meant to step out of, and now it keeps the filter just as `↵` does. `⌃u` empties the term inside the field, and `esc` on a kept filter still clears it, so two presses clear it from anywhere.

## 0.72.0

### Minor Changes

- 2e31325: The Ctrl+K launcher opens a PR or issue by reference, whether or not the inbox lists it. Paste a github.com URL, type `acme/api-gateway#2926`, or a bare `#2926`, which is tried against the active row's repo and then the inbox's, and Enter opens the item's own drill with every action working. Until now the launcher took only ticket keys, and anything not on screen meant a trip to the browser. While the lookup runs the launcher says so and stays open; a miss lands in its message line and a failure in the error tone, with the input kept as typed. An item the inbox already holds opens as the listed row, and one it does not carries a `not in inbox` tag in its header. Underneath, `@kud/gh` gains `parseRef` and `fetchItemNode` (one item, with the inbox's own health and conversation selections), `@kud/gh-workflow` gains `resolveRef`, and `InboxExtension` gains `resolve`, so a host can make the launcher open its own kinds of thing by name; GitHub is asked first, then each extension in declaration order. The `/` filter is unchanged and still never leaves the list.

### Patch Changes

- db66ba6: Ticket keys are bold November type yellow.
- Updated dependencies [2e31325]
  - @kud/gh@0.21.0
  - @kud/gh-workflow@0.16.0

## 0.71.0

### Minor Changes

- 89c8768: Sections can declare an optional `group`; the inbox tab strip draws a divider where it changes. Requires @kud/ink-ui 0.35.0.

### Patch Changes

- Updated dependencies [89c8768]
  - @kud/gh-workflow@0.15.0

## 0.70.0

### Minor Changes

- a928dff: Ticket keys are bold November purple. `taskKeyStyle` no longer takes the active flag.

## 0.69.4

### Patch Changes

- a3b36f4: Ticket keys use the November pink.

## 0.69.3

### Patch Changes

- 6742835: Ticket keys use a clearer sky blue instead of ANSI cyan.

## 0.69.2

### Patch Changes

- f7f019e: Ticket keys render in info blue so they read apart from PR numbers.

## 0.69.1

### Patch Changes

- 6691c5c: The `@kud/ink-ui` peer range is now `>=0.33.0 <1`. `^0.33.0` on a 0.x version admits only 0.33.x, so a host on ink-ui 0.34.0 could not install gh-ink at all.

## 0.69.0

### Minor Changes

- 4257f4a: `@kud/ink-ui` is now a peer dependency of gh-ink (`^0.33.0`) rather than a pinned dependency, so a host and gh-ink always share one copy. ink-ui keeps the icon mode in module state, and a second nested copy meant a host's `setIconMode("nerd")` never reached it. The CLIs move to ink-ui 0.33.2.
- 76f3c35: The Jira move submenu used to offer a static list of transitions per ticket, with no idea what the ticket's workflow currently allows. Picking a transition the workflow does not offer from that state is a silent no-op — `jira issue move` matches nothing and the row simply does not budge — so the menu could confidently offer moves that cannot work.

  A host can now pass `jiraTransitionsFor`, a `(ticket) => Promise<...>` hook alongside `jiraTransitions`. When present, opening the move submenu asks the workflow for that ticket's live transitions instead of listing the static set: known transitions keep their place, label and resolution step from the static list, anything else is still offered after them alphabetically, and the answer is cached per ticket and status for the session (dropped after a move lands). Failures open a retry row rather than falling back to the static list. Without the hook the submenu is byte-for-byte the static list it always was.

### Patch Changes

- 1d40c2f: Built against `@kud/ink-ui` 0.34.0, whose command palette paints its whole box, so rows underneath no longer show through the launcher.
- 33ed15e: PR rows now draw the author as a fixed `@login` column at the head of the trailing block instead of `by <login>` after the title, so one author's rows can be run down a single column whatever the titles are called.
- e8f6bef: The inbox search draws its caret mid-term as a block, the character under it inverted, so moving it with ← no longer splits the term with a gap (`29▏26`). At the end of the term it is still the bar.

## 0.68.1

### Patch Changes

- b297163: ←→ move the caret inside the inbox search while typing, and letters and backspace act where it sits. The bar draws the caret at its position rather than always at the end. Picks up `@kud/ink-ui` 0.33.1.
- 4a3e58c: A task row's ticket key wears the accent on every row again, the same hue as the PR number beneath it, since both are the row's identifier. Bold still marks only the row under the cursor.

## 0.68.0

### Minor Changes

- 81a8b5d: The inbox search bar now says which state it is in. A kept filter used to look exactly like a field still taking keys, so nothing on screen said whether the next letter would type or fire a hotkey. The bar now draws a nerd-font magnifier where text mode keeps the `/`, stays lit with a caret while typing, and once the query is kept it dims down and rewords its hints to `filtered · keys active · esc clear`. Match counts and every key behave exactly as before.

## 0.67.0

### Minor Changes

- 245cdbe: The row action menu is grouped now instead of one long list: host verbs that act, then opens, checkouts, copies, quiet verbs and the close pair last, with a blank row between groups and the cursor stepping over them. Each row shows its key on the right and, on nerd-font terminals, its glyph on the left; closing rows and their confirmations wear the error tone, and the confirmation starts on Cancel rather than on the destructive verb. Host extensions declare their group and glyph through the new `menuGroup` and `icon` fields, and anything that claims nothing still lands with the quiet verbs. No keys change and no verbs were added or removed — "Close PR + Delete branch" reads "Close PR and delete branch" now, and that is the only rename.
- ae1877e: Opening a pull request, an issue or an extension screen no longer blanks the cockpit to show it. The rounded frame, the title row with its counts and freshness, and the footer hints stay on screen while the detail renders in the content area between them, and a detail that wants a word in either claims it through the new `useChrome` hook — a header breadcrumb naming the open item and its own footer verbs, with the way back appended. A screen that claims nothing still renders inside the frame. No keys change: quitting, backing out and the app-level peel behave as before.

### Patch Changes

- Updated dependencies [25a8d82]
  - @kud/gh@0.20.0
  - @kud/gh-workflow@0.14.1

## 0.66.1

### Patch Changes

- 1cddb18: Closing a pull request is the last thing in its action menu again. Actions a host contributes, such as Land and Submit, were appended after "Close PR" and "Close PR + Delete branch", so the one verb that cannot be taken back sat between you and the one you opened the menu for. Host actions now come before the close pair, and nothing else in the menu moves.
- 5425c86: Switching tabs no longer shifts the list sideways. The `#n` cell and the trailing columns were measured over the tab on screen, so a tab holding `#1234` started its titles a column to the right of one holding `#157`, and the ages moved with them. Both are now measured once over every tab's pull requests and issues, so the columns stay put; which columns a narrow tab gives up is still decided per tab.

## 0.66.0

### Minor Changes

- 28ead82: `PrRow` takes `gutter={false}` for a host that draws its own cursor. A board that hangs pull requests under its own rows already marks the selected line in a column further left, so the row's `❯` turned up a second time on the same line, after the tree glyphs. With the gutter hidden the row draws no cursor of its own and gives the two columns it would have spent to the title. The default is unchanged.

### Patch Changes

- 923462b: Every package moves to `@kud/ink-ui` 0.33.0 together. A host that also draws with ink-ui at that version — the Jira board does — was loading a second copy beside these packages' 0.31.0, and two copies of the component library in one process configure one instance and read the other. The skeleton rows also pick up 0.33.0's shimmer.

## 0.65.1

### Patch Changes

- 39ba347: The row under the cursor no longer says so by turning its title orange. Selection is a recessed wash across the full row instead — darker than the terminal ground rather than lighter, so it reads as a track the row sits in rather than a second raised panel arguing with the overlay — while the ❯ gutter and the title's bold stay, since state is never colour alone. Task keys step down to the default foreground on every row as part of the same move; the PR number keeps its accent, which was always a reference rather than a selection signal. The wash stands down behind an overlay, and the header bands end on the same column as the PR rows they head.

## 0.65.0

### Minor Changes

- 833ea47: Standing on a repo fence and pressing `c` now copies every item link in that group, newline-separated and in display order, and the `»` band headers (`Your move`, `Their move`) are rows the cursor can land on at last, with `c` copying the whole band the same way. A fence used to hand over the repo page's own URL, which meant collecting a group's links one row at a time, and a band header was scenery the arrows stepped over, so there was nowhere to stand that meant "all of this". The footer now names the count before it is pressed (`copy 3 links`) and the flash confirms it afterwards (`Copied 3 links`), both read off the same collection the key copies so the two cannot disagree, and `c` on a single row is untouched — still that row's URL alone.

## 0.64.0

### Minor Changes

- 9e6b595: A host can now grow a first tab that answers "what needs you". The inbox query selects labels on every pull request source, exactly as it already did on issues, so a host reading a decision label off a PR row no longer pays a round trip per row to learn what the row already knew. Rows carry an optional host-supplied `needsYou` marker — the package never derives it — and the needs-you section lays itself out around it in two bands, Decide then Merge, with the decision line drawn in place of the title so the tab reads as a list of questions rather than a list of branches. Drilling in pins a Decision block under the summary, and the drill views grow the keys the moment calls for: answer posts a comment and hands follow-through to the host's `answered` hook, diff pages the PR in the viewer's pager, merge and close ask first and then do it, and ready marks a draft for review. Typing a search still finds the decision's own words.
- 8767c43: PR rows line up better on both ends. The `#n` cell was a fixed seven cells, so `#31805` sat one cell from its title while `#172` sat three, and a six-digit number would have run straight into its title; it is now as wide as the section's widest number plus a two-cell gutter, so every title starts on one column (exported as `numberColumnsOf`, with a matching `numberCols` prop on `PrRow`). On a wide window the inbox also stops each PR row at 140 cells, so threads, size and age right-align to a line you can read across rather than to the far edge of the terminal; the header rule and tab strip still span the frame, and narrower windows are unchanged.

### Patch Changes

- Updated dependencies [86e66de]
- Updated dependencies [9e6b595]
  - @kud/gh@0.19.0
  - @kud/gh-workflow@0.14.0

## 0.63.0

### Minor Changes

- cbf874c: A host can now learn how an optimistic action ended. The new optional `onSettled(item, result)` prop fires once when "Remove me as reviewer", "Close issue" or "Close PR" finishes, with `{ ok: true }` or `{ ok: false, reason }`, where `reason` is the first line of GitHub's error. Without it nothing changes: the row still leaves at once and comes back on the next refresh if GitHub refused.

## 0.62.1

### Patch Changes

- a59cb98: The inbox action menu no longer gets squashed when it opens under a board that already fills the screen. The layout took the missing rows out of the menu, so its actions collapsed onto one line, one label landed on top of another and left stale fragments behind (a stray `cew` where "Copy link" overwrote "Request review"). The menu now keeps its full height and the board gives up the rows instead.

## 0.62.0

### Minor Changes

- 789375a: A PR row's thread count, size and age now sit in columns pinned to the right edge instead of running straight on from the title. Before, they started somewhere different on every row, so finding which PR had open threads meant reading each line. Now each column is as wide as the widest value in its section, numbers are right-aligned so the digits line up, and a column no row uses takes no space at all. When a narrow terminal forces a column out, it goes from every row in the section at once, because a gap in one row would read as "nothing here". `trailingColumnsOf` and `sectionShedOf` are exported for any other surface that draws `PrRow`s in a list.

### Patch Changes

- 8a93ae5: The inbox search now runs on ink-ui's `useFilterMode`, the filter every @kud TUI is moving to, so it behaves the same as theirs. Nothing you'd notice changes, with two small exceptions: pressing `↵` on an empty search now drops the filter instead of leaving a blank one that needed `esc`, and `/` no longer opens a search underneath an open action menu.
- 6bbad1a: Every package moves to `@kud/ink-ui` 0.31.0 together, so the workspace still carries a single copy. The release adds `useFilterMode`, the shared list filter the inbox now runs on.
- 14176ff: Pressing `/` over a committed search now goes back into the query instead of wiping it. `↵` already left the field with the filter still applied, so the letter keys worked as hotkeys again, but the only way back in was a blank field and the whole term typed out again. Now `/` resumes where you left off, `esc` while typing clears it, and the hint under a committed search reads `/ edit · esc clear`.

## 0.61.3

### Patch Changes

- 3b0156d: Cockpit gets out of your way sooner after you act. A merged row sparkles for four turns instead of five (2.4 s), a closed row leaves after 1.5 s instead of 2.5 s, and confirmations in the inbox footer and the health panel clear after 1.5 s, so the key hints come back faster. The refresh mark on work done elsewhere keeps its 7 s: that one reports news rather than answering a keypress.

  A second confirmation no longer disappears early. Both flashes now clear the previous timer, where before the first message's timer wiped whatever had replaced it.

## 0.61.2

### Patch Changes

- 83efb59: The row cursor now works while you are typing a search, and a query lands it on the first match.

  Two faults stacked here. The `/` field swallowed every key, arrows included, so walking the matches meant `↵` out of the field, arrowing, then `/` again to refine — which starts the query over. And each keystroke reset the cursor to index 0 of the filtered tab, which is the band header the matches sit under and a place the arrows refuse to stand, so a fresh search left no row selected at all: `↵` and every row binding went nowhere until an arrow nudged it onto a row.

  `↑↓` now fall through the field to the list, the hint under the query says so, and a new query puts the cursor on its first match. Everything else you type still goes to the query.

## 0.61.1

### Patch Changes

- Updated dependencies [7400832]
  - @kud/gh@0.18.0
  - @kud/gh-workflow@0.13.1

## 0.61.0

### Minor Changes

- 8f92f1f: The PR row is a component now, and anything holding a `GHItem` can draw one.

  Until now the only way to render a pull request the way the inbox renders one was to be the inbox. The layout — the aligned health, turn and number cells, the give-up ladder that sheds author, then a label, then size, then threads, then the repo, then the age rather than flooring the title, the two-tier age, the label cell, the diff-size colouring — lived inside a 700-line `ItemRow` in `inbox.tsx`, reachable only through `App`. Any second surface wanting the same row had the choice of mounting the whole inbox or writing the ladder again, and a second copy of that arithmetic is a second place for a row to overflow its container, which Ink answers by compressing every flexible child until the list wraps into a column of fragments.

  `PrRow` is that branch, lifted whole and exported: `item`, `active`, `login` and the `cols` it may actually use. It holds no timers and reads no clock. Everything the inbox does to a row over time — the merge sparkle, the transit ramps, the one-shot arrival and departure frames, how long GONE is held — stays in the inbox and reaches the row as three props after the decisions are made: `icon` puts a caller's glyph in the health cell, `motion` says whether the title is arriving, departing or struck off, and `announcements` are the solid pills the row ends on. That is the whole seam, and it is what lets the choreography stay in one place while the layout is shared.

  Two things moved with it. `truncate` is its own module, since both row renderers measure against the same budget. The backdrop — the `DimContext` that dims the list behind an overlay, its `Text` wrapper and `backdropStyle` — is its own module too, and that one is load-bearing: the context has to be a single instance, and two modules each calling `createContext` would compile, render, and silently never dim. Both keep their existing addresses on `@kud/gh-ink`.

  One behaviour changed on the way. A row wearing GONE was charged two columns for its pill's caps but nothing for the word inside them, so its title was priced eight columns wider than the row it was about to draw — invisible at a normal width and an overflow at a narrow one. Announcements are now charged in full, the same as MERGED always was.

## 0.60.0

### Minor Changes

- 9a13a32: The status strip's marks now say what they mean, and its brightness follows what matters.

  `✓ ! ✗ ○` and the `▲` alarm are replaced. `!` was wrong twice over — it is "urgent" in the glyph lexicon and "merge conflict" in the health map drawn one row beneath the strip, so a warning read as either — and a plain `✓` is a hairline at terminal size, which is what made a row of thirteen look like a list rather than a status. The three measured states are now Nerd Font's check, warning and times, the same `check` / `warning` / `cross` shui and ink-ui's status variants draw, so the cockpit stops inventing a vocabulary of its own; the cost is the one `merged` and `closed` already pay, a box on a terminal with no Nerd Font. `unknown` becomes a plain `?` — "no reading", where the hollow `○` said "open", "pending" or "bullet" depending on what sat beside it, and a misconfigured service tag produces exactly the eleven-bullets row where it said the last one. The alarm becomes Nerd Font's fire, moved from the name's tail (`royalties▲`, a stray superscript) into the mark cluster beside the state, where the two facts about one service sit together; `▲` would in any case have become a second triangle the moment `warn` took one.

  The name carries the state's weight as well as the mark: a fire or a failure lights its name bold in the error colour, an unmeasured thing dims to the weight of its `?`, and everything fine rests. On a row that is mostly fine, the two that are not are the first thing seen; on a row that is mostly unknown, the row reads as a quiet grey line with the fires standing out of it, rather than thirteen names at full brightness competing with two crosses. Only the marks that ask for something are bold now — a bold tick twelve times over was the loudest thing on the row for the least reason. `stripGlyph` keeps its shape, so a host drawing the same marks in a rail row picks the new ones up unchanged.

## 0.59.1

### Patch Changes

- Updated dependencies [d6c99c9]
  - @kud/gh-workflow@0.13.0

## 0.59.0

### Minor Changes

- 71c7833: A standing status strip, a stack of rails, and `c` on a rail row.

  `App` takes a `stripFetcher`: a row of things and the state each is in — `ok` / `warn` / `fail` / `unknown`, drawn as `✓ ! ✗ ○` so the shape survives a monochrome terminal — polled on its own clock like the CI line and drawn beneath it. Wide, every item is named; narrow, what is fine is counted and what is not is named, worst first, so a small terminal loses the roll call and never the failures. An item can carry an `alarm` beside its state (`▲`), for a fire that is independent of the reading, and the row ends with the snapshot's age. `null` from the fetcher draws "no signal / not configured"; a rejected poll keeps the last strip up.

  `sidebar` accepts `Rails` — one section or an array — and `SidePanel` draws them stacked under one rule, each with its heading and its own window, the height shared so a short section hands its surplus down. The cursor is one number across the stack, so `↵` / `o` work on a row in any section. An empty stack is no rail. The cache format bumps to 5 for the shape.

  `c` on a focused rail row copies the URL `o` would open, and says so.

## 0.58.0

### Minor Changes

- 095ccfd: Ctrl+K opens a launcher: type a ticket key, pick where it opens.

  A ticket that was not a row could not be reached without leaving the cockpit — ↵ on a row mounted the ticket in-tree, but there was no way to name one. Ctrl+K now floats a centred palette over the list, dimming it the way the legend does. Typing a key yields two rows, the first already under the cursor: `Open KEY here`, through whichever extension declares `drills: ["task"]` (the same door ↵ takes on a ticket row, so a host that has not claimed the kind gets no such row), and `Open KEY in Jira`, through the one rule the row menu's `t` already used — extracted to `openInJira` so the two cannot drift. `/` stays "narrow the list in place"; the launcher is a different verb and does not share its key. The footer and the `?` legend advertise `⌃K` only where `jiraBase` is set, because without it the palette can only say `Jira not configured`, followed by the host's own words on how (`jiraSetupHint`, a new prop beside `jiraBase`). A key that matches nothing says `no ticket matches "…"` on one muted line and makes ⏎ a no-op.

  `InboxExtension` gains `commands?: (target) => Command[]`, called on every keystroke, sync and pure; the host draws its own rows first and appends whatever comes back, so an extension can add verbs but never reorder the built-ins. `ExtensionTarget` carries `query` and `ticketKey` — the key matched once by the host against its `jiraKeyRe` and handed down normalised, so no extension parses the query itself. Nothing in the fleet produces a command yet; a spec with a stub extension pins the append and its ordering until something does.

### Patch Changes

- 095ccfd: `@kud/ink-ui` 0.29.0 → 0.30.0 on every package at once, which is what brings `CommandPalette` in. All five pins move together so npm keeps one deduped copy: two copies of a component library in one process is a module-level singleton configured in one instance and read from the other.

## 0.57.1

### Patch Changes

- 94e6cd9: `o` on a rail row opens the initiative's URL again.

  The commit that moved ↵ onto the drill lost the two interpolations behind `o` on the way in: it ran a bare `open` with no argument, and the flash read "↗ Opened " with no key after it, so the press looked acknowledged and did nothing. Both are restored, and a spec now pins the exact shell the key spawns and the key the flash names, against a mocked zx so the suite never opens a real browser tab.

## 0.57.0

### Minor Changes

- 4d5f45b: `q`, `esc` and `backspace` belong to the app now, bound once at the root through `@kud/ink-ui`'s `useAppKeys`. The browse screen publishes a _peel_ instead of claiming the keys itself.

  Ink runs every active `useInput` on every key, with no order and no propagation — so "who gets `esc`" cannot be settled by layering handlers. It is settled by there being one claimant, and there were five for `q` and eight for `esc`.

  **A hole this closes for free:** during the cold-fetch loading phase **nothing bound `q` at all**. `App` returns above the browse screen and the empty/failed screen only mounts once a fetch has resolved, so a slow first load could be left only with ctrl+c. The hook sits above every phase, so it now answers there too.

  **Two behaviour changes you will notice.** `q` in the repo picker quits, where it previously did nothing at all — the picker's branch returned unconditionally and swallowed it. And `esc` with the repo picker open over a search now closes the picker; before, the arms were written in source order rather than priority order, so an inner layer plus a filter meant one press cleared the filter and left the inner layer standing.

  The peel is a plain function per screen — a priority order over that screen's own booleans, published through a ref — and deliberately not a back stack, which `@kud/ink-ui`'s own manual is explicit about. The search field has no arm in it: the root hook is inactive while a text field has focus, so `esc` there never reaches the peel and the field's own handler stays live. That inactivity is also what keeps `q` a letter while you are typing.

  `hidden` keeps both of its jobs — don't render, and don't act on keys. It looks like one boolean doing two things, but the listen half is not simply `isActive`: four lines above that guard re-arm the idle pulse deliberately, because a key pressed at a hidden tab is still evidence of a person at the keyboard. Gating the handler itself would have stopped an idle return from re-arming it.

  The drill views are untouched in this release and still own their own `esc`; the root defers to them and behaviour inside a drill is unchanged.

- 2e307ca: The drill views hand `q` and `esc` back to the app. `esc` goes back one level, `q` quits from any depth, and the footers say so.

  This is the second half of the navigation contract. `@kud/ink-ui`'s manual puts it plainly: _a view exported from a `*-ink` package takes `onBack` and never binds `esc` or `q` itself_ — the host's peel routes to it. Five views were binding both, which is why `q` inside a drill went _back_ rather than quitting, and why leaving the app from three levels down meant three presses of a key labelled "quit".

  Each drill now publishes a **peel** through `DetailContext.registerPeel` — its own layers, innermost first, reporting whether there was one to close. When a drill says no, closing the drill is the root's next layer out. `FilePicker` and `CheckLogView` publish nothing at all, because they are leaves: they push no layers, so the drill above closes them.

  `AiLauncher` is the exception that proves the shape. It is not a leaf — agent → placement is two screens — so it publishes just the step it can pop itself, and backing out of the placement returns to the agent list rather than throwing the launcher away. Its `step` stays inside it, where it belongs; lifting it into both callers would have put the launcher's internal state in two places that do not own it.

  **What you will notice:** `q` in a drill now quits instead of going back, and every drill footer reads `esc back` rather than `q/esc back`. A reply box is unaffected — the root stands its keys down while a text field has focus, so `q` types a `q` and backspace deletes.

  The `process.exit(0)` after `runHere()` in the AI panel is deliberately untouched. It is not a quit binding: a shell command is taking the terminal over, and Ink's async unmount would race the handover.

- 7f5a616: Three cells on the inbox row stop spending the middle tier on nothing: a label every row in the section carries is suppressed, the age pair reads `6d (1w)` rather than `6d · 1w`, and the repo name in a section rule steps out of the furniture tier.

  The row has exactly three neutrals — default for the answer, `secondary` for context, `dimColor` for furniture — and the trailing band had stopped reading as three of anything. Each of these is the same fault: a tier spent on something that says nothing, or withheld from something that does.

  **The label cell.** `impliedLabels` already suppresses a label a repo's convention puts on every issue, because a label on every row is the group header repeated. It is keyed on REPO, which is right for a repo convention and blind to uniformity that comes from the QUERY — a `label:plan` view spanning five repos draws `plan` on all sixty rows while only the one repo in the config is exempt. The section axis is now measured too, over `section.items` rather than the visible window (a cell that appears as you scroll is worse than one always there) and only where the section holds more than one row (one row makes every label trivially uniform, and suppressing there would hide the only classification on screen). What this costs when it is wrong is not a wasted cell but a wasted tier: a tone the eye meets on every single row is calibrated to and filed as background, so a uniform label teaches the reader that `secondary` means nothing — and every varied label further down the list inherits that.

  **The age pair.** It was `6d · 1w`, on the argument that the left value is by construction the smaller of the two and that the invariant teaches the order without a legend, a colour or a second glyph column. That fails twice. Knowing which value is smaller is not knowing which value is _which_ — monotonicity establishes that an ordering exists and says nothing about what the two quantities are. And it only reads as ordered inside one unit: `0m · 1d` is obviously ordered, while `6d · 1w` needs weeks converted to days before the ordering is even visible, and cross-unit pairs are the common case rather than the edge, because GitHub ages cross units within a fortnight. So the one worked example that would teach the pattern is the one almost never on screen. A parenthetical is read as subordinate to the number beside it by everyone, which kills the "two peers separated by a dot" reading: the bare value is the age, the parenthetical the lifetime. It costs nothing — both forms are seven columns — and it frees the `·` to mean one thing everywhere else on the row.

  The pair is also tiered now. Both halves were `dimColor`, which said "you may skip this" about the half you are actually scanning for. Last-activity takes `secondary`, the parenthetical stays furniture. The parentheses carry the meaning alone for a reader who sees no colour; the tier only reinforces them.

  **The section rule.** `── kud/gh ───` drew the repo name and the dashes at the same tier, so the one word on that line that answers "what am I looking at" was painted as skippable. The name takes `secondary`; the rules stay furniture. An active header keeps its own colour and bold.

  No new token and no new hue anywhere in this — every change moves a cell between the three neutrals the row already has.

### Patch Changes

- a59a289: The turn column draws no rightward arrow. `→` is a blank now, `←` is kept, and the row's colour literals go through the design system's tokens.

  The cursor sits at column 0 and the turn cell at column 4, and both were small rightward points. The collision is not that two marks are close together — it is that they **pointed the same way while only one of them is on every row**. At scan speed the eye is asking "which row am I on", and a rightward mark four columns in, present on some rows and not others, was a second candidate answer to that question.

  Substituting a different rightward glyph would patch the symptom and land on a different neighbour — `▸` beside `◆` is two filled blobs in adjacent cells. Blanking separates the pair by **direction**, which is a shape channel and therefore survives the colourblind invariant `health-display.ts` exists to enforce; a hue change would not. Nothing else on the row is a horizontal arrow — not the health map, the transit frames, the merge sparkle, the thread glyph or the tag — and the tree run `└─` is furniture two tiers down and present on every nested row, which is what makes it scenery rather than a competitor.

  Nothing the cell was carrying is lost. `→` said "you spoke last, nothing is being asked of you", which is the _absence_ of a claim — and absence already draws as a blank here, exactly as `none` health does. The band header says it in words, the unresolved-thread cell is already quiet in that state, and the explain action has room for a sentence. What it buys is a sparse column whose only ink is `←`, the one state that is a claim on you.

  The accepted cost, stated rather than discovered: "you spoke last" and "we never learned who spoke" now draw alike. The second is a fetch fact rather than a domain one, and neither is actionable, so it is not worth a column in the aligned zone.

  Three text sites moved with it, or the interface would go on teaching a glyph it no longer draws: the two explain lines lose their `(→)`, and the `?` legend drops that row. The pin gains a legend row for the first time — it has always sat in this column while the modal documented ten health states, two arrows, and nothing about the `+` beside them. A stale reference in the pin's own explain line, still naming the `!` it was moved off when it collided with `conflict`, is corrected to `+`.

  Separately, fifteen hardcoded colour literals in the row — `"cyan"`, `"red"`, `"green"` — now go through `colors.info`, `colors.error` and `colors.success`. They render identically today; the point is that a literal stops tracking the token the moment the token moves.

- Updated dependencies [c1115f3]
- Updated dependencies [4c8bc86]
- Updated dependencies [cac544b]
  - @kud/gh@0.17.0
  - @kud/gh-workflow@0.12.1

## 0.56.0

### Minor Changes

- c02824c: ↵ on a rail row opens the initiative in the drill; the rail carries a mark.

  An initiative is a container of work, and ↵ on it now hands it to whichever extension claims task rows — the ticket drill on a Jira cockpit — the same screen its children open, instead of the browser. Only where no extension claims tasks does ↵ still fall through to the browser; `o` reaches it directly on any host, and the rail's footer says so.

  `SidebarRow` gains `marker` / `markerColor`, the same pair `TaskRow` takes, drawn in the facts line's indent immediately before the key — a priority arrow on an epic, drawn where the list draws it on a story.

## 0.55.1

### Patch Changes

- 76199aa: A blank line under each comment's author rule.

  The body sat flush against `── author ──`, so one that opens with a heading or a bold line — most PR descriptions do — read as part of the rule. Same spacing over and under it now, in the conversation and in review threads alike.

## 0.55.0

### Minor Changes

- e451025: Your own PRs band by what kind of move, not only whose.

  From a review queue "your move" is one verb. On the tab of PRs you wrote it is three — merge it, work on it, finish writing it — and seven of yours under one `Your move (7)` header was true while saying nothing about which: two were green, one red, three were drafts sitting at the top because `sortItems` sinks drafts only within their repo. On the `authored` standing the two ends now peel off, ordered by cost to clear: `Ready to merge` (`approved`, which the health ladder already guarantees is green and quiet; or `waiting` on a repo you own), then `Your move`, `Unclassified`, `Their move`, and `Drafts` last. Repo grouping restarts inside each band as it always has; the review standings are untouched.

  `bandOf` is exported beside `whoseMove` — the same six arguments, answering `Band`, which is `Move` plus `"merge"` and `"draft"`. The token beats the turn arrow for the two carve-outs (an approved PR whose reviewer said "squash please" is answered by merging; a commented-on draft is still a draft) and the pin beats both.

- e72aee1: A row the search index forgets is held for five minutes.

  GitHub's search is eventually consistent: a PR being re-indexed after a burst of updates — an `atlantis apply`, a status churn — drops out of `search` results for a fetch or two and comes back, with nothing about it changed. The inbox read every fetch as the whole truth, so one such fetch announced the row as gone and the next as new. Found 2026-09-15 on an open PR with two approvals and six green checks that one fetch omitted while a direct query returned it.

  `reconcile` in gh-ink's diff carries forward any `pr` or `issue` row that was on the board and appears in no fresh section, in the section it had and beside the neighbour it had, stamped `GHItem.heldSince` on the first absence, until `HOLD_MS` (five minutes) has passed. Present anywhere in the fetch — another tab, or `done`, the positive sign it merged — and it is not held. Nothing marks a held row; the diff reads it as unchanged and the apply gate does not fire. Expiry leaves through the ordinary `out` at the fetch where the inbox stops believing. The hold survives a relaunch: the cache is written after reconciliation. Task rows and sampled sections are not held.

- e72aee1: A task row can carry a one-cell mark before its key.

  `TaskRow.marker` and `markerColor` — ink-ui `Tabs`' pair, meaning-named so the package grows no Jira vocabulary — draw in a fixed cell after the tree stem and before the key, where jira-ink's board draws its priority arrow. The list measures the cell once, over the whole section: every task row draws the same width or none, so a mark on one row never shifts the keys of the others, and a surface that marks nothing is drawn exactly as before.

### Patch Changes

- Updated dependencies [e451025]
- Updated dependencies [e72aee1]
- Updated dependencies [e72aee1]
  - @kud/gh-workflow@0.12.0

## 0.54.0

### Minor Changes

- 8fc48e3: The rail is there on a launch painted from the cache, and takes a third of a wide frame.

  The sidebar arrived only with a fetch. A launch that trusted a fresh cache painted the rows and never refetched, so on exactly that launch `i` did nothing and the footer did not even offer it — "sometimes I can't see the initiatives". The cache now carries the rail beside the rows and the launch paints both; a cockpit woken by a sibling's shared cache takes its rail the same way. Pinned by a test that mounts from a seeded cache and presses `i`.

  Because the sidebar now goes through JSON, the host's words for `live` move off the data: `Sidebar.liveLabel` becomes a `liveLabel` prop on `App` and on `SidePanel` (`LiveLabel` is exported), vocabulary being configuration rather than a fetch result. A host on 0.53.0 that set it on the sidebar moves one line.

  The rail's width follows the frame: `railWidth(cols)` is a third of it, floored at the 52 the grid was laid out for and capped at `SIDEBAR_COLS`, now 64. On a 200-column terminal an epic title keeps its last words; on a 120-column one the list keeps its.

## 0.53.0

### Minor Changes

- 3f96740: The initiatives rail reads by name.

  Each row was a key in orange with the initiative's title dimmed beneath it and `0/5 · 4 live` in the same grey — the reference brighter than the thing it referred to, and progress a number you did arithmetic on across rows. A row is now the label first, bright, cut at a word boundary; under it a fixed facts grid: the key in the secondary tier, a ten-column progress bar beside its `done/total` fraction, and the live count in words. The heading drops the `»` for a bold title and the title row's own dotted rule, so the rail's one accent is the `←` that says an initiative wants you.

  `Sidebar` gains `liveLabel?: (live: number) => string`, so a host can say `4 on board` / `off board` in its own vocabulary; the default stays `N live`, with `nothing live` for a counted zero. `counts()` takes the same function as an optional second argument. `truncateWords` is exported.

  The inbox's `#FF8700` literals become `colors.accent` in the same change: the rail moving to the token alone would have put two oranges on one screen.

### Patch Changes

- fa57f75: ←→ on a tab bar wrap, and belong to the hook.

  `@kud/ink-ui` 0.29.0's `useTabs` binds ←→ itself, so the PR drill's own arrow binding comes out — left in, every press would have switched tabs twice. The inbox does not mount the hook (its tab is a position over sections that come and go), but its arrows now wrap at the ends exactly as Tab already did four lines below: one bar, one end behaviour.

  Every package pins `@kud/ink-ui` 0.29.0 together, per the one-copy rule.

## 0.52.1

### Patch Changes

- 947407c: `q` hands the terminal back.

  The inbox quit with `process.exit(0)` from the browse screen and from the empty-and-failed screen, which killed the process under Ink before it could unmount — the alternate screen was left up and whatever was on it stayed on the user's terminal. Both now call Ink's own `exit()`, which unmounts, restores the screen and then lets the process end. The drills still close on `q` as well as `esc`; making `q` quit from inside them waits on their text fields reporting focus, or a letter typed into a reply would end the app.

  Every package pins `@kud/ink-ui` 0.28.2 together, per the one-copy rule: it brings `useAppKeys`, `Page` and the footer tail that the rest of the fleet has moved to, so cockpit's hosts can adopt them without a second copy of the library in the process.

- da4c77c: An unreviewed PR on a repo you own is yours, and the login the bands read against is no longer optional.

  `waiting` — "awaiting review" — was deliberately absent from what is yours on an authored PR, because the ball is with the reviewer. That is right wherever a reviewer exists and wrong on a repo you own with nobody asked: no review is outstanding because none was requested, the only action that advances the row is you merging it, and the band filed it under Their move for as long as it stayed open. `whoseMove` takes a sixth argument, `ownsRepo`, which `layoutGHItems` computes as the `login/` prefix of the row's repo, and `waiting` from `authored` is yours when it holds. `pending` stays theirs on any repo — a check still running is the machine's turn — and ownership is the prefix and nothing looser: `viewerPermission` would have claimed every PR on an employer's org, where WRITE is ordinary and a review is expected.

  `login` is now required on `layoutGHItems`, `filterByOrigin`, `filterBySearch` and `filterByRepos`. It was optional so an un-updated host would degrade rather than break, and one did exactly that for weeks: ambre's work/home split called `filterByOrigin` without it, the re-layout read every row against nobody, and a PR somebody had replied to on your own repo came out under Their move with the turn arrow beside it still pointing at you. Nothing failed; one band was simply wrong. A host without a viewer yet shows its loading state rather than bands laid out against nobody, and a host that forgets now fails at typecheck instead of in front of you.

- Updated dependencies [da4c77c]
  - @kud/gh-workflow@0.11.0

## 0.52.0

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

## 0.51.2

### Patch Changes

- 854b8ac: A thread you opened on somebody else's PR is theirs until they answer.

  `threads` fires on any unresolved thread, PR-wide and author-blind, and from a PR you had already reviewed the `YOURS` table claimed it unconditionally — so a review comment of your own that nobody had replied to sat under Your move while the turn arrow on the same row read `→`, you spoke last. The claim is now a conjunction: from `spoken`, `threads` is yours only while somebody else has the last word, an arm beside the `authored` one it mirrors. When the login is unknown it reads as theirs, the file's own bias for a search that is provably not waiting on you. From `queued` nothing changes — the review is the claim there, and `computeHealth` ranks `threads` above `waiting`, so a re-requested review with your own unanswered thread stays yours.

  On the way: `filterByOrigin`, `filterBySearch` and `filterByRepos` re-lay the kept rows out and took no `login`, so every band computed after typing a search or toggling a filter threw `lastActor` away — a row claimed by somebody's last word fell from Your move to Their move the moment `/` was pressed. They take an optional `login` now and the inbox passes it.

- Updated dependencies [854b8ac]
  - @kud/gh-workflow@0.9.0

## 0.51.1

### Patch Changes

- 17c1553: The diff size shows on every PR row, your own included.

  It was gated on "somebody else's PR" for one morning, on the argument that you know the size of your own. You do not, not across seven of them — the number is how a list of your own PRs is triaged too — and a cell that appears on the row above and not on yours reads as a column that failed to fill rather than as a decision.

## 0.51.0

### Minor Changes

- 65628c9: An extension can now declare which row kinds it is the in-tree view for, and ↵ on such a row mounts it the way ↵ on a PR mounts `PrView`.

  `InboxExtension` gains an optional `drills?: AnyItem["kind"][]`. An item-scoped extension declaring `drills: ["task"]` becomes what ↵, `d` and the menu's drill action open on a ticket row — instead of the action menu, or the iTerm pane running `jira issue view`, which is what a task row has always done because nothing in-tree could show a ticket. The pane stays as the fallback for a host that declares nothing, so existing hosts see no change. A declaration rather than a new `onOpenTask` seam beside `onOpenPr`: the shell already knows more about Jira than it should, and the extension door was built to be the generic one.

  The target an extension body receives is now built in one place (`extensionTargetFor`), so the key dispatch and the ↵ drill cannot hand a body two different shapes.

## 0.50.2

### Patch Changes

- 5bab71b: The diff size is coloured, additions green and deletions red, on the inbox row and the PR header alike.

  It had been plain on the row and a single orange on the header, both on the argument that a hue per sign hands a colourblind reader two near-identical hues with nothing else to tell them apart. That argument treated colour as the discriminator, and it never was: the `+`/`-` sign and the fixed `+`-first order carry the meaning, and colour on top of them is reinforcement — the contract `health-display.ts` had been applying to `✓` and `✗` on the same row all along, in the same two tokens. So `+9470 -124` now reads the way every diffstat since `git` has, with no new hue on the screen.

  `@kud/gh-workflow` gains `sizePartsOf`, the same string split into its two halves so a surface can paint each without re-deriving the compaction or the sign; `sizeOf` is now built on it, so the two forms cannot drift.

- Updated dependencies [5bab71b]
  - @kud/gh-workflow@0.8.0

## 0.50.1

### Patch Changes

- Updated dependencies [bc80007]
  - @kud/gh-workflow@0.7.1

## 0.50.0

### Minor Changes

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

### Patch Changes

- Updated dependencies [befcc51]
  - @kud/gh@0.16.0
  - @kud/gh-workflow@0.7.0

## 0.49.0

### Minor Changes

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

## 0.48.0

### Minor Changes

- 61bfa03: A row's pill is now outlined; event pills stay solid.

  The law: the column says where it sits, outline says what it is, solid says
  something happened. `TaskRow.pill` is a classification — `epic`, `bug`, `spike`
  — so the inbox draws it with `@kud/ink-ui`'s new `tone="outline"`: thin
  Powerline caps and the label in the variant's hue, no fill. `merged`, `NEW` and
  `GONE` are events and keep their solid fill, which is now the only thing on a
  row that reads as news.

  `@kud/ink-ui` moves to 0.24.0 across every package, which is where `tone` lands.

### Patch Changes

- Updated dependencies [61bfa03]
  - @kud/gh-workflow@0.6.1

## 0.47.0

### Minor Changes

- 1170b7d: A row can now hand its pill an explicit fill.

  The six semantic variants are the whole palette a host had, which is right while
  the pill is saying something this repo defines — accent for a heading, muted for
  a unit of work. It is wrong when the vocabulary belongs to the system being
  mirrored: an issue tracker has already assigned a hue to each of its types, and
  the reader arrives knowing them. Forcing those through two weights threw away
  information the host held and the reader wanted.

  `TaskRow.pillColor` overrides `pillVariant` when set, exactly as `Pill`'s own
  `color` prop does — the escape hatch existed one layer down and was unreachable
  from a row. The word is still drawn whatever the fill, so hue stays
  reinforcement rather than the only channel.

### Patch Changes

- Updated dependencies [29e5587]
- Updated dependencies [1170b7d]
  - @kud/gh-workflow@0.6.0

## 0.46.3

### Patch Changes

- Updated dependencies [aa5cded]
  - @kud/gh@0.15.0
  - @kud/gh-workflow@0.5.1

## 0.46.2

### Patch Changes

- Updated dependencies [c20b3b9]
  - @kud/gh-workflow@0.5.0

## 0.46.1

### Patch Changes

- Updated dependencies [66f058d]
  - @kud/gh@0.14.0
  - @kud/gh-workflow@0.4.1

## 0.46.0

### Minor Changes

- b490782: The rail is twelve columns wider, and the list recedes while the rail holds the arrows.

  Two complaints about the same panel. At 40 columns the label line had 33 to spend, which is under half a real initiative title — the rail listed keys with an ellipsis after them, and a key you cannot read a title against is a key you have to open something else to place. `SIDEBAR_COLS` is 52.

  The second is that focus was invisible. The keymap has always shut the list out the moment `⇥` hands the rail the arrows, so every row binding below that branch was already inert — but both cursors stayed lit, and nothing on screen said which one `↵` would act on. The list now takes the same backdrop an overlay gives it: one vocabulary for "the region you are not standing in", not two. The row you will come back to keeps its `❯`, in the backdrop's tone.

  The rail's width is the lever the row-fitting specs pull, so their rungs moved with it — `narrow.test.tsx` and `labels.test.tsx` are recalibrated, and the light-pressure fixture is depth 0 so the ladder is measured in the columns the spec means rather than in a tree prefix.

## 0.45.10

### Patch Changes

- c391557: `whoseMove` answers `unknown` where it previously guessed, and a row may now be present without a verdict.

  Every row had to resolve to `you` or `them`, so a row that could not answer still got an answer. `YOURS[position].includes(health)` with an absent health is `includes(undefined)`, which is false — and false means `them`. It failed twice, both times in the direction that looks like nothing is wrong. Every issue carries `none`, so all 44 rows matching `assignee:@me` filed under Their move while the column counting them read 0. And the two-tier fetch a truncated source needs would have filed 79 overflow rows the same way, on the exact column that was reported missing: the complaint reproduced by its own fix.

  `Move` is now `"you" | "them" | "unknown"`, `GHItem.health` is optional, and `toGHItem` reports no health rather than inventing one. That second half is what makes the first honest: `computeHealth`'s ladder falls THROUGH an absent `reviewDecision`, `mergeable` and check rollup to `waiting`, so a row nobody looked at asserted "nothing red, nothing running, nobody has reviewed it" — which from the `queued` standing reads as Your move. The cheapest possible fetch produced the most confident possible verdict. `merged`, `closed`, `draft` and `none` are exempt, being readable off `state` and `isDraft`, which the minimal shape keeps.

  The band sorts BETWEEN the other two, not after them. The bands rank claims on the reader's attention rather than confidence in the reading, and `them` is the one band that exists to be skipped — so a row we could not rule out outranks one we ruled out. Sorting it last would have left these rows exactly where `includes(undefined)` already had them, with a type to make it look deliberate.

  It is labelled `Unclassified`, breaking the possessive pattern the other two share on purpose: a third phrase of the same shape reads as a third owner, which is precisely the misreading the band exists to prevent. `@kud/gh-ink` draws it as a muted hollow `○`, outside `healthDisplay` — `Health` is a fact about a pull request and the absence of one is a fact about the fetch, so folding it in would put it in the legend and in every exhaustive switch that has nothing to say about it.

- Updated dependencies [2d3564b]
- Updated dependencies [c391557]
  - @kud/gh@0.13.0
  - @kud/gh-workflow@0.4.0

## 0.45.9

### Patch Changes

- Updated dependencies [de054f1]
  - @kud/gh-workflow@0.3.4

## 0.45.8

### Patch Changes

- Updated dependencies [a853ce5]
  - @kud/gh@0.12.3
  - @kud/gh-workflow@0.3.3

## 0.45.7

### Patch Changes

- 8c0c4f2: The cursor follows the row it was on across a refresh, and stops being kicked off repo headers.

  Two bugs, and the second fired every single time.

  **Standing on a repo header and pressing `r` moved you onto an issue.** The reconciliation stepped the cursor off any header it landed on — a rule written when headers could not be selected at all. They can: `↵` opens the repo, `C` copies the group, and the footer advertises both. Only `subgroup-header` is genuinely unstandable-on, which is exactly what `moveCursor` already skips and nothing else, so that is now the only kind this steps off.

  **And the cursor was restored by INDEX.** A refetch reshapes the list — rows arrive, rows leave, a group grows — so an index is a promise about a list that no longer exists. Applying a refresh silently landed you on whatever had moved into that slot, which is worse than not restoring at all: nothing on screen says you were moved, and the next keypress acts on the wrong row. It now follows the row's identity, and holds position only when that row is genuinely absent.

  `rowKey` is the identity, extracted rather than invented. It was already written out inline as React's key and simply not available to the cursor, which is how the cursor came to be restored by position while the rows around it were being tracked properly. One function, both callers, so they cannot drift.

  A row you were standing on that the refresh removes does not vanish under the cursor either — it keeps its place for the length of its farewell, wearing the departure mark, and the cursor stays with it. That was already true and is now pinned, because it is the case that would otherwise justify a jump: "the row is gone, where do we put them?" never has to be answered while the row is still drawn.

  Worth recording the shape of the implementation bug found while writing the specs, since it is a trap rather than a typo: the previous items have to be read into a local **before** `setCursors` is called. The state updater is deferred while the ref assignment runs immediately, so a closure over the ref resolves every anchor against the list that just replaced the one the cursor was standing in — and restores the index unchanged, which looks exactly like the bug being fixed.

## 0.45.6

### Patch Changes

- Updated dependencies [cd62fd9]
  - @kud/gh@0.12.2
  - @kud/gh-workflow@0.3.2

## 0.45.5

### Patch Changes

- 9dd17b8: Merged tabs report a true total, and draw it as `Issues (20/97)` instead of `Issues +129 (20)`.

  Two problems, one visible and one not.

  **The notation misread.** A tab whose rows are a window onto a larger result set had nowhere to say so — `Tabs` offered `label` and `count` and nothing else — so the overflow got smuggled into the label as `Issues +129 (20)`. `+` is an operator: it tells the reader to add, with nothing on screen to add it to. The arithmetic even works, which is what makes it vicious — a reader who obeys gets a real number for a question nobody asked, with no signal they have misread anything.

  `@kud/ink-ui` now has a `total` field, so the notation is a fraction: part-of-whole, page 3 of 12, the most over-learned notation there is, and nobody tries to compute with a slash. It rides on a glyph rather than a hue, so it survives dimming, greyscale and colourblindness — and it keeps magnitude, which is the half that matters: `(30/37)` and `(20/149)` say very different things about how far a tab can be trusted, where a bare truncation flag says only "incomplete". It is also narrower than what it replaces. One number now means the tab is whole; two mean you are looking at a sample.

  **The total was wrong.** A merged tab summed its sources' `issueCount`s, which is only valid if the sets cannot intersect — and `Issues` merged `repoIssues` with an `authoredIssues` that asked for the superset. Measured on a real account: 94 own-repo issues, 95 authored, **92 of them the same issues**. The sum claimed 189 where the truth was 97, and `+129` double-counted the overlap the same way. Overlap is the normal case rather than an edge — a plans repo you own and file into is in both sets by construction.

  The fix is not to measure the overlap but to remove it: `authoredIssues` now asks for `-user:@me`, which is what the host already documented it wanted ("issues I filed on repos I don't own") and already achieved at row level by deduping. Only `issueCount` never knew. 94 + 3 = 97, and the sum is trivially right because the sets cannot intersect. `reviewed` has carried this shape all along via `-review-requested:@me`, which is why `Review` was never wrong and `Issues` was.

  **The invariant, now written next to the queries:** the negations in a merged tab's queries mirror the order `pick` claims rows in. It composes at any number of sources, where measuring the overlap does not — and it is exactly what gets forgotten when a source is added.

  Cost goes down rather than up. No new selection, no new request, and `authoredIssues` returns 3 rows instead of 30 — of which about 27 were duplicates thrown away, while the handful of external issues that are the source's whole purpose might not have been in that window at all. Better rows, fewer nodes.

  Under a `repo:` scope the source is dropped entirely: `user:@me` is replaced rather than joined there, so the negation has nothing to name and the search degrades to a strict subset of `repoIssues` — every row discarded, paid for on every scoped fetch. Both query builders resolved the source list independently, which is precisely the shape where a change like that half-lands, so they share a `sourcesFor` helper now.

  The fraction is dropped while a search or repo filter is active. `sampled.total` is what the searches matched and `count` is what this frame draws, so a filter moves the numerator and cannot move the denominator — a fraction of two different populations reads as precise and is worse than none. That decision lives in the package rather than the host because the package is the only layer that knows a filter is on, which is also why the total arrives as a number rather than baked into a label.

- Updated dependencies [9dd17b8]
  - @kud/gh@0.12.1
  - @kud/gh-workflow@0.3.1

## 0.45.4

### Patch Changes

- d58b360: Row transit ramps run at the ticker's own 150ms, the same tempo as the tab pulse and the merge sparkle.

  The divisor went 3 → 2 → 1 over one afternoon, and the middle step is the one worth understanding, because the argument keeping it above 1 did not get overruled — it stopped applying.

  At 450ms and then 300ms these ramps LOOPED for the length of the hold, and a sawtooth on a loop snaps `◉`→`·` at the end of every cycle. The faster it comes round, the more that snap reads as a blink — the exact discontinuity `TAB_PULSE` was given six out-and-back frames to avoid, and the reason `MERGED_FRAMES` survives 150ms is that `✦✧✶✧` has no snap in it. So the divisor was never really protecting against speed. It was protecting against **repetition** at speed.

  Once each ramp plays once and holds, there is no second cycle and no snap to arrive at. A departure dissolves `◉ ◎ ○ ·` over 600ms and rests on `·`: one gesture, finished, at the tempo everything else on this screen already moves at. The interruption argument that put the divisor there still stands and is simply not engaged — it is about sustained motion beside text you are reading, and nothing here sustains.

  This is not a floor to keep pushing. There is nowhere left to go: 1 is the ticker itself, and anything quicker means shortening the ramp, which spends a frame of the dissolve rather than time.

  `TRANSIT_FRAME_MS` is exported now, because its spec had been carrying its own `MERGED_FRAME_MS * 2` — a test that passes against the arithmetic it wrote down rather than the arithmetic that ships, and goes on passing after the divisor moves. That is a spec which has quietly stopped watching, and it would have kept quiet through exactly this change.

## 0.45.3

### Patch Changes

- c81de33: The tab badge counts the work again, at whatever depth the board files it. `topLevelCount` is now `workCount`.

  A tab showing seven rows read `Review (0)`, and contributed nothing to the header total either. Two rules were cancelling each other out, and each was correct when it was written.

  `depthOf(i) === 0` was a straight translation of an older `!i.indent`, from when `indent` meant "a PR hanging under its parent ticket" and a ticket was always top level. It meant _count the parent, not its children_. Then epics arrived and brought `role: "container"`, because counting an epic alongside its stories "reported five things to do where there were four". On a tab where every block has an epic, the only depth-0 rows ARE containers — so one rule said count the parent and the other said don't count the parent, and the answer was nobody.

  The fix is not simply deleting the depth clause. That would count a story AND each of its PRs, which is the same inflation one level down: take a single PR sitting on a tab of its own, let its ticket become parseable from the branch so the board can file it under a story, and the total goes from 1 to 2. Nothing was created — the board merely got tidier — and the header now claims you have more to do.

  So the predicate is **leaves**: a row counts when nothing hangs under it. That is the only rule under which a piece of work counts once wherever it sits. It also settles the 0-to-1 case the right way round — a story with no PRs is its own leaf and counts one, because a ticket in review with nothing to show is real work; it gains its first PR and still counts one, the story having become a name for what hangs under it. A row earns container-hood by HAVING children, which is why this belongs in the predicate rather than in a flag the host must remember to set.

  A collapsed `+N more` contributes what it hides. That line is load-bearing rather than tidy: pressing return on one splices its rows into the list in place, so without it the badge would rise on expanding and fall on collapsing — a key that only changes what is drawn would change how much work you have.

  Renamed because the name is why this survived review. "Top level" reads as a fact about the tree, so nobody re-asked whether the tree still meant what it had; the doc comment now states the invariant instead of narrating two dead eras.

  One behaviour worth knowing about: leaf-ness is read off the rendered list, so a search that hides a story's PRs turns that story back into a leaf and it counts itself. That is deliberate — the badge describes what is on screen to act on.

## 0.45.2

### Patch Changes

- 02a44d2: Row transit ramps play once and hold, instead of looping for the length of the hold.

  A row on its way out dissolves `◉ ◎ ○ ·` in the health cell, and an arriving one coalesces the other way. Both were indexed with `%` off the shared ticker, so they looped: at the 7s transit hold the dissolve played roughly four times over, and at 2.5s a departure played about one and a half.

  That is what "the animation feels too slow" turned out to mean. Not the tempo — the lack of an ending. These ramps are sawtooths, and a sawtooth on a loop restarts rather than arrives: the row thins to nothing, snaps back to solid, and thins again. It never says the thing it was drawn to say. `TAB_PULSE` was given six out-and-back frames specifically to avoid that snap, and `MERGED_FRAMES` gets away with 150ms precisely because `✦✧✶✧` has no snap in it — the rate difference between the two was always downstream of the shape difference.

  So the index is clamped rather than wrapped, and a departure now comes to rest on `·`. That is the reading which was wrong for the tab marker and is exactly right here: the tab mark rests on its widest glyph because staying legible is its whole promise, while the row is genuinely going, the GONE pill carries the state, and dissolving to nothing IS the message.

  Playing once needs each row to know when its own transit began, which the shared counter cannot say — it only knows how long the ticker has been running, so dividing it puts every row on screen in identical phase however far apart they actually started. `rampFrame` counts off wall time from a per-row origin instead, threaded down as `transitSince`.

  Two origins, because the two kinds of transit begin at different moments. A departure starts when you pressed the key. A refresh mark starts when you **arrived on the tab holding it** — not when the refresh found it, which may have been minutes earlier behind a tab you were not on, and a ramp that played out unwatched would leave you the last frame and nothing else. That is the same instant `heldSince` already stamps for the hold, so the ramp and the hold now start together rather than merely overlapping.

  A row with no recorded origin keeps the old looping behaviour rather than defaulting to frame zero, which sounds like the safer default and is not: `now - 0` clamps to the last frame, so a missing origin would render as an animation that had already finished instead of one that visibly never ran.

- 89bbec5: The row transit ramps run at 300ms a frame instead of 450ms.

  A row leaving — merged, closed, or dropped off the board — dissolves through `◉ ◎ ○ ·` in the health cell, and an arriving one coalesces back the other way. Both took the shared 150ms ticker divided by three. Watched on the real board, 450ms overshot: a farewell that slow does not read as gentle, it reads as unresolved.

  The divisor is 2 now. That is deliberately not the tab pulse's rate — the pulse takes the ticker undivided, and a goodbye running as fast as a summons would be saying the wrong thing about itself. Half the tab's rate is the only other stop on the dial, since ticks are integers off a shared period, and it happens to be the right one.

  The interruption argument that put the divisor there in the first place is unharmed. It was calibrated against 6.7Hz beside text you are reading; this is 3.3Hz, the far side of where flicker discomfort falls away. Nothing about inline motion at 150ms has been relitigated — the merge sparkle, which was already undivided, is untouched, and so is the tab pulse.

  What this does spend is the margin the sawtooth was living on. `TRANSIT_OUT_FRAMES` snaps `◉`→`·` at the end of each cycle and loops for the length of the hold; at 450ms that snap read as a restart, and the faster it comes round the more it reads as a blink — the same discontinuity `TAB_PULSE` was given six out-and-back frames to avoid. `MERGED_FRAMES` survives 150ms precisely because `✦✧✶✧` has no snap in it, which is the tell that the rate difference was always downstream of the shape difference.

  So the note above the divisor now says what the standing fix is — play each ramp once and hold, rather than loop it — and says not to divide this any further before that lands. A goodbye that keeps restarting is the thing "too slow" gets reached for to describe.

- c69d97f: The tab pulse arms when you arrive, not when the news does — and stops writing into the row animations' counter.

  The 60s ceiling stopped the runaway ticker, but it was hung off the wrong clock. The window opened when NEWS ARRIVED; the eye it exists to catch arrives later and separately. A minute spent breathing into an empty room is a minute of full-inbox re-render bought for nobody, and what the reader finds when they do come back is a mark that settled while they were away — which reads as a feature somebody removed rather than as one that already did its job.

  So the window is 12s now, and three things arm it: news landing (unchanged), the first keypress after a quiet stretch, and a tab change. The last two are the reader demonstrably being there — walking back to the window, or scanning the bar, which is the one place a mark on a tab you are not on can be seen at all.

  Deliberately not every keystroke. Someone heads-down in one tab with an old uncollected mark would re-arm continuously and put sustained 6.7fps straight back. Presence is the gate; the arrival of presence is the trigger. `PULSE_IDLE_MS` is 60s, and that ratio is the real number here: 12 in 60 is a fifth of the old cost as a sustained worst case, where a 30s threshold would be two fifths. A spec now pins `PULSE_IDLE_MS > PULSE_SETTLE_MS`, because an idle threshold shorter than the window is a pulse that never stops — the original bug wearing a new hat.

  **The settle no longer writes `sparkFrame`.** It set the shared counter to `PULSE_SETTLED_FRAME` to park the mark on its widest glyph, and `sparkFrame` is what the row ramps divide for their own frames. That was safe purely by accident: at 60s the ceiling sat eight times clear of the longest row hold, so nothing could still be animating when it landed. At 12s the margin is 1.7x and a keypress can arm at any moment, so the settle would eventually snap a row mid-dissolve. It is a `settled` boolean now, read at the marker. Same glyph, no shared mutable state.

  That also makes `PULSE_SETTLE_MS > TRANSIT_HOLD_MS` load-bearing where it never was, so the spec that asserts it says so, and the perceptibility floor it sits beside is expressed in breaths rather than in a frame count that was only ever a fact about 60s.

  **Unrelated, found in the same pass:** `holdTimers` was pushed to on every merge and every close and never spliced. Each entry retains its callback closure, which captures the `GHItem` it was holding, so the roster grew for the life of the process — one entry per action, each pinning a row that left the screen seconds later. Holds now take themselves off the list when they fire; the unmount sweep is unchanged.

  `MERGED_HOLD_MS` goes back to 3000. It shipped at that, drifted to 5000, and the rationale block on `TRANSIT_FRAME_TICKS` went on describing the original the whole time — restored rather than re-chosen.

- 31d78d9: The initiatives rail starts closed, and `i` brings it in.

  It used to open on mount wherever a host supplied one, on the reasoning that a rail you have to remember to ask for is a rail you never consult. That reasoning holds for the rail and ignores what it is standing next to. The rail is forty columns, and it takes them out of the list — every row, on every tab, for the whole session — while the roadmap it draws is something you check now and then. Living with it, the trade came out the other way round: a permanently narrower list to keep a panel warm that gets read in bursts.

  Nothing else moves. `i` toggles it as it always did, `⇥` still crosses into it once it is up, and closing it while focused still hands the arrows back, because focus left behind on a hidden rail is the one state where nothing on screen says which region `↵` would act on.

  What makes closed-by-default survivable is that the footer already named the key: with a rail available and away, the hints carry `i initiatives` — the host's own word for it, not "sidebar". A closed rail nobody can find would be the same as no rail at all, so that hint is now pinned by a spec rather than left as a nicety.

  The specs that narrow a row by opening the rail — `narrow.test.tsx`, `labels.test.tsx` — now press `i` before they measure. Supplying a rail and showing one have come apart, and it is the showing that moves the width a row actually reads.

## 0.45.1

### Patch Changes

- 142abc6: The on-disk glance is invalidated once, so upgrading does not open with the burst it just fixed.

  `Section.sampled` is optional, so a cache entry written by the previous version deserialises perfectly well — and that is the problem rather than the reassurance. A cached section carries no flag, reads as whole, and the first diff after upgrading compares it against a fetch that knows better. Every row the window had rotated through in the meantime would be reported as an arrival or a departure: one burst of exactly the false marks this release exists to stop, landing on the first refresh after installing it.

  `CACHE_VERSION` goes to 4. An unrecognised version is a miss, so the cost is one cold fetch, once, on upgrade — cheaper than the thing it avoids, and the same trade the bump to 3 made for `budget`.

## 0.45.0

### Minor Changes

- 5e4b549: A section that only shows part of what it matched no longer invents arrivals and departures.

  Three of the eight inbox searches return fewer rows than they match. Measured 2026-09-07 on a real account: `assigned` 37 against a cap of 30, `repoIssues` 94 against 30, `authoredIssues` 95 against 30 — two of them showing under a third of what they found.

  That is a display gap, and it was not the expensive half. A surface that marks arrivals and departures compares one fetch with the next: it asks what changed in the world and reads the answer off a fixed-size window. Where the window is smaller than the world those are different questions. Any update to any of those 95 issues reorders the window, evicts one, and the eviction gets reported as news about a row that never moved — every fetch, all day. The board reports its own scrolling, the header counts it as `12 new · 9 gone`, and the marks that do mean something get read as more of the same.

  `inbox.ts` already carried the fix in a comment: `issueCount` is fetched "so the cap can never drop rows in silence". It was fetched for `myPRs` and no other source, and read by nobody — the guarantee lived in prose and not in code. All eight sources now ask for it, the caps move into `SOURCE_LIMITS` so a cap and its query cannot drift into two numbers, and `sourceCoverage` reports what each source matched against what it was allowed to return.

  `Section` gains `sampled`, and `diffSections` raises no presence mark inside a sampled section — no `in`, no `out`, no `moved-in`, no `moved-out` — and keeps those rows out of the headline counts too. Three things are deliberately preserved:

  **`changed` still fires.** Truncation corrupts which rows you can see, never what a row you can see says. A title or a health token that moved between two fetches is real news about a row present in both, and suppressing it would throw away the half of the signal that still works.

  **Departing rows are still held in place.** Only the mark is suppressed; the row is still spliced back at the index it held, because a row vanishing from under the cursor mid-read is jarring whether or not anything is drawn beside it.

  **The quarantine is per section.** A whole section beside a sampled one keeps its arrivals, so one noisy source cannot silence the board.

  A section is treated as sampled if either fetch says so, since a source can cross its cap between two of them — reading the flag off the newer fetch alone would let the crossing report the entire backlog as arrivals, once. And a source that answers without an `issueCount` counts as whole: an invented sample silences real news, which is the worse of the two failures.

### Patch Changes

- Updated dependencies [5e4b549]
  - @kud/gh@0.12.0
  - @kud/gh-workflow@0.3.0

## 0.44.5

### Patch Changes

- b18d54a: The tab pulse settles after a minute instead of running for as long as the process is up.

  Every other hold in the inbox is bounded by a timer. The tab pulse was not, and could not be, because it is gated on `markedTabs` — and a mark on a tab nobody has opened deliberately never expires. That promise is the point and it is unchanged: unread news still keeps its marker for as long as it takes you to come and collect it.

  What had no bound was the **ticker**, and nothing about the code said so. It used to be scoped to the rows the visible tab draws, which left an untouched tab with the ticker stopped. Moving the marker to the tab bar widened the gate to "any marked tab" — correctly, since a marker you cannot see is the whole case the pulse exists for — but the gate's other end still had no ceiling, and the comment above the interval was left behind still claiming the old scope. It said the opposite of what the code did, which is how this survived review. Making the dot breathe at 150ms rather than 450ms then tripled the cost of the same loop.

  Together: one uncollected mark on one tab re-rendered the entire inbox 6.7 times a second, for the lifetime of the process. Measured 2026-09-06 on a cockpit left open 22 hours — 4.15 GB resident and still climbing at roughly 1.4 GB/min, on a host that was down to 10 MB of free RAM with its swap full and its CPU thermally throttled to 46%. The sibling running `--here` on the same machine, up two days with no marked tabs, sat at 13 MB throughout.

  `PULSE_SETTLE_MS` now stops the ticker after 60 seconds and rests the marker on `◉`, the widest frame in the cycle. Sixty seconds is chosen against the eye rather than the machine: a pulse nobody has looked at in a minute will not be noticed by pulsing for an hour. Resting on the widest frame is the half that keeps the feature — five of the six frames are narrower and one is a bare `·` that reads as no marker at all, so stopping on wherever the ticker happened to be would have quietly deleted the mark it was protecting.

  The ceiling is keyed to what is being pulsed about rather than to the boolean, so news arriving on a second tab while the first is still marked buys its own minute instead of inheriting a spent one. It is also eight times the longest row hold, so no sparkle or transit animation can be cut short by it — the ceiling only ever ends the open-ended tab case.

## 0.44.4

### Patch Changes

- Updated dependencies [19330e4]
  - @kud/gh-workflow@0.2.1

## 0.44.3

### Patch Changes

- 9e67e56: The tab marker breathes at 150ms instead of 450ms, and stops snapping.

  The dot on a tab holding unread news ran a four-frame sawtooth — `· ○ ◎ ◉`, then straight back to `·` — one frame every 450ms, so a full breath took 1.8 seconds. Beside a 7-second hold that reads as a marker someone forgot to switch off rather than one asking to be collected.

  It took that rate from the row transit marks, which share the same ticker through a divisor, and the reasoning behind the divisor was sound but aimed at the wrong axis. What it protects against is motion sitting **beside text you are reading**: a row mark strobing three times a second in the reading line is an interruption, not a marker, and that is still true and still unchanged. The tab marker is not in the reading line. It lives in the peripheral bar, where vision is motion-sensitive and text-blind — which is the entire reason the pulse was put up there. Nothing is being read next to it, so there is nothing for it to interrupt. The split had been made by animation when the thing that actually differs is where on the screen it lands.

  The shape moves with the tempo, and the shape was doing more of the damage. `◉` snapping back to `·` is a discontinuity, and a discontinuity read at speed is a blink — at 150ms the old ramp would have flashed once a second, which is a smoke alarm rather than a pulse. The ramp now runs out and back, `· ○ ◎ ◉ ◎ ○`, so every step is one ring's change in the same direction and the dot swells rather than restarting. Six frames at 150ms is a 900ms breath.

  The row ramps keep their sawtooth deliberately. `TRANSIT_OUT_FRAMES` dissolving and `TRANSIT_IN_FRAMES` coalescing is directional information — a row that thinned to a dot and filled back in would be claiming it left and returned. The two shapes now differ because they mean different things, which is a better vocabulary than the one where they matched. The merge sparkle is untouched: it was already out-and-back through `✧`, and 150ms is what makes it read as a twinkle.

  Taking the ticker undivided also puts the tab pulse back in phase with the sparkle, which is what the one shared ticker existed to guarantee in the first place.

- b5512f9: Extract the workflow semantics into `@kud/gh-workflow`, a pure package a browser can import.

  `whoseMove`, `sortItems`, `layoutGHItems`, the filters, the row types and the GraphQL node → row mapping were spread across `gh-ink`'s 5,600-line `inbox.tsx` and `gh-cockpit`'s shared layer, entangled with Ink, `zx`, iTerm pane launching and a `mkdirSync` that ran on import. None of it was ever terminal-specific — only its address was.

  `@kud/gh` splits `fetchHealth` out of `health.ts` so the health derivation is importable without `execa`, and gains `./health` and `./inbox` subpath exports for consumers that must not pull the CLI path. The terminal surfaces re-export by name, so nothing on their public API moves.

  Purity is asserted against the built output rather than the source: in the workspace every forbidden dependency is installed, so an accidental import compiles, typechecks and only fails in a consumer's bundle.

  Note for consumers: `@kud/gh-workflow@0.1.0` was published against `@kud/gh@0.9.0`, which predates the `./health` subpath it imports, so it fails to resolve outside this workspace. `0.1.1` pins the version that actually exports it.

- Updated dependencies [b5512f9]
  - @kud/gh-workflow@0.2.0
  - @kud/gh@0.11.0

## 0.44.2

### Patch Changes

- 089678d: The list actually recedes behind an overlay now. It was already meant to — the backdrop set `dimColor` on every `Text` in the subtree — and the mechanism did not survive contact with a terminal. SGR 2 is a single binary attribute whose meaning the terminal decides, and on iTerm2 it barely moves a 24-bit foreground: dumping the escape codes for one row either side of the overlay gave the same `38;2;255;135;0` orange both times. The panel had a modal over a list that was still shouting, and there was no "more dim" available to apply.

  So the backdrop **replaces** the colour rather than attenuating it, and drops faint on the way out. Both together would be worse than either — a flat colour with SGR 2 still on hands the result back to whatever this terminal does with faint, which is the failure being fixed one layer along.

  Two planes, not one, because a single tone collapses the list to a mat and the point of a backdrop is that something structured is behind the panel. `dimColor` at the call site is reused as the plane selector rather than re-encoded: every element that had already declared itself furniture — prefixes, repo, age, author — says so again, one step further back. Not one call site changed, which is the same trick as the original shadow, one turn further.

  The health glyphs and the turn arrows lose their hues while an overlay is up, and that is `health-display.ts`'s contract being spent rather than broken: the glyph distinguishes the state and colour only ever reinforced it, every one of those glyphs passes a silhouette test, and nobody diagnoses a PR through the list behind a dialog they are operating. It returns with the next frame.

  Pills stop being drawn behind an overlay. `Pill` is `@kud/ink-ui`'s and renders that package's `Text`, so it cannot see the context and keeps its fill — harmless while the backdrop merely lost its bold, and the loudest cell on screen once everything around it flattens. A pill is an announcement and there is nobody to announce to. Its width is still charged, so no row reflows as the panel opens over it.

  `backdropStyle` is exported so the decision can be pinned without rendering: chalk emits colour only when the runner is a TTY, so a spec grepping a frame for escape codes would pass vacuously wherever the suite is piped.

## 0.44.1

### Patch Changes

- a634508: An overlay no longer takes the list down with it. Opening the actions menu on a cockpit with no rail showing truncated every row behind it to about a dozen columns, spilled the remains outside the frame, and put the panel hard against the left edge instead of the middle — all four overlays, one code path.

  The list column was sized `showRail ? listCols : undefined`, applying the rail ternary a second time after `listCols` had already answered it, and withholding the width in exactly the case where `listCols` is `COLS` and correct. With no width and an overlay up, the column's only in-flow child is the panel — the list sits in an absolutely-positioned backdrop and contributes nothing to its parent's intrinsic size — so the column measured itself against the panel. `width="100%"` on the backdrop then resolved to the panel's width rather than the list's, and `alignItems="center"` centred the panel inside a box that WAS the panel. Two symptoms, one missing number.

  The general shape is worth carrying out of here: an absolutely-positioned child pays nothing towards its parent's size, so a percentage width inside it measures whatever the in-flow siblings happen to be. A layout can look obviously right and still have no width to resolve against.

  `HelpModal` is why this survived three existing overlay tests. It is nearly as wide as the frame, so a column collapsed to the panel is close enough to a column sized to the list that both "rows still visible" and "opaque over rows" held. The two new tests press `m` instead: `ActionMenu` is the narrowest of the four, and it measures the row's own content extent rather than the line length, since the frame's border pads every line to the terminal's width whatever the row did.

- 8be6855: `@kud/ink-ui@0.22.0`, which takes the sliding underline off the tab bar. The rule lands under the active tab on the frame the tab changes, and the highlight lands with it — no travel, no lead-and-follow.

  It reaches the cockpit through this bump rather than through anything here, and it is worth a line because the tab bar is the one component drawn across the top of every screen: a half-tuned animation there is the first thing the eye goes to and the last thing that should be asking for attention. The slide was three releases of tuning that had not converged, so it was parked whole on `feat/tabs-underline-animation` upstream — step count, ease shape and the lead/follow split intact — to be finished rather than rewritten. Tab markers are untouched.

  All six packages move together, which is the invariant this repo now states outright: a second copy of the component library in one process is a module-level singleton configured in one instance and read from the other.

## 0.44.0

### Minor Changes

- 21cc38e: Rows say what KIND of thing they are, not only what state it is in. Health had eleven states, a glyph each and a legend on `?`; labels had nothing at all, so a `plan`-labelled issue and an ordinary one were indistinguishable in the list — on a cockpit whose whole worklist _is_ `plan`-labelled issues. The data was already being fetched and thrown away: `@kud/gh`'s inbox query has carried `labels(first: 10)` in `full` mode all along, under a comment reading "Nothing here renders labels."

  At most two per row, chosen against the host's new `labelPriority` — an ordered list where an entry ending in `*` matches by prefix, so `app:*` need not be enumerated — and by name after that. The cap is the design rather than a concession to width: a row showing every label has stopped being a row. `labelPriority` is empty in the library like every other default here, and that is load-bearing rather than tidy — `plan` and `app:*` are one reader's filing conventions, and a library that shipped them would be ranking a stranger's labels by a scheme they have never seen.

  Alphabetical was the obvious ordering and it is wrong on the exact case this exists for: on a repo where every issue carries `plan` plus `app:<name>`, `app:cockpit` sorts first and the label saying what KIND of thing the row is gets dropped. That is the ranking's whole job.

  The cell sits immediately after the title rather than out with the trailing furniture, because a label is read as part of the subject rather than scanned down a column. One tag glyph then the names, dim, verbatim casing, no per-label colour — GitHub's label hues are authored in a repo that knows nothing of this palette, and it would be the one place on the row where colour alone did the discriminating, which is the failure `health-display.ts` exists to prevent. There is no `+2` overflow marker: it would spend three columns to say something you cannot act on, on precisely the rows whose titles are already the most squeezed.

  It takes **two** rungs on the row's give-up ladder rather than one, degrading two labels → one → none, because the second label is the most speculative thing on the row and the first is what the row _is_. The repo still outlives both: on a nested row the repo is positional — it says the row is not where the header above it claims — so dropping it misattributes the row, where a dropped label is only less to go on.

  `GHItem` gains `labels`, and `CockpitItem` — which existed solely to widen `GHItem` with it — collapses to an alias.

## 0.43.3

### Patch Changes

- 0f9e7ae: Takes `@kud/ink-ui` 0.21.0: a tab lights when the underline arrives, not before.

  The rule leads and the text follows. Throughout the slide the tab you came from
  keeps its highlight, and the destination takes it at the moment the rule lands
  underneath — so exactly one thing is moving, which is the only way the eye can
  follow it.

## 0.43.2

### Patch Changes

- 608e7db: Takes `@kud/ink-ui` 0.20.2, which removes the last two jumps from the tab rule.

  The rule's length flickered a column wider and back on alternate frames as it
  travelled — its edges were rounded independently — and the tab label lit up the
  instant `active` changed, so for the length of the slide the destination was
  already bold while the rule was still crossing towards it. The highlight now
  travels with the rule.

## 0.43.1

### Patch Changes

- 154daf6: Takes `@kud/ink-ui` 0.20.1, where the tab underline slides rather than jumping.

  The rule travelled as of 0.20.0 but read as a jump followed by a bubble: its
  steps landed faster than the terminal repaints, so several coalesced, and it
  eased out only — which starts at full speed and put most of the distance in the
  first visible frame. It now eases in and out over twelve steps at 28ms, roughly
  one step per repaint.

## 0.43.0

### Minor Changes

- 07dd4f5: `merged` and `closed` get glyphs that mean something, and the tab rule slides.

  **The two arbitrary health glyphs are gone.** `»` for merged and `×` for closed
  were chosen to be distinguishable rather than to be read: `✓` and `✗` you never
  have to think about, `»` you did. They are now Nerd Font's git-merge and
  closed-pull-request icons. `×` had a second problem beyond being arbitrary — it
  is one stroke from `✗` (ci failing) two rows up in the same map, and the
  shape-distinctness this file turns on is a silhouette test, not a codepoint one.

  The cost, stated rather than discovered: a terminal without a Nerd Font draws a
  box where it used to draw a chevron. That trade was already made once here — the
  inbox hardcodes the comment glyph — and two states degrading to tofu is cheaper
  than ten states none of which say what they mean.

  A new spec pins every glyph to a single column. That cell sits in the aligned
  zone left of the title and every key on screen lines up off it, so a two-column
  glyph shifts only the rows carrying one — the exact failure a fixed cell exists
  to prevent, and no longer hypothetical now that glyphs are chosen for meaning
  rather than for width.

  **Requires `@kud/ink-ui` 0.20.0**, which brings the sliding tab rule: the active
  tab's underline travels between tabs rather than blinking from one to the next,
  stretching as it goes when the destination is wider.

## 0.42.1

### Patch Changes

- c426058: Row markers are lower case: `merged`, `gone`.

  The capitals were doing a job back when these were bare coloured words competing
  with a line of dim metadata for attention. A fill does that job now, and once it
  does, shouting on top of it is just shouting. `epic` and `merged` sitting on the
  same row in the same register is the point — they are the same KIND of thing, a
  word about the row rather than another of its attributes.

  One cost, worth naming because it caught two specs: lower case gives up the
  uniqueness the capitals had. `merged` and `gone` are ordinary words that turn up
  in titles — the merge spec's own fixture is called "the pull request being
  merged" — so an assertion on the bare word now matches prose. Anything checking
  for a marker matches the pill, caps included, rather than the word.

## 0.42.0

### Minor Changes

- cbcbd71: The refresh marker moves to the tab bar and the header, and stops strobing.

  Three things were wrong with announcing a refresh on the rows themselves.

  **It moved the row.** The trailing word sat inside the title's width budget, so a
  row that gained one paid for it by shedding its repo name or squeezing its
  summary — reflowing at the exact moment you were reading it. The glyph column
  solved this years ago by reserving a cell whether or not it is occupied; the word
  never got the same treatment. It is gone from both row kinds now. What stays is
  free: the glyph in its reserved cell, bold for a row arriving, dim and struck
  through for one leaving — which is also the pair that distinguishes the two
  without reading a word.

  **It reported news you could not see.** A marker on a row inside a tab you are
  not looking at is invisible by construction, and that is the case the hold exists
  for. The tab marker is now animated, pulsing through the same ramp the rows
  dissolve along, so the bar says where. The cell is two columns on EVERY tab,
  always — it used to collapse when the board was quiet, sliding the whole bar
  sideways twice per refresh, and a bar that shifts is one you have to re-find.

  **It said it too fast.** The transit frames shared the merge sparkle's 150ms.
  That rate is right for a 2.5-second celebration of something you just did and
  wrong for a 7-second notice about something that happened elsewhere: six blinks a
  second beside text you are trying to read is an interruption, not a marker.
  Transit frames now advance a third as often, off the same counter, so the two
  animations still cannot drift.

  The wording — `1 new · 1 gone · 1 moved` — lives in the header for the length of
  the hold, in the same words the pending indicator used a keypress earlier. That
  segment is the one place on screen where a changing width costs nothing: a dashed
  filler absorbs the difference and nothing is aligned to its right.

  `GONE` and `MERGED` still appear on the row itself, and the distinction is who
  caused it. Those follow a key you pressed a second ago, on a row you are looking
  at and which is leaving anyway, so the acknowledgement is the whole point and its
  reflow is both expected and brief.

  `tabLabel` is deprecated in favour of `tabMarker` plus `Tabs`' own `marker` field.
  Requires `@kud/ink-ui` 0.19.0.

## 0.41.0

### Minor Changes

- 9caaa21: A row's refresh marker is a pill, not more trailing text.

  `NEW`, `GONE`, `UPDATED`, `MOVED` and `MERGED` are drawn through
  `@kud/ink-ui`'s `Pill` in their existing colours, on both the ticket row and the
  PR row. Nothing about the vocabulary changes: they are still words rather than
  hues, because a marker that lives only in the colour is a marker a colourblind
  reader does not have, and `NO_COLOR` degrades the pill to `[GONE]` rather than
  to nothing.

  What changes is the shape, and the shape was the bug. These markers sit at the
  end of the row, immediately after the dim age, author and repo cells — so as
  plain coloured text they read as one more column of trailing metadata. That is
  the opposite of what they are: every other cell on the row is state you may
  skip, while these are the one thing on screen reporting work that happened in
  another window, and `TRANSIT_HOLD_MS` exists precisely so they survive being
  NOTICED rather than merely seen. A fill is what makes them read as an
  announcement about the row instead of another of its attributes.

  Both width budgets charge for the caps — `pillWidth` on the ticket row, an
  explicit term on the PR row. Pricing a pill by its label alone overflows by
  exactly the two caps, and the frame is sized to fill the terminal, so one
  column too many scrolls the whole panel rather than clipping the row. The PR
  row charges for both its pills even though only one is ever non-empty (a merged
  row never also says `GONE`), because a budget that leans on that invariant is
  right only for as long as the invariant is.

  Requires `@kud/ink-ui` 0.18.0, whose `Pill` takes an explicit fill and inks
  itself legibly against it.

### Patch Changes

- 9caaa21: A row too wide for its container no longer folds the whole frame.

  The title budget floored at 20 columns. That is fine while the frame is wide and
  fatal the moment something takes forty of them: a PR row carrying a long repo
  name and two ages has nothing left, takes the floor anyway, and overflows by
  exactly the difference.

  Ink's answer to an overflowing row is not to clip it — it is to compress every
  flexible child in that row. The key, the number and the title all shrink
  together and wrap into a column of fragments, so the list stops looking like a
  list and anything standing beside it is pushed off the screen. One row too wide
  takes the entire layout with it.

  The row now gives up its trailing context in order — author, then threads, then
  repo, then age — before the title is squeezed, and the title floors at 1 rather
  than at a legible minimum, because a floor above what is left is by definition
  an overflow. A one-character title is a bad row; a row that folds the frame is a
  bad screen. The two announcements are absent from that order on purpose: MERGED
  and the transit labels are the news the row exists to carry that moment, and a
  row that dropped its own headline to keep a repo name would have the priority
  exactly backwards.

  Found on a real board rather than in the suite. The specs that existed narrowed
  the frame by mounting a smaller terminal, which cannot work: `COLS` is sampled
  from the real terminal when the module loads, so the rows measured themselves
  against whatever window was running the tests and the assertions passed
  everywhere. The new spec narrows the rows the only way a test can — by opening
  the rail.

## 0.40.0

### Minor Changes

- 1eccd9f: A rail row can say how far through its initiative is.

  `SidebarRow` gains `done` and `total`, drawn as `4/9` before the live count —
  progress first, because it is the question a roadmap is read to answer, and
  `live` second because it qualifies it. An initiative sitting at `4/9 · 0 live` is
  the one you most want to notice, which is why a counted zero is printed rather
  than folded away.

  Both or neither: `counts()` draws the fraction only when it has both halves,
  because a numerator with no denominator is not progress, it is a number. Either
  figure may be absent independently — `live` is what the surface already drew,
  while progress generally means asking the source a second time, and a host that
  could not ask says nothing rather than claiming zero.

  `counts(row)` is exported for hosts laying out their own rail.

## 0.39.0

### Minor Changes

- 3d39e01: The rail opens by default, is wider, has a rule of its own, and you can walk into it.

  **Open by default.** A rail you have to remember to ask for is a rail you never
  consult, and the roadmap is the half of the picture the tabs cannot show at all —
  it earns its columns by being there. `i` still closes it for the stretches where
  the list wants the whole width.

  **Forty columns, not thirty**, and a single left rule separating it from the list.
  A rule rather than a full box: the other three edges already have the frame's
  border a column or two away, and a second rectangle inside the first reads as a
  nested panel — something you could focus and act on. The rule is the whole claim,
  that what is left of it is the list and what is right of it is not. It matches the
  frame's own border rather than picking a second grey.

  **It is now a focus region.** Tab crosses into the rail and back — the one key in
  this UI that means "somewhere else on this screen", where ←→ already mean another
  tab and ↑↓ another row. While it holds focus the arrows move its cursor, `↵` opens
  the row's new optional `url`, and esc hands the arrows back. The footer swaps to
  the rail's own keymap, because advertising `m actions` beside a cursor that cannot
  reach a row names a key that does nothing where you are standing.

  Two marks in two fixed cells, never one cell doing both jobs: `❯` is where you
  are, `←` is what wants you, and a row can easily be both. Focus itself is stated
  in a word — `● focus` — for the same reason every other state here is: a marker
  living only in a hue is a marker a colourblind reader does not have.

  A rail longer than its height scrolls to follow the cursor rather than clamping at
  the last visible row. Clamping would have made the rows counted in `+N more`
  visible and unreachable in the same breath.

  `SidePanel` still owns no keyboard and calls no `useInput`. It DRAWS a cursor;
  where that cursor is, and whether the arrows point at this rail at all, stay the
  host's state — which is what lets a screen with two regions have exactly one lit.

## 0.38.1

### Patch Changes

- 5c5ac59: A rail too short for its roadmap now says how many it could not draw.

  `SidePanel` is fixed to the list's height, and Ink's answer to more rows than
  height is to cut them without a word. That is the one failure this component
  must not have: a roadmap quietly missing its last three initiatives looks exactly
  like a roadmap that has none, and an initiative being invisible is the whole
  reason the rail exists.

  It now keeps one row back whenever anything is left over, and spends that line on
  `+N more`. `railCapacity(height, rows)` is exported for a host that needs to
  price the rail before rendering it.

## 0.38.0

### Minor Changes

- 9a8b4f4: An optional rail for containers of work, beside the list.

  A tab files a row by the stage it is in. A container has no stage of its own — an
  epic moves only because its children did — so it has never had anywhere honest to
  be drawn, and hosts have been squeezing it into the list anyway.

  `App`'s fetcher may now return a `sidebar: { title, rows }`, rendered as a rail on
  the right by `SidePanel`. Each row is a key, a label, an optional count of what is
  live under it, and whether something under it wants you — marked with the same
  arrow, in the same orange, that a PR row uses for the same question. Deliberately
  not a `TaskRow`: the two want opposite fields, and sharing a shape would have
  meant carrying a `status` neither side agrees on.

  It costs nothing unless asked for. No `sidebar` in the fetch result and there is
  no rail, no `i` key, no footer hint and no columns spent — a key that visibly does
  nothing reads as a broken feature rather than as a surface without one. Where
  there is a rail, `i` toggles it and the hint names what it shows rather than the
  furniture.

  The rail's width comes out of the LIST, not the frame. `ItemRow` takes a `cols`
  prop, defaulted to the frame width, and the list hands down the frame minus
  `SIDEBAR_COLS` while the rail is open. A row cannot see the rail, so a budget that
  did not know about it would overflow by the rail's whole width — and the frame is
  sized to fill the terminal, so that scrolls the panel rather than clipping a row.

  The rail applies straight from each fetch rather than waiting behind `r`. The
  manual-apply gate exists so the list cannot reshuffle under you mid-read; the rail
  holds no cursor and nothing is being read down it, so holding it back would only
  leave a stale panel standing beside fresh rows.

## 0.37.0

### Minor Changes

- 734b44b: A task row can carry a category as a filled pill.

  `TaskRow` gains `pill` and `pillVariant`, drawn through `@kud/ink-ui`'s new
  `Pill` after the summary. It is for a category the row BELONGS to — `epic`,
  `blocked`, `spike` — where the word itself is the information and should read as
  one object rather than as more prose at the end of a sentence.

  Deliberately not a second spelling of `note`, which cockpit's epic marker had
  been borrowing. The two want opposite weights: `note` is a reference the reader
  follows — a parent ticket key, a source — and filling a breadcrumb gives it a
  weight it has not earned. A row can carry both, and a story hanging under
  someone else's epic does: its parent's key as the dim note, and its own
  category as the pill.

  The title's width budget charges for the pill including its two caps, via
  `pillWidth`. Pricing a pill by its label alone overflows the row by exactly the
  caps, and the frame is sized to fill the terminal, so one column too many
  scrolls the whole panel rather than clipping the row — the same trap the indent
  term taught this budget one release ago.

  Requires `@kud/ink-ui` 0.17.0.

## 0.36.0

### Minor Changes

- bbd0093: A row that moves between tabs now says so, at both ends.

  The refresh diff asked one question of every row — is it anywhere on the board?
  — so a row that moved from one tab to another was present in both snapshots and
  earned no mark at all. It simply vanished from the tab you were reading, with
  the header reporting nothing to apply.

  The cockpit epic is where this cost the most. An epic's own summary and status
  never change: it moves BECAUSE its children did, so a board-wide diff had
  nothing to notice about it. Watching an epic and its stories disappear mid-read,
  with no marker and no count, was indistinguishable from the cockpit losing them.

  Marks are now keyed per row _per section_, and `Transient` gains `moved-in` and
  `moved-out` alongside `in`, `out` and `changed`. A move dissolves the row where
  it was and coalesces it where it landed, wearing `MOVED` at both ends — never
  `GONE`, which is a claim about the board and would be a lie about a ticket still
  open one tab over. The counts stay per row, so one move is one headline however
  many tabs it touched, and an epic drawn in two tabs at once — which cockpit does
  deliberately — now gets an answer per instance instead of one shared mark.

  `transientOf` takes the section id as a third argument; a row drawn in two tabs
  has two answers and there is no sensible default.

## 0.35.0

### Minor Changes

- a172214: A row can say it is context rather than work, and the counts believe it.

  Rows gained `role?: "container"` — a row that exists to carry context rather
  than to be done. `topLevelCount`, which feeds both the tab badge and the
  whole-board total, now skips those rows.

  Since 0.34.0 a tree can be three levels deep, so a host can draw a grouping row
  over the rows beneath it. Such a row is a real entity — selectable, openable,
  worth seeing — but it is not itself a unit of work, and counting it as one
  inflates every total it appears in. Four rows under one container is four items,
  not five.

  It is `role`, not `uncounted`: a host knows what a row _is_ and should not have
  to know what a badge does with that, and a field named after one consumer starts
  lying the moment a second one reads it. It is a union of one rather than a
  boolean, because `indent` was a boolean that turned out to need a scalar, and
  widening it cost a deprecation still sitting in this file — adding a second role
  later is additive, turning a boolean into a union is not.

  And it is deliberately not spelled as a depth. A container is a genuine
  top-level row with genuine children; pushing it a level down to drop it from a
  count would mean lying about the tree to fix a number, and every site that draws
  indentation reads that lie as truth.

  A collapsed `+N more` row at the top level also stops counting. `topLevelCount`
  excluded only the two header kinds while the search, repo and origin filters all
  excluded the show-more/show-less affordances as well, so one affordance was
  counted as an item everywhere a badge appeared.

  Hosts that set nothing are unaffected — absent means the row is a unit of work,
  which is what every row was before.

## 0.34.0

### Minor Changes

- 73ae70c: Rows carry a real depth, so a tree can be three levels deep.

  Every row type declared `indent: boolean`, which can only say "top level" or
  "under something". Three levels of nesting could not be expressed at all, so a
  grouping row and the row beneath it landed in different groups and read as
  unrelated.

  Rows now carry `depth?: number`. `indent` is still a legal way to spell
  `depth: 1` and every existing producer keeps working untouched, but it is read
  in exactly one place — the new `depthOf` helper — rather than at the twenty-odd
  sites that used to read it directly. That part matters more than the new field:
  a site still reading the boolean would price a `depth: 2` row as top level,
  which is a worse bug than the one being fixed, so the redundancy is survivable
  only because it has a single reader. `indent` is deprecated and goes at the next
  major.

  Three behaviours had to be chosen rather than ported.

  `C` over a tree used to copy from the nearest top-level row, on the rule that it
  should hand over the same tree wherever the cursor sat inside it. That rule was
  a consequence of there being two levels, not a principle: with three there are
  two candidate roots and the question has two honest answers. Rooting at the top
  level regardless would copy rows from branches that were never on screen
  together. The walk now stops at the first row that is a task, or at depth 0,
  whichever comes first. On two-level data both terms coincide with the old rule,
  which is why every test written before this still passes unchanged.

  The blank line between trees stays binary, and only a top-level row can open
  one — otherwise the naive reading puts air inside a tree rather than between
  two, and a non-binary gap would mean the window budget prices a non-binary
  cost, which is where a previous overflow came from.

  A row's glyph run is now computed from its ancestors rather than from a single
  "am I last" boolean. Past two levels the stem has to keep running down the left
  of a subtree that is not the final one, and a collapsed `+N more` row under a
  non-last sibling used to draw a bare corner — losing its ancestor column while
  every visible row above it kept theirs.

## 0.33.0

### Minor Changes

- 84bfccd: The repo fence is a row you can stand on.

  It was scenery: `moveCursor` stepped over it, `firstSelectable` started past it,
  and every key arm returned early on it. So the one thing on screen that names a
  whole repo was the one thing you could not act on — opening the checkout meant
  finding a PR in that repo first and pressing `j` from there, and there was no way
  at all to take every URL under a fence in one go.

  Now ↑/↓ stop on it, and it answers the same letters a row does, one level up:
  `↵` (and `d`, and `j`) opens the local checkout in a new iTerm tab, `o` opens the
  repo on GitHub, `c` copies its URL, and `C`/`O` take every URL in the group
  beneath it — the run of rows down to the next header, which in a recency-sorted
  tab is the group you were looking at rather than a union assembled from three
  places on screen you cannot see at once. Collapsed rows count: a `show-more` is
  not a gap in the group, it is the rest of it.

  Three things this is careful about.

  The fence is a stop in **both** directions, unconditionally. Skipping it going
  down and landing on it going up would make ↓ then ↑ end somewhere other than
  where it started, and an arrow pair that is not its own inverse reads as the list
  drifting rather than as a shortcut.

  A `subgroup-header` is still stepped over. The two look alike and are not — a
  band label names an arrangement of rows and has nothing behind it to open, so
  landing there would be a keystroke spent on a row whose every key is inert.

  Unselected, the fence draws exactly what it always drew, to the byte. Selected,
  it takes the cursor into the two spaces it already reserved — the same cell every
  item row draws its `❯` in, so nothing shifts — then undims and bolds its repo
  name. The chevron alone was not enough: every other row puts full-brightness
  content beside the cursor, so a dim fence with a bright gutter reads as a stray
  glyph in a margin, and dim is this list's own "you may skip this". Luminance and
  weight, never hue.

  Two consequences elsewhere. `ExtensionTarget.item` has always been documented as
  absent on a header row, which was true for free while no header could be
  selected and now has to be stated — no extension body expects a `repo-header`.
  And the footer strip is context-sensitive, because on a fence the fixed one was
  wrong: it offered `m`, which opens nothing there, over the two keys that do.

## 0.32.2

### Patch Changes

- 7db3723: `PIN_MARK` is actually exported now.

  0.32.1's changeset said it was, and it wasn't. It was exported from the inbox
  module — enough for the invariant test's relative import, which is why nothing
  caught it — but never added to the barrel, so it never reached the package's
  public surface. The claim was true of the source and false of the package.

  Consequence was small and real: a host wanting to render its own legend, or to
  assert the same glyph invariant against its own marks, had no way to reach the
  constant and would have hardcoded `"+"` instead — which is the duplication the
  export existed to prevent.

## 0.32.1

### Patch Changes

- ea0cf29: The pin mark is `+`, not `!` — `!` was already `conflict`.

  `health-display.ts` keeps one glyph per state and says why in its own comment:
  the glyph is what distinguishes states, because colour cannot be relied on. The
  pin mark landed in 0.32.0 as `!` in accent orange, which is exactly `conflict` —
  in the same orange, one cell to the left. A PR that was both conflicted and
  pinned rendered `! !`, twice, identically, with nothing to tell the two apart.

  Caught by running the cockpit rather than by reading the diff: the row that
  exposed it was `gnachman/iTerm2#731`, wearing a health `!` beside a turn `→`,
  which made it obvious what a pinned row would have looked like.

  The invariant was right and its scope was too narrow. Uniqueness inside the
  health map does not help when the neighbouring column can draw the same glyph,
  so `PIN_MARK` is exported and `health-display.test.ts` now asserts it against
  every health glyph. That is the test that would have caught this.

## 0.32.0

### Minor Changes

- 2abcca7: `GHItem.pinned` — a turn the viewer claims by hand, outranking every inference.

  The bands read health, tab, standing and who spoke last, and between them they
  are right nearly always. The gap is not accuracy, it is reach: a row can be
  genuinely yours while every signal available says otherwise — nothing red, no
  unresolved thread, nobody waiting on a word — and that knowledge lives with the
  viewer, where no query can go and get it. There was nowhere to put it.

  So `whoseMove` takes a fifth argument and `layoutGHItems` reads it off the item.
  Set, the row is yours; unset or false, everything is decided exactly as before,
  which is what keeps every existing caller unchanged.

  It is a **pin**, not a correction — it applies whether or not the row was
  already yours, so it does not evaporate the moment something else claims the
  turn, and it has no opposite. There is deliberately no way to pin a row away:
  "not mine" is what the bands already conclude unaided, and a control for it
  would only be a way to hide work from the one person who can still act on it.

  The other direction is real but belongs elsewhere. "No reply is owed for this
  particular comment" is a fact about one event with its own expiry — a newer
  comment has to undo it — so it is read where the events are read, and a host
  expresses it by handing back a `lastActor` that no longer claims a turn. That
  needs nothing from this package.

  A pinned row gets its own mark in the turn cell: `!` in the same orange the
  incoming arrow uses. The arrows report who SPOKE last, and a pin is not a turn
  in the conversation — left to them it would sit under Your move wearing a grey
  `→` saying the opposite. Single-width ASCII because that cell is in the aligned
  zone, where a codepoint that renders double-width in some fonts would shift only
  the rows carrying one; mark and colour each say it independently, so neither is
  load-bearing alone. The explain panel spells it out ahead of everything else,
  including the untouched-PR case, where a pin is the most informative thing there
  is to report.

### Patch Changes

- Updated dependencies [2abcca7]
  - @kud/gh@0.9.0

## 0.31.0

### Minor Changes

- dc24239: A row you close now says goodbye before it goes.

  Closing an issue or a PR removed the row on the keypress. The flash said
  `✓ Closed #412` about something that was already off screen, so the one thing
  that could have confirmed which row went — the row itself — was gone before the
  sentence naming it arrived. Merging had exactly this fixed a while back and
  closing never did, which left the two endings of a piece of work behaving
  oppositely: one lingered and sparkled, the other vanished mid-blink.

  A dismissed row now holds for `LEAVING_HOLD_MS` (2.5s) wearing the same GONE the
  refresh puts on a row that left between two fetches — dissolving in the health
  cell, dimmed and struck through — then drops. Same vocabulary rather than a
  third one, because the row is saying the same thing either way: it is leaving.
  Who caused it is the flash's business.

  Shorter than the other two holds, and deliberately. The merge sparkle
  celebrates; the refresh mark has to survive being _noticed_, since it reports
  work done in another window. This one only has to be seen — you pressed the key
  a second ago and are looking at the row it names.

  It reaches every optimistic removal, not just Close: `x` on a review request,
  Close PR + delete branch, and a row-scoped extension calling `target.onRemove`
  (a mute list, a snooze) all get the farewell. The hold belongs to `App`, because
  the row has to keep being rendered for the length of it and the sections it is
  rendered from are App's — `BrowseScreen` hands the dismissal up through a new
  `onLeave` and reads back `leavingUrls`, mirroring how `mergedUrls` already
  worked.

  One rough edge is inherited from the merge path rather than introduced: a close
  GitHub then refuses still drops the row when the hold expires and lets the
  failure's own refresh put it back, so that bounce is 2.5s longer than it was.
  That path already says `restoring #412` out loud, and cancelling the hold
  properly would mean threading a cancellation seam through every caller of an
  action that essentially never fails.

## 0.30.0

### Minor Changes

- b21b0d3: A cancelled check is no longer a failing one.

  `isFailCheck` counted `CANCELLED` alongside `FAILURE`, `TIMED_OUT` and
  `ACTION_REQUIRED`, which is a claim the token cannot support. Those three are
  verdicts — something was examined and found wanting. `CANCELLED` is the absence
  of a verdict: the run was killed, and nothing was learnt about the code either
  way. The two readings only agree on "not green", and the whose-move bands need
  the other distinction.

  gnachman/iTerm2#731 is what made it visible. Its `xcode-tests` job waited six
  hours for a macOS runner on a repo nobody here owns and was killed by Actions;
  `python-api-tests` passed. That banded under **Your move** with a red glyph
  against a PR where nothing was wrong and nothing could be done — the exact
  over-claiming the bands exist to prevent.

  `CANCELLED` and `STALE` now answer to a new `isInconclusiveCheck`, and a PR
  whose only unfinished check is one of them reads as `waiting` rather than
  `ci-fail`. No new health token: a "stale" one would band identically to
  `waiting` from all three standings, and a token that flips no outcome is a
  label. The panel is where labels belong, so it grows a fourth glyph and counts
  cancelled runs in their own column, and `checksSentence` stops dropping them
  from the total.

  `STARTUP_FAILURE` was in no set at all — the same bug pointing the other way, a
  workflow file too broken to start reading as neither failing nor pending nor
  passing. It is a verdict on the code and joins the failures.

  `r` in the health panel still finds a cancelled run. That is deliberate rather
  than incidental: it looked up its target through `isFailCheck`, so moving
  `CANCELLED` out without a second home for it would have removed the one action
  that fixes a starved job along with the false alarm.

### Patch Changes

- bed906b: The transit hold now runs on a clock, not on your attention.

  A tab's markers only counted down while you stood on that tab. Arriving to read
  the news and moving on froze the hold where it was, so the markers were still
  there next time you came back — and the way to clear them was to sit on the tab
  doing nothing for seven seconds. That is the reader serving the animation.

  Arriving is the event the hold exists for. So the clock starts the moment a tab
  holding marks is first opened, and keeps running wherever you go afterwards:
  another tab, a drill view, or away from the terminal entirely. A hold that
  expires while you are elsewhere is spent when you get back rather than waiting
  to be watched.

  The half that made the per-tab hold worth having is untouched. A tab nobody has
  opened has no clock at all, so news in a tab you have not visited keeps its
  markers for as long as it takes you to come and collect them.

- Updated dependencies [b21b0d3]
  - @kud/gh@0.8.0

## 0.29.1

### Patch Changes

- 66f4202: `C` and `O` now reach the children a collapsed row is holding.

  `treeUrls` walks the rows drawn under the cursor, and a `show-more` row was
  skipped whole — correctly, in that it carries no URL of its own, but the rows it
  hides were skipped with it. A tree tall enough to collapse therefore yielded
  only the children still on screen.

  That made what `C` copies depend on how many children happened to fit, and the
  screen gives you no way to notice: past the limit the remaining URLs simply stop
  arriving in the clipboard, with nothing anywhere to say so. The walk now
  descends into `hidden`; the `show-more` row itself still contributes nothing, so
  no blank line reaches the clipboard.

## 0.29.0

### Minor Changes

- 6da6332: Row-scoped inbox extensions can now act on the list, not just read it.

  `ExtensionTarget` gains two optional fields: `onRemove(item)` drops the row from
  the view immediately, and `showFlash(msg)` writes to the same status line the
  built-in verbs use.

  Previously an extension was handed the row and the login and nothing to act
  with, so a host that hides rows by its own rule — a mute list, a snooze — had to
  write its state, exit, and leave the row on screen until the next refetch was
  applied. On screen that is indistinguishable from the keypress having done
  nothing. The built-in verbs never had this problem: `x` drops the row before the
  network call it started has answered.

  Both fields are optional, so an existing extension is unaffected.

## 0.28.0

### Minor Changes

- 9838fef: Shift+O opens the whole tree in the browser — the ticket and every PR hanging off it, the same rows Shift+C copies. `o` still opens the row you are on.

## 0.27.0

### Minor Changes

- e4c3104: Shift+C copies the whole tree — the ticket and every PR hanging off it, one URL per line, from wherever inside it the cursor is standing. `c` still copies the row you are on.

## 0.26.5

### Patch Changes

- 27ee390: Only put a blank line above a ticket row when a tree actually starts or ends there.

  `gapsAbove` treated every `task` row as the head of a group, so a tab whose tickets have no PRs got double-spaced for nothing. On the Off Board tab that is ten ticket rows drawn over nineteen lines, which makes the tab look shorter than it is and pushes real rows behind `↓ N more`.

  The gap now asks whether the row above or below is a child. A ticket with PRs beneath it still gets air, and so does the ticket immediately after one — a boundary belongs to both groups. A run of bare tickets renders as the plain list it is. A collapsed tree counts as a tree, so hiding PRs behind `show-more` does not also drop the spacing.

  `isChildRow` moved up beside `gapsAbove`, its only non-trivial reader; it had been sitting 1,100 lines further down and the new dependency held only by module-evaluation order.

- f7f2386: Correct the inbox cost figures quoted throughout the cache and budget comments.

  They said **111 points / 25,550 nodes**, which stopped being true when the own-PR search was capped at 30. The measured figures are **73 points / ~16,870 nodes**. Nothing reads these numbers, but they are the sort quoted back later, and a cache doc that overstates what a fetch costs argues for a longer TTL than the evidence supports.

  The `MY_PRS_LIMIT` note still cites 111 and 25,550 — deliberately, in the past tense, since it is explaining why the cap dropped from 100. `budget.test.ts` keeps `cost: 111` as a fixture: it is a chosen constant the arithmetic hangs off, not a claim about the real query.

  Also updates the TTL note, which blamed the 502s on missing the cache. The cause was asking all eight sources in one request, and `buildInboxQueries` now covers that.

- Updated dependencies [f7f2386]
  - @kud/gh@0.7.1

## 0.26.4

### Patch Changes

- Updated dependencies [230f4f0]
  - @kud/gh@0.7.0

## 0.26.3

### Patch Changes

- c040209: Never gate the first fetch on the budget, and fill the frame while it runs

  **The gate could strand a cold launch.** The startup fetch is not manual, so a
  low budget made it decline itself — leaving the app on "loading" with no rows, no
  error and no way forward, because the pause notice renders in BrowseScreen and
  that is not mounted in the loading phase. A budget is a reason to stop refreshing
  something you can already see; never a reason to show you nothing at all. Only a
  refresh of an already-painted list is gated now.

  **The loading frame was sized with the wrong chrome.** It reused the browse
  view's `rows - 10`, which reserves rows for a tab strip, a filter line and a
  footer that do not exist there — so the frame stopped short and left the terminal
  visibly unfilled, reading as "not fullscreen" even under `alternateScreen: true`.
  It counts its own chrome now, and errs a row short rather than a row long: Ink
  clips overflow from the top, so guessing high eats the header.

## 0.26.2

### Patch Changes

- 03960d1: The loading frame fills the terminal

  It hugged a single line and then snapped open when the fetch landed, which reads
  as a redraw glitch rather than as data arriving. It now takes the same height
  budget the browse screen gives its list, so the frame is the right size from the
  first paint.

  On a cold launch this is the only thing on screen, so it is also the first
  impression the cockpit makes.

## 0.26.1

### Patch Changes

- 8ad4867: The last-word rule applies to your own PRs only

  Shipped one release ago reading `lastActor` from every position, which destroyed
  the distinction the whose-move table is built on: the mechanical blockers —
  `ci-fail`, `conflict`, `changes-req` — are yours on your PR and theirs on theirs.
  Read unconditionally, a colleague's failing build became your move the moment
  they commented on their own work. Eleven rows of other people's PRs turned up
  under Your move, which is the noise the bands exist to prevent.

  It now applies on `authored` only. The other two positions never needed it: a
  review actually wanted from you is `waiting`/`pending`, and a conversation you
  are in is `threads` — both already listed. What is deliberately not claimed is a
  plain reply on a PR you reviewed once: real, but indistinguishable from the
  author saying "rebased" to nobody in particular.

## 0.26.0

### Minor Changes

- d06a81b: The inbox knows its own API budget, and stops spending yours

  GitHub answers `rateLimit { cost remaining resetAt }` **inside** the query
  response, for free. The cockpit asked for it on every fetch and threw it away —
  so it could exhaust a 5,000-point budget without ever mentioning it, and the
  first sign was an action failing.

  The fetcher may now return that as `budget`. Given it:

  - **Automatic refreshes decline themselves** when fewer than two fetches remain.
    Launch-with-stale-cache and mutation-signal refreshes are the ones spending on
    your behalf; `r` is never gated, because a budget is a reason to stop spending
    it unasked, never a reason to refuse what you asked for. The pause is stated on
    screen — silence is indistinguishable from an inbox with nothing new.
  - **The header warns** below eight fetches, red at zero. Silent above that: a
    counter on a healthy account is noise in a header already carrying four things.
  - Priced in whole **fetches**, not points. "1,847 points" needs dividing before
    it means anything; "16 fetches left" is already the answer.

  Cached to disk (cache version 3), because the budget is shared by every instance
  and every other tool on the account — so the useful reading is the most recent
  from anywhere, and a cockpit launching cold needs it _before_ its first fetch,
  the one moment it has no response to read it from.

  Never from `GET /rate_limit`. That endpoint is served from replicas that do not
  share state: on 2026-08-27 it reported `used: 0, remaining: 5000` while GraphQL
  refused every call, and returned `used` values that _decreased_ between two reads
  one second apart.

### Patch Changes

- Updated dependencies [aa9ae55]
  - @kud/gh@0.6.0

## 0.25.0

### Minor Changes

- e0c7f1a: One signal, one fetch — however many cockpits are open

  A mutation signal wakes every running cockpit, and each paid the full query for
  the same answer. Three open cockpits turned one closed issue into three fetches,
  at 111 GraphQL points each: about fifteen signals an hour and a 5,000-point
  budget is gone.

  The cache is already shared on disk and keyed per scope, so a sibling that has
  refetched since the signal holds exactly what we would pay for. The watch path
  now adopts that instead of refetching — strictly _after_ the signal, since an
  entry written before it is stale by definition.

  Two details make it work rather than merely look right. A new `watchJitterMs`
  staggers the woken instances, or they would all check in the same millisecond,
  all miss, and all fetch — the very behaviour this replaces. A lost race degrades
  to the old behaviour, never worse. And an adopted result goes through the same
  path as a fetched one, so it still passes the manual-apply gate rather than
  reshuffling the list under you.

  `watchJitterMs` defaults to **0**: a package that adds randomness to its own
  timing makes every host's tests flaky, and how many instances you run is a thing
  only you know. Set it to comfortably more than one round trip if you keep
  several cockpits open.

  No daemon, no socket, no process to own: the file is the broker, as it already
  was for the signal itself.

### Patch Changes

- 189b758: Action failures say what went wrong, and cost less to attempt

  `✗ Unsubscribe failed` is not a message, it is a shrug — and the first time it
  mattered the reason was a spent GraphQL quota, recoverable and twenty minutes
  away, which the flash had thrown on the floor. Every action failure now names
  the cause and keeps gh's raw line on the end, so an unmapped one stays
  diagnosable. The fetch path learned this when `gh: HTTP 502` was landing under
  the frame; the actions never did.

  Unsubscribe also resolves the node id over REST rather than `gh pr view --json`,
  which is GraphQL. It was spending the scarcer of the two budgets twice for one
  action — and on the day it first failed, GraphQL was at zero while REST still
  had 4,996 of 5,000.

## 0.24.0

### Minor Changes

- 90abb23: Somebody else's last word puts the row on your side

  A PR where the other party commented last sat under **Their move** while its own
  turn arrow drew `←` and the explain panel read "X spoke last, your reply is
  owed". Two signals on one row pointing opposite ways: the arrow read
  `lastActor`, the band never did.

  Someone else having the last word now outranks every review state. It is the
  plainest claim on you there is — a question, an objection, a "can you rebase" —
  and none of it registers as a health, because a bare comment approves nothing,
  fails nothing and opens no thread.

  One direction only: you having spoken last does not hand the row over, since red
  CI on your own PR is yours whether or not you commented after it.

  `layoutGHItems` takes an optional `login` to read this. Omit it and the bands
  fall back to health and standing alone, exactly as before.

## 0.23.3

### Patch Changes

- 4295ada: A blank line between ticket groups, and one rule that draws it

  Ticket groups ran straight into each other: the last PR of one and the ticket
  line of the next sat on adjacent rows, so several small trees read as one long
  list — the grouping was in the glyphs and nowhere in the spacing. A ticket row
  now takes a blank line above it. PR rows still take none, or the tree under a
  ticket would be pulled apart by the very spacing meant to separate it from the
  next.

  Also fixes a latent overflow. The gap rule existed twice — the renderer drew it,
  `fitCount` priced it — and they already disagreed: `fitCount` charged two lines
  for headers only, while the renderer also gapped a task following a header. Any
  tab with that shape drew one line more than the window had bought, and the frame
  is sized to fill the terminal exactly, so it scrolled rather than clipped. Both
  now call `gapsAbove`.

- 48d06d8: Show a repeated ticket in full again

  A ticket heading two bands rendered its second appearance dimmed and key-only.
  Reverted: the duplication was never the confusing part, and cutting the summary
  made the second band harder to read than the repetition ever was.

  The split itself stands — a ticket with one PR needing you and another in review
  belongs in both, because the band reads each PR rather than the ticket.

## 0.23.2

### Patch Changes

- 352a7e9: Put the branch trunk above the stem it opens

  The `┬` on a parent row sat after the transit cell, two columns right of the
  `├─` / `└─` its children draw immediately after their own cursor cell. So it
  hung beside the row rather than above the branch, and read as a stray character
  before the title.

## 0.23.1

### Patch Changes

- fd2a3ca: A ticket shown twice reads as one ticket

  A ticket with one PR needing you and another in review lands in both bands. That
  is correct — the band reads each PR, not the ticket — but drawing the second
  occurrence identically to the first made one ticket look like two.

  The repeat now keeps its key, dimmed, and drops its summary, so it reads as the
  continuation it is. Identity is the row's URL and never its `key`: `key` is a
  label, and on a task surface that is not a tracker one label legitimately heads
  several unrelated rows.

## 0.23.0

### Minor Changes

- 09c027c: Stop naming the sides of the repo split

  **Breaking**: `isWorkRepo` and `includeWork` are replaced by one `origin` prop,
  and `filterByOrigin`'s `keep` argument is now `"matched"` / `"rest"` rather than
  `"work"` / `"home"`.

  ```ts
  origin={{ match: isWorkRepo, show: "matched", label: "work" }}
  ```

  The header printed the literal word `work` or `home`, and `filterByOrigin` took
  those two strings as its argument. That is one reader's two lives compiled into
  a library anyone can install: no other host has those categories, most have
  none, and the word appearing in the header was one nobody else would recognise.

  The predicate, the side and the word are all the host's now. The package knows
  only that there are two sides and which one you asked for; omit `label` and it
  shows nothing at all. `origin` omitted entirely means no split, which stays the
  ordinary case.

- e8bb5d2: A real tree, a way off a review, and a refresh that stays quiet

  **The tree actually branches.** Every indented row drew `└─`, so a parent with
  three children drew three closing corners and no trunk. Rows now draw `├─` until
  the last one, and a parent row opens its branch with `┬`. Both facts are about
  the row _below_, so the list supplies them — computed against the full section
  rather than the visible slice, or a window boundary would draw a corner wherever
  the scroll happened to cut.

  **`x` removes you as a reviewer**, on PRs where a review was actually requested
  of you. This is the answer that Unsubscribe is not: unsubscribing stops
  notifications and leaves every search matching, because `review-requested:@me`
  does not consult subscription state, so the row comes straight back. Dropping
  the request removes it at the cause. Two things can undo it and neither is a bug
  here — a CODEOWNERS rule re-requests you on the next push, and a request that
  arrived through a team cannot be withdrawn for one person.

  **A refresh over an unchanged inbox no longer asks to be applied.** `signatureOf`
  stripped `age` but not `activityAge`, and both are strings rendered from a
  timestamp — so a row that said `5m` said `6m` a minute later and the clock alone
  lit up `● new · r apply`. Every relative time is stripped now, and as a second
  guard a signature change whose diff finds nothing added, removed or moved swaps
  silently instead of asking.

## 0.22.1

### Patch Changes

- bf0b639: Your own draft is your move

  A draft you wrote landed in **Their move**, which said the opposite of what was
  true: nobody else can advance a draft, and nobody has been asked to. `draft`
  joins `YOURS.authored` — and only that position, so somebody else's draft you
  were pointed at stays theirs.

  It only looked right because a draft with red CI reads as `ci-fail`, which was
  already yours; a clean draft was the case that misfiled.

  Still sunk to the bottom of its band by `sortItems`. Yours to finish is not the
  same as yours to finish now, and a fresh draft must not outrank a PR somebody
  has genuinely been waiting a fortnight on.

## 0.22.0

### Minor Changes

- 812676e: Retire the in-app work ⇄ home toggle

  **Breaking**: `workToggle` is gone and `initialIncludeWork` is now `includeWork`.
  A host that used to pass `workToggle={cond}` with `initialIncludeWork={side}`
  passes `includeWork={cond ? side : undefined}` — `undefined` means no split at
  all, which is what a falsy `workToggle` used to mean.

  Which side you are looking at is decided when the command starts, from the
  directory it was run in. A key that flipped it afterwards could only ever put
  the inbox out of step with the scope it was launched in, with nothing on screen
  to explain the disagreement — and it made `w` a promise the scoped runs
  (`--here`, the home profile) could not keep.

  The header keeps a static `work` / `home` label where the switch used to be.
  Every row on screen depends on which side you are on, and the two inboxes look
  alike enough that dropping the word entirely would leave "where are my other
  PRs" unanswerable.

- d670704: Unsubscribe from a PR or issue, on `u`

  A row you no longer want to hear about had to be dealt with on github.com, which
  means leaving the inbox to do the one thing the inbox is for. `u` — and an
  `Unsubscribe` entry in the `↵` menu — drops your notification subscription in
  place.

  It resolves the node id when the action runs rather than carrying one on every
  row: `updateSubscription` is GraphQL-only, and widening the inbox query to serve
  a single action would cost every fetch. The state is `UNSUBSCRIBED`, never
  `IGNORED` — ignoring is sticky in a way that is hard to notice months later, and
  repo-level unwatching is a different verb this deliberately does not offer.

## 0.21.0

### Minor Changes

- 14a7ca4: Make the inbox cache TTL host-configurable, default 10 minutes

  It was a fixed 120s, chosen to bound the pathological case — thirty launches an
  hour — rather than the typical one. That inverted the cost: nobody launches
  thirty times an hour, but a reader who opens the cockpit every few minutes missed
  the cache on essentially every launch and paid the full eight-search query each
  time, which is also what draws `HTTP 502` out of the API.

  `cacheTtlMs` on `configureInbox`, defaulting to 10 minutes. That still bounds the
  pathological case comfortably — six full fetches an hour whatever the launch
  rate — while making the ordinary glance-close-glance rhythm free. Staleness is
  bounded from the other end regardless: acting on a row drops the cache entry, and
  `r` refetches on demand.

- 10473fc: Add pattern-based repo filtering

  `matchesFilter(repo, { include, exclude })` with `parsePatterns` for
  comma-separated flag values. `*` matches within one path segment and never
  across the `/`, a bare owner is sugar for all its repos, exclude is applied after
  include and wins.

  Groundwork for replacing the built-in two-way repo split, which was never a
  concept — it was two hard-coded filter presets and a `w` key, unable to express a
  third slice or the common case of having one. Its tests pin that the old split is
  reproducible as data (`include: [org/*, me/org-*]` and the same list under
  `exclude`), covering every repo between them with no overlap.

  The split itself is unchanged for now; nothing consumes this yet.

## 0.20.0

### Minor Changes

- 1ccd3fe: Move host-specific opinions out of the library into `configureInbox`

  `repoPriority` ranked one specific owner's repos first, with one specific repo
  above them; `resolveRepoPath` and the clone path read an environment variable and assumed a
  particular two-directory checkout layout; the cache claimed a directory named
  after one consuming tool. All of it compiled in, and all of it published — a
  ranking baked in at build time ranks its author's repos above its reader's, and
  one of those constants named a private repository.

  New `configureInbox({ repoPriority, profiles, checkoutDir, cacheNamespace })`,
  set once before rendering. `RepoProfile` replaces the implicit work/home split
  with any number of named slices, each optionally keeping its own checkout
  directory.

  **Every default is empty.** An unconfigured host gets flat repo ranking and no
  local-checkout resolution — never a guess at where someone keeps their code, and
  never a default that happens to suit whoever wrote it. `repoPriority` entries are
  ordered, matching an owner by trailing slash (`acme/`) or a repo exactly
  (`acme/monorepo`), so one repo can outrank the owner containing it.

## 0.19.0

### Minor Changes

- fe461c7: Rename `JiraTransition.state` to `transition`

  **Breaking.** The field is passed verbatim to `jira issue move`, which matches
  `t.name.toLowerCase() === wanted` — transition names, never destination
  statuses, and the two are routinely different strings. Calling it `state`
  invited passing a status, which matches no transition, so the move silently does
  nothing and the row does not budge. No error, no output, nothing to grep.

  That is not hypothetical: cockpit shipped `{ label: "UAT", state: "UAT" }`
  against an ACC workflow whose transition is named "Ready for QA" and whose
  status is "In Testing (QA)". There is no "UAT" anywhere in it.

  Rename the field at each call site; the value was always meant to be the
  transition name, so nothing else changes.

## 0.18.0

### Minor Changes

- 84604c6: Let a row carry its own whose-move standing

  `GHItem.standing` ("authored" | "queued" | "spoken") now overrides the per-tab
  inference in `whoseMove`, so one tab can hold rows from two searches and still
  band each correctly. That is what lets a host fold "review asked of you" and
  "you already reviewed" into a single tab: the two differ only in whether the ball
  comes back, which is a fact about the search a row arrived from and never about
  the PR.

  `whoseMove` takes the standing as an optional third argument; leaving it unset
  keeps the existing tab-derived behaviour. `Standing` is exported.

### Patch Changes

- 1f680d9: Recognise a folded `mine` tab as an authored standing

  A host that merges its own open PRs and drafts into one tab — the split says
  draft-ness twice, since the band already sinks a draft — would otherwise fall
  through to the `queued` default and band every row backwards. `open` and `draft`
  keep working unchanged.

- b38f3d5: Fix the whose-move band on the Reviewed tab

  `reviewed` was classified as an ordinary reviewer tab, so "awaiting review",
  "checks running" and "approved" all landed under **Your move** there. Its search
  is `reviewed-by:@me -author:@me -review-requested:@me` — that last exclusion means
  GitHub is provably not waiting on you, and a PR you reviewed that gets
  re-requested leaves the tab for `review`. The band was claiming work that was
  certainly somebody else's.

  `whoseMove` now reads three standings rather than two — `authored`, `queued` and
  `spoken` — and on `spoken` only `threads` (your reply is owed) is yours. An
  unrecognised tab defaults to `queued`.

## 0.17.0

### Minor Changes

- e4dbd10: Split each inbox tab into "Your move" / "Their move" bands

  A tab already says which relationship you are looking at — it never said whether
  there was anything to do once you got there, so red CI, merge conflicts and
  drafts sat interleaved with the rows you could actually act on.

  `layoutGHItems` now splits every tab but Done into two whose-move bands, each
  keeping its own repo grouping. The band is decided by health AND tab together:
  `✗` on a PR you wrote is yours, the same `✗` on one you were asked to review is
  the author's. `threads` and `approved` are yours from either side. A tab whose
  rows all land on the same side (Draft, Issues) keeps the plain list.

  Exports `whoseMove(health, sectionId)` for hosts that want the same split.

## 0.16.4

### Patch Changes

- babb7f7: Sink draft PRs below open rows within their repo group. A draft is not asking for review, so it no longer leads a Review or Incoming list on recency alone — most visibly a PR that had you requested and was then converted back to draft. Sunk rather than filtered: the row stays visible with its `~` glyph.

## 0.16.3

### Patch Changes

- a8b34ce: Inbox: the unresolved-threads badge now follows the turn arrow — grey and unbold once you spoke last, bold orange only while the other side is owed a reply. GitHub keeps a review thread open until someone resolves it, so replying never moved the count and the row read "your turn" in orange one column from the arrow reading "not your turn" in grey.

## 0.16.2

### Patch Changes

- 64abc24: Legend no longer gets topped on a short terminal. It now shows a window of itself with the column heading reprinted above the slice, `↑↓` / page keys to move through it, and a `n–m of total` counter; the tab-count footnote gives up its rows while scrolling.

## 0.16.1

### Patch Changes

- b876da7: Hold the transit and merge markers longer — GONE, UPDATED and NEW now sit for 7s and a merged row sparkles for 5s, so a change that lands while you are reading something else survives being noticed.

## 0.16.0

### Minor Changes

- 505607b: Mark tabs still holding unread transit news with a `●`. The hold now waits for a tab to be displayed, which left nothing to say which tab was waiting; the marker is reserved on every tab while any tab wears one, so the bar does not shift each time a tab is read.
- 84ef5b4: Give task rows the refresh vocabulary GitHub rows already had.

  `ItemRow`'s task branch returned before ever reaching the transient rendering,
  so a surface built entirely from task rows — `life`, which is Todoist and
  Notion — applied a refresh in total silence: the list changed and nothing on
  screen admitted it. The diff already computed the marks; only the renderer
  dropped them.

  A row arriving now coalesces, a row leaving dissolves, and either way it says
  NEW / GONE / UPDATED in words. The glyph gets a fixed cell of its own, present
  even when empty, for the same reason the GitHub row puts it in the health cell:
  every key and title on screen is aligned off that column, so a marker that
  appeared and vanished would shift the very row being watched.

## 0.15.0

### Minor Changes

- 79616e5: Spend the transit hold per tab, not on a global clock. A row that arrived, changed or left in a tab you were not looking at used to run out its 2.5s behind your back, so switching over showed you a list that had already settled. The marker now waits for its own tab to be displayed, and unseen marks survive the next refresh instead of being cancelled by it.

### Patch Changes

- a37b400: Bump `CACHE_VERSION` for the `jira` → `task` row rename.

  The rename changed `Section`'s shape, which is exactly what `CACHE_VERSION`
  exists to guard, and the previous release did not bump it. A v1 cache full of
  `kind: "jira"` rows deserialised into a build with no branch for them, so every
  row fell through to the GitHub renderer and crashed on
  `healthDisplay[item.health]` — a full-screen React error on launch, cleared only
  once the background refetch landed underneath it.

  Costs one cold fetch on upgrade, which is the documented price of a version bump.

## 0.14.0

### Minor Changes

- e3624a0: Rename the `jira` row kind to `task`, and make the Jira behaviour opt-in.

  The row was named after its first caller, not after what it is: a keyed,
  two-column row. `life` reuses it to render Todoist tasks, and inherited every
  Jira affordance along with the layout — ↵ opened a menu led by "View ticket",
  which ran `jira issue view` on whatever sat in `key`. In `life` that is a padded
  Todoist project name, on a surface that has never touched Jira.

  `kind: "jira"` is now `kind: "task"`, `JiraRow` is `TaskRow`, and `jiraStatus`
  is `status`. A new optional `ticket` field carries the Jira issue key when one
  exists; its presence is what turns on the drill and the `t` transitions, and the
  `jira` commands now read the key from it rather than from `key`. A row without a
  `ticket` opens its URL on ↵ and never shells out to `jira`.

  Breaking for callers constructing these rows — rename the three fields.

## 0.13.0

### Minor Changes

- 04138cc: Add an optional `note` to `JiraRow`, rendered dim after the summary.

  For a secondary annotation on a row — a recurrence marker, a source hint —
  without concatenating it into `summary`. Its own node so it can be dimmed, and
  so its width is subtracted from the title budget rather than smuggled past the
  truncation maths: a suffix hidden inside `summary` is cut off exactly when the
  row is long enough to need it.

## 0.12.0

### Minor Changes

- 0fc3007: Say what a refresh did, and let something else ask for one.

  Applying a refresh used to swap one list for another and leave you to spot the difference against a frame the terminal had already scrolled away — the reason the manual `r` gate felt like a cost rather than a control. Now the indicator counts what is waiting (`● 2 new · 1 gone · 3 moved · r apply`), and applying marks each row that moved with `NEW` / `GONE` / `UPDATED` for a short hold, with departing rows still drawn where they actually were. Words and shapes, never colour alone.

  Adds an optional `watchPath`: a stamp file that something else touches when it has changed GitHub on your behalf. Touching it makes the inbox refetch in the background — it never repaints on its own, so the apply stays yours.

## 0.11.1

### Patch Changes

- bc5459b: Stop the inbox frame jumping a row when a scrolled list starts on a repo header. The gap above a header was decided on the absolute row index while `fitCount` prices the window's first row at one line, so the list drew one row more than its budget — and since the frame is sized to fill the terminal exactly, that overflow scrolled the whole panel instead of clipping.

## 0.11.0

### Minor Changes

- fabc8cb: A merged PR now says so before it goes. Merging from the drill view returns you to the list, sparkles the row with a `MERGED` label for three seconds, then drops it. Before, the row sat there until some later refresh removed it, so the one action that finishes a piece of work was the only one with no acknowledgement.

  `DetailContext` gains an optional `onMerged`, and `HealthPanel` an optional `onMerged` prop. Both are optional: a host that wires neither keeps the previous behaviour, including the post-merge reload.

## 0.10.0

### Minor Changes

- 0ac0503: Order rows by last activity within each repo, and show both dates

  `sortItems` had no time component at all — repo priority, then repo name, then
  whatever order GitHub's search happened to return. Two open PRs on the same repo
  could sit in any order, so a thread someone had just replied to rendered below a
  quieter one opened more recently.

  Recency now breaks the tie **within** a repo. The grouping is untouched: repo
  priority and repo name stay the outer keys, so `insertRepoHeaders` still emits
  one header per repo and no repo is scattered down the list.

  `GHItem` gains an optional `activityAge`, rendered beside `age` as `3h · 2d` —
  active 3h ago, open for 2d. It collapses to a single value when the two agree,
  so an untouched row does not read `2d · 2d`. What counts as activity is the
  surface's decision; this layer only renders what it is handed.

## 0.9.1

### Patch Changes

- ed3aa1e: Render the empty and failed states instead of printing them and exiting.

  A first fetch that came back with nothing, or that threw, used to `console.log`
  / `console.error` and `process.exit`. Hosts mount this App under Ink's
  `alternateScreen`, which restores the primary buffer on teardown without
  replaying anything written to the alternate one — so the message went into a
  buffer that was immediately discarded and the user was left staring at a blank
  terminal, unable to tell "nothing is open" from "the fetch died" from "the scope
  resolved somewhere I did not mean".

  Both are now states rendered inside the usual frame, so the header still names
  what was looked at, with `r` to retry and `q` to quit. Hosts can pass
  `emptyHint` to say what came back empty in their own vocabulary.

## 0.9.0

### Minor Changes

- fcd8a26: Overlays now float over the browse list instead of replacing it. Pressing `?`, `m`,
  `f` or `e` used to blank the screen and show the panel alone; the list stays put
  underneath, dimmed, so the panel reads as a modal over the app rather than as a
  different screen. The panel is opaque (a background, since Ink leaves an unpainted
  Box transparent) and sits in normal flow with the backdrop lifted out, so one taller
  than the list area grows the row rather than being centre-clipped.

## 0.8.1

### Patch Changes

- 5c867a0: Fix the `?` legend coming apart on terminals narrower than ~118 columns. The three
  legend columns were laid out at a fixed width with no fallback, so Ink wrapped every
  row mid-word and the modal's border fell out of step. The modal now reads the live
  terminal width and falls down a ladder of layouts — three columns across, then Status
  and Tabs stacked beside Keys, then a single column — and the cell gutter is derived
  from the widest cell rather than hardcoded per column.

## 0.8.0

### Minor Changes

- 7be0454: Gate the glance's launch fetch behind a 120s TTL, and drop the cache when an action lands.

  The disk cache already existed: launch painted from it, then called `revalidate()` **unconditionally**. So it bought a fast first frame and saved nothing — every launch spent the inbox query's **111 GraphQL points** against a 5000/hour account-wide pool, however recently the last launch ran. A cache that records rather than prevents; the store was there, the freshness policy was not.

  Now a cached glance younger than the TTL launches without fetching. `r` still refetches on demand, so nothing strands you on stale rows.

  Two things that only matter once an entry is _trusted_ rather than immediately overwritten:

  - **Cache files carry a version.** `readCache` validated only that `sections` was an array, so a file written by an older `Section` shape would have deserialised into new code and rendered wrong. An unrecognised version is a miss, costing one cold fetch on upgrade.
  - **An action drops the entry synchronously.** Handlers schedule their refresh behind a 1500ms delay to let GitHub settle; quitting inside that window used to leave pre-action rows on disk. Harmless when every launch refetched — a visible wrong answer once the TTL trusts them. The delay now lives with the invalidation rather than being repeated at each call site.

  120s bounds the pathological case rather than the typical one: nobody launches thirty times an hour, but at 120s even that ceiling stays inside budget, and "nobody does that" is precisely what was believed about the process that exhausted this pool.

### Patch Changes

- Updated dependencies [7be0454]
  - @kud/gh@0.5.1

## 0.7.1

### Patch Changes

- Updated dependencies [37586f4]
  - @kud/gh@0.5.0

## 0.7.0

### Minor Changes

- 9fcc195: Trim the inbox footer strip to six orientation hints (nav, tab, open, actions, help, quit). Extension hints are no longer injected into it, so the strip keeps a fixed width no matter how many extensions a host registers — previously every extension widened it until it wrapped onto a second line. Every key stays bound and every one of them is still listed in the `?` legend.

## 0.6.0

### Minor Changes

- Surface a failed background refresh in the flash instead of swallowing it.

  Once something is on screen, a rejected `fetcher()` was caught and dropped: the list kept rendering from cache with no hint it had gone stale, and the only thing a user saw was whatever the fetcher's child process leaked to stderr — outside the Ink frame, where nothing can lay it out.

  `BrowseScreen` takes an optional `refreshError`, flashed inside the border like every other transient outcome. It carries a timestamp so two identical failures in a row are two distinct values; a bare string would compare equal and fire only once, reading as a recovery.

## 0.5.3

### Patch Changes

- Updated dependencies
  - @kud/gh@0.4.1

## 0.5.2

### Patch Changes

- Updated dependencies [67c40eb]
  - @kud/gh@0.4.0

## 0.5.1

### Patch Changes

- Updated dependencies [1bdf706]
  - @kud/gh@0.3.0

## 0.5.0

### Minor Changes

- cd60c53: Make extensions discoverable, not just dispatchable. 0.4.0 honoured `InboxExtension.key` generically but left every surface that _advertises_ a key naming Jenkins by hand, so a second extension worked and was invisible: no footer hint, no line in the `?` legend, and no entry in a row's action menu.

  All three now derive from the `extensions` array:

  - The footer strip takes each extension's new optional `hint` (short, columns are scarce), falling back to a lowercased `title`.
  - The `?` legend takes `title` spelled out. `HelpModal` receives `extensions` instead of a `hasCi` boolean — a flag could only ever say "Jenkins exists", which is precisely why a second extension went unlisted.
  - `buildActions` accepts a trailing `{ extensions, onOpenExt }` bag and appends an entry per **item-scoped** extension, so delegation appears under `m` where you would look for it.

  New optional `scope: "item" | "global"` on `InboxExtension` distinguishes an extension that acts on the selected row from one that is host-wide. It defaults to `global`, making the action-menu listing opt-in: a host that has not thought about scope does not get Jenkins offered as something to do _to_ a pull request.

  **Not breaking.** `hint` and `scope` are optional, and `buildActions`' new parameter is a trailing optional. An existing extension keeps working; it simply stays out of row action menus until it declares `scope: "item"`.

## 0.4.0

### Minor Changes

- 2779c4c: Make `InboxExtension.key` a real binding. `BrowseScreen` now receives the `extensions` array and dispatches on each extension's declared `key`, replacing a hardcoded `input === "J"` arm that could only ever open Jenkins — so a second extension could declare a key and nothing would read it.

  `ExtensionTarget` replaces the bare `string` that `body` received. It carries `{ item?: AnyItem; ciJob?: string; login: string }`, so a row-scoped extension gets the selected row (which no string could carry) while Jenkins keeps reading its job name. Both contexts travel together rather than being chosen by inspecting the extension's id, which would make `key` decorative again. `login` rides along because extensions are declared at module scope, before the viewer has been fetched, so a body cannot close over it.

  Extensions are matched below every built-in binding, so a declared key cannot shadow navigation, refresh or quit, and above the active-row guard, so a domain-scoped extension still opens on an empty tab.

  **Breaking for extension authors:** `body(onExit, target)` now receives `ExtensionTarget | undefined` instead of `string | undefined`. A Jenkins-style extension reads `target?.ciJob` where it previously used `target`.

### Patch Changes

- 2779c4c: Stop child-process output painting outside the Ink frame. Closing an issue or PR, or moving a Jira ticket, briefly printed a stray confirmation line outside the inbox border.

  zx captures a child's stdout but passes its **stderr** straight to the terminal, and `gh`/`jira` print status lines like `✓ Closed issue #42` there so stdout stays pipeable. Ink owns a region of stdout and repaints it; it has no view of stderr, so that line landed raw at the cursor, outside the frame, until the next render scrolled it away — a duplicate of a message the inbox was already rendering properly through `showFlash`.

  All eleven child-process calls in the inbox now run through a single quiet wrapper, `open`'s failure text included.

## 0.3.1

### Patch Changes

- abb024f: Move the repo picker's cursor onto `useListCursor` from `@kud/ink-ui`, replacing the local `useState` and its two arrow-key handlers. `vimKeys` is off and the hook is gated on `repoPicker`, so the keymap is unchanged.

  The main tree keeps its own handlers on purpose — its cursor steps through `moveCursor`, which skips header rows, so the hook's ±1 would land on one. Both decisions are now noted at their call sites.

- c5ad810: Keep the tab you are on when the work ⇄ home switch flips. `filterByOrigin` drops sections that end up empty, so the two sides expose different section sets — following the tab index handed you a different tab, and on Done it was reliably the wrong one.

  `w` now resolves the active section by id and only falls back to the clamp when that tab has no counterpart at all. `cursors` and `viewStarts` moved from position-keyed arrays to records keyed by section id for the same reason: landing on the right tab was not enough while the saved row still came from whichever section used to sit at that index.

## 0.3.0

### Minor Changes

- 04ffe69: Add the inbox shell — the browse screen, action menu, layout, navigation and `App` extracted from ambre's cockpit, so a second surface can have the same interface with different queries.

  Host-supplied where the shell used to assume its first host: `detailFor` (the drill-in view, on the same seam as `extensions`), `title` (the header brand, loading line and empty message), and `isWorkRepo` / `initialIncludeWork` (the work ⇄ home split). The duplicated `Health` union and its display tables are gone in favour of `@kud/gh` and this package's own `health-display`.

## 0.2.0

### Minor Changes

- f476456: `HealthPanel` only spaces a summary row from the list above it when that list has entries. On a PR with no checks and no reviewers, Checks / Reviews / Merge previously rendered with a blank line between each, spacing rows apart from nothing.

  `CommentsPanel` gains `showConversationHeading` (default `true`). Hosts that already name the section — cockpit puts the payload behind a "Conversation" tab — can turn off the panel's own heading instead of stacking the same word twice. The "Review threads" heading is unaffected, since it separates two genuinely different lists.

  The empty state no longer says "on this PR": the panel now also renders issue conversations, which have no review threads.

### Patch Changes

- Updated dependencies [f476456]
  - @kud/gh@0.2.0
