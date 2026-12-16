import { describe, expect, it, vi } from "vitest"

// Each shell command waits here until the test answers it.
const shells: { command: string; answer: (stdout: string) => void }[] = []
vi.mock("zx", () => {
  const run = (pieces: TemplateStringsArray, ...values: unknown[]) =>
    new Promise((resolve) =>
      shells.push({
        command: String.raw({ raw: pieces }, ...values),
        answer: (stdout) => resolve({ stdout }),
      }),
    )
  const $ = (...args: unknown[]) =>
    Array.isArray(args[0])
      ? run(...(args as unknown as [TemplateStringsArray]))
      : $
  return { $ }
})

const { buildActions } = await import("../inbox/inbox.js")
const { pendingWrites, trackWrite } = await import("./writes.js")

const labels = () => pendingWrites().map((w) => w.label)
const settle = () => new Promise((resolve) => setImmediate(resolve))

describe("trackWrite", () => {
  it("lists a write until it lands, and hands its value back", async () => {
    const run = trackWrite("merge", Promise.resolve(7))
    expect(labels()).toEqual(["merge"])
    const [write] = pendingWrites()
    expect(await run).toBe(7)
    expect(await write!.ended).toBeNull()
    await settle()
    expect(labels()).toEqual([])
  })

  it("resolves to what gh said when it fails, and still rejects the caller", async () => {
    const error = Object.assign(new Error("Command failed: gh …"), {
      stderr: "HTTP 403: refused\nmore",
    })
    const run = trackWrite("merge", Promise.reject(error))
    const [write] = pendingWrites()
    await expect(run).rejects.toBe(error)
    expect(await write!.ended).toBe("HTTP 403: refused")
    await settle()
    expect(labels()).toEqual([])
  })
})

describe("the inbox's Unsubscribe", () => {
  it("is pending from the keypress, while it still looks up the id", async () => {
    const item = {
      kind: "pr" as const,
      number: 42,
      title: "a row",
      repo: "acme/api-gateway",
      url: "https://github.com/acme/api-gateway/pull/42",
      health: "none" as const,
      age: "2d",
      ts: 0,
      unresolved: 0,
      conversation: 0,
      indent: false,
    }
    buildActions(item, "kud", () => {})
      .find((action) => action.label === "Unsubscribe")!
      .run()

    expect(shells).toHaveLength(1)
    expect(shells[0]!.command).toContain(".node_id")
    expect(labels()).toEqual(["unsubscribe from acme/api-gateway#42"])

    shells[0]!.answer("PR_1")
    await settle()
    expect(shells).toHaveLength(2)
    expect(labels()).toHaveLength(1)

    shells[1]!.answer("{}")
    await settle()
    expect(labels()).toEqual([])
  })
})
