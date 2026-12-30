# @kud/gh-pr-comments

## 0.1.181

### Patch Changes

- Updated dependencies [3b166f3]
  - @kud/gh-ink@0.92.0

## 0.1.180

### Patch Changes

- 86e772f: The four packages that ship `@kud/ink-ui` now pin 0.51.0, up from 0.50.1, all on the one version so the workspace still resolves a single copy. The visible change is the tab strip in a terminal too narrow for every tab: it says `tab 1 of 7` where it said `1 of 7`.
- 2343883: Run without an argument, the three CLIs asked `gh` which pull request or repository they were standing in before drawing anything. A slow answer left an empty terminal, and `q` did nothing until it came. They now open on a loading screen at once, and `q` and `ctrl+c` leave straight away. When nothing is found, the message is still printed on the normal screen with exit code 1, and now carries the reason `gh` gave under it. The screen is exported from `@kud/gh-ink` and `@kud/gh-cockpit` as `Lookup`, with `renderLookup` to mount it and see the process out.
- 495ae7f: Pressing `q` in the three CLIs while comments, checks or webhooks were still loading closed the screen, but the shell only came back once `gh` had answered. It now comes back at once. Something you asked to change is never cut that way: a reply, a resolve, a merge, a retrigger, a review request or a replay still in flight is named on the terminal and waited for, and if it fails the reason is printed and the exit code is 1. `ctrl+c` abandons the wait. `@kud/gh-ink` and `@kud/gh-cockpit` export what does this: `launch` runs a screen and sees the process out, `trackWrite` registers a change, and `pendingWrites` lists the ones in flight for a host with its own way out. The list includes the inbox's Unsubscribe from the keypress on, while it is still looking up the id and has not started the change itself. `renderLookup` takes the CLI's name first.
- Updated dependencies [2343883]
- Updated dependencies [86e772f]
- Updated dependencies [2343883]
- Updated dependencies [495ae7f]
  - @kud/gh-ink@0.91.0

## 0.1.179

### Patch Changes

- ffb3750: The four packages that ship `@kud/ink-ui` now pin 0.47.0, up from 0.43.0, all on the one version so the workspace still resolves a single copy. The visible change is the tab strip: a tab's warning tally, which was drawn as a loose `⚠ N` after the count chip and could read as belonging to the next tab, now sits inside the chip after the count, as `Review 2 ⚠ 1`. Nothing in this repository draws it differently; the placement is ink-ui's, and the inbox test that pinned the old position now pins the new one.
- Updated dependencies [52ac4ef]
  - @kud/gh-ink@0.90.1

## 0.1.178

### Patch Changes

- Updated dependencies [700b93c]
  - @kud/gh-ink@0.90.0

## 0.1.177

### Patch Changes

- 2dfc3c3: The standalone `gh-pr-comments` showed one line of the review at a time. The comments panel sizes its scrolling window by measuring the space it is given, and the CLI's root gave it none, so the window measured a single row and stayed there — one line of text above an indicator such as `18–18 / 37`, in every terminal and at every size. The root now takes the terminal's full height, so the window fills the screen between the title and the key hints and scrolls from there. Cockpit was never affected, since it already hands the panel a sized region.
- 2dfc3c3: `gh-pr-comments` now speaks the cli-shot contract, so its screens can be recorded without a PR, a token or the network. `--screen list` prints the two screens — `review`, with threads still open and one outdated, and `resolved`, the same review once settled — and `--mock --screen <name>` opens the comments panel on that invented review without touching `gh`. Before this the panel could only be shown against a real repository, which put real reviewers and real comments into every screenshot. Without the flags nothing changes: a PR ref or the current branch is resolved and fetched as before.
- Updated dependencies [32debcb]
- Updated dependencies [53b9d7a]
  - @kud/gh-ink@0.89.0

## 0.1.176

### Patch Changes

- Updated dependencies [bef4ff1]
  - @kud/gh-ink@0.88.0

## 0.1.175

### Patch Changes

- Updated dependencies [1db865f]
  - @kud/gh@0.23.0
  - @kud/gh-ink@0.87.1

## 0.1.174

### Patch Changes

- Updated dependencies [f451b9d]
  - @kud/gh-ink@0.87.0

## 0.1.173

### Patch Changes

- Updated dependencies [d517a3e]
  - @kud/gh-ink@0.86.7

## 0.1.172

### Patch Changes

- Updated dependencies [defacc8]
  - @kud/gh-ink@0.86.6

## 0.1.171

### Patch Changes

- Updated dependencies [85c251d]
  - @kud/gh-ink@0.86.5

