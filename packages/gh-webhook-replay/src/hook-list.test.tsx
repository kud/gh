import { describe, expect, it } from "vitest"
import { EventEmitter } from "node:events"
import React from "react"
import { render } from "ink"
import { HookList, type HookWithContexts } from "./hook-list.js"

const hooks = (count: number): HookWithContexts[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: "web",
    active: true,
    events: ["pull_request", "push", "issue_comment", "check_suite", "release"],
    config: { url: `https://ci.example.com/hook-${i + 1}/` },
    contexts: [],
  }))

const draw = (count: number, cursor: number, rows: number, columns = 80) => {
  let frame = ""
  const stdout = Object.assign(new EventEmitter(), {
    columns,
    rows: 100,
    write: (text: string) => {
      if (text.trim()) frame = text
      return true
    },
  })
  const app = render(
    <HookList hooks={hooks(count)} cursor={cursor} rows={rows} />,
    { stdout: stdout as never, debug: true, patchConsole: false },
  )
  app.unmount()
  app.cleanup()
  return frame.replace(/\x1b\[[0-9;]*m/g, "").trimEnd().split("\n")
}

describe("HookList", () => {
  it("never draws taller than its rows, and always draws the cursor", () => {
    for (const rows of [5, 16, 36])
      for (const columns of [40, 100])
        for (let cursor = 0; cursor < 20; cursor++) {
          const lines = draw(20, cursor, rows, columns)
          expect(lines.length).toBeLessThanOrEqual(rows)
          const at = lines.findIndex((l) => l.startsWith("❯"))
          expect(lines[at]).toBe(`❯ hook-${cursor + 1}`)
        }
  })

  it("draws every hook and no counter when they fit", () => {
    const lines = draw(3, 0, 6)
    expect(lines).toHaveLength(6)
    expect(lines.join("\n")).not.toContain("/ 3")
  })
})
