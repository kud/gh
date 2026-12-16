import React, { useEffect, useState, type ReactNode } from "react"
import { Box, render, useApp, useInput, useStdin } from "ink"
import { FooterHints, LoadingScreen } from "@kud/ink-ui"

export type LookupProps<T> = {
  /** What is being looked for, in words: `Finding this branch's PR…`. */
  label: string
  find: () => Promise<T>
  /** What to say when it is not found: the way out, not the stack. */
  failure: string
  onFound?: () => void
  children: (found: T) => ReactNode
}

// `gh` says why on stderr ("not logged in", "no pull requests found"); execa
// hands it over beside a message that opens with the whole command line.
const reasonOf = (e: unknown): string =>
  ((e as { stderr?: string })?.stderr || (e as Error)?.message || "")
    .trim()
    .split("\n")[0]

/**
 * A loading screen for the question a CLI has to answer before it can draw:
 * which repo, which PR. Renders `children` with the answer; a failure exits the
 * app with an error saying `failure` and the reason under it.
 */
export const Lookup = <T,>({
  label,
  find,
  failure,
  onFound,
  children,
}: LookupProps<T>) => {
  const { exit } = useApp()
  const { isRawModeSupported } = useStdin()
  const [found, setFound] = useState<{ value: T } | null>(null)

  useEffect(() => {
    let live = true
    find().then(
      (value) => {
        if (!live) return
        onFound?.()
        setFound({ value })
      },
      (e: unknown) => {
        if (!live) return
        const reason = reasonOf(e)
        exit(new Error(reason ? `${failure}\n  ${reason}` : failure))
      },
    )
    return () => {
      live = false
    }
    // Asked once: a lookup is the launch's question, not a subscription.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Stands down once found — the screen it hands over to binds its own `q`.
  useInput(
    (input) => {
      if (input === "q") exit()
    },
    { isActive: !found && isRawModeSupported },
  )

  if (found) return <>{children(found.value)}</>
  return (
    <Box flexDirection="column">
      <LoadingScreen label={label} />
      <FooterHints hints={[["q", "quit"]]} />
    </Box>
  )
}

/**
 * Mount a `Lookup` full-screen and see the process out.
 *
 * The CLIs used to `await` the lookup and render afterwards, so a slow `gh`
 * left an empty terminal where `q` did nothing for as long as it took. Two
 * things the render alone does not give:
 *
 * - The failure is printed AFTER the alternate screen is gone. Drawn inside it,
 *   it would be thrown away with it.
 * - Leaving mid-lookup ends the process. The `gh` still running would otherwise
 *   hold the shell until it answered. Only mid-lookup: once the screen is up, a
 *   write the reader started before `q` is left to finish.
 */
export const renderLookup = async <T,>(
  props: Omit<LookupProps<T>, "onFound">,
): Promise<void> => {
  let found = false
  const app = render(
    <Lookup
      {...props}
      onFound={() => {
        found = true
      }}
    />,
    { alternateScreen: true },
  )
  try {
    await app.waitUntilExit()
  } catch (e) {
    if (found) throw e
    console.error(`✗ ${(e as Error).message}`)
    process.exit(1)
  }
  if (!found) process.exit()
}
