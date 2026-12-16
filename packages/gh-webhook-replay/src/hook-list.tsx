import React from "react"
import { Box, Text } from "ink"
import { colors } from "@kud/ink-ui"
import type { Hook } from "@kud/gh"

export type HookWithContexts = Hook & { contexts: string[] }

export const hookLabel = (hook: HookWithContexts): string => {
  if (hook.contexts.length > 0) return hook.contexts.join(", ")
  try {
    return (
      new URL(hook.config.url).pathname.replace(/^\/|\/$/g, "") || hook.name
    )
  } catch {
    return hook.name
  }
}
const hookHost = (hook: Hook): string => {
  try {
    return new URL(hook.config.url).hostname
  } catch {
    return hook.config.url
  }
}

const HOOK_ROWS = 2

/**
 * The hooks that fit in `rows`, around the cursor, with a counter line once
 * some do not.
 *
 * Every hook used to be drawn, and a frame taller than its terminal makes Ink
 * clear the whole screen on each key. Each line truncates for the same reason:
 * a hook subscribed to a dozen events wrapped, and a hook is priced at two rows.
 */
export const HookList = ({
  hooks,
  cursor,
  rows,
}: {
  hooks: HookWithContexts[]
  cursor: number
  rows: number
}) => {
  const fits = hooks.length * HOOK_ROWS <= rows
  const size = fits
    ? hooks.length
    : Math.max(1, Math.floor((rows - 1) / HOOK_ROWS))
  const start = Math.max(
    0,
    Math.min(cursor - Math.floor(size / 2), hooks.length - size),
  )
  return (
    <Box flexDirection="column">
      {hooks.slice(start, start + size).map((hook, i) => {
        const active = start + i === cursor
        return (
          <Box key={hook.id}>
            <Box flexShrink={0}>
              <Text color={colors.info}>{active ? "❯ " : "  "}</Text>
            </Box>
            <Box flexDirection="column">
              <Text
                bold={active}
                color={active ? colors.accent : undefined}
                wrap="truncate-end"
              >
                {hookLabel(hook)}
              </Text>
              <Text dimColor wrap="truncate-end">
                {hookHost(hook)} · {hook.events.join(", ")}
              </Text>
            </Box>
          </Box>
        )
      })}
      {fits ? null : (
        <Text dimColor>{`  ${start + 1}–${start + size} / ${hooks.length}`}</Text>
      )}
    </Box>
  )
}
