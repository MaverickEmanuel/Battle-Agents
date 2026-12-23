// Watches local Codex, Claude Code and Antigravity logs. Reports prompts, tokens and active days
// per tool; prompt text is only checked for being a real prompt and is never kept or sent.
import { createHash } from 'node:crypto'
import { closeSync, openSync, readSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { antigravityPromptFiles, antigravityRoots, parseAntigravityPrompt } from './antigravity.js'

const CHUNK = 2 ** 20
const REMEMBERED_FILES = 500
// Log paths contain project names, so a remembered position only holds a short hash of each.
const logKey = path => createHash('sha256').update(path).digest('hex').slice(0, 16)

function jsonlFiles(root) {
  try {
    return readdirSync(root, { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile() && entry.name.endsWith('.jsonl'))
      .map(entry => join(entry.parentPath, entry.name))
  } catch { return [] }
}

function parse(bytes) {
  try { return JSON.parse(bytes.toString('utf8')) } catch { return null }
}

function isChild(record) {
  const meta = record?.payload
  return record?.type === 'session_meta' && Boolean(
    meta?.parent_thread_id || meta?.source?.subagent || meta?.source === 'subagent' ||
    meta?.thread_source?.subagent || meta?.agent_nickname
  )
}

const sum = (...values) => values.reduce((n, v) => n + (Number.isFinite(v) && v > 0 ? v : 0), 0)

export function localDay(ts) {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// since: count everything logged from this moment on. Passing the time of the last saved report
// picks up what happened while the game was closed. Without it, counting starts now.
// files: how far each log was read, as onReports got it in its third argument. Those logs carry on
// from that exact byte, whatever their timestamps say, and `since` only decides for the others. Pass
// {} the first time to be told the starting position. from: when counting first began.
export function watchUsage(onReports, {
  codex = join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'sessions'),
  claude = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'history.jsonl'),
  claudeProjects = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'projects'),
  antigravity = antigravityRoots(),
  interval = 2000,
  since,
  files,
  from = since
} = {}) {
  const now = Date.now()
  const resume = Number.isFinite(since) && since <= now
  const start = resume ? since : now
  const positions = new Map()
  const seen = new Set()
  const counted = new Map()
  const remembered = new Map(Object.entries(files || {}))

  function remember(key) {
    if (seen.has(key)) return false
    seen.add(key)
    if (seen.size > 4096) seen.delete(seen.values().next().value)
    return true
  }

  // Tokens in this row, cache reads included.
  function tokensIn(row, state, source) {
    if (source === 'claudeProjects') {
      const usage = row.type === 'assistant' && row.message?.usage
      if (!usage) return 0
      // One response is logged on several lines, so count only what is new for its id.
      const total = sum(usage.input_tokens, usage.output_tokens, usage.cache_creation_input_tokens, usage.cache_read_input_tokens)
      const id = row.message.id
      if (!id) return total
      const before = counted.get(id) || 0
      if (total <= before) return 0
      counted.set(id, total)
      if (counted.size > 8192) counted.delete(counted.keys().next().value)
      return total - before
    }
    if (source === 'codex') {
      const info = row.type === 'event_msg' && row.payload?.type === 'token_count' && row.payload.info
      const total = info && info.total_token_usage?.total_tokens
      if (!Number.isFinite(total)) return 0
      // Codex logs a running total for the session.
      const step = state.total === undefined ? sum(info.last_token_usage?.total_tokens) : total - state.total
      state.total = total
      return Math.max(0, step)
    }
    if (source === 'antigravity' && Number.isFinite(row.input_tokens)) {
      return sum(row.input_tokens, row.cache_read_tokens, row.output_tokens)
    }
    return 0
  }

  function isPrompt(row, state, source, path) {
    if (source === 'claude') {
      if (!row.display?.trim?.() || row.display.trimStart().startsWith('/') || !Number.isFinite(row.timestamp)) return false
      return remember('claude:' + row.sessionId + ':' + row.timestamp)
    }
    if (source === 'antigravity') {
      const hit = parseAntigravityPrompt(row, state.floor)
      return !!hit && remember(path + hit.key)
    }
    if (source !== 'codex' || state.child || row.type !== 'event_msg') return false
    const event = row.payload
    const completed = event?.type === 'item_completed' && event.item?.type === 'UserMessage'
    if (!completed && event?.type !== 'user_message') return false
    // Some builds write both formats for the same user action.
    state.format ??= event.type
    if (state.format !== event.type) return false
    const input = completed ? event.item.content?.find(part => part?.type === 'text')?.text : event.message
    if (typeof input !== 'string' || !input.trim() ||
        /^\s*<(send_user_message_question_reply|environment_context|turn_aborted)\b/.test(input)) return false
    const id = event.item?.id || event.id
    return !id || remember('codex:' + id)
  }

  function accept(row, state, source, path, fresh, add) {
    if (!row || typeof row !== 'object') return
    if (source === 'codex' && isChild(row)) state.child = true
    const logged = row.timestamp ?? row.created_at
    let ts = typeof logged === 'number' ? logged : Date.parse(logged)
    const tokens = tokensIn(row, state, source)
    if (!fresh) {
      // Counted by an earlier run. Only note what later rows are compared with.
      isPrompt(row, state, source, path)
      return
    }
    if (!Number.isFinite(ts)) {
      // Undated rows can only be trusted to be new when we saw them arrive.
      if (state.replay) return
      ts = Date.now()
    }
    if (ts < state.floor) return
    const prompt = isPrompt(row, state, source, path)
    if (tokens || prompt) add(source === 'claudeProjects' ? 'claude' : source, ts, prompt ? 1 : 0, Math.round(tokens))
  }

  // Reads the next chunk of new lines. Returns true while there is more to read right away.
  function advance(path, source, initial, add) {
    let fd
    try {
      const { size, dev, ino, mtimeMs } = statSync(path)
      const file = dev + ':' + ino
      let state = positions.get(file)
      if (!state || size < (state.known ?? state.offset)) {
        const key = logKey(path), known = state ? undefined : remembered.get(key)
        remembered.delete(key)
        const replay = initial && resume && mtimeMs >= start
        // A remembered log is read again from the top once it grows, but only counted from `known`.
        // If the clock was ahead when counting began, that alone tells us what is new.
        state = known <= size
          ? { key, offset: 0, known, floor: from > now ? 0 : Math.min(from ?? start, start) }
          : { key, offset: initial && !replay ? size : 0, replay, floor: start }
        positions.set(file, state)
        if (state.offset && source === 'codex') {
          fd = openSync(path, 'r')
          const header = Buffer.alloc(Math.min(size, 512 * 1024))
          readSync(fd, header, 0, header.length, 0)
          const end = header.indexOf(10)
          state.child = isChild(parse(end === -1 ? header : header.subarray(0, end)))
        }
      }
      state.mtime = mtimeMs
      if (size === (state.known ?? state.offset)) {
        state.replay = false
        return false
      }
      fd ??= openSync(path, 'r')
      // Bound the work per read even when a session contains giant image data.
      const bytes = Buffer.alloc(Math.min(size - state.offset, CHUNK))
      const length = readSync(fd, bytes, 0, bytes.length, state.offset)
      let begin = 0
      for (let end = bytes.indexOf(10); end >= 0; end = bytes.indexOf(10, begin)) {
        const fresh = state.known === undefined || state.offset + begin >= state.known
        if (!state.skip) accept(parse(bytes.subarray(begin, end)), state, source, path, fresh, add)
        state.skip = false
        begin = end + 1
      }
      if (!begin && length === CHUNK) {
        state.skip = true
        begin = length
      }
      state.offset += begin
      // Catch up fully at start. After that, one chunk per file and poll is plenty.
      const more = begin > 0 && state.offset < size && (initial || state.known !== undefined)
      if (state.offset >= state.known) delete state.known
      return more
    } catch {
      // Missing installs, log rotation and unreadable files are independent.
      return false
    } finally {
      if (fd !== undefined) closeSync(fd)
    }
  }

  // Newest logs last, so they win if a log was replaced by another at the same path.
  function readUpTo() {
    const logs = [...positions.values()].sort((a, b) => b.mtime - a.mtime).map(s => [s.key, s.known ?? s.offset])
    return Object.fromEntries([...logs, ...remembered].slice(0, REMEMBERED_FILES).reverse())
  }

  function poll(initial = false) {
    const at = Date.now()
    const reports = new Map()
    const add = (tool, ts, prompts, tokens) => {
      const day = localDay(ts), night = new Date(ts).getHours() < 4, key = tool + day + night
      const r = reports.get(key) || { tool, day, night, prompts: 0, tokens: 0 }
      r.prompts += prompts
      r.tokens += tokens
      reports.set(key, r)
    }
    const targets = [
      ...(claude ? [[claude, 'claude']] : []),
      ...(claudeProjects ? jsonlFiles(claudeProjects).map(p => [p, 'claudeProjects']) : []),
      ...(codex ? jsonlFiles(codex).map(p => [p, 'codex']) : []),
      ...[antigravity || []].flat().flatMap(antigravityPromptFiles).map(p => [p, 'antigravity'])
    ]
    for (const [path, source] of targets) {
      while (advance(path, source, initial, add));
    }
    if (reports.size || (initial && files)) onReports([...reports.values()], at, files && readUpTo())
  }
  poll(true)
  const timer = setInterval(poll, interval)
  timer.unref()
  return () => clearInterval(timer)
}
