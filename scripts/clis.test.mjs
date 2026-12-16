import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import {
  chmodSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { delimiter, dirname, join } from "node:path"
import { after, before, describe, it } from "node:test"
import { fileURLToPath, pathToFileURL } from "node:url"

/*
 * The three CLIs as built, from launch to exit: a screen at once, `q` that gives
 * the shell back at once, and a write that is never cut in silence. Everything
 * here lives in each CLI's `main`, which no component test reaches.
 *
 * `gh` and every way to open a browser are stubs placed first on PATH, and the
 * suite refuses to start unless they are what a child resolves.
 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const FAKE_TTY = pathToFileURL(join(ROOT, "scripts/fake-tty.mjs")).href
const BROWSERS = ["open", "xdg-open", "osascript"]

// Hangs for a minute on a call containing $SLOW, refuses one containing $FAIL,
// takes $WRITE_MS over a write and answers everything else at once.
const GH = `#!${process.execPath}
const { appendFileSync } = require("node:fs")
const args = process.argv.slice(2).join(" ").replace(/\\s+/g, " ")
const { CALLS, SLOW, FAIL, WRITE_MS } = process.env
appendFileSync(CALLS, args + "\\n")
const sam = { login: "sam" }
const thread = {
  id: "T1", isResolved: false, isOutdated: false, path: "a.ts", line: 1,
  comments: { nodes: [{ databaseId: 1, author: sam, body: "hm" }] },
}
const ANSWERS = [
  ["repo view", "acme/api-gateway"],
  ["number,title,url,headRefName", {
    number: 7, title: "t", url: "https://github.com/acme/api-gateway/pull/7",
    headRefName: "b", headRepository: { name: "api-gateway" },
    headRepositoryOwner: { login: "acme" },
  }],
  ["mutation", { data: { resolveReviewThread: { thread: { isResolved: true } } } }],
  ["graphql", { data: { repository: { pullRequest: {
    body: "", author: sam, headRefName: "b", headRefOid: "c",
    comments: { nodes: [] }, reviews: { nodes: [] },
    reviewThreads: { nodes: [thread] },
  } } } }],
  ["pr view", {
    statusCheckRollup: [], reviews: [], reviewDecision: "",
    mergeStateStatus: "CLEAN", author: sam,
  }],
  ["/attempts", {}],
  ["per_page=20", [{ id: 9, event: "pull_request" }]],
  ["/deliveries", []],
  ["/hooks", [{
    id: 1, name: "web", active: true, events: ["pull_request"],
    config: { url: "https://ci.example.com/build/" },
  }]],
  ["", {}],
]
const answer = () => {
  if (FAIL && args.includes(FAIL)) {
    console.error("gh: refused (HTTP 403)")
    process.exit(1)
  }
  const [, body] = ANSWERS.find(([part]) => args.includes(part))
  console.log(typeof body === "string" ? body : JSON.stringify(body))
}
const isWrite = /mutation|pr merge|per_page=20|attempts/.test(args)
const wait = SLOW && args.includes(SLOW) ? 60000 : isWrite ? Number(WRITE_MS ?? 0) : 0
setTimeout(answer, wait)
`

let dir
let env
const calls = () => readFileSync(env.CALLS, "utf8")
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const resolved = (command) =>
  new Promise((resolve) => {
    let out = ""
    const child = spawn("/bin/sh", ["-c", `command -v ${command}`], { env })
    child.stdout.on("data", (chunk) => (out += chunk))
    child.on("close", () => resolve(out.trim()))
  })

before(async () => {
  dir = mkdtempSync(join(tmpdir(), "gh-clis-"))
  const stubs = {
    gh: GH,
    ...Object.fromEntries(BROWSERS.map((name) => [name, "#!/bin/sh\n"])),
  }
  for (const [name, body] of Object.entries(stubs)) {
    writeFileSync(join(dir, name), body)
    chmodSync(join(dir, name), 0o755)
  }
  env = {
    PATH: [dir, "/usr/bin", "/bin"].join(delimiter),
    HOME: dir,
    TERM: "xterm-256color",
    BROWSER: join(dir, "open"),
    GH_BROWSER: join(dir, "open"),
    CALLS: join(dir, "calls"),
  }
  for (const name of Object.keys(stubs))
    assert.equal(await resolved(name), join(dir, name))
})

after(() => {
  rmSync(dir, { recursive: true, force: true })
})

const start = (cli, extra = {}) => {
  writeFileSync(env.CALLS, "")
  const child = spawn(
    process.execPath,
    ["--import", FAKE_TTY, join(ROOT, "packages", cli, "dist/index.js")],
    { env: { ...env, ...extra } },
  )
  let out = ""
  let err = ""
  child.stdout.on("data", (chunk) => (out += chunk))
  child.stderr.on("data", (chunk) => (err += chunk))
  const closed = new Promise((resolve) => child.on("exit", resolve))
  const until = async (met, what) => {
    const deadline = Date.now() + 30_000
    while (!met()) {
      if (Date.now() > deadline) {
        child.kill("SIGKILL")
        assert.fail(`never saw ${what}; stdout: ${out}; stderr: ${err}`)
      }
      await pause(10)
    }
  }
  return {
    sees: (text) => until(() => out.includes(text), text),
    called: (text) => until(() => calls().includes(text), `gh ${text}`),
    press: (key) => child.stdin.write(key),
    // How it ended and how long that took. Killed if it hangs on.
    end: async () => {
      const began = Date.now()
      const timer = setTimeout(() => child.kill("SIGKILL"), 15_000)
      const code = await closed
      clearTimeout(timer)
      const ms = Date.now() - began
      await pause(50) // the last of the pipes
      return { code, err, ms }
    },
  }
}

// `gh` hangs for a minute, so this is loose enough for a loaded runner and
// nowhere near what waiting for the answer takes.
const AT_ONCE = 5000

const CLIS = [
  {
    cli: "gh-pr-comments",
    finding: "Finding this branch's pull request…",
    lookup: "number,title,url",
    loading: "Fetching comments…",
    load: "graphql",
    ready: "Review threads",
    keys: ["x"],
    write: "mutation",
    label: "resolve a thread on acme/api-gateway#7",
  },
  {
    cli: "gh-pr-health",
    finding: "Finding this branch's pull request…",
    lookup: "number,title,url",
    loading: "Fetching status…",
    load: "statusCheckRollup",
    ready: "0 approved",
    keys: ["m", "y"],
    write: "pr merge",
    label: "merge on acme/api-gateway#7",
  },
  {
    cli: "gh-webhook-replay",
    finding: "Finding this repo…",
    lookup: "repo view",
    loading: "Fetching webhooks…",
    load: "/hooks",
    ready: "pick a webhook",
    keys: ["\r"],
    // Quit while it still looks up the delivery: the replay has not begun.
    write: "per_page=20",
    last: "/attempts",
    label: "replay build on acme/api-gateway",
  },
]

for (const c of CLIS)
  describe(c.cli, () => {
    const quitMidWrite = async (extra) => {
      const run = start(c.cli, { WRITE_MS: "700", ...extra })
      await run.sees(c.ready)
      for (const key of c.keys) {
        run.press(key)
        await pause(100)
      }
      await run.called(c.write)
      run.press("q")
      return run.end()
    }

    it("draws while it looks, and leaves on q", async () => {
      const run = start(c.cli, { SLOW: c.lookup })
      await run.sees(c.finding)
      await run.called(c.lookup)
      run.press("q")
      const { code, err, ms } = await run.end()
      assert.deepEqual([code, err], [0, ""])
      assert.ok(ms < AT_ONCE, `took ${ms} ms`)
    })

    it("says what is wrong when the lookup fails", async () => {
      const { code, err } = await start(c.cli, { FAIL: c.lookup }).end()
      assert.equal(code, 1)
      assert.match(err, /^✗ No (PR|repo).*\n {2}gh: refused/)
    })

    it("leaves on q while the data loads", async () => {
      const run = start(c.cli, { SLOW: c.load })
      await run.sees(c.loading)
      await run.called(c.load)
      run.press("q")
      const { code, err, ms } = await run.end()
      assert.deepEqual([code, err], [0, ""])
      assert.ok(ms < AT_ONCE, `took ${ms} ms`)
    })

    it("finishes a write it was asked for before leaving", async () => {
      const { code, err } = await quitMidWrite()
      assert.equal(
        err,
        `${c.cli}: finishing ${c.label} (Ctrl-C to abandon it)\n`,
      )
      assert.equal(code, 0)
      assert.ok(calls().includes(c.last ?? c.write))
    })

    it("exits 1 and says why when that write fails", async () => {
      const { code, err } = await quitMidWrite({ FAIL: c.last ?? c.write })
      assert.ok(
        err.endsWith(`${c.cli}: failed, gh: refused (HTTP 403): ${c.label}\n`),
        err,
      )
      assert.equal(code, 1)
    })
  })
