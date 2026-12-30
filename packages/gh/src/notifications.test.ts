import { beforeEach, describe, expect, it, vi } from "vitest"
import { execa } from "execa"
import {
  createNotificationsProbe,
  ghRestWithHeaders,
  parseHttpResponse,
  probeNotifications,
} from "./index.js"

vi.mock("execa", () => ({ execa: vi.fn() }))
const mockedExeca = vi.mocked(execa)
const stdout = (s: string) => ({ stdout: s }) as never

beforeEach(() => mockedExeca.mockReset())

describe("parseHttpResponse", () => {
  it("parses status, lowercased headers and body on 200", () => {
    const raw = [
      "HTTP/2.0 200 OK",
      "Last-Modified: Wed, 30 Dec 2026 10:00:00 GMT",
      "X-Poll-Interval: 60",
      "Content-Type: application/json",
      "",
      '[{"id":"1"}]',
    ].join("\r\n")

    expect(parseHttpResponse(raw)).toEqual({
      status: 200,
      headers: {
        "last-modified": "Wed, 30 Dec 2026 10:00:00 GMT",
        "x-poll-interval": "60",
        "content-type": "application/json",
      },
      body: '[{"id":"1"}]',
    })
  })

  it("parses 304 Not Modified with an empty body", () => {
    const raw = [
      "HTTP/2.0 304 Not Modified",
      "Last-Modified: Wed, 30 Dec 2026 10:00:00 GMT",
      "X-Poll-Interval: 60",
      "",
      "",
    ].join("\r\n")

    expect(parseHttpResponse(raw)).toEqual({
      status: 304,
      headers: {
        "last-modified": "Wed, 30 Dec 2026 10:00:00 GMT",
        "x-poll-interval": "60",
      },
      body: "",
    })
  })

  it("keeps the final response block after a redirect or 100 header", () => {
    const raw = [
      "HTTP/1.1 301 Moved Permanently",
      "Location: https://api.github.com/notifications",
      "",
      "HTTP/2.0 200 OK",
      "Last-Modified: Wed, 30 Dec 2026 10:05:00 GMT",
      "",
      "[]",
    ].join("\n")

    expect(parseHttpResponse(raw)).toEqual({
      status: 200,
      headers: { "last-modified": "Wed, 30 Dec 2026 10:05:00 GMT" },
      body: "[]",
    })
  })
})

describe("ghRestWithHeaders", () => {
  it("passes -i, method, headers and fields to gh api", async () => {
    mockedExeca.mockResolvedValueOnce(
      stdout("HTTP/2.0 304 Not Modified\r\nX-Poll-Interval: 60\r\n\r\n"),
    )

    const res = await ghRestWithHeaders("notifications", {
      method: "GET",
      headers: { "If-Modified-Since": "Wed, 30 Dec 2026 10:00:00 GMT" },
      fields: { all: "false" },
    })

    expect(res.status).toBe(304)
    expect(mockedExeca).toHaveBeenCalledWith("gh", [
      "api",
      "-i",
      "notifications",
      "-X",
      "GET",
      "-H",
      "If-Modified-Since: Wed, 30 Dec 2026 10:00:00 GMT",
      "-f",
      "all=false",
    ])
  })
})

describe("probeNotifications", () => {
  it("reports changed=false on 304 and preserves the watermark", async () => {
    const since = "Wed, 30 Dec 2026 10:00:00 GMT"
    mockedExeca.mockResolvedValueOnce(
      stdout("HTTP/2.0 304 Not Modified\r\nX-Poll-Interval: 60\r\n\r\n"),
    )

    const res = await probeNotifications(since)
    expect(res).toEqual({
      changed: false,
      status: 304,
      lastModified: since,
      pollIntervalSeconds: 60,
    })
  })

  it("reports changed=true on 200 with the updated Last-Modified header", async () => {
    mockedExeca.mockResolvedValueOnce(
      stdout(
        "HTTP/2.0 200 OK\r\nLast-Modified: Wed, 30 Dec 2026 10:02:00 GMT\r\nX-Poll-Interval: 90\r\n\r\n[]",
      ),
    )

    const res = await probeNotifications()
    expect(res).toEqual({
      changed: true,
      status: 200,
      lastModified: "Wed, 30 Dec 2026 10:02:00 GMT",
      pollIntervalSeconds: 90,
    })
  })
})

describe("createNotificationsProbe", () => {
  it("seeds on first call, skips on 304, fires on 200, and honours X-Poll-Interval", async () => {
    let clock = 1_000_000
    const probe = createNotificationsProbe({ now: () => clock })

    // First call seeds Last-Modified without triggering a redundant fetch.
    mockedExeca.mockResolvedValueOnce(
      stdout(
        "HTTP/2.0 200 OK\r\nLast-Modified: Wed, 30 Dec 2026 10:00:00 GMT\r\nX-Poll-Interval: 60\r\n\r\n[]",
      ),
    )
    expect(await probe()).toBe(false)
    expect(mockedExeca).toHaveBeenCalledTimes(1)

    // Calling again inside X-Poll-Interval does not even shell out.
    clock += 30_000
    expect(await probe()).toBe(false)
    expect(mockedExeca).toHaveBeenCalledTimes(1)

    // After 60s, sends If-Modified-Since; 304 returns false.
    clock += 30_000
    mockedExeca.mockResolvedValueOnce(
      stdout(
        "HTTP/2.0 304 Not Modified\r\nLast-Modified: Wed, 30 Dec 2026 10:00:00 GMT\r\nX-Poll-Interval: 60\r\n\r\n",
      ),
    )
    expect(await probe()).toBe(false)
    expect(mockedExeca).toHaveBeenLastCalledWith("gh", [
      "api",
      "-i",
      "notifications",
      "-X",
      "GET",
      "-H",
      "If-Modified-Since: Wed, 30 Dec 2026 10:00:00 GMT",
    ])

    // Next tick returns 200 with a newer watermark -> true.
    clock += 60_000
    mockedExeca.mockResolvedValueOnce(
      stdout(
        "HTTP/2.0 200 OK\r\nLast-Modified: Wed, 30 Dec 2026 10:02:00 GMT\r\nX-Poll-Interval: 60\r\n\r\n[{}]",
      ),
    )
    expect(await probe()).toBe(true)

    // Following tick sends the new watermark.
    clock += 60_000
    mockedExeca.mockResolvedValueOnce(
      stdout("HTTP/2.0 304 Not Modified\r\nX-Poll-Interval: 60\r\n\r\n"),
    )
    expect(await probe()).toBe(false)
    expect(mockedExeca).toHaveBeenLastCalledWith("gh", [
      "api",
      "-i",
      "notifications",
      "-X",
      "GET",
      "-H",
      "If-Modified-Since: Wed, 30 Dec 2026 10:02:00 GMT",
    ])
  })
})
