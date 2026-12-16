---
"@kud/gh-ink": minor
"@kud/gh-cockpit": minor
"@kud/gh-pr-comments": patch
"@kud/gh-pr-health": patch
"@kud/gh-webhook-replay": patch
---

Pressing `q` in the three CLIs while comments, checks or webhooks were still loading closed the screen, but the shell only came back once `gh` had answered. It now comes back at once. Something you asked to change is never cut that way: a reply, a resolve, a merge, a retrigger, a review request or a replay still in flight is named on the terminal and waited for, and if it fails the reason is printed and the exit code is 1. `ctrl+c` abandons the wait. `@kud/gh-ink` and `@kud/gh-cockpit` export what does this: `launch` runs a screen and sees the process out, `trackWrite` registers a change, and `pendingWrites` lists the ones in flight for a host with its own way out. The list includes the inbox's Unsubscribe from the keypress on, while it is still looking up the id and has not started the change itself. `renderLookup` takes the CLI's name first.
