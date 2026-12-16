import React, { useRef, useState } from "react"
import { Box, Text, useInput } from "ink"
import { colors } from "@kud/ink-ui"
import {
  isFailCheck,
  isInconclusiveCheck,
  isPassCheck,
  mergePr,
  reRequestReviewer,
  rerunFailedRun,
  type PrCheck,
  type PrHealthData,
} from "@kud/gh"
import { trackWrite } from "../lib/writes.js"

// Four glyphs, never three: a check that was cancelled and one that is still
// running are both "not green", and collapsing them lost the only fact that
// tells you whether waiting will help. kud is colourblind, so the shape has to
// carry it — `-` reads as no result, `·` as not yet.
const checkIcon = (c: PrCheck): [string, string] =>
  isPassCheck(c)
    ? ["✓", colors.success]
    : isFailCheck(c)
      ? ["✗", colors.error]
      : isInconclusiveCheck(c)
        ? ["-", colors.warning]
        : ["·", colors.warning]

const checkLabel = (c: PrCheck) => {
  const name = c.context ?? c.name ?? ""
  return c.workflowName ? `${c.workflowName} / ${name}` : name
}
const checkUrl = (c: PrCheck) => c.detailsUrl ?? c.targetUrl ?? ""
const runIdOf = (url: string): string | null =>
  url.match(/\/runs\/(\d+)/)?.[1] ?? null

const reviewIcon = (state: string): [string, string] =>
  state === "APPROVED"
    ? ["✓", colors.success]
    : state === "CHANGES_REQUESTED"
      ? ["~", colors.warning]
      : ["·", colors.muted]

const MERGE: Record<string, [string, string]> = {
  CLEAN: ["ready", colors.success],
  BLOCKED: ["blocked", colors.error],
  DIRTY: ["has conflicts", colors.error],
  UNSTABLE: ["unstable", colors.warning],
  BEHIND: ["behind base", colors.warning],
}
const mergeText = (status: string): [string, string] =>
  MERGE[status] ?? ["checking…", colors.warning]

const Summary = ({
  label,
  icon,
  parts,
}: {
  label: string
  icon: string
  parts: [string, string][]
}) => (
  <Box>
    <Text>{"  "}</Text>
    <Text bold>{label.padEnd(10)}</Text>
    <Text>{icon + "  "}</Text>
    {parts.map(([text, color], i) => (
      <React.Fragment key={text + i}>
        {i > 0 && <Text dimColor>{" · "}</Text>}
        <Text color={color as any}>{text}</Text>
      </React.Fragment>
    ))}
  </Box>
)

export type HealthPanelProps = {
  repo: string
  number: number
  data: PrHealthData | null
  error: string | null
  reload: () => void
  // Fired when a check is activated (↵/l). The consumer decides what "open"
  // means — drill into an in-terminal log, or open the check's url in a browser.
  onOpenCheck: (check: PrCheck) => void
  // Fired once a merge has actually landed. Optional: a surface that only reads
  // health has nothing to do with it, and the panel still merges without one.
  onMerged?: () => void
}