## 0.1.170

### Patch Changes

- @kud/gh-ink@0.86.4

## 0.1.169

### Patch Changes

- Updated dependencies [60f6c1d]
  - @kud/gh-ink@0.86.3

## 0.1.168

### Patch Changes

- Updated dependencies [f8027f3]
  - @kud/gh-ink@0.86.2

## 0.1.167

### Patch Changes

- Updated dependencies [2c14ec8]
  - @kud/gh-ink@0.86.1

## 0.1.166

### Patch Changes

- Updated dependencies [e225d1b]
- Updated dependencies [9b72666]
  - @kud/gh@0.22.0
  - @kud/gh-ink@0.86.0

## 0.1.165

### Patch Changes

- Updated dependencies [d6d556b]
  - @kud/gh-ink@0.85.0

## 0.1.164

### Patch Changes

- Updated dependencies [5bbd684]
  - @kud/gh-ink@0.84.0

## 0.1.163

### Patch Changes

- 5725fd9: Bump `@kud/ink-ui` to 0.43.0 so hosts on the new release share one copy.

## 0.1.162

### Patch Changes

- Updated dependencies [7e4418e]
  - @kud/gh-ink@0.83.1

## 0.1.161

### Patch Changes

- Updated dependencies [5c43f5e]
  - @kud/gh-ink@0.83.0

## 0.1.160

### Patch Changes

- Updated dependencies [51349c4]
  - @kud/gh-ink@0.82.0

## 0.1.159

### Patch Changes

- Updated dependencies [7a14596]
  - @kud/gh-ink@0.81.1

## 0.1.158

### Patch Changes

- Updated dependencies [005484a]
  - @kud/gh-ink@0.81.0

## 0.1.157

### Patch Changes

- Updated dependencies [20edd64]
  - @kud/gh-ink@0.80.5

## 0.1.156

### Patch Changes

- Updated dependencies [61c3ede]
  - @kud/gh-ink@0.80.4

## 0.1.155

### Patch Changes

- Updated dependencies [5a020ae]
  - @kud/gh-ink@0.80.3

## 0.1.154

### Patch Changes

- Updated dependencies [e0625d7]
  - @kud/gh-ink@0.80.2

## 0.1.153

### Patch Changes

- Updated dependencies [0767190]
  - @kud/gh-ink@0.80.1

## 0.1.152

### Patch Changes

- Updated dependencies [28942d3]
  - @kud/gh-ink@0.80.0

## 0.1.151

### Patch Changes

- Updated dependencies [430c986]
  - @kud/gh@0.21.2
  - @kud/gh-ink@0.79.2

## 0.1.150

### Patch Changes

- Updated dependencies [28b31f9]
  - @kud/gh-ink@0.79.1

## 0.1.149

### Patch Changes

- Updated dependencies [791e4e8]
  - @kud/gh-ink@0.79.0

## 0.1.148

### Patch Changes

- d56cbdd: A task row had no way to say something about it was wrong. Its only trailing text was `note`, which is dim by contract because it is a breadcrumb, and a dimmed warning is a missed one, so a ticket sitting in a column its own PRs contradict looked exactly like one that was fine. `TaskRow` now takes an optional `warning`, a sentence drawn right after the pill in the warning colour and led by the status strip's warn mark (`SHOP-1234  Round statement totals  story  ⚠ PR merged · move to QA?`). The host decides what counts as wrong; the words are always there, never the mark alone. The tab holding such rows shows how many after its count, `Review 2 ⚠ 1`, through `@kud/ink-ui`'s new `TabItem.warning`. That figure is counted off the rows themselves, by the new `warningCount`, over distinct keys, so a tab can never warn about a row that says nothing, and one ticket drawn twice still counts once. Every package moves to `@kud/ink-ui` 0.42.0 together, and `@kud/gh-ink`'s peer range now starts there.
- Updated dependencies [d56cbdd]
  - @kud/gh-ink@0.78.0

## 0.1.147

### Patch Changes

- Updated dependencies [4f7e894]
  - @kud/gh-ink@0.77.0

## 0.1.146

### Patch Changes

- a425e60: The runtime moves to Ink 8, React 19.3 and execa 10. Nothing you see changes on purpose, but Ink 8 brings its own rendering fixes along: a frame that shrinks with the terminal is redrawn instead of leaving stale rows behind, multi-line text truncates line by line, and stray terminal replies such as focus or cursor reports no longer reach the key handlers as if they had been typed. Node 22 or later is now required across the family, since both Ink 8 and execa 10 demand it; the Ink package and the three CLIs still said Node 20, which is past its end of life.
- Updated dependencies [a425e60]
  - @kud/gh@0.21.1
  - @kud/gh-ink@0.76.3

