// Antigravity. The command line tool and the desktop apps keep the same kind of log in separate folders,
// brain/<conversation>/.system_generated/logs/transcript.jsonl
import { readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { sum } from '../files.js'

const IGNORED = new Set(['SYSTEM_MESSAGE', 'PLANNER_RESPONSE', 'TOOL_CALL', 'TOOL_RESULT', 'GENERIC'])
const WRAPPER = /^\s*<(SYSTEM_MESSAGE|environment_context|send_user_message_question_reply|turn_aborted)\b/i
const upper = x => typeof x === 'string' ? x.toUpperCase() : ''

function conversations(brain) {
  try {
    return readdirSync(brain, { withFileTypes: true }).filter(entry => entry.isDirectory())
      .map(({ name }) => ({ path: join(brain, name, '.system_generated', 'logs', 'transcript.jsonl'), log: name }))
  } catch { return [] }
}

function textOf(row) {
  if (!Array.isArray(row.content)) return [row.content, row.message, row.text].find(x => typeof x === 'string') ?? ''
  return row.content.map(part => typeof part === 'string' ? part : part?.type === 'text' ? part.text : '').filter(Boolean).join('\n')
}

function typed(row) {
  const source = upper(row.source), type = upper(row.type)
  // Real logs say USER_EXPLICIT. Older ones may say USER.
  const byUser = source === 'USER' || source === 'USER_EXPLICIT'
  if (source && !byUser || IGNORED.has(type)) return false
  if (!byUser && type !== 'USER_INPUT' && upper(row.role) !== 'USER') return false
  // What the person typed sits inside <USER_REQUEST>, followed by details the app adds.
  const raw = textOf(row), text = (raw.match(/^\s*<USER_REQUEST>([\s\S]*?)<\/USER_REQUEST>/)?.[1] ?? raw).trim()
  return !!text && !text.startsWith('/') && !WRAPPER.test(text)
}

export default {
  id: 'antigravity',
  logs(env) {
    const homes = env.ANTIGRAVITY_HOME ? [env.ANTIGRAVITY_HOME]
      : ['antigravity-cli', 'antigravity', 'antigravity-ide'].map(name => join(homedir(), '.gemini', name))
    return homes.flatMap(home => conversations(join(home, 'brain')))
  },
  read(row, memo, log) {
    const at = row.created_at ?? row.timestamp ?? row.ts, id = [log, row.id ?? row.step_index, at].join(':')
    // Unlike in Codex, the input doesn't include what came from the cache.
    if (Number.isFinite(row.input_tokens)) return { at, id, tokens: sum(row.input_tokens, row.output_tokens) }
    return typed(row) ? { at, id, prompt: true } : null
  }
}