// Content-only PR health panel (the consuming surface owns any chrome and the
// fetch): CI checks + reviews + merge status, the focused CLI mirror of the
// GitHub PR page minus the diff. `r` re-runs failed CI, `m` merges (with
// confirm), ↵/l activates a check (→ onOpenCheck) or re-requests a reviewer.
// Actions run against @kud/gh and call `reload` to refetch.
export const HealthPanel = ({
  repo,
  number,
  data,
  error,
  reload,
  onOpenCheck,
  onMerged,
}: HealthPanelProps) => {
  const [cursor, setCursor] = useState(0)
  const [note, setNote] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<"merge" | null>(null)
  const [busy, setBusy] = useState(false)

  const checks = (data?.statusCheckRollup ?? []).filter((c) =>
    (c.name ?? c.context)?.trim(),
  )
  const reviewers: [string, string][] = data
    ? Object.entries(
        data.reviews.reduce<Record<string, string>>(
          (acc, r) =>
            r.author?.login && r.author.login !== data.author?.login
              ? { ...acc, [r.author.login]: r.state }
              : acc,
          {},
        ),
      )
    : []
  const focusCount = checks.length + reviewers.length
  const safeCursor = Math.min(cursor, Math.max(0, focusCount - 1))
  const selected = safeCursor < checks.length ? checks[safeCursor] : undefined
  const selectedReviewer =
    safeCursor >= checks.length
      ? reviewers[safeCursor - checks.length]
      : undefined

  // Same tempo as the inbox flash, and the same reason to clear the old timer:
  // see showFlash in inbox.tsx.
  const noteTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const flash = (msg: string) => {
    setNote(msg)
    if (noteTimer.current) clearTimeout(noteTimer.current)
    noteTimer.current = setTimeout(() => setNote(null), 1500)
  }

  const act = async (
    msg: string,
    run: () => Promise<unknown>,
    onSuccess?: () => void,
  ) => {
    setBusy(true)
    setNote(`⋯ ${msg}…`)
    try {
      await trackWrite(`${msg} on ${repo}#${number}`, run())
      flash(`✓ ${msg}`)
      // A handler that navigates away REPLACES the reload rather than racing it.
      // Refetching a PR whose panel is about to unmount spends a request to learn
      // what we already know, and lands its setState on a dead component.
      if (onSuccess) onSuccess()
      else reload()
    } catch {
      flash(`✗ ${msg} failed`)
    } finally {
      setBusy(false)
    }
  }

  // Fail OR inconclusive, and the second half is the reason this action exists
  // at all for the case that prompted it: a job killed after six hours waiting
  // for a runner is precisely the one worth asking for again. Narrowing this to
  // isFailCheck when CANCELLED moved out of that set would have removed the fix
  // along with the false alarm.
  const retrigger = () => {
    const stuck = checks.find(
      (c) => (isFailCheck(c) || isInconclusiveCheck(c)) && runIdOf(checkUrl(c)),
    )
    const runId = stuck && runIdOf(checkUrl(stuck))
    if (!runId) return flash("No Actions run to retrigger")
    void act("retrigger CI", () => rerunFailedRun(repo, runId))
  }

  useInput((input, key) => {
    if (busy) return
    if (confirm === "merge") {
      // Without an onMerged the third argument is undefined and act() reloads,
      // which is exactly what this did before — so a host that never wired the
      // celebration keeps the old behaviour rather than losing the refresh.
      if (input === "y" || input === "Y")
        void act("merge", () => mergePr(repo, number), onMerged)
      setConfirm(null)
      return
    }
    if (key.upArrow || input === "k") setCursor((c) => Math.max(0, c - 1))
    if (key.downArrow || input === "j")
      setCursor((c) => Math.min(Math.max(0, focusCount - 1), c + 1))
    if (input === "r") return retrigger()
    if (input === "m") return void setConfirm("merge")
    if (key.return || input === "l") {
      if (selected) onOpenCheck(selected)
      else if (selectedReviewer) {
        const login = selectedReviewer[0]
        void act(`re-request ${login}`, () =>
          reRequestReviewer(repo, number, login),
        )
      }
    }
  })

  if (error) return <Text color={colors.error}>Error: {error}</Text>
  if (!data) return <Text color={colors.info}>Fetching status…</Text>

  const reviewerMap = Object.fromEntries(reviewers)
  const passed = checks.filter(isPassCheck).length
  const failed = checks.filter(isFailCheck).length
  const stale = checks.filter(isInconclusiveCheck).length
  const pending = checks.length - passed - failed - stale
  const approved = Object.values(reviewerMap).filter(
    (s) => s === "APPROVED",
  ).length
  const changesReq = Object.values(reviewerMap).filter(
    (s) => s === "CHANGES_REQUESTED",
  ).length

  const checkParts: [string, string][] = [[`${passed} passed`, colors.success]]
  if (failed > 0) checkParts.push([`${failed} failed`, colors.error])
  if (stale > 0) checkParts.push([`${stale} cancelled`, colors.warning])
  if (pending > 0) checkParts.push([`${pending} pending`, colors.warning])

  const reviewParts: [string, string][] = [
    approved > 0
      ? [`${approved} approved`, colors.success]
      : ["0 approved", "white"],
  ]
  if (changesReq > 0)
    reviewParts.push([`${changesReq} changes requested`, colors.error])
  if (data.reviewDecision === "REVIEW_REQUIRED")
    reviewParts.push(["review required", colors.warning])

  const [mText, mColor] = mergeText(data.mergeStateStatus)
  const checksIcon = failed > 0 ? "✗" : pending > 0 ? "·" : "✓"
  const reviewsIcon = changesReq > 0 ? "✗" : approved > 0 ? "✓" : "·"
  const mergeIcon = data.mergeStateStatus === "CLEAN" ? "✓" : "·"

  return (
    <Box flexDirection="column">
      <Summary label="Checks" icon={checksIcon} parts={checkParts} />
      <Box flexDirection="column">
        {checks.map((c, i) => {
          const [icon, color] = checkIcon(c)
          return (
            <Box key={checkLabel(c) + i}>
              <Text color={colors.info}>
                {i === safeCursor ? "  ❯ " : "    "}
              </Text>
              <Text color={color as any}>{icon + " "}</Text>
              <Text bold={i === safeCursor}>{checkLabel(c)}</Text>
              {i === safeCursor ? <Text dimColor>{"  ↵ open"}</Text> : null}
            </Box>
          )
        })}
      </Box>

      <Box marginTop={checks.length ? 1 : 0}>
        <Summary label="Reviews" icon={reviewsIcon} parts={reviewParts} />
      </Box>
      {reviewers.map(([login, state], j) => {
        const [icon, color] = reviewIcon(state)
        const active = safeCursor === checks.length + j
        return (
          <Box key={login}>
            <Text color={colors.info}>{active ? "  ❯ " : "    "}</Text>
            <Text color={color as any}>{icon + " "}</Text>
            <Text bold={active}>{login}</Text>
            {active ? <Text dimColor>{"  ↵ re-request"}</Text> : null}
          </Box>
        )
      })}

      <Box marginTop={reviewers.length ? 1 : 0}>
        <Summary label="Merge" icon={mergeIcon} parts={[[mText, mColor]]} />
      </Box>

      {confirm === "merge" ? (
        <Box marginTop={1}>
          <Text color={colors.warning}>
            {`  Merge #${number}?  `}
            <Text color={colors.success}>y</Text>
            <Text dimColor> confirm · any other key cancels</Text>
          </Text>
        </Box>
      ) : note ? (
        <Box marginTop={1}>
          <Text color={colors.success}>{"  " + note}</Text>
        </Box>
      ) : null}
    </Box>
  )
}