## 0.1.145

### Patch Changes

- Updated dependencies [9b12d6b]
  - @kud/gh-ink@0.76.2

## 0.1.144

### Patch Changes

- Updated dependencies [9daa288]
- Updated dependencies [3bac480]
  - @kud/gh-ink@0.76.1

## 0.1.143

### Patch Changes

- Updated dependencies [4367349]
- Updated dependencies [fa85b1e]
  - @kud/gh-ink@0.76.0

## 0.1.142

### Patch Changes

- 7341b31: The focus row's slot label now rides a tonal accent pill. The mark and the word `focus` used to sit as a bold glyph beside dim text, which read as one more run of prose; they are now one `Pill tone="tonal"`, the design system's quietest filled form, for what the frame says about itself rather than row data. The row's width budget prices the pill with `pillWidth`, so its two cap columns are counted and the title still truncates to exactly the room left instead of overflowing and folding the frame. A host's `markColor` still tints the list gutter but no longer reaches the pill, which takes its accent from its variant. Every package that bundles `@kud/ink-ui` moves from 0.39.0 to 0.41.0 together, which also draws the tab counts as tonal pills.
- Updated dependencies [4c65682]
- Updated dependencies [7341b31]
  - @kud/gh-ink@0.75.2

## 0.1.141

### Patch Changes

- Updated dependencies [9fce3c6]
- Updated dependencies [6c9b18d]
  - @kud/gh-ink@0.75.1

## 0.1.140

### Patch Changes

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

- Updated dependencies [258f366]
  - @kud/gh-ink@0.75.0

## 0.1.139

### Patch Changes

- 9548253: Built against `@kud/ink-ui` 0.37.0. A launcher lookup that fails (a `gh` error, a 502) used to draw as an extra red row, `✗ couldn't look up acme/api-gateway#2926 · <reason>`, with the cursor sitting on it so Enter could retry. It was a row only because the palette's message line had a single muted ink, and a failure dressed as a selectable row read as something to open. The failure now takes the message line in the palette's error tone, behind its `✗`, where every other launcher verdict already lands; the input keeps the query as typed and Enter still asks again. The `@kud/ink-ui` peer range moves to `>=0.37.0 <1`, because an older palette has no error tone and no way to retry from the message line.
- Updated dependencies [0e20ef2]
- Updated dependencies [9548253]
- Updated dependencies [91e7154]
  - @kud/gh-ink@0.74.0

## 0.1.138

### Patch Changes

- 894f9ae: Built against `@kud/ink-ui` 0.36.0. Ticket keys now take their yellow from ink-ui's `ticket` token rather than a hex of their own, so every TUI draws a key alike; the `@kud/ink-ui` peer range moves to `>=0.36.0 <1` because an older host has no such token and would draw the key uncoloured. The inbox search also follows the new `useFilterMode`: `esc` while typing used to clear the term on the way out, throwing away the query a reflexive press was only meant to step out of, and now it keeps the filter just as `↵` does. `⌃u` empties the term inside the field, and `esc` on a kept filter still clears it, so two presses clear it from anywhere.
- Updated dependencies [894f9ae]
- Updated dependencies [160ee2d]
  - @kud/gh-ink@0.73.0

## 0.1.137

### Patch Changes

- Updated dependencies [2e31325]
- Updated dependencies [db66ba6]
  - @kud/gh@0.21.0
  - @kud/gh-ink@0.72.0

## 0.1.136

### Patch Changes

- 89c8768: Sections can declare an optional `group`; the inbox tab strip draws a divider where it changes. Requires @kud/ink-ui 0.35.0.
- Updated dependencies [89c8768]
  - @kud/gh-ink@0.71.0

## 0.1.135

### Patch Changes

- Updated dependencies [a928dff]
  - @kud/gh-ink@0.70.0

## 0.1.134

### Patch Changes

- Updated dependencies [a3b36f4]
  - @kud/gh-ink@0.69.4

## 0.1.133

### Patch Changes

- Updated dependencies [6742835]
  - @kud/gh-ink@0.69.3

## 0.1.132

### Patch Changes

- Updated dependencies [f7f019e]
  - @kud/gh-ink@0.69.2

## 0.1.131

### Patch Changes

- Updated dependencies [6691c5c]
  - @kud/gh-ink@0.69.1

## 0.1.130

### Patch Changes

