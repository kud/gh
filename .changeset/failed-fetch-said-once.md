---
"@kud/gh-ink": minor
---

When the first fetch failed, the inbox could print its reason twice and kept a spinner turning beside it. A host that retries and explains its own fetch hands the inbox a finished sentence, and the inbox ran it through its own table again, so the screen read "gh is not authenticated (gh is not authenticated. Run `gh auth login`. …)". Only what `gh` itself wrote on stderr is mapped now; an error the host built is shown as the host wrote it, which also stops another source's `401` being blamed on `gh`. The reserved focus row no longer spins once the fetch is over: after a failure it keeps its place and its label, and when nothing is open it shows the answer the fetch brought. `FocusSlotLine` takes a `settled` prop for hosts that draw the row themselves.
