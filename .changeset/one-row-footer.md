---
"@kud/gh-ink": patch
"@kud/gh-cockpit": patch
---

On a narrow terminal the inbox flashed on every key. The footer wrapped onto a second line once its hints no longer fitted, the frame came out a row taller than the terminal, and Ink clears the whole screen on every render of a frame that tall. The footer now stays on one line: it drops hints from the right until the rest fit, and never drops the way back, `? help` or `q quit`. The same thing happened in three other places. A long breadcrumb wrapped the header inside a drill, and is now shortened in the middle so the item's number survives. The search line, the failure line and the CI line could wrap too, and now hold one row. The "auto-refresh paused" line was never counted in the frame's height at all, at any width, and now comes out of the list.
