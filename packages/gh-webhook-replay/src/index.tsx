import React, { useEffect, useState } from "react"
import { Box, Text, useApp, useInput, useWindowSize } from "ink"
import { colors } from "@kud/ink-ui"
import {
  fetchHookContexts,
  fetchHooks,
  fetchLatestPrDeliveryId,
  replayDelivery,
  replayLatestPrDelivery,
  resolveCurrentRepo,
} from "@kud/gh"
import { launch, renderLookup, trackWrite } from "@kud/gh-ink"
import { hookLabel, HookList, type HookWithContexts } from "./hook-list.js"

type Phase = "loading" | "pick" | "replaying" | "done" | "error"

// The title, the footer and the blank line each keeps from the list.
const CHROME_ROWS = 4

const App = ({ repo }: { repo: string }) => {
  const { exit } = useApp()
  const { rows } = useWindowSize()
  const [phase, setPhase] = useState<Phase>("loading")
  const [hooks, setHooks] = useState<HookWithContexts[]>([])
  const [cursor, setCursor] = useState(0)
  const [msg, setMsg] = useState("")

  useEffect(() => {
    fetchHooks(repo)
      .then(async (hs) => {
        const withContexts = await Promise.all(
          hs.map(async (h) => ({
            ...h,
            contexts: await fetchHookContexts(repo, h.id),
          })),
        )
        setHooks(withContexts)
        setPhase("pick")
      })
      .catch((e: Error) => {
        setMsg(e.message)
        setPhase("error")
      })
  }, [])

  useEffect(() => {
    if (phase !== "done" && phase !== "error") return
    const t = setTimeout(exit, 1800)
    return () => clearTimeout(t)
  }, [phase])

  useInput((input, key) => {
    if (input === "q") return exit()
    if (phase !== "pick") return
    if (key.upArrow || input === "k") setCursor((c) => Math.max(0, c - 1))
    if (key.downArrow || input === "j")
      setCursor((c) => Math.min(hooks.length - 1, c + 1))
    if (key.return) {
      const hook = hooks[cursor]
      setPhase("replaying")
      trackWrite(
        `replay ${hookLabel(hook)} on ${repo}`,
        fetchLatestPrDeliveryId(repo, hook.id).then((id) =>
          replayDelivery(repo, hook.id, id).then(() => id),
        ),
      )
        .then((id) => {
          setMsg(`delivery ${id}`)
          setPhase("done")
        })
        .catch((e: Error) => {
          setMsg(e.message)
          setPhase("error")
        })
    }
  })

  if (phase === "loading")
    return <Text color={colors.info}>Fetching webhooks…</Text>
  if (phase === "replaying")
    return <Text color={colors.info}>Replaying latest pull_request…</Text>
  if (phase === "done")
    return (
      <Text color={colors.success}>
        ✓ Webhook replayed on {repo} · {msg}
      </Text>
    )
  if (phase === "error") return <Text color={colors.error}>✗ {msg}</Text>

  return (
    <Box flexDirection="column">
      <Text bold color={colors.accent} wrap="truncate-end">
        {repo} <Text dimColor>· pick a webhook to replay</Text>
      </Text>
      <Box flexDirection="column" marginTop={1}>
        <HookList hooks={hooks} cursor={cursor} rows={rows - CHROME_ROWS} />
      </Box>
      <Box marginTop={1}>
        <Text dimColor>↑↓ move · ↵ replay · q quit</Text>
      </Box>
    </Box>
  )
}

const NAME = "gh-webhook-replay"

const NO_REPO = "No repo — run inside a git repo, or pass owner/repo"

const main = async () => {
  const args = process.argv.slice(2)
  const hookIdx = args.indexOf("--hook")
  const hookPattern = hookIdx >= 0 ? args[hookIdx + 1] : undefined
  const positional = args.find(
    (a, i) => !a.startsWith("-") && i !== hookIdx + 1,
  )

  // Command mode: replay the latest pull_request delivery on the matched hook.
  if (hookPattern) {
    const repo =
      positional ??
      (await resolveCurrentRepo().catch(() => {
        console.error(`✗ ${NO_REPO}`)
        process.exit(1)
      }))
    try {
      const { hook, deliveryId } = await replayLatestPrDelivery(
        repo,
        hookPattern,
      )
      console.log(`✓ Webhook replayed on ${repo}`)
      console.log(`  ${hook.config.url} · delivery ${deliveryId}`)
    } catch (e) {
      console.error(`✗ ${(e as Error).message}`)
      process.exit(1)
    }
    return
  }

  if (positional) await launch(NAME, <App repo={positional} />)
  await renderLookup(NAME, {
    label: "Finding this repo…",
    find: resolveCurrentRepo,
    failure: NO_REPO,
    children: (repo) => <App repo={repo} />,
  })
}

void main()
