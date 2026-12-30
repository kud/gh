import { ghRestWithHeaders } from "./gh.js"

/**
 * Default interval for the conditional REST `/notifications` change probe.
 *
 * GitHub's own minimum poll interval on `/notifications` is 60 seconds
 * (`X-Poll-Interval: 60`), and a conditional `304 Not Modified` response costs
 * zero GraphQL points and zero REST rate-limit quota.
 */
export const NOTIFICATIONS_POLL_MS = 60_000

export type NotificationsProbeResult = {
  changed: boolean
  status: number
  lastModified?: string
  pollIntervalSeconds?: number
}

const parsePositiveInt = (raw?: string): number | undefined => {
  if (!raw || !/^\d+$/.test(raw)) return undefined
  const n = Number(raw)
  return n > 0 ? n : undefined
}

/**
 * Single conditional `GET /notifications` check. Sends `If-Modified-Since` when
 * a watermark is known so an unchanged inbox answers `304 Not Modified` at zero
 * GraphQL cost.
 */
export const probeNotifications = async (
  since?: string,
): Promise<NotificationsProbeResult> => {
  const res = await ghRestWithHeaders("notifications", {
    method: "GET",
    headers: since ? { "If-Modified-Since": since } : {},
  })
  const lastModified = res.headers["last-modified"] ?? since
  const pollIntervalSeconds = parsePositiveInt(res.headers["x-poll-interval"])
  return {
    changed: res.status !== 304 && res.status >= 200 && res.status < 300,
    status: res.status,
    ...(lastModified ? { lastModified } : {}),
    ...(pollIntervalSeconds ? { pollIntervalSeconds } : {}),
  }
}

export type NotificationsProbeOptions = {
  /** Seed watermark from an earlier check so the very first poll can answer true. */
  initialLastModified?: string
  /** Clock hook for deterministic tests. */
  now?: () => number
}

/**
 * Stateful `/notifications` change probe suitable for `@kud/gh-ink`'s
 * `changeProbe` prop.
 *
 * When constructed without an `initialLastModified` watermark, the first call
 * records GitHub's `Last-Modified` header and returns `false` so a freshly
 * mounted board does not immediately spend a full GraphQL fetch on news it
 * already loaded. Subsequent calls send `If-Modified-Since`, honour
 * `X-Poll-Interval`, return `false` on `304`, and return `true` only when
 * notifications actually moved.
 */
export const createNotificationsProbe = (
  options: NotificationsProbeOptions = {},
): (() => Promise<boolean>) => {
  let lastModified = options.initialLastModified
  let seeded = Boolean(options.initialLastModified)
  let nextAllowedAt = 0
  const clock = options.now ?? Date.now

  return async (): Promise<boolean> => {
    const now = clock()
    if (now < nextAllowedAt) return false

    const result = await probeNotifications(lastModified)
    if (result.lastModified) lastModified = result.lastModified
    if (result.pollIntervalSeconds)
      nextAllowedAt = now + result.pollIntervalSeconds * 1000

    if (!seeded) {
      seeded = true
      return false
    }
    return result.changed
  }
}
