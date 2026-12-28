import { describe, expect, it } from "vitest"
import { EventEmitter } from "node:events"
import React from "react"
import { render } from "ink"
import { App } from "./inbox.js"
import type { GHItem, Section, TaskRow } from "./inbox.js"
import { narrowPrLayout, narrowTaskLayout } from "./narrow-rows.js"
import type { Sidebar } from "../components/side-panel.js"
import type { StatusStrip } from "../components/status-strip.js"

/*
 * The board on a phone. At forty-five columns the wide board kept every column
 * it reserves and squeezed the words instead: `Plat…ning`, `service1`, a header
 * folded into its own dashes. These mount the whole screen, because each part
 * fitted on its own and it was the sum that did not.
 */
class FakeStdout extends EventEmitter {
  frames: string[] = []
  constructor(
    public columns: number,
    public rows: number,
  ) {
    super()
  }
  write = (frame: string) => {
    this.frames.push(frame)
  }
  lastFrame = () => this.frames.at(-1) ?? ""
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

const task = (over: Partial<TaskRow> & { key: string }): TaskRow => ({
  kind: "task",
  summary: "Platform hardening",
  url: `https://example.com/browse/${over.key}`,
  status: "Open",
  age: "",
  ticket: over.key,
  ...over,
})

const pr = (number: number, over: Partial<GHItem> = {}): GHItem => ({
  kind: "pr",
  number,
  title: "chore: bump dependencies",
  repo: "acme/api-gateway",
  url: `https://github.com/acme/api-gateway/pull/${number}`,
  health: "approved",
  age: "2d",
  ts: 0,
  unresolved: 0,
  conversation: 0,
  ...over,
})

const AUTH = task({
  key: "SHOP-1234",
  summary: "Migrate auth service to Go 1.22",
  depth: 1,
  pill: "story",
})
const AUTH_PR = pr(4821, {
  title: "SHOP-1234: migrate auth service to Go 1.22",
  additions: 2140,
  deletions: 388,
  changedFiles: 31,
  depth: 2,
})

const SECTIONS: Section[] = [
  {
    id: "progress",
    label: "In progress",
    items: [
      { kind: "subgroup-header", label: "Ready to merge", age: "" },
      task({ key: "SHOP-1100", stage: { label: "Open" }, pill: "epic" }),
      AUTH,
      AUTH_PR,
    ],
  },
  ...["Review", "QA", "Done", "Off board", "My PRs", "Their PRs"].map(
    (label, i): Section => ({
      id: label,
      label,
      items: [
        ...(label === "QA"
          ? [task({ key: "SHOP-987", warning: "PR merged · move to QA?" })]
          : []),
        pr(i + 1),
      ],
    }),
  ),
]
const RAIL: Sidebar = {
  title: "Initiatives",
  rows: [
    { key: "SHOP-1100", label: "Platform hardening", live: 2, done: 1, total: 4 },
  ],
}
const STRIP: StatusStrip = {
  title: "services",
  items: [
    { key: "ledger", state: "fail", cause: "alerting" },
    { key: "billing", state: "warn", cause: "errors" },
    { key: "api", state: "ok" },
  ],
}

const pause = (ms = 60) => new Promise((resolve) => setTimeout(resolve, ms))

// A fixed wait is a bet on the machine: a loaded runner had drawn nothing after
// sixty milliseconds. So wait for the draw, then for it to settle.
const drawn = async (ready: () => boolean) => {
  for (let waited = 0; !ready() && waited < 3000; waited += 20) await pause(20)
  await pause()
}

const mount = async (
  columns: number,
  { rows = 34, sections = SECTIONS }: { rows?: number; sections?: Section[] } = {},
) => {
  const stdout = new FakeStdout(columns, rows)
  const stdin = new FakeStdin()
  const instance = render(
    <App
      title="cockpit"
      fetcher={async () => ({
        sections,
        login: "kud",
        sidebar: RAIL,
        focus: {
          label: "focus",
          ref: "SHOP-1301",
          title: "Refactor job queue to use Redis Streams",
          reason: "review · changes requested",
          target: { tab: "Review", url: "https://example.com/browse/SHOP-1301" },
        },
      })}
      stripFetcher={async () => STRIP}
      stripLabel="services"
      focusLabel="focus"
    />,
    {
      stdout: stdout as never,
      stdin: stdin as never,
      debug: true,
      exitOnCtrlC: false,
      patchConsole: false,
    },
  )
  await drawn(() => stdout.lastFrame().includes("just now"))
  return {
    frame: () => stdout.lastFrame(),
    press: async (key: string) => {
      const before = stdout.frames.length
      stdin.press(key)
      await drawn(() => stdout.frames.length > before)
      return stdout.lastFrame()
    },
    resize: async (next: number) => {
      const before = stdout.frames.length
      stdout.columns = next
      stdout.emit("resize")
      await drawn(() => stdout.frames.length > before)
      return stdout.lastFrame()
    },
    done: () => {
      instance.unmount()
      instance.cleanup()
    },
  }
}

const once = async (columns: number, options?: Parameters<typeof mount>[1]) => {
  const board = await mount(columns, options)
  const frame = board.frame()
  board.done()
  return frame
}

const RIGHT = `${String.fromCharCode(27)}[C`
const ESC = String.fromCharCode(27)

describe("the board at 45 columns", () => {
  it("keeps its header, on one line with how fresh it is", async () => {
    const lines = (await once(45)).split("\n")
    expect(lines[1]).toMatch(/^Cockpit · 8 items +just now$/)
    expect(lines[2]).toMatch(/^ledger . alerting · billing . errors/)
  })

  it("shows one tab, where it is among the others, and the one that warns", async () => {
    const frame = await once(45)
    const bar = frame.split("\n").find((line) => line.includes("‹"))!
    expect(bar).toContain("In progress")
    expect(bar).toContain("1 of 7")
    expect(bar).toMatch(/QA . 1$/)
    for (const hidden of ["Review", "Done", "Off board", "Their PRs"])
      expect(frame).not.toContain(hidden)
  })

  it("says each row in whole words", async () => {
    const frame = await once(45)
    const lines = frame.split("\n")
    expect(lines).toContain("» Ready to merge")
    expect(lines).toContain("❯ SHOP-1100 Platform hardening  Open")
    expect(lines).toContain("  └─ SHOP-1234 Migrate auth service to Go…")
    // Its title is the ticket's over again, so the line says the rest.
    expect(lines).toContain("     └─ ✓ #4821 +2140 -388 · 2d")
    expect(frame).toContain("focus SHOP-1301 Refactor job queue to")
  })

  it("draws no frame", async () => {
    expect(await once(45)).not.toMatch(/[╭╮╰╯│]/)
  })

  it("never draws a line wider than the terminal, on any tab", async () => {
    for (const columns of [30, 38, 45, 52, 59]) {
      const board = await mount(columns)
      for (let tab = 0; tab < SECTIONS.length; tab++) {
        for (const line of board.frame().split("\n"))
          expect([...line].length).toBeLessThanOrEqual(columns)
        await board.press(RIGHT)
      }
      board.done()
    }
  }, 20_000)

  it("fills the terminal exactly, so nothing scrolls and nothing floats", async () => {
    const items = Array.from({ length: 60 }, (_, i) => pr(i + 1))
    const sections: Section[] = [{ id: "a", label: "Mine", items }]
    for (const rows of [24, 34, 50]) {
      const narrow = (await once(45, { rows, sections })).split("\n").length
      const wide = (await once(120, { rows, sections })).split("\n").length
      expect(narrow).toBe(wide)
      expect(narrow).toBeLessThanOrEqual(rows)
    }
  })

  it("gives the rail the whole width, and the list back on esc", async () => {
    const board = await mount(45)
    const rail = await board.press("i")
    expect(rail).toContain("Initiatives")
    expect(rail).toContain("1/4  2 live")
    expect(rail).not.toContain("SHOP-1234")
    const list = await board.press(ESC)
    expect(list).toContain("SHOP-1234")
    expect(list).not.toContain("Initiatives")
    expect(await board.press("i")).toContain("Initiatives")
    board.done()
  })

  it("wraps the help between words", async () => {
    const board = await mount(45, { rows: 100 })
    const help = await board.press("?")
    board.done()
    expect(help).toMatch(/│ +by name +│/)
    expect(help).toMatch(/launch · open a ticket or/)
  })

  it("takes the form of the window it is resized to", async () => {
    const board = await mount(120)
    expect(board.frame()).toContain("🚀 Cockpit")
    expect(await board.resize(45)).toContain("Cockpit · 8 items")
    expect(await board.resize(120)).toContain("🚀 Cockpit")
    board.done()
  })
})

describe("the board from 60 columns up", () => {
  it("keeps its frame, its header and its full rows", async () => {
    for (const columns of [60, 120]) {
      const frame = await once(columns)
      expect(frame).toContain("╭")
      expect(frame).toContain("🚀 Cockpit")
    }
    const wide = await once(120)
    expect(wide).toContain("8 items  ·  @kud  updated just now")
    expect(wide).toContain("SHOP-1234: migrate auth service to Go 1.22")
    expect(wide).toContain("review · changes requested   g jump")
    for (const { label } of SECTIONS) expect(wide).toContain(label)
  })
})

describe("narrowPrLayout", () => {
  const parent = { key: "SHOP-1234", summary: AUTH.summary }
  const drawn = (over: Parameters<typeof narrowPrLayout>[0]) => {
    const { number, mark, title, facts, news } = narrowPrLayout(over)
    return {
      number,
      mark,
      title,
      facts: facts.map((f) => f.text),
      news: news.map((n) => n.label),
    }
  }

  it("drops the ticket's key from a title that says something else", () => {
    const row = drawn({
      item: pr(315, { title: "SHOP-1234: follow-up cleanup" }),
      cols: 45,
      prefix: "└─ ",
      parent,
    })
    expect(row.title).toBe("follow-up cleanup")
  })

  it("says whose move it is and how many threads are open before the size", () => {
    const row = drawn({
      item: {
        ...AUTH_PR,
        lastActor: "sam",
        author: "sam",
        unresolved: 3,
        title: "A title long enough to want the whole of a narrow line",
      },
      login: "kud",
      cols: 45,
    })
    expect(row.mark).toBe("←")
    expect(row.facts).toEqual(["\u{f086} 3", "2d"])
    expect(row.title).toBe("A title long enough…")
  })

  it("adds the size and the author once the title is said in full", () => {
    const row = drawn({
      item: { ...AUTH_PR, title: "Retry", author: "sam" },
      login: "kud",
      cols: 45,
    })
    expect(row).toMatchObject({
      title: "Retry",
      facts: ["@sam", "+2140 -388", "2d"],
    })
  })

  it("pays for the news first", () => {
    const row = drawn({
      item: AUTH_PR,
      cols: 45,
      prefix: "   └─ ",
      parent,
      announcements: [{ label: "merged", color: "white" }],
    })
    expect(row.news).toEqual(["merged"])
    expect(row.facts).toEqual([])
  })

  it("leads with the decision on a row that waits for one", () => {
    const row = drawn({
      item: { ...AUTH_PR, needsYou: { decision: "Ship it or wait?" } } as GHItem,
      cols: 45,
      parent,
    })
    expect(row.title).toBe("Ship it or wait?")
  })
})

describe("narrowTaskLayout", () => {
  it("keeps the warning's fact and gives up its advice", () => {
    const item = task({
      key: "SHOP-987",
      summary: "Dark mode for the catalogue",
      warning: "PR merged · move to QA?",
    })
    expect(narrowTaskLayout({ item, cols: 45 })).toMatchObject({
      title: "Dark mode for the…",
      warning: "PR merged…",
    })
    expect(narrowTaskLayout({ item, cols: 80 }).warning).toBe(item.warning)
  })

  it("drops the stage before it cuts the title", () => {
    const item = task({
      key: "SHOP-1234",
      summary: AUTH.summary,
      stage: { label: "In development" },
    })
    expect(narrowTaskLayout({ item, cols: 45 })).toMatchObject({
      title: AUTH.summary,
      stage: "",
    })
  })
})
