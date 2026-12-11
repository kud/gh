---
"@kud/gh-cockpit": patch
"@kud/gh-pr-comments": patch
"@kud/gh-pr-health": patch
"@kud/gh-webhook-replay": patch
---

The four packages that ship `@kud/ink-ui` now pin 0.47.0, up from 0.43.0, all on the one version so the workspace still resolves a single copy. The visible change is the tab strip: a tab's warning tally, which was drawn as a loose `⚠ N` after the count chip and could read as belonging to the next tab, now sits inside the chip after the count, as `Review 2 ⚠ 1`. Nothing in this repository draws it differently; the placement is ink-ui's, and the inbox test that pinned the old position now pins the new one.
