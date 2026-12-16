import { describe, expect, it, vi } from "vitest"
import { EventEmitter } from "node:events"
import React from "react"
import { render, Text } from "ink"
import { Lookup } from "./lookup.js"

class FakeStdout extends EventEmitter {
  columns = 80
  rows = 24
  frame = ""
  // Ink settles `waitUntilExit` from the write callback, so it has to be called.
  write = (frame: string, done?: () => void) => {
    if (frame.trim()) this.frame = frame
    done?.()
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

const pause = () => new Promise((resolve) => setTimeout(resolve, 30))

const mount = (find: () => Promise<string>, onFound?: () => void) => {
  const stdout = new FakeStdout()
  const stdin = new FakeStdin()
  const app = render(
    <Lookup
      label="Finding this repo…"
      find={find}
      failure="No repo — pass owner/repo"
      onFound={onFound}
    >
      {(repo) => <Text>found {repo}</Text>}
    </Lookup>,
    {
      stdout: stdout as never,
      stdin: stdin as never,
      debug: true,
      patchConsole: false,
    },
  )
  const exit = app.waitUntilExit().then(
    () => "quit",
    (e: Error) => e.message,
  )
  return { stdout, stdin, exit, done: () => app.unmount() }
}

const never = () => new Promise<string>(() => {})

describe("Lookup", () => {
  it("draws before the answer arrives", async () => {
    const t = mount(never)
    await pause()
    expect(t.stdout.frame).toContain("Finding this repo…")
    expect(t.stdout.frame).toContain("q quit")
    t.done()
  })

  it.each([
    ["q", "q"],
    ["ctrl-c", "\x03"],
  ])("leaves on %s while still looking", async (_, key) => {
    const t = mount(never)
    await pause()
    t.stdin.press(key)
    expect(await t.exit).toBe("quit")
  })

  it("hands the answer to its children, and the q key with it", async () => {
    const onFound = vi.fn()
    const t = mount(async () => "acme/api-gateway", onFound)
    await pause()
    expect(t.stdout.frame).toContain("found acme/api-gateway")
    expect(onFound).toHaveBeenCalledOnce()
    const left = vi.fn()
    void t.exit.then(left)
    t.stdin.press("q")
    await pause()
    expect(left).not.toHaveBeenCalled()
    t.done()
  })

  it("exits saying what to do and what gh said", async () => {
    const t = mount(() =>
      Promise.reject(
        Object.assign(new Error("Command failed: gh repo view --json …"), {
          stderr: "not a git repository\nusage: …",
        }),
      ),
    )
    expect(await t.exit).toBe(
      "No repo — pass owner/repo\n  not a git repository",
    )
  })
})
