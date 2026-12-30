import { execa } from "execa"

export type GhFieldValue = string | number

export type GhFields = Record<string, GhFieldValue>

const toFieldArgs = (fields: GhFields): string[] =>
  Object.entries(fields).flatMap(([key, value]) =>
    typeof value === "number"
      ? ["-F", `${key}=${value}`]
      : ["-f", `${key}=${value}`],
  )

export const ghGraphql = async <T>(
  query: string,
  vars: GhFields = {},
): Promise<T> => {
  const { stdout } = await execa("gh", [
    "api",
    "graphql",
    "-f",
    `query=${query}`,
    ...toFieldArgs(vars),
  ])

  return JSON.parse(stdout).data as T
}

export type GhRestMethod = "GET" | "POST" | "PATCH" | "DELETE"

export type GhRestOptions = {
  method?: GhRestMethod
  fields?: GhFields
}

export const ghRest = async (
  endpoint: string,
  options: GhRestOptions = {},
): Promise<string> => {
  const { method, fields = {} } = options
  const methodArgs = method ? ["-X", method] : []

  const { stdout } = await execa("gh", [
    "api",
    endpoint,
    ...methodArgs,
    ...toFieldArgs(fields),
  ])

  return stdout
}

export type GhRestWithHeadersOptions = GhRestOptions & {
  headers?: Record<string, string>
}

export type GhRestResponse = {
  status: number
  headers: Record<string, string>
  body: string
}

/**
 * Split a `gh api -i` response into its final HTTP status, lowercased headers,
 * and body. Skips leading informational or redirect header blocks when present.
 */
export const parseHttpResponse = (raw: string): GhRestResponse => {
  let rest = raw
  let headerBlock = ""
  while (true) {
    const match = /\r?\n\r?\n/.exec(rest)
    if (!match) {
      headerBlock = rest
      rest = ""
      break
    }
    headerBlock = rest.slice(0, match.index)
    rest = rest.slice(match.index + match[0].length)
    if (!/^HTTP\/\S+\s+\d{3}/i.test(rest)) break
  }

  const lines = headerBlock.split(/\r?\n/)
  const statusLine = lines.shift() ?? ""
  const statusMatch = /^HTTP\/\S+\s+(\d{3})/.exec(statusLine)
  if (!statusMatch)
    throw new Error(`Unexpected HTTP status line from gh api: "${statusLine}"`)

  const headers: Record<string, string> = {}
  for (const line of lines) {
    const colon = line.indexOf(":")
    if (colon <= 0) continue
    const key = line.slice(0, colon).trim().toLowerCase()
    const value = line.slice(colon + 1).trim()
    headers[key] = value
  }

  return {
    status: Number(statusMatch[1]),
    headers,
    body: rest,
  }
}

/**
 * Call `gh api -i` so conditional REST requests (such as `If-Modified-Since`
 * against `/notifications`) can inspect the HTTP status (304 vs 200) and
 * response headers (`Last-Modified`, `X-Poll-Interval`) alongside the body.
 */
export const ghRestWithHeaders = async (
  endpoint: string,
  options: GhRestWithHeadersOptions = {},
): Promise<GhRestResponse> => {
  const { method, fields = {}, headers = {} } = options
  const methodArgs = method ? ["-X", method] : []
  const headerArgs = Object.entries(headers).flatMap(([key, value]) => [
    "-H",
    `${key}: ${value}`,
  ])

  const { stdout } = await execa("gh", [
    "api",
    "-i",
    endpoint,
    ...methodArgs,
    ...headerArgs,
    ...toFieldArgs(fields),
  ])

  return parseHttpResponse(stdout)
}