- 1d40c2f: Built against `@kud/ink-ui` 0.34.0, whose command palette paints its whole box, so rows underneath no longer show through the launcher.
- 4257f4a: `@kud/ink-ui` is now a peer dependency of gh-ink (`^0.33.0`) rather than a pinned dependency, so a host and gh-ink always share one copy. ink-ui keeps the icon mode in module state, and a second nested copy meant a host's `setIconMode("nerd")` never reached it. The CLIs move to ink-ui 0.33.2.
- Updated dependencies [1d40c2f]
- Updated dependencies [4257f4a]
- Updated dependencies [76f3c35]
- Updated dependencies [33ed15e]
- Updated dependencies [e8f6bef]
  - @kud/gh-ink@0.69.0

## 0.1.129

### Patch Changes

- Updated dependencies [b297163]
- Updated dependencies [4a3e58c]
  - @kud/gh-ink@0.68.1

## 0.1.128

### Patch Changes

- Updated dependencies [81a8b5d]
  - @kud/gh-ink@0.68.0

## 0.1.127

### Patch Changes

- Updated dependencies [245cdbe]
- Updated dependencies [ae1877e]
- Updated dependencies [25a8d82]
  - @kud/gh-ink@0.67.0
  - @kud/gh@0.20.0

## 0.1.126

### Patch Changes

- Updated dependencies [1cddb18]
- Updated dependencies [5425c86]
  - @kud/gh-ink@0.66.1

## 0.1.125

### Patch Changes

- 923462b: Every package moves to `@kud/ink-ui` 0.33.0 together. A host that also draws with ink-ui at that version — the Jira board does — was loading a second copy beside these packages' 0.31.0, and two copies of the component library in one process configure one instance and read the other. The skeleton rows also pick up 0.33.0's shimmer.
- Updated dependencies [923462b]
- Updated dependencies [28ead82]
  - @kud/gh-ink@0.66.0

## 0.1.124

### Patch Changes

- Updated dependencies [39ba347]
  - @kud/gh-ink@0.65.1

## 0.1.123

### Patch Changes

- Updated dependencies [833ea47]
  - @kud/gh-ink@0.65.0

## 0.1.122

### Patch Changes

- Updated dependencies [86e66de]
- Updated dependencies [9e6b595]
- Updated dependencies [8767c43]
  - @kud/gh@0.19.0
  - @kud/gh-ink@0.64.0

## 0.1.121

### Patch Changes

- Updated dependencies [cbf874c]
  - @kud/gh-ink@0.63.0

## 0.1.120

### Patch Changes

- Updated dependencies [a59cb98]
  - @kud/gh-ink@0.62.1

## 0.1.119

### Patch Changes

- 6bbad1a: Every package moves to `@kud/ink-ui` 0.31.0 together, so the workspace still carries a single copy. The release adds `useFilterMode`, the shared list filter the inbox now runs on.
- Updated dependencies [8a93ae5]
- Updated dependencies [6bbad1a]
- Updated dependencies [789375a]
- Updated dependencies [14176ff]
  - @kud/gh-ink@0.62.0

## 0.1.118

### Patch Changes

- Updated dependencies [3b0156d]
  - @kud/gh-ink@0.61.3

## 0.1.117

### Patch Changes

- Updated dependencies [83efb59]
  - @kud/gh-ink@0.61.2

## 0.1.116

### Patch Changes

- Updated dependencies [7400832]
  - @kud/gh@0.18.0
  - @kud/gh-ink@0.61.1

## 0.1.115

### Patch Changes

- Updated dependencies [8f92f1f]
  - @kud/gh-ink@0.61.0

## 0.1.114

### Patch Changes

- Updated dependencies [9a13a32]
  - @kud/gh-ink@0.60.0

## 0.1.113

### Patch Changes

- @kud/gh-ink@0.59.1

## 0.1.112

### Patch Changes

- Updated dependencies [71c7833]
  - @kud/gh-ink@0.59.0

## 0.1.111

### Patch Changes

- 095ccfd: `@kud/ink-ui` 0.29.0 → 0.30.0 on every package at once, which is what brings `CommandPalette` in. All five pins move together so npm keeps one deduped copy: two copies of a component library in one process is a module-level singleton configured in one instance and read from the other.
- Updated dependencies [095ccfd]
- Updated dependencies [095ccfd]
  - @kud/gh-ink@0.58.0

## 0.1.110

### Patch Changes

- Updated dependencies [94e6cd9]
  - @kud/gh-ink@0.57.1

## 0.1.109

### Patch Changes

