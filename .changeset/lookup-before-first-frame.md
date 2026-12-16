---
"@kud/gh-ink": minor
"@kud/gh-cockpit": minor
"@kud/gh-pr-comments": patch
"@kud/gh-pr-health": patch
"@kud/gh-webhook-replay": patch
---

Run without an argument, the three CLIs asked `gh` which pull request or repository they were standing in before drawing anything. A slow answer left an empty terminal, and `q` did nothing until it came. They now open on a loading screen at once, and `q` and `ctrl+c` leave straight away. When nothing is found, the message is still printed on the normal screen with exit code 1, and now carries the reason `gh` gave under it. The screen is exported from `@kud/gh-ink` and `@kud/gh-cockpit` as `Lookup`, with `renderLookup` to mount it and see the process out.
