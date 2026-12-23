import test from 'node:test'
import assert from 'node:assert/strict'
import { appendFileSync, mkdtempSync, mkdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { localDay, watchUsage } from './tracker.js'

const line = obj => JSON.stringify(obj) + '\n'
// Every source is a made-up folder. Nothing here may read the real logs.
function logs(t) {
  const root = mkdtempSync(join(tmpdir(), 'swarm-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const paths = { claude: join(root, 'history.jsonl'), claudeProjects: join(root, 'projects'), codex: join(root, 'sessions'), antigravity: join(root, 'brain') }
  const conversation = join(paths.antigravity, 'one', '.system_generated', 'logs')
  for (const dir of [join(paths.claudeProjects, 'p', 'sub'), paths.codex, conversation]) mkdirSync(dir, { recursive: true })
  const all = []
  const watch = options => {
    const stop = watchUsage(r => all.push(...r), { ...paths, interval: 5, ...options })
    t.after(stop)
    return stop
  }
  const total = (tool, key) => all.filter(r => r.tool === tool).reduce((n, r) => n + r[key], 0)
  return { paths, watch, all, total, chat: join(conversation, 'transcript.jsonl'), full: join(conversation, 'transcript_full.jsonl') }
}
const claudeUse = (id, output, ts = Date.now(), extra = {}) => line({ type: 'assistant', timestamp: new Date(ts).toISOString(), requestId: 'r',
  message: { id, usage: { input_tokens: 10, output_tokens: output, cache_creation_input_tokens: 100, cache_read_input_tokens: 1000 }, ...extra } })
const codexUse = (total, last, ts = Date.now()) => line({ type: 'event_msg', timestamp: new Date(ts).toISOString(),
  payload: { type: 'token_count', info: { total_token_usage: { total_tokens: total }, last_token_usage: { total_tokens: last } } } })

test('counts only new human prompts across both Codex formats and stops cleanly', async t => {
  const { paths, watch, total, all } = logs(t)
  const session = join(paths.codex, 'a.jsonl'), child = join(paths.codex, 'child.jsonl'), legacy = join(paths.codex, 'b.jsonl')
  const message = line({ type: 'event_msg', payload: { type: 'user_message', message: 'hello' } })
  const desktop = line({ type: 'event_msg', payload: { type: 'item_completed', item: { type: 'UserMessage', id: 'id', content: [{ type: 'text', text: 'hello' }] } } })
  appendFileSync(paths.claude, line({ timestamp: Date.now(), display: 'old' }))
  appendFileSync(session, message)
  appendFileSync(child, line({ type: 'session_meta', payload: { source: { subagent: {} } } }))
  const stop = watch()
  appendFileSync(child, message)
  appendFileSync(session, desktop + desktop + message)
  appendFileSync(legacy, message.trimEnd())
  const input = line({ timestamp: Date.now(), display: 'hi' })
  appendFileSync(paths.claude, input + input + line({ timestamp: Date.now() + 1, display: '/help' }))
  await wait(40)
  assert.deepEqual([total('codex', 'prompts'), total('claude', 'prompts')], [1, 1])
  appendFileSync(legacy, '\n')
  await wait(40)
  assert.equal(total('codex', 'prompts'), 2)
  assert(all.every(r => r.day === localDay(Date.now())))
  assert(!JSON.stringify(all).includes('hello'))
  stop()
  appendFileSync(legacy, message)
  await wait(30)
  assert.equal(total('codex', 'prompts'), 2)
})

test('counts tokens once per response, cache included, in all three tools', async t => {
  const { paths, watch, total, chat, full } = logs(t)
  const session = join(paths.codex, 'a.jsonl'), transcript = join(paths.claudeProjects, 'p', 'x.jsonl')
  writeFileSync(session, codexUse(5000, 900))
  writeFileSync(transcript, claudeUse('old', 50))
  watch()
  // Claude Code repeats a response on several lines as it grows.
  appendFileSync(transcript, claudeUse('m1', 5) + claudeUse('m1', 5) + claudeUse('m1', 25) + line({ type: 'user', message: { usage: { input_tokens: 9 } } }))
  appendFileSync(join(paths.claudeProjects, 'p', 'sub', 'agent.jsonl'), claudeUse('m2', 0))
  // Codex logs a running total. Joining midway starts from the latest step.
  appendFileSync(session, codexUse(6000, 1000) + codexUse(6000, 1000) + codexUse(6500, 500))
  const step = line({ step_index: 2, source: 'MODEL', type: 'PLANNER_RESPONSE', created_at: new Date().toISOString(), input_tokens: 40, cache_read_tokens: 300, output_tokens: 2 })
  appendFileSync(chat, step + line({ step_index: 3, source: 'USER', type: 'USER_INPUT', created_at: new Date().toISOString(), content: 'go' }))
  appendFileSync(full, step)
  await wait(50)
  assert.equal(total('claude', 'tokens'), 1135 + 1110)
  assert.equal(total('claude', 'prompts'), 0)
  assert.equal(total('codex', 'tokens'), 1500)
  assert.deepEqual([total('antigravity', 'tokens'), total('antigravity', 'prompts')], [342, 1])
})

test('catches up on what happened while closed, on the right days, and only since then', async t => {
  const { paths, watch, all, total } = logs(t)
  const now = Date.now(), hour = 36e5, since = now - 50 * hour
  const transcript = join(paths.claudeProjects, 'p', 'x.jsonl'), session = join(paths.codex, 'a.jsonl'), stale = join(paths.codex, 'old.jsonl')
  writeFileSync(paths.claude, line({ timestamp: now - 90 * hour, display: 'before' }) + line({ timestamp: now - 30 * hour, display: 'a' }) + line({ timestamp: now - hour, display: 'b' }))
  writeFileSync(transcript, claudeUse('m0', 7, now - 90 * hour) + claudeUse('m1', 0, now - 30 * hour))
  writeFileSync(session, codexUse(100, 100, now - 90 * hour) + codexUse(400, 300, now - 30 * hour) + line({ type: 'event_msg', payload: { type: 'user_message', message: 'undated' } }))
  writeFileSync(stale, codexUse(999, 999, now - hour))
  utimesSync(stale, new Date(now - 80 * hour), new Date(now - 80 * hour))
  watch({ since })
  assert.deepEqual([total('claude', 'prompts'), total('claude', 'tokens')], [2, 1110])
  assert.deepEqual([total('codex', 'prompts'), total('codex', 'tokens')], [0, 300])
  assert.deepEqual([...new Set(all.filter(r => r.prompts).map(r => r.day))].sort(), [localDay(now - 30 * hour), localDay(now - hour)].sort())
  await wait(30)
  assert.equal(total('claude', 'prompts'), 2)
})

test('notes prompts sent between midnight and 4 am', async t => {
  const { paths, watch, all } = logs(t)
  const night = new Date(); night.setDate(night.getDate() - 1); night.setHours(2, 0, 0, 0)
  const noon = new Date(night); noon.setHours(12)
  writeFileSync(paths.claude, [night, noon].map(d => line({ timestamp: +d, display: 'x' })).join(''))
  watch({ since: +night - 1000 })
  assert.deepEqual(all.map(r => r.night).sort(), [false, true])
})

test('counts Antigravity prompts and days from the command line tool and the desktop app', async t => {
  const { paths, watch, all, total, chat } = logs(t)
  const desktop = join(paths.antigravity, '..', 'desktop'), dir = join(desktop, 'two', '.system_generated', 'logs')
  mkdirSync(dir, { recursive: true })
  watch({ antigravity: [paths.antigravity, desktop] })
  const prompt = line({ step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', created_at: new Date().toISOString(), content: '<USER_REQUEST>\nsecret\n</USER_REQUEST>\n<ADDITIONAL_METADATA>x</ADDITIONAL_METADATA>' })
  appendFileSync(chat, prompt)
  appendFileSync(join(dir, 'transcript.jsonl'), prompt)
  for (let i = 0; i < 100 && total('antigravity', 'prompts') < 2; i++) await wait(20)
  assert.equal(total('antigravity', 'prompts'), 2)
  assert.deepEqual([...new Set(all.map(r => r.day))], [localDay(Date.now())])
  assert(!JSON.stringify(all).includes('secret'))
})
