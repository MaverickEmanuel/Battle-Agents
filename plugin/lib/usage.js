// Finds what is new in the tools' logs: prompts, new tokens and the days they fell on. It knows nothing about any one
// tool. Prompt text is only checked for being a real prompt, and is never kept or sent.
import { createHash } from 'node:crypto'
import { closeSync, openSync, readSync, statSync } from 'node:fs'
import { harnesses } from './harnesses/index.js'

const CHUNK = 2 ** 20
const REMEMBERED_LOGS = 2000
// A file's date can be a little behind the clock, up to 2 seconds on some drives. The rows inside have their own dates.
const STAMP_LAG = 2000
const REMEMBERED_IDS = 50_000
const shortHash = text => createHash('sha256').update(text).digest('hex').slice(0, 16)

export function localDay(ts) {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// A tool can change its log at any time, so a line it reads wrongly must not stop the others.
function readLine(bytes, tool, memo, log) {
  try {
    const row = JSON.parse(bytes.toString('utf8'))
    return row && typeof row === 'object' ? tool.read(row, memo, log) : null
  } catch { return null }
}

// Returns a function that gives the reports since it was last called, and moves the state along. The state is plain
// data, so saving it and carrying on in another process counts the same as never having stopped:
//   at     when the logs were last looked at. Decides what is new in a log we haven't seen before
//   files  for each log, by a hash of its path, because paths contain project names:
//     from  when logs were last looked at before this one was found. What is older was copied from another log
//     at    the byte it was read up to. Rows can share a timestamp or be logged late, so time can't say this
//     memo  what the harness wants to remember, missing until the log grows for the first time
//     last  the newest id and its tokens, since a response can go on after a stop
//     skip  true in the middle of a giant line
export function openUsage(state, { tools = harnesses, env = process.env } = {}) {
  const seen = new Map()
  const buffer = Buffer.allocUnsafe(CHUNK)

  function find() {
    const found = []
    for (const tool of tools) {
      for (const { path, log } of tool.logs(env)) {
        try {
          const { size, mtimeMs } = statSync(path)
          found.push({ tool, path, log, size, mtimeMs, key: shortHash(path) })
        } catch {
          // Listed, but not there (yet).
        }
      }
    }
    // The state keeps this order, and forgets from the front.
    return found.sort((a, b) => a.mtimeMs - b.mtimeMs)
  }

  function addition({ id, prompt, tokens }, tool, file) {
    const total = Math.max(0, Math.round(tokens) || 0)
    if (!id) return { prompt, tokens: total }
    const key = tool.id + ':' + id, before = seen.get(key)
    seen.set(key, Math.max(total, before ?? 0))
    if (seen.size > REMEMBERED_IDS) seen.delete(seen.keys().next().value)
    file.last = [key, seen.get(key)]
    return { prompt: prompt && before === undefined, tokens: Math.max(0, total - (before ?? 0)) }
  }

  function readOn({ tool, path, log, size }, file, floor, add) {
    const fd = openSync(path, 'r')
    try {
      if (file.last && !seen.has(file.last[0])) seen.set(...file.last)
      if (!file.memo) {
        file.memo = {}
        if (file.at) {
          // The first line can say what kind of conversation this is.
          const start = buffer.subarray(0, readSync(fd, buffer, 0, CHUNK, 0))
          readLine(start.subarray(0, Math.max(0, start.indexOf(10))), tool, file.memo, log)
        }
      }
      while (file.at < size) {
        const length = readSync(fd, buffer, 0, Math.min(CHUNK, size - file.at), file.at), bytes = buffer.subarray(0, length)
        let begin = 0
        for (let end = bytes.indexOf(10); end >= 0; end = bytes.indexOf(10, begin)) {
          const hit = file.skip ? null : readLine(bytes.subarray(begin, end), tool, file.memo, log)
          file.skip = undefined
          begin = end + 1
          if (!hit) continue
          const { prompt, tokens } = addition(hit, tool, file), at = typeof hit.at === 'number' ? hit.at : Date.parse(hit.at)
          if (at >= floor && (prompt || tokens)) add(tool.id, hit.log ?? log, at, prompt ? 1 : 0, tokens)
        }
        if (!begin && length === CHUNK) {
          // No line with usage is this long. It holds an image or a whole file.
          file.skip = true
          begin = length
        }
        if (!begin) break
        file.at += begin
      }
    } finally { closeSync(fd) }
  }

  return function count() {
    const now = Date.now(), reports = new Map(), since = state.at
    function add(tool, id, ts, prompts, tokens) {
      const day = localDay(ts), night = new Date(ts).getHours() < 4, log = shortHash(tool + ':' + id)
      const key = [tool, day, night, log].join(), report = reports.get(key) ?? { tool, day, night, prompts: 0, tokens: 0, log }
      report.prompts += prompts
      report.tokens += tokens
      reports.set(key, report)
    }
    for (const target of find()) {
      let file = state.files[target.key]
      if (!file || target.size < file.at) {
        const untouched = since > now || target.mtimeMs < since - STAMP_LAG
        file = { from: since, at: untouched ? target.size : 0 }
      }
      delete state.files[target.key]
      state.files[target.key] = file
      if (target.size === file.at) continue
      try {
        // If the clock was ahead, dates can't tell.
        readOn(target, file, file.from > now ? 0 : file.from, add)
      } catch {
        // Replaced or unreadable just now. The next look tries again.
      }
    }
    const files = Object.entries(state.files)
    if (files.length > REMEMBERED_LOGS) state.files = Object.fromEntries(files.slice(-REMEMBERED_LOGS))
    state.at = now
    return [...reports.values()]
  }
}

// Keeps counting for as long as this process runs. since: count everything logged from this moment on.
export function watchUsage(onReports, { since = Date.now(), interval = 2000, ...options } = {}) {
  const state = { at: since, files: {} }, count = openUsage(state, options)
  let waiting = [], failing = false
  // If they can't be saved now, they are kept for the next look.
  function look() {
    waiting.push(...count())
    if (!waiting.length) return
    try {
      onReports(waiting, state.at)
      waiting = []
      failing = false
    } catch (err) {
      if (!failing) console.error('Could not save what was counted. Trying again.', err)
      failing = true
    }
  }
  look()
  const timer = setInterval(look, interval)
  timer.unref()
  return () => clearInterval(timer)
}
