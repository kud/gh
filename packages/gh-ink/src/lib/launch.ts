import type { ReactNode } from "react"
import { writeSync } from "node:fs"
import { render } from "ink"
import { pendingWrites } from "./writes.js"

/** An end the reader should be told about in plain words, not as a stack. */
export class ExitMessage extends Error {}

const say = (line: string) => writeSync(2, `${line}\n`)

// No deadline: cutting a write halfway is worse than a late prompt, and Ctrl-C
// still leaves, the terminal being out of raw mode by then.
const settleWrites = async (name: string): Promise<boolean> => {
  let ok = true
  for (let writes = pendingWrites(); writes.length; writes = pendingWrites()) {
    for (const { label } of writes)
      say(`${name}: finishing ${label} (Ctrl-C to abandon it)`)
    await Promise.all(
      writes.map(async ({ label, ended }) => {
        const problem = await ended
        if (problem === null) return
        ok = false
        say(`${name}: failed, ${problem}: ${label}`)
      }),
    )
  }
  return ok
}

/**
 * Run a full-screen app to its end, then leave. Ink gives the screen back on
 * `q`, but Node stays up for as long as a `gh` is unanswered, so the prompt came
 * when the fetch did. Pending reads are dropped; pending writes are named on
 * stderr and waited for, and one that fails makes the exit code 1.
 */
export const launch = async (name: string, app: ReactNode): Promise<never> => {
  let ok = true
  try {
    await render(app, { alternateScreen: true }).waitUntilExit()
  } catch (e) {
    // Ink drew it on the alternate screen, which is gone.
    ok = false
    say(
      e instanceof ExitMessage
        ? `✗ ${e.message}`
        : `${name}: ${(e as Error)?.stack ?? e}`,
    )
  }
  if (!(await settleWrites(name))) ok = false
  process.exit(ok ? process.exitCode : 1)
}
