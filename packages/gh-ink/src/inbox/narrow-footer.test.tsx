import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { EventEmitter } from "node:events"
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import React from "react"
import { render, Text } from "ink"
import { App } from "./inbox.js"
import { writeCache } from "./cache.js"
import { useChrome } from "./extension.js"
import { fitHints } from "./fit-hints.js"
import type { GHItem, Section } from "./inbox.js"

/*
 * A frame taller than its terminal makes Ink clear the whole screen on every
 * render, so one wrapped line is a flash per keypress. At 100 columns the
 * footer wrapped the moment a host's rail gave it one more hint, and inside a
 * drill the header's breadcrumb wrapped too. layout-height.test.tsx pins the
 * heights at 120 columns, where neither does.
 *
 * Mounted as a host mounts it — `debug` off, stdout a TTY, the alternate
 * screen — because the clear is the subject: debug mode never writes one, and
 * the primary screen erases by another sequence that this would not count.
 */
const CLEAR = `${String.fromCharCode(27)}[1;1H${String.fromCharCode(27)}[J`
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`, "g")
const DOWN = `${String.fromCharCode(27)}[B`

class FakeStdout extends EventEmitter {
  isTTY = true
  written = ""
  constructor(
    public columns: number,
    public rows: number,
  ) {
    super()
  }
  write = (chunk: string) => {
    this.written += chunk
    return true
  }
}

class FakeStdin extends EventEmitter {
  isTTY = true
  private buffer: string | null = null
  setEncoding() {}
  setRawMode() {}
  resume() {}
  pause() {}
  ref() {}
  unref() {}
  read = () => {
    const data = this.buffer
    this.buffer = null
    return data
  }
  press = (key: string) => {
    this.buffer = key
    this.emit("readable")
  }
}

const pr = (number: number): GHItem => ({
  kind: "pr",
  number,
  title: `pull request number ${number}`,
  repo: "acme/api-gateway",
  url: `https://github.com/acme/api-gateway/pull/${number}`,
  health: "waiting",
  age: "2d",
  ts: number,
  unresolved: 0,
  conversation: 0,
  indent: false,
})

const SECTIONS: Section[] = [
  {
    id: "a",
    label: "Mine",
    items: Array.from({ length: 60 }, (_, i) => pr(i + 1)),
  },
]
const RAIL = {
  title: "Roadmap, services and on-call",
  rows: [{ key: "SHOP-1", label: "Checkout" }],
}

const Drill = () => {
  useChrome({
    scope: "Retry a card the issuer declined, then say so · acme/api-gateway#1",
    hints: [
      ["v", "view diff"],
      ["c", "comments"],
      ["h", "checks and health"],
      ["m", "merge this pull request"],
    ],
  })
  return <Text>drill body</Text>
}

const pause = (ms = 60) => new Promise((resolve) => setTimeout(resolve, ms))

// A fixed wait is a bet on the machine: a loaded runner had drawn nothing after
// sixty milliseconds. So wait for the draw, then for it to settle.
const drawn = async (ready: () => boolean) => {
  for (let waited = 0; !ready() && waited < 3000; waited += 20) await pause(20)
  await pause()
}

const mount = async (
  cols: number,
  rows: number,
  cacheKey?: string,
  until = "pull request number",
) => {
  const stdout = new FakeStdout(cols, rows)
  const stdin = new FakeStdin()
  const instance = render(
    <App
      title="cockpit"
      fetcher={async () => ({
        sections: SECTIONS,
        login: "kud",
        sidebar: RAIL,
      })}
      detailFor={(() => <Drill />) as never}
      cacheKey={cacheKey}
    />,
    {
      stdout: stdout as never,
      stdin: stdin as never,
      interactive: true,
      alternateScreen: true,
      exitOnCtrlC: false,
      patchConsole: false,
    },
  )
  await drawn(() => stdout.written.includes(until))
  return {
    // What one key wrote: how often it cleared, and the text it drew.
    press: async (key: string) => {
      stdout.written = ""
      stdin.press(key)
      await drawn(() => stdout.written !== "")
      return {
        clears: stdout.written.split(CLEAR).length - 1,
        text: stdout.written.replace(ANSI, ""),
      }
    },
    seen: () => stdout.written.replace(ANSI, ""),
    done: () => {
      instance.unmount()
      instance.cleanup()
    },
  }
}

let cacheHome: string | undefined
beforeAll(() => {
  cacheHome = process.env.XDG_CACHE_HOME
  process.env.XDG_CACHE_HOME = mkdtempSync(join(tmpdir(), "gh-ink-narrow-"))
})
afterAll(() => {
  if (cacheHome === undefined) delete process.env.XDG_CACHE_HOME
  else process.env.XDG_CACHE_HOME = cacheHome
})

describe("a key on a narrow terminal", () => {
  // 45 is a phone: no frame, so its height is another sum.
  for (const cols of [45, 60, 80, 100, 105, 120])
    for (const rows of [20, 40]) {
      it(`moves the cursor without clearing the screen @ ${cols}x${rows}`, async () => {
        const t = await mount(cols, rows)
        const first = await t.press(DOWN)
        const second = await t.press(DOWN)
        t.done()
        expect(first.text).not.toBe("")
        expect([first.clears, second.clears]).toEqual([0, 0])
      })

      it(`types into the filter without clearing @ ${cols}x${rows}`, async () => {
        const t = await mount(cols, rows)
        await t.press("/")
        const typed = await t.press("1")
        t.done()
        expect(typed.text).not.toBe("")
        expect(typed.clears).toBe(0)
      })

      it(`opens a drill without clearing @ ${cols}x${rows}`, async () => {
        const t = await mount(cols, rows)
        await t.press(DOWN)
        const opened = await t.press("\r")
        // The peel redraws from whatever frame the drill left, so a drill that
        // overflowed shows up here too.
        const back = await t.press("\x7f")
        t.done()
        expect(opened.text).toContain("drill body")
        expect([opened.clears, back.clears]).toEqual([0, 0])
      })
    }

  it("pays for the paused-refresh line out of the list", async () => {
    writeCache("narrow", {
      sections: SECTIONS,
      login: "kud",
      budget: {
        remaining: 10,
        cost: 73,
        resetAt: new Date(Date.now() + 3_600_000).toISOString(),
      },
    })
    // Stale, so launch wants to refetch and the spent budget declines it.
    const ageCache = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name)
        if (entry.isDirectory()) ageCache(path)
        else
          writeFileSync(
            path,
            JSON.stringify({ ...JSON.parse(readFileSync(path, "utf8")), at: 1 }),
          )
      }
    }
    ageCache(process.env.XDG_CACHE_HOME!)
    const t = await mount(120, 30, "narrow", "auto-refresh paused")
    const paused = t.seen()
    const moved = await t.press(DOWN)
    t.done()
    expect(paused).toContain("auto-refresh paused")
    expect(moved.clears).toBe(0)
  })
})

describe("fitHints", () => {
  const hints: [string, string][] = [
    ["↑↓", "nav"],
    ["↵/d", "open"],
    ["m", "actions"],
    ["i", "roadmap and services"],
    ["?", "help"],
    ["q", "quit"],
  ]

  it("leaves a footer that fits alone", () => {
    expect(fitHints(hints, 200)).toEqual(hints)
  })

  it("drops from the right and keeps the ways out", () => {
    expect(fitHints(hints, 50).map(([key]) => key)).toEqual([
      "↑↓",
      "↵/d",
      "m",
      "?",
      "q",
    ])
    expect(fitHints(hints, 14).map(([key]) => key)).toEqual(["?", "q"])
  })
})
