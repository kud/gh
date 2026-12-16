---
"@kud/gh-cockpit": patch
---

The check log view worked through the whole log again each time the cockpit redrew, and its way of trimming trailing space took the square of a line's length. One 50,000-column padded line held the screen for over a second per redraw. The log is now worked through once, when it arrives, and a line costs only its length.