- Updated dependencies [c1115f3]
- Updated dependencies [4d5f45b]
- Updated dependencies [4c8bc86]
- Updated dependencies [2e307ca]
- Updated dependencies [cac544b]
- Updated dependencies [7f5a616]
- Updated dependencies [a59a289]
  - @kud/gh@0.17.0
  - @kud/gh-ink@0.57.0

## 0.1.108

### Patch Changes

- Updated dependencies [c02824c]
  - @kud/gh-ink@0.56.0

## 0.1.107

### Patch Changes

- Updated dependencies [76199aa]
  - @kud/gh-ink@0.55.1

## 0.1.106

### Patch Changes

- Updated dependencies [e451025]
- Updated dependencies [e72aee1]
- Updated dependencies [e72aee1]
  - @kud/gh-ink@0.55.0

## 0.1.105

### Patch Changes

- Updated dependencies [8fc48e3]
  - @kud/gh-ink@0.54.0

## 0.1.104

### Patch Changes

- fa57f75: ←→ on a tab bar wrap, and belong to the hook.

  `@kud/ink-ui` 0.29.0's `useTabs` binds ←→ itself, so the PR drill's own arrow binding comes out — left in, every press would have switched tabs twice. The inbox does not mount the hook (its tab is a position over sections that come and go), but its arrows now wrap at the ends exactly as Tab already did four lines below: one bar, one end behaviour.

  Every package pins `@kud/ink-ui` 0.29.0 together, per the one-copy rule.

- Updated dependencies [fa57f75]
- Updated dependencies [3f96740]
  - @kud/gh-ink@0.53.0

## 0.1.103

### Patch Changes

- 947407c: `q` hands the terminal back.

  The inbox quit with `process.exit(0)` from the browse screen and from the empty-and-failed screen, which killed the process under Ink before it could unmount — the alternate screen was left up and whatever was on it stayed on the user's terminal. Both now call Ink's own `exit()`, which unmounts, restores the screen and then lets the process end. The drills still close on `q` as well as `esc`; making `q` quit from inside them waits on their text fields reporting focus, or a letter typed into a reply would end the app.

  Every package pins `@kud/ink-ui` 0.28.2 together, per the one-copy rule: it brings `useAppKeys`, `Page` and the footer tail that the rest of the fleet has moved to, so cockpit's hosts can adopt them without a second copy of the library in the process.

- Updated dependencies [947407c]
- Updated dependencies [da4c77c]
  - @kud/gh-ink@0.52.1

## 0.1.102

### Patch Changes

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

- Updated dependencies [1897583]
  - @kud/gh-ink@0.52.0

## 0.1.101

### Patch Changes

- Updated dependencies [854b8ac]
  - @kud/gh-ink@0.51.2

## 0.1.100

### Patch Changes

- Updated dependencies [17c1553]
  - @kud/gh-ink@0.51.1

## 0.1.99

### Patch Changes

- Updated dependencies [65628c9]
  - @kud/gh-ink@0.51.0

## 0.1.98

### Patch Changes

- Updated dependencies [5bab71b]
  - @kud/gh-ink@0.50.2

## 0.1.97

### Patch Changes

- @kud/gh-ink@0.50.1

## 0.1.96

### Patch Changes

- Updated dependencies [befcc51]
  - @kud/gh@0.16.0
  - @kud/gh-ink@0.50.0

## 0.1.95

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

## 0.1.94

### Patch Changes

- Updated dependencies [61bfa03]
  - @kud/gh-ink@0.48.0

## 0.1.93

### Patch Changes

- Updated dependencies [1170b7d]
  - @kud/gh-ink@0.47.0

## 0.1.92

### Patch Changes

- Updated dependencies [aa5cded]
  - @kud/gh@0.15.0
  - @kud/gh-ink@0.46.3

## 0.1.91

### Patch Changes

- @kud/gh-ink@0.46.2

## 0.1.90

### Patch Changes

- Updated dependencies [66f058d]
  - @kud/gh@0.14.0
  - @kud/gh-ink@0.46.1

## 0.1.89

### Patch Changes

- Updated dependencies [b490782]
  - @kud/gh-ink@0.46.0

## 0.1.88

### Patch Changes

- Updated dependencies [2d3564b]
- Updated dependencies [c391557]
  - @kud/gh@0.13.0
  - @kud/gh-ink@0.45.10

## 0.1.87

### Patch Changes

- @kud/gh-ink@0.45.9

## 0.1.86

### Patch Changes

- Updated dependencies [a853ce5]
  - @kud/gh@0.12.3
  - @kud/gh-ink@0.45.8

## 0.1.85

### Patch Changes

- Updated dependencies [8c0c4f2]
  - @kud/gh-ink@0.45.7

## 0.1.84

