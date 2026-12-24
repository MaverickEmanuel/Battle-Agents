// Codex. One log per conversation, sessions/<year>/<month>/<day>/rollout-<time>-<conversation>.jsonl
import { homedir } from 'node:os'
import { basename, join } from 'node:path'
import { jsonlFiles, sum } from '../files.js'

const COPYING = 1000
// Codex counts cached input as part of the input.
const newTokens = use => use ? sum(sum(use.input_tokens) - sum(use.cached_input_tokens), use.output_tokens) : 0

const isChild = meta => Boolean(meta?.parent_thread_id || meta?.source?.subagent || meta?.source === 'subagent' ||
  meta?.thread_source?.subagent || meta?.agent_nickname)

function typed(event, memo) {
  const completed = event.type === 'item_completed' && event.item?.type === 'UserMessage'
  if (!completed && event.type !== 'user_message') return false
  // Some builds write both formats for the same user action.
  memo.format ??= event.type
  if (memo.format !== event.type) return false
  const input = completed ? event.item.content?.find(part => part?.type === 'text')?.text : event.message
  return typeof input === 'string' && !!input.trim() &&
    !/^\s*<(send_user_message_question_reply|environment_context|turn_aborted)\b/.test(input)
}

export default {
  id: 'codex',
  logs(env) {
    const name = path => basename(path, '.jsonl')
    return jsonlFiles(join(env.CODEX_HOME || join(homedir(), '.codex'), 'sessions'))
      .map(path => ({ path, log: name(path).match(/^rollout-.{19}-([^_]+)/)?.[1] ?? name(path) }))
  },
  read(row, memo) {
    const at = Date.parse(row.timestamp), event = row.payload
    if (row.type === 'session_meta') {
      if (isChild(event)) memo.child = true
      if (event?.forked_from_id) memo.copied = at + COPYING, memo.fork = true
    }
    if (row.type !== 'event_msg' || !event) return null
    // A fork starts with a copy of the first conversation, all written at that moment.
    const copy = at < memo.copied
    if (event.type === 'token_count' && event.info?.total_token_usage) {
      // A running total for the conversation. Joining midway starts from the latest step.
      const total = newTokens(event.info.total_token_usage)
      const first = memo.total === undefined, tokens = first ? newTokens(event.info.last_token_usage) : total - memo.total
      memo.total = total
      // The first total of a fork is the one its parent had.
      return copy || first && memo.fork ? null : { at, tokens }
    }
    // A child conversation is prompted by its parent.
    if (memo.child || !typed(event, memo) || copy) return null
    return { at, id: event.item?.id || event.id, prompt: true }
  }
}
