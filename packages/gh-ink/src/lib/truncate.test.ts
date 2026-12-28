import { describe, it, expect } from "vitest"
import { truncate } from "./truncate.js"

describe("truncate", () => {
  it("drops the emoji presentation selector so Ink and the terminal agree on width", () => {
    const title = "SHOP-1: \u{1F3D7}️build(deps): bump packages"
    const out = truncate(title, 80)
    expect(out).not.toContain("️")
    expect(out).toBe("SHOP-1: \u{1F3D7}build(deps): bump packages")
  })

  it("still elides the middle of a long string", () => {
    expect(truncate("abcdefghij", 5)).toBe("ab…ij")
  })

  it("elides the tail when asked to keep the head", () => {
    expect(truncate("abcdefghij", 5, "head")).toBe("abcd…")
    expect(truncate("abcdefghij", 10, "head")).toBe("abcdefghij")
  })

  it("does not leave a space hanging before the ellipsis", () => {
    expect(truncate("Migrate auth service", 9, "head")).toBe("Migrate…")
  })

  it("cuts the head between two words, never inside one", () => {
    const title = "Migrate auth service to Go 1.22"
    expect(truncate(title, 16, "head")).toBe("Migrate auth…")
    // The cut that lands on a space keeps the word before it.
    expect(truncate(title, 21, "head")).toBe("Migrate auth service…")
    expect(truncate("feat(auth): retry", 13, "head")).toBe("feat(auth)…")
  })

  it("never returns more than it was given room for", () => {
    for (const max of [0, 1, 2, 3, 7])
      expect(truncate("abcdefghij", max, "head").length).toBeLessThanOrEqual(
        Math.max(1, max),
      )
  })
})
