---
"@kud/gh-cockpit": patch
"@kud/gh-pr-comments": patch
"@kud/gh-pr-health": patch
"@kud/gh-webhook-replay": patch
---

The four packages that ship `@kud/ink-ui` now pin 0.51.0, up from 0.50.1, all on the one version so the workspace still resolves a single copy. The visible change is the tab strip in a terminal too narrow for every tab: it says `tab 1 of 7` where it said `1 of 7`.
