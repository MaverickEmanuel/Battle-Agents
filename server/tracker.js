import { closeSync, openSync, readSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { antigravityPromptFiles, parseAntigravityPrompt } from '../shared/combat-kit.js'

function sessionFiles(root) {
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

// Keep byte offsets and identifiers only. Re-read an unfinished line next poll.
export function watchPrompts(onCount, {
  codex = join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'sessions'),
  claude = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'history.jsonl'),
  antigravity = join(process.env.ANTIGRAVITY_HOME || join(homedir(), '.gemini', 'antigravity-cli'), 'brain'),
  interval = 2000
} = {}) {
  const start = Date.now()
  const positions = new Map()
  const seen = new Set()

  function accept(row, state, source) {
    if (!row || state.child) return false
    if (source === 'codex' && isChild(row)) state.child = true
    let key
    if (source === 'claude') {
      if (!row.display?.trim?.() || row.display.trimStart().startsWith('/') ||
          !Number.isFinite(row.timestamp) || row.timestamp < start) return false
      key = 'claude:' + row.sessionId + ':' + row.timestamp
    } else if (source === 'antigravity') {
      const hit = parseAntigravityPrompt(row, start)
      if (!hit) return false
      key = hit.key
    } else {
      if (row.type !== 'event_msg' || Date.parse(row.timestamp) < start) return false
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
      if (id) key = 'codex:' + id
    }
    if (!key) return true
    if (seen.has(key)) return false
    seen.add(key)
    if (seen.size > 4096) seen.delete(seen.values().next().value)
    return true
  }

  function poll(initial = false) {
    let count = 0
    const targets = [
      ...(claude ? [[claude, 'claude']] : []),
      ...(codex ? sessionFiles(codex).map(p => [p, 'codex']) : []),
      ...(antigravity ? antigravityPromptFiles(antigravity).map(p => [p, 'antigravity']) : [])
    ]
    for (const [path, source] of targets) {
      let fd
      try {
        const { size, dev, ino } = statSync(path)
        const file = dev + ':' + ino
        let state = positions.get(file)
        if (!state || size < state.offset) {
          state = { offset: initial ? size : 0 }
          positions.set(file, state)
          if (initial && source === 'codex' && size) {
            fd = openSync(path, 'r')
            const header = Buffer.alloc(Math.min(size, 512 * 1024))
            readSync(fd, header, 0, header.length, 0)
            const end = header.indexOf(10)
            state.child = isChild(parse(end === -1 ? header : header.subarray(0, end)))
          }
        }
        if (state.child || size === state.offset) continue
        fd ??= openSync(path, 'r')
        // Bound per-poll work even when a session contains giant image data.
        const bytes = Buffer.alloc(Math.min(size - state.offset, 2 ** 20))
        const length = readSync(fd, bytes, 0, bytes.length, state.offset)
        let begin = 0
        for (let end = bytes.indexOf(10); end >= 0; end = bytes.indexOf(10, begin)) {
          if (!state.skip && accept(parse(bytes.subarray(begin, end)), state, source)) count++
          state.skip = false
          begin = end + 1
        }
        if (!begin && length === 2 ** 20) {
          state.skip = true
          begin = length
        }
        state.offset += begin
      } catch {
        // Missing installs, log rotation and unreadable files are independent.
      } finally {
        if (fd !== undefined) closeSync(fd)
      }
    }
    if (count) onCount(count)
  }
  poll(true)
  const timer = setInterval(poll, interval)
  timer.unref()
  return () => clearInterval(timer)
}
watchPrompts.supportsAntigravity = true
