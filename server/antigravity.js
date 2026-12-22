import { readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
// Finds and reads Antigravity's local transcripts.
// The command line tool and the desktop app keep the same kind of log in separate folders.
export function antigravityRoots(home = process.env.ANTIGRAVITY_HOME) {
  const homes = home ? [home] : ['antigravity-cli', 'antigravity'].map(name => join(homedir(), '.gemini', name))
  return homes.map(dir => join(dir, 'brain'))
}
export function antigravityPromptFiles(root) {
  try {
    const files = []
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const candidate = join(root, entry.name, '.system_generated', 'logs', 'transcript.jsonl')
      try {
        if (statSync(candidate).isFile()) files.push(candidate)
      } catch {
        // Conversation directory without a transcript yet.
      }
    }
    return files.sort()
  } catch {
    return []
  }
}

function extractPromptText(row) {
  if (typeof row.content === 'string') return row.content
  if (Array.isArray(row.content)) {
    return row.content
      .map(part => (typeof part === 'string' ? part : part?.type === 'text' ? part.text : ''))
      .filter(Boolean)
      .join('\n')
  }
  if (typeof row.message === 'string') return row.message
  if (typeof row.text === 'string') return row.text
  return ''
}

function parseTimestamp(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN
  if (typeof value === 'string') return Date.parse(value)
  return NaN
}

const IGNORED_TYPES = new Set(['SYSTEM_MESSAGE', 'PLANNER_RESPONSE', 'TOOL_CALL', 'TOOL_RESULT', 'GENERIC'])
const SYSTEM_WRAPPER_RE = /^\s*<(SYSTEM_MESSAGE|environment_context|send_user_message_question_reply|turn_aborted)\b/i

export function parseAntigravityPrompt(row, startTs = 0) {
  if (!row || typeof row !== 'object') return null

  const source = typeof row.source === 'string' ? row.source.toUpperCase() : ''
  const type = typeof row.type === 'string' ? row.type.toUpperCase() : ''
  const role = typeof row.role === 'string' ? row.role.toLowerCase() : ''

  // Real logs say USER_EXPLICIT. Older ones may say USER.
  const byUser = source === 'USER' || source === 'USER_EXPLICIT'
  if (source && !byUser) return null
  if (IGNORED_TYPES.has(type)) return null
  const isUser = byUser || type === 'USER_INPUT' || (!source && role === 'user')
  if (!isUser) return null

  // What the person typed sits inside <USER_REQUEST>, followed by details the app adds.
  const raw = extractPromptText(row)
  const text = (raw.match(/^\s*<USER_REQUEST>([\s\S]*?)<\/USER_REQUEST>/)?.[1] ?? raw).trim()
  if (!text || text.startsWith('/') || SYSTEM_WRAPPER_RE.test(text)) return null

  const ts = parseTimestamp(row.created_at ?? row.timestamp ?? row.ts)
  if (!Number.isFinite(ts) || ts < startTs) return null

  const key = row.id != null
    ? `ag:${row.id}`
    : row.step_index != null
      ? `ag:step:${row.step_index}:${ts}`
      : `ag:${ts}:${text.slice(0, 64)}`

  return { key, ts, text }
}
