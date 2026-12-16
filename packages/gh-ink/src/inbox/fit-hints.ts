type Hints = [string, string][]

// Kept whatever the width: how to leave where you are, and where every key a
// narrow footer dropped is still listed.
const KEPT = new Set(["⇥/esc", "⌫", "?", "q"])

const GAP = 2 // FooterHints' columnGap

const widthOf = (hints: Hints): number =>
  hints.reduce((sum, [key, label]) => sum + key.length + 1 + label.length, 0) +
  GAP * Math.max(0, hints.length - 1)

/**
 * The hints that fit on ONE line of `cols`, dropping from the right and never
 * the ways out.
 *
 * `FooterHints` wraps, and the frame's height budget pays for a single footer
 * row. A second line made the frame one row taller than the terminal, and Ink
 * answers a frame that tall by clearing the whole screen on every render — so
 * each arrow key flashed the board at 100 columns and not at 105, the width
 * where a footer naming its rail happened to fit. Hosts add hints of their own,
 * so no fixed list is short enough; it has to be measured.
 */
export const fitHints = (hints: Hints, cols: number): Hints => {
  const kept = [...hints]
  while (widthOf(kept) > cols) {
    const at = kept.findLastIndex(([key]) => !KEPT.has(key))
    if (at < 0) break
    kept.splice(at, 1)
  }
  return kept
}
