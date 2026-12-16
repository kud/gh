// Preloaded into a CLI under test so Ink takes its pipes for a terminal. A
// pseudo-terminal would be truer, but Node has none without a native module.
for (const stream of [process.stdin, process.stdout]) stream.isTTY = true
process.stdout.columns = 100
process.stdout.rows = 30
process.stdin.setRawMode = () => process.stdin