### Patch Changes

- Updated dependencies [cd62fd9]
  - @kud/gh@0.12.2
  - @kud/gh-ink@0.45.6

## 0.1.83

### Patch Changes

- Updated dependencies [9dd17b8]
  - @kud/gh@0.12.1
  - @kud/gh-ink@0.45.5

## 0.1.82

### Patch Changes

- Updated dependencies [d58b360]
  - @kud/gh-ink@0.45.4

## 0.1.81

### Patch Changes

- Updated dependencies [c81de33]
  - @kud/gh-ink@0.45.3

## 0.1.80

### Patch Changes

- Updated dependencies [02a44d2]
- Updated dependencies [89bbec5]
- Updated dependencies [c69d97f]
- Updated dependencies [31d78d9]
  - @kud/gh-ink@0.45.2

## 0.1.79

### Patch Changes

- Updated dependencies [142abc6]
  - @kud/gh-ink@0.45.1

## 0.1.78

### Patch Changes

- Updated dependencies [5e4b549]
  - @kud/gh@0.12.0
  - @kud/gh-ink@0.45.0

## 0.1.77

### Patch Changes

- Updated dependencies [b18d54a]
  - @kud/gh-ink@0.44.5

## 0.1.76

### Patch Changes

- @kud/gh-ink@0.44.4

## 0.1.75

### Patch Changes

- Updated dependencies [9e67e56]
- Updated dependencies [b5512f9]
  - @kud/gh-ink@0.44.3
  - @kud/gh@0.11.0

## 0.1.74

### Patch Changes

- Updated dependencies [089678d]
  - @kud/gh-ink@0.44.2

## 0.1.73

### Patch Changes

- 8be6855: `@kud/ink-ui@0.22.0`, which takes the sliding underline off the tab bar. The rule lands under the active tab on the frame the tab changes, and the highlight lands with it — no travel, no lead-and-follow.

  It reaches the cockpit through this bump rather than through anything here, and it is worth a line because the tab bar is the one component drawn across the top of every screen: a half-tuned animation there is the first thing the eye goes to and the last thing that should be asking for attention. The slide was three releases of tuning that had not converged, so it was parked whole on `feat/tabs-underline-animation` upstream — step count, ease shape and the lead/follow split intact — to be finished rather than rewritten. Tab markers are untouched.

  All six packages move together, which is the invariant this repo now states outright: a second copy of the component library in one process is a module-level singleton configured in one instance and read from the other.

- Updated dependencies [a634508]
- Updated dependencies [8be6855]
  - @kud/gh-ink@0.44.1

## 0.1.72

### Patch Changes

- 858fd78: One `@kud/ink-ui` in the tree instead of two. These three CLIs sat on `0.8.0` while `gh-ink` and `gh-cockpit` moved to `0.21.0`, so npm hoisted one copy and nested the other — and two copies of a component library in one process is the shape of bug where a module-level singleton is configured in one instance and read from the other. It had not bitten yet because ink-ui's only such singleton is `setIconMode`/`getIconMode`, which nothing here calls; that is luck rather than design, and luck is not a dependency policy.

  Nothing renders differently. All three import exactly one thing — `colors` — and the token object is unchanged across the seven minors. What the bump actually buys is the hazard going away and, incidentally, `node_modules/@kud/ink-ui/AGENTS.md`, which `0.16.0` began shipping inside the package: the brief that says which components own their own Ink `useInput` and which are presentational. A pin below `0.16.0` left nothing there to read.

  `npm ls @kud/ink-ui` now reports a single version with every line `deduped`. That is the check worth re-running after any dependency edit here, and the repo's `CLAUDE.md` says so.

- Updated dependencies [21cc38e]
  - @kud/gh-ink@0.44.0

## 0.1.71

### Patch Changes

- Updated dependencies [0f9e7ae]
  - @kud/gh-ink@0.43.3

## 0.1.70

### Patch Changes

- Updated dependencies [608e7db]
  - @kud/gh-ink@0.43.2

## 0.1.69

### Patch Changes

- Updated dependencies [154daf6]
  - @kud/gh-ink@0.43.1

## 0.1.68

### Patch Changes

- Updated dependencies [07dd4f5]
  - @kud/gh-ink@0.43.0

## 0.1.67

### Patch Changes

- Updated dependencies [c426058]
  - @kud/gh-ink@0.42.1

## 0.1.66

### Patch Changes

- Updated dependencies [cbcbd71]
  - @kud/gh-ink@0.42.0

## 0.1.65

### Patch Changes

- Updated dependencies [9caaa21]
- Updated dependencies [9caaa21]
  - @kud/gh-ink@0.41.0

