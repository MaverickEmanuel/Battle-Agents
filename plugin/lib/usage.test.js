import test from 'node:test'
import assert from 'node:assert/strict'
import { appendFileSync, copyFileSync, renameSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { USAGE } from '../../shared/settings.js'
import { HOUR, computer, line, rows, until } from '../testkit.js'
import { harnesses } from './harnesses/index.js'
import { WINDOW } from './tracker.js'
import { localDay, openUsage, watchUsage } from './usage.js'

// Counts the made-up logs of one computer. Each look goes through JSON, as it does between two runs.
function counting(t, { since = Date.now() - 1, tools = harnesses } = {}) {
  const pc = computer(t), all = []
  let state = { at: since, files: {} }
  return Object.assign(pc, {
    all,
    look() {
      const reports = openUsage(state, { env: pc.env, tools })()
      state = JSON.parse(JSON.stringify(state))
      all.push(...reports)
      return reports
    },
    total: (tool, what = 'tokens') => all.filter(r => r.tool === tool).reduce((n, r) => n + r[what], 0)
  })
}

test('counts input, output and cache writes in each tool, never cache reads', t => {
  const pc = counting(t), { paths } = pc
  pc.log(paths.session('a'), rows.reply('m1', 25))
  pc.log(paths.codex('b'), rows.codexMeta(), rows.codexUse(700, 700), rows.codexUse(900, 200))
  pc.log(paths.ag('c'), rows.agReply(1, 40, 2))
  pc.look()
  assert.deepEqual([pc.total('claude'), pc.total('codex'), pc.total('antigravity')], [135, 900, 42])
})

test('a Claude response on several lines counts once, also when it goes on after a look', t => {
  const pc = counting(t), path = pc.paths.session('a')
  pc.log(path, rows.reply('m1', 5), rows.reply('m1', 5))
  pc.look()
  assert.equal(pc.total('claude'), 115)
  pc.log(path, rows.reply('m1', 5), rows.reply('m1', 25), rows.reply('m2', 1))
  pc.look()
  assert.equal(pc.total('claude'), 135 + 111)
})

test('a subagent that starts with a copy of the conversation does not count it again', t => {
  const pc = counting(t), { paths } = pc
  pc.log(paths.subagent('a', 'x'), rows.reply('m1', 5), rows.reply('m2', 5))
  copyFileSync(paths.subagent('a', 'x'), join(paths.subagent('a', 'x'), '..', 'agent-y.jsonl'))
  pc.log(paths.subagent('a', 'y'), rows.reply('m3', 5))
  pc.look()
  assert.equal(pc.total('claude'), 3 * 115)
})

test('counts what people type, in both Codex formats, and not what a parent conversation types', t => {
  const pc = counting(t), { paths } = pc
  pc.log(paths.history, rows.prompt('a'), rows.prompt('a', Date.now() + 1, '/help'), rows.prompt('a', Date.now() + 2, '  '))
  pc.log(paths.codex('both'), rows.codexMeta(), rows.codexItem('i1'), rows.codexItem('i1'), rows.codexPrompt())
  pc.log(paths.codex('old'), rows.codexMeta(), rows.codexPrompt(), rows.codexPrompt('<environment_context>x'))
  pc.log(paths.codex('child'), rows.codexMeta({ source: { subagent: {} } }), rows.codexPrompt(), rows.codexUse(50, 50))
  pc.look()
  assert.deepEqual([pc.total('claude', 'prompts'), pc.total('codex', 'prompts'), pc.total('codex')], [1, 2, 50])
  assert(!JSON.stringify(pc.all).includes('secret'))
})

test('a log from before counting began carries on: its running total, and that it is a child', t => {
  const pc = counting(t, { since: Date.now() + 50 }), { paths } = pc
  pc.log(paths.codex('a'), rows.codexMeta(), rows.codexUse(5000, 900))
  pc.log(paths.codex('child'), rows.codexMeta({ parent_thread_id: 'p' }))
  assert.deepEqual(pc.look(), [])
  const later = Date.now() + 100
  pc.log(paths.codex('a'), rows.codexUse(6000, 1000, later))
  pc.log(paths.codex('child'), rows.codexPrompt('hi', later), rows.codexUse(10, 10, later))
  pc.look()
  // The step in between that no line shows is only in the total.
  pc.log(paths.codex('a'), rows.codexUse(6500, 300, later))
  pc.look()
  assert.deepEqual([pc.total('codex'), pc.total('codex', 'prompts')], [1510, 0])
})

test('a Codex fork does not count the conversation it copied', t => {
  const pc = counting(t), now = Date.now()
  pc.log(pc.paths.codex('fork'), rows.codexMeta({ forked_from_id: 'a' }, now), rows.codexMeta({}, now + 2), rows.codexPrompt('old', now + 3), rows.codexUse(4000, 4000, now + 4), rows.codexUse(9000, 5000, now + 5),
    rows.codexPrompt('new', now + 8000), rows.codexUse(9100, 100, now + 9000))
  pc.look()
  assert.deepEqual([pc.total('codex'), pc.total('codex', 'prompts')], [100, 1])
  // Newer builds copy nothing, but their first total is still the one of the parent.
  pc.log(pc.paths.codex('later'), rows.codexMeta({ forked_from_id: 'a' }, now), rows.codexUse(9000, 5000, now + 5000), rows.codexUse(9200, 200, now + 9000))
  pc.look()
  assert.equal(pc.total('codex'), 300)
})

test('a Claude fork that is found before the conversation is copied into it counts only what is new', async t => {
  const pc = counting(t), { paths } = pc, old = [rows.reply('m1', 1), rows.reply('m2', 1)]
  pc.log(paths.session('a'), ...old)
  await wait(5)
  pc.look()
  await wait(5)
  pc.log(paths.session('fork'), rows.prompt('fork'))
  pc.look()
  pc.log(paths.session('fork'), ...old, rows.reply('m3', 1))
  pc.look()
  assert.equal(pc.total('claude'), 333)
})

test('the prompts, the log and the subagents of a Claude session are one log, and other sessions are others', t => {
  const pc = counting(t), { paths } = pc
  pc.log(paths.history, rows.prompt('a'), rows.prompt('b'))
  pc.log(paths.session('a'), rows.reply('m1', 1))
  pc.log(paths.subagent('a', 'x'), rows.reply('m2', 1))
  pc.log(paths.session('b'), rows.reply('m3', 1))
  const reports = pc.look().map(({ prompts, tokens }) => [prompts, tokens]).sort()
  assert.deepEqual(reports, [[1, 111], [1, 222]])
  assert(pc.all.every(r => /^[a-f0-9]{16}$/.test(r.log)))
})

test('catches up on the right days, and only since the last look', t => {
  const now = Date.now(), pc = counting(t, { since: now - 50 * HOUR }), { paths } = pc, stale = paths.codex('old')
  pc.log(paths.history, rows.prompt('a', now - 90 * HOUR), rows.prompt('a', now - 30 * HOUR), rows.prompt('a', now - HOUR))
  pc.log(paths.session('a'), rows.reply('m0', 7, now - 90 * HOUR), rows.reply('m1', 0, now - 30 * HOUR))
  pc.log(paths.codex('b'), rows.codexMeta({}, now - 90 * HOUR), rows.codexUse(100, 100, now - 90 * HOUR), rows.codexUse(400, 300, now - 30 * HOUR), line({ type: 'event_msg', payload: { type: 'user_message', message: 'undated' } }))
  // Nothing was written to it since, whatever its rows say.
  pc.log(stale, rows.codexUse(999, 999, now - HOUR))
  utimesSync(stale, new Date(now - 80 * HOUR), new Date(now - 80 * HOUR))
  pc.look()
  pc.look()
  assert.deepEqual([pc.total('claude', 'prompts'), pc.total('claude'), pc.total('codex', 'prompts'), pc.total('codex')], [2, 110, 0, 300])
  assert.deepEqual([...new Set(pc.all.filter(r => r.prompts).map(r => r.day))].sort(), [localDay(now - 30 * HOUR), localDay(now - HOUR)].sort())
})

test('notes prompts sent between midnight and 4 am', t => {
  const night = new Date(); night.setDate(night.getDate() - 1); night.setHours(2, 0, 0, 0)
  const noon = new Date(night); noon.setHours(12)
  const pc = counting(t, { since: +night - 1000 })
  pc.log(pc.paths.history, rows.prompt('a', +night), rows.prompt('a', +noon))
  assert.deepEqual(pc.look().map(r => r.night), [true, false])
})

test('lines longer than a megabyte are skipped, and a line that is still being written waits', t => {
  const pc = counting(t), path = pc.paths.session('a'), giant = line({ type: 'user', image: 'x'.repeat(3 * 2 ** 20) }), reply = rows.reply('m2', 1)
  pc.log(path, rows.reply('m1', 1), giant.slice(0, 2 ** 21))
  pc.look()
  pc.log(path, giant.slice(2 ** 21), reply.slice(0, 30))
  pc.look()
  assert.equal(pc.total('claude'), 111)
  pc.log(path, reply.slice(30))
  pc.look()
  assert.equal(pc.total('claude'), 222)
})

test('a log that was replaced or moved counts only what is new', async t => {
  const pc = counting(t), path = pc.paths.session('a'), hourAgo = Date.now() - HOUR
  // A log that isn't known goes by time, so let some pass between writing and looking.
  const look = async () => {
    await wait(5)
    pc.look()
    await wait(5)
  }
  pc.log(path, rows.reply('m1', 1), rows.reply('m2', 1), rows.prompt('a'))
  await look()
  writeFileSync(path, rows.reply('m0', 1, hourAgo) + rows.reply('m3', 1))
  await look()
  assert.deepEqual([pc.total('claude'), pc.total('claude', 'prompts')], [333, 1])
  renameSync(path, pc.paths.session('b'))
  appendFileSync(pc.paths.session('b'), rows.reply('m4', 1))
  await look()
  assert.equal(pc.total('claude'), 444)
  rmSync(pc.paths.session('b'))
  assert.deepEqual(pc.look(), [])
})

test('a clock that was ahead neither loses nor repeats what is in known logs', t => {
  const pc = counting(t, { since: Date.now() + 9000 * HOUR }), { paths } = pc
  pc.log(paths.history, rows.prompt('a'))
  assert.deepEqual(pc.look(), [])
  pc.log(paths.history, rows.prompt('a', Date.now() - 5), rows.prompt('a', Date.now() + 5))
  pc.look()
  pc.look()
  assert.equal(pc.total('claude', 'prompts'), 2)
})

test('a new log counts when the date of its file is a little behind the clock', t => {
  const pc = counting(t), path = pc.paths.session('a'), behind = new Date(Date.now() - 1500)
  pc.log(path, rows.reply('m0', 1, Date.now() - 1000), rows.reply('m1', 1))
  utimesSync(path, behind, behind)
  pc.look()
  assert.equal(pc.total('claude'), 111)
})

test('a line that a harness cannot read does not stop the others', t => {
  const pc = counting(t)
  pc.log(pc.paths.codex('a'), rows.codexMeta(), line({ timestamp: 'x', type: 'event_msg', payload: { type: 'item_completed', item: { type: 'UserMessage', content: 5 } } }), 'not json\n', 'null\n', rows.codexUse(70, 70))
  pc.look()
  assert.equal(pc.total('codex'), 70)
})

test('a new tool needs one file', async t => {
  const pc = computer(t), file = join(pc.logs, 'fourth.mjs'), log = join(pc.logs, 'fourth.jsonl')
  writeFileSync(file, `export default {
    id: 'fourth',
    logs: env => [{ path: env.FOURTH_LOG, log: 'conversation-1' }],
    read: row => row.said ? { at: row.when, prompt: true } : { at: row.when, tokens: row.in + row.out }
  }`)
  const { default: fourth } = await import(pathToFileURL(file))
  const state = { at: Date.now() - 1, files: {} }
  const count = openUsage(state, { tools: [...harnesses, fourth], env: { ...pc.env, FOURTH_LOG: log } })
  pc.log(log, line({ when: Date.now(), said: 'secret words' }), line({ when: Date.now(), in: 30, out: 4 }))
  pc.log(pc.paths.session('a'), rows.reply('m1', 0))
  const reports = count()
  assert.deepEqual(reports.map(({ tool, prompts, tokens }) => ({ tool, prompts, tokens })).sort((a, b) => a.tokens - b.tokens),
    [{ tool: 'fourth', prompts: 1, tokens: 34 }, { tool: 'claude', prompts: 0, tokens: 110 }])
  pc.log(log, line({ when: Date.now(), in: 1, out: 1 }))
  assert.deepEqual(count().map(r => r.tokens), [2])
})

test('a running game counts what its host does, and stops cleanly', async t => {
  const pc = computer(t), all = []
  pc.log(pc.paths.history, rows.prompt('a', Date.now() - HOUR))
  const stop = watchUsage((reports, at) => all.push(...reports.map(r => ({ ...r, at }))), { env: pc.env, interval: 5, since: Date.now() - 1 })
  t.after(stop)
  pc.prompt()
  await until(() => all.length === 1)
  assert.equal(all[0].prompts, 1)
  assert(Math.abs(all[0].at - Date.now()) < 5000)
  stop()
  pc.prompt()
  await wait(40)
  assert.equal(all.length, 1)
})

test('a game that can\'t save for a moment gets the same counts again', async t => {
  const pc = computer(t), said = t.mock.method(console, 'error', () => {})
  const saved = []
  let broken = true, tries = 0
  const stop = watchUsage(reports => {
    tries++
    if (broken) throw new Error('database is locked')
    saved.push(...reports)
  }, { env: pc.env, interval: 5 })
  t.after(stop)
  pc.prompt()
  await until(() => tries > 2)
  broken = false
  await until(() => saved.length)
  await wait(20)
  assert.deepEqual([saved.map(r => r.prompts), said.mock.callCount()], [[1], 1])
})

test('the plugin and the game agree on how old a report may be', () => {
  assert.equal(WINDOW, (USAGE.window + 1) * 24 * HOUR)
})
