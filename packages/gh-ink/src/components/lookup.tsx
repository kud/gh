import React, { useEffect, useState, type ReactNode } from "react"
import { Box, useApp, useInput, useStdin } from "ink"
import { FooterHints, LoadingScreen } from "@kud/ink-ui"
import { ExitMessage, launch } from "../lib/launch.js"
import { reasonOf } from "../lib/writes.js"

export type LookupProps<T> = {
  /** What is being looked for, in words: `Finding this branch's PR…`. */
  label: string
  find: () => Promise<T>
  /** What to say when it is not found: the way out, not the stack. */
  failure: string
  children: (found: T) => ReactNode
}

/**
 * A loading screen for the question a CLI has to answer before it can draw:
 * which repo, which PR. Renders `children` with the answer; a failure exits the
 * app with an error saying `failure` and the reason under it.
 */
export const Lookup = <T,>({
  label,
  find,
  failure,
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
        setFound({ value })
      },
      (e: unknown) => {
        if (!live) return
        const reason = reasonOf(e)
        exit(new ExitMessage(reason ? `${failure}\n  ${reason}` : failure))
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
 * `launch` a `Lookup`.
 *
 * The CLIs used to `await` the lookup and render afterwards, so a slow `gh`
 * left an empty terminal where `q` did nothing for as long as it took. A failure
 * is printed once the alternate screen is gone: drawn inside it, it would be
 * thrown away with it.
 */
export const renderLookup = <T,>(
  name: string,
  props: LookupProps<T>,
): Promise<never> => launch(name, <Lookup {...props} />)