## 0.1.64

### Patch Changes

- Updated dependencies [1eccd9f]
  - @kud/gh-ink@0.40.0

## 0.1.63

### Patch Changes

- Updated dependencies [3d39e01]
  - @kud/gh-ink@0.39.0

## 0.1.62

### Patch Changes

- Updated dependencies [5c5ac59]
  - @kud/gh-ink@0.38.1

## 0.1.61

### Patch Changes

- Updated dependencies [9a8b4f4]
  - @kud/gh-ink@0.38.0

## 0.1.60

### Patch Changes

- Updated dependencies [734b44b]
  - @kud/gh-ink@0.37.0

## 0.1.59

### Patch Changes

- Updated dependencies [bbd0093]
  - @kud/gh-ink@0.36.0

## 0.1.58

### Patch Changes

- Updated dependencies [a172214]
  - @kud/gh-ink@0.35.0

## 0.1.57

### Patch Changes

- Updated dependencies [73ae70c]
- Updated dependencies [6de6467]
  - @kud/gh-ink@0.34.0

## 0.1.56

### Patch Changes

- Updated dependencies [84bfccd]
  - @kud/gh-ink@0.33.0

## 0.1.55

### Patch Changes

- Updated dependencies [7db3723]
  - @kud/gh-ink@0.32.2

## 0.1.54

### Patch Changes

- Updated dependencies [ea0cf29]
  - @kud/gh-ink@0.32.1

## 0.1.53

### Patch Changes

- Updated dependencies [2abcca7]
- Updated dependencies [2abcca7]
  - @kud/gh-ink@0.32.0
  - @kud/gh@0.9.0

## 0.1.52

### Patch Changes

- Updated dependencies [dc24239]
  - @kud/gh-ink@0.31.0

## 0.1.51

### Patch Changes

- Updated dependencies [b21b0d3]
- Updated dependencies [bed906b]
  - @kud/gh@0.8.0
  - @kud/gh-ink@0.30.0

## 0.1.50

### Patch Changes

- Updated dependencies [66f4202]
  - @kud/gh-ink@0.29.1

## 0.1.49

### Patch Changes

- Updated dependencies [6da6332]
  - @kud/gh-ink@0.29.0

## 0.1.48

### Patch Changes

- Updated dependencies [9838fef]
  - @kud/gh-ink@0.28.0

## 0.1.47

### Patch Changes

- Updated dependencies [e4c3104]
  - @kud/gh-ink@0.27.0

## 0.1.46

### Patch Changes

- Updated dependencies [27ee390]
- Updated dependencies [f7f2386]
  - @kud/gh-ink@0.26.5
  - @kud/gh@0.7.1

## 0.1.45

### Patch Changes

- Updated dependencies [230f4f0]
  - @kud/gh@0.7.0
  - @kud/gh-ink@0.26.4

## 0.1.44

### Patch Changes

- Updated dependencies [c040209]
  - @kud/gh-ink@0.26.3

## 0.1.43

### Patch Changes

- Updated dependencies [03960d1]
  - @kud/gh-ink@0.26.2

## 0.1.42

### Patch Changes

- Updated dependencies [8ad4867]
  - @kud/gh-ink@0.26.1

## 0.1.41

### Patch Changes

- Updated dependencies [d06a81b]
- Updated dependencies [aa9ae55]
  - @kud/gh-ink@0.26.0
  - @kud/gh@0.6.0

## 0.1.40

### Patch Changes

- Updated dependencies [189b758]
- Updated dependencies [e0c7f1a]
  - @kud/gh-ink@0.25.0

## 0.1.39

### Patch Changes

- Updated dependencies [90abb23]
  - @kud/gh-ink@0.24.0

## 0.1.38

### Patch Changes

- Updated dependencies [4295ada]
- Updated dependencies [48d06d8]
  - @kud/gh-ink@0.23.3

## 0.1.37

### Patch Changes

- Updated dependencies [352a7e9]
  - @kud/gh-ink@0.23.2

## 0.1.36

### Patch Changes

- Updated dependencies [fd2a3ca]
  - @kud/gh-ink@0.23.1

## 0.1.35

### Patch Changes

- Updated dependencies [09c027c]
- Updated dependencies [e8bb5d2]
  - @kud/gh-ink@0.23.0

## 0.1.34

### Patch Changes

- Updated dependencies [bf0b639]
  - @kud/gh-ink@0.22.1

## 0.1.33

### Patch Changes

- Updated dependencies [812676e]
- Updated dependencies [d670704]
  - @kud/gh-ink@0.22.0

