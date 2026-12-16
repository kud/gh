---
"@kud/gh-webhook-replay": patch
---

A repository with more webhooks than the terminal has room for made the picker clear the whole screen on every key, because it drew all of them. It now draws the ones that fit around the cursor, with a `7–23 / 40` counter under them, and cuts a long event list at the edge instead of wrapping it. A list that fits looks as it did.