## 0.1.32

### Patch Changes

- Updated dependencies [14a7ca4]
- Updated dependencies [10473fc]
  - @kud/gh-ink@0.21.0

## 0.1.31

### Patch Changes

- Updated dependencies [1ccd3fe]
  - @kud/gh-ink@0.20.0

## 0.1.30

### Patch Changes

- Updated dependencies [fe461c7]
  - @kud/gh-ink@0.19.0

## 0.1.29

### Patch Changes

- Updated dependencies [1f680d9]
- Updated dependencies [b38f3d5]
- Updated dependencies [84604c6]
  - @kud/gh-ink@0.18.0

## 0.1.28

### Patch Changes

- Updated dependencies [e4dbd10]
  - @kud/gh-ink@0.17.0

## 0.1.27

### Patch Changes

- Updated dependencies [babb7f7]
  - @kud/gh-ink@0.16.4

## 0.1.26

### Patch Changes

- Updated dependencies [a8b34ce]
  - @kud/gh-ink@0.16.3

## 0.1.25

### Patch Changes

- Updated dependencies [64abc24]
  - @kud/gh-ink@0.16.2

## 0.1.24

### Patch Changes

- Updated dependencies [b876da7]
  - @kud/gh-ink@0.16.1

## 0.1.23

### Patch Changes

- Updated dependencies [505607b]
- Updated dependencies [84ef5b4]
  - @kud/gh-ink@0.16.0

## 0.1.22

### Patch Changes

- Updated dependencies [a37b400]
- Updated dependencies [79616e5]
  - @kud/gh-ink@0.15.0

## 0.1.21

### Patch Changes

- Updated dependencies [e3624a0]
  - @kud/gh-ink@0.14.0

## 0.1.20

### Patch Changes

- Updated dependencies [04138cc]
  - @kud/gh-ink@0.13.0

## 0.1.19

### Patch Changes

- Updated dependencies [0fc3007]
  - @kud/gh-ink@0.12.0

## 0.1.18

### Patch Changes

- Updated dependencies [bc5459b]
  - @kud/gh-ink@0.11.1

## 0.1.17

### Patch Changes

- Updated dependencies [fabc8cb]
  - @kud/gh-ink@0.11.0

## 0.1.16

### Patch Changes

- Updated dependencies [0ac0503]
  - @kud/gh-ink@0.10.0

## 0.1.15

### Patch Changes

- Updated dependencies [ed3aa1e]
  - @kud/gh-ink@0.9.1

## 0.1.14

### Patch Changes

- Updated dependencies [fcd8a26]
  - @kud/gh-ink@0.9.0

## 0.1.13

### Patch Changes

- Updated dependencies [5c867a0]
  - @kud/gh-ink@0.8.1

## 0.1.12

### Patch Changes

- Updated dependencies [7be0454]
- Updated dependencies [7be0454]
  - @kud/gh-ink@0.8.0
  - @kud/gh@0.5.1

## 0.1.11

### Patch Changes

- Updated dependencies [37586f4]
  - @kud/gh@0.5.0
  - @kud/gh-ink@0.7.1

## 0.1.10

### Patch Changes

- Updated dependencies [9fcc195]
  - @kud/gh-ink@0.7.0

## 0.1.9

### Patch Changes

- Updated dependencies
  - @kud/gh-ink@0.6.0

## 0.1.8

### Patch Changes

- Updated dependencies
  - @kud/gh@0.4.1
  - @kud/gh-ink@0.5.3

## 0.1.7

### Patch Changes

- Updated dependencies [67c40eb]
  - @kud/gh@0.4.0
  - @kud/gh-ink@0.5.2

## 0.1.6

### Patch Changes

- Updated dependencies [1bdf706]
  - @kud/gh@0.3.0
  - @kud/gh-ink@0.5.1

## 0.1.5

### Patch Changes

- Updated dependencies [cd60c53]
  - @kud/gh-ink@0.5.0

## 0.1.4

### Patch Changes

- Updated dependencies [2779c4c]
- Updated dependencies [2779c4c]
  - @kud/gh-ink@0.4.0

## 0.1.3

### Patch Changes

- Updated dependencies [abb024f]
- Updated dependencies [c5ad810]
  - @kud/gh-ink@0.3.1

## 0.1.2

### Patch Changes

- Updated dependencies [04ffe69]
  - @kud/gh-ink@0.3.0

## 0.1.1

### Patch Changes

- Updated dependencies [f476456]
- Updated dependencies [f476456]
  - @kud/gh-ink@0.2.0
  - @kud/gh@0.2.0
