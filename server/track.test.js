import test from 'node:test'
import assert from 'node:assert/strict'
import { appendFileSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { startTracker } from './track.js'

const KEY = '1'.repeat(32), OTHER = '2'.repeat(32), HOUR = 36e5
const line = obj => JSON.stringify(obj) + '\n'
const refused = () => Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNREFUSED' } })
const until = async ok => {
  for (let i = 0; i < 400 && !ok(); i++) await wait(5)
  assert(ok(), 'timed out')
}

// A guest's computer: made-up logs and a throwaway position folder. Nothing here may read the real ones.
function guest(t) {
  const root = mkdtempSync(join(tmpdir(), 'ba-guest-')), dir = join(root, 'position'), before = { ...process.env }
  Object.assign(process.env, { CODEX_HOME: join(root, 'codex'), CLAUDE_CONFIG_DIR: join(root, 'claude'), ANTIGRAVITY_HOME: join(root, 'ag') })
  const history = join(root, 'claude', 'history.jsonl'), project = join(root, 'claude', 'projects', 'p')
  const codex = join(root, 'codex', 'sessions'), ag = join(root, 'ag', 'brain', 'one', '.system_generated', 'logs')
  for (const path of [project, codex, ag]) mkdirSync(path, { recursive: true })
  const said = [], stops = []
  let n = 0
  t.after(() => {
    stops.forEach(stop => stop())
    process.env = before
    rmSync(root, { recursive: true, force: true })
  })
  return {
    dir, said, history, project, codex, ag,
    file: () => join(dir, readdirSync(dir).find(name => name.endsWith('.json'))),
    saved() { return JSON.parse(readFileSync(this.file())) },
    prompt: (ts = Date.now()) => appendFileSync(history, line({ display: 'secret words', timestamp: ts, sessionId: 's' + n++ })),
    start(host, token = KEY, url = 'http://host.test') {
      const note = text => said.push(text)
      const stop = startTracker(url, token, { fetchImpl: host.fetch, interval: 5, maxBackoffMs: 5, dir, log: { log: note, error: note } })
      stops.push(stop)
      return stop
    }
  }
}
const response = (id, output, ts = Date.now()) => line({ type: 'assistant', timestamp: new Date(ts).toISOString(), message: { id, usage: { input_tokens: 10, output_tokens: output, cache_read_input_tokens: 1000 } } })
const codexUse = (total, last, ts = Date.now()) => line({ type: 'event_msg', timestamp: new Date(ts).toISOString(), payload: { type: 'token_count', info: { total_token_usage: { total_tokens: total }, last_token_usage: { total_tokens: last } } } })

// A host that behaves like server.js, before (old) or after it learned to recognise batches.
// next: what to do with the next requests: 'refuse', 'lose reply' or 'lose request'.
function fakeHost({ old = false } = {}) {
  const host = {
    old, next: [], down: false, reject: '', prompts: 0, tokens: 0, days: new Set(), bodies: [], batches: {},
    async fetch(url, { body }) {
      const b = JSON.parse(body), plan = host.next.shift(), reply = (status, data) => ({ ok: status === 200, status, json: async () => data })
      if (host.down || plan === 'refuse') throw refused()
      if (plan === 'lose request') throw new TypeError('fetch failed')
      host.bodies.push(b)
      if (host.reject) return reply(400, { error: host.reject })
      if (!host.old && b.from && (!b.reports || host.batches[b.from] === b.batch)) return reply(200, { earned: [] })
      if (!b.reports?.length || b.reports.length > 20) return reply(400, { error: 'Update Battle Agents on this computer, then start the tracker again' })
      for (const r of b.reports) {
        host.prompts += r.prompts
        host.tokens += r.tokens
        host.days.add(r.day)
      }
      if (!host.old) host.batches[b.from] = b.batch
      if (plan === 'lose reply') throw new TypeError('fetch failed')
      return reply(200, { earned: [] })
    }
  }
  return host
}

test('the first run counts from now on, and later runs catch up exactly once', async t => {
  const g = guest(t), host = fakeHost()
  g.prompt(Date.now() - HOUR)
  g.prompt()
  g.start(host)()
  assert.equal(host.prompts, 0)
  g.prompt()
  const stop = g.start(host)
  await until(() => host.prompts === 1)
  g.prompt()
  await until(() => host.prompts === 2 && !g.saved().batch)
  stop()
  g.prompt()
  g.prompt()
  g.start(host)
  await until(() => host.prompts === 4)
  await wait(40)
  assert.equal(host.prompts, 4)
})

test('rows with the same time as the last count, or logged late, are neither lost nor repeated', async t => {
  const g = guest(t), host = fakeHost(), stop = g.start(host)
  await wait(5)
  const ts = Date.now()
  g.prompt(ts)
  await until(() => host.prompts === 1 && !g.saved().batch)
  stop()
  g.prompt(ts)
  g.prompt(ts - 1)
  g.prompt(g.saved().at)
  g.start(host)
  await until(() => host.prompts >= 4)
  await wait(30)
  assert.equal(host.prompts, 4)
})

test('a response, a running total and a doubled prompt that span a restart count only what is new', async t => {
  const g = guest(t), host = fakeHost(), chat = join(g.project, 'x.jsonl'), session = join(g.codex, 'a.jsonl'), child = join(g.codex, 'b.jsonl')
  const both = () => [{ type: 'item_completed', item: { type: 'UserMessage', id: 'i', content: [{ type: 'text', text: 'secret' }] } }, { type: 'user_message', message: 'secret' }]
    .map(payload => line({ type: 'event_msg', timestamp: new Date().toISOString(), payload }))
  writeFileSync(session, codexUse(5000, 900))
  writeFileSync(child, line({ type: 'session_meta', payload: { source: { subagent: {} } } }))
  const stop = g.start(host), [first, second] = both()
  appendFileSync(chat, response('m1', 5))
  appendFileSync(session, codexUse(6000, 1000) + first)
  await until(() => host.tokens === 2015 && host.prompts === 1 && !g.saved().batch)
  stop()
  appendFileSync(chat, response('m1', 5) + response('m1', 25))
  // last_token_usage alone would miss the 200 in between.
  appendFileSync(session, second + codexUse(6500, 300))
  appendFileSync(child, both()[0])
  // Resuming a Claude session can copy its older rows into a new file.
  copyFileSync(chat, join(g.project, 'copy.jsonl'))
  g.start(host)
  await until(() => host.tokens >= 2535)
  await wait(30)
  assert.deepEqual([host.tokens, host.prompts], [2535, 1])
})

test('counts Antigravity work done while closed', async t => {
  const g = guest(t), host = fakeHost()
  g.start(host)()
  await wait(5)
  const created_at = new Date().toISOString()
  writeFileSync(join(g.ag, 'transcript.jsonl'), line({ step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', created_at, content: '<USER_REQUEST>\nsecret\n</USER_REQUEST>' })
    + line({ step_index: 1, source: 'MODEL', type: 'PLANNER_RESPONSE', created_at, input_tokens: 40, cache_read_tokens: 300, output_tokens: 2 }))
  g.start(host)
  await until(() => host.prompts === 1)
  assert.equal(host.tokens, 342)
})

test('nothing is lost when the host is closed, even if the tracker is closed too', async t => {
  const g = guest(t), host = fakeHost()
  const refusals = () => g.said.filter(s => s.includes('ECONNREFUSED')).length
  let stop = g.start(host)
  host.down = true
  g.prompt()
  await until(() => g.saved().queue.length === 1)
  stop()
  g.prompt()
  stop = g.start(host)
  await until(() => g.saved().queue[0]?.prompts === 2 && refusals() === 2)
  await wait(30)
  stop()
  host.down = false
  g.start(host)
  await until(() => host.prompts === 2 && !g.saved().queue.length)
  // Said once per run, not on every try.
  assert.equal(refusals(), 2)
})

test('a report counts once when its reply is lost, with or without a restart', async t => {
  const g = guest(t), host = fakeHost()
  let stop = g.start(host)
  host.next = ['lose reply']
  g.prompt()
  await until(() => host.prompts && !g.saved().queue.length)
  assert.equal(host.prompts, 1)
  host.next = ['lose reply', ...Array(500).fill('refuse')]
  g.prompt()
  await until(() => host.prompts === 2)
  g.prompt()
  await until(() => g.saved().queue.length === 2)
  stop()
  host.next = []
  g.start(host)
  await until(() => host.prompts === 3 && !g.saved().queue.length)
  host.next = ['lose request']
  g.prompt()
  await until(() => host.prompts === 4 && !g.saved().queue.length)
  await wait(30)
  assert.equal(host.prompts, 4)
})

test('a tracker killed at any moment of a delivery counts everything once', async t => {
  // Copies the position file at the moments before and after the host counts, then starts again from each.
  for (const moment of ['before', 'after']) {
    const g = guest(t), host = fakeHost(), real = host.fetch
    let kept
    const stop = g.start({ fetch: async (url, options) => {
      if (kept) throw refused()
      if (moment === 'after') await real(url, options)
      kept = readFileSync(g.file())
      throw refused()
    } })
    g.prompt()
    await until(() => kept)
    stop()
    writeFileSync(g.file(), kept)
    g.start(host)
    await until(() => host.prompts && !g.saved().queue.length)
    assert.equal(host.prompts, 1, moment)
  }
})

test('a long absence arrives in batches of 20, and carries on after the ones that arrived', async t => {
  const g = guest(t), host = fakeHost()
  g.start(host)()
  // As if the last run ended 50 days ago.
  const s = g.saved()
  writeFileSync(g.file(), JSON.stringify({ ...s, from: s.from - 1200 * HOUR, at: s.at - 1200 * HOUR }))
  for (let day = 45; day; day--) g.prompt(Date.now() - day * 24 * HOUR)
  host.next = [undefined, 'lose reply', ...Array(500).fill('refuse')]
  const stop = g.start(host)
  await until(() => host.prompts === 40)
  await wait(10)
  stop()
  assert.equal(g.saved().queue.length, 25)
  host.next = []
  g.start(host)
  await until(() => host.prompts >= 45 && !g.saved().queue.length)
  assert.deepEqual([host.prompts, host.days.size], [45, 45])
  assert(host.bodies.every(b => (b.reports?.length ?? 0) <= 20 && JSON.stringify(b).length < 4096))
})

test('with an older host, reports arrive as before and an unclear one is never sent twice', async t => {
  const g = guest(t), host = fakeHost({ old: true })
  g.start(host)
  g.prompt()
  await until(() => host.prompts === 1 && !g.saved().queue.length)
  host.next = ['refuse', 'refuse']
  g.prompt()
  await until(() => host.prompts === 2 && !g.saved().queue.length)
  host.next = ['lose reply']
  g.prompt()
  await until(() => host.prompts === 3 && !g.saved().queue.length)
  g.prompt()
  await until(() => host.prompts === 4)
  await wait(30)
  assert.equal(host.prompts, 4)
  assert(g.said.some(s => s.includes('older Battle Agents')))
})

test('a rejected report waits, across restarts, until the host takes it', async t => {
  const g = guest(t), host = fakeHost()
  host.reject = 'Invalid tracker'
  const stop = g.start(host)
  g.prompt()
  await until(() => host.bodies.length > 2)
  stop()
  assert.equal(g.saved().queue[0].prompts, 1)
  assert.equal(g.said.filter(s => s.includes('Invalid tracker')).length, 1)
  host.reject = ''
  g.start(host)
  await until(() => host.prompts === 1)
})

test('a second tracker for the same player refuses to start, but a crashed one is replaced', async t => {
  const g = guest(t), host = fakeHost(), stop = g.start(host)
  assert.throws(() => g.start(host), /already running/)
  stop()
  const lock = g.file().replace('.json', '.lock')
  // Left by a process that is gone, then by one whose number now belongs to something else.
  writeFileSync(lock, '999999999 x')
  g.start(host)()
  writeFileSync(lock, process.pid + ' x')
  utimesSync(lock, new Date(Date.now() - HOUR), new Date(Date.now() - HOUR))
  g.start(host)
  // One that lost its place stops instead of counting along.
  writeFileSync(lock, process.pid + ' y')
  g.prompt()
  await until(() => g.said.some(s => s.includes('took over')))
  assert.equal(host.prompts, 0)
})

test('each host gets the full count from its own position', async t => {
  const g = guest(t), a = fakeHost(), b = fakeHost()
  g.start(a)()
  g.start(b, OTHER)()
  g.prompt()
  const stop = g.start(a)
  await until(() => a.prompts === 1 && !g.saved().queue.length)
  stop()
  g.prompt()
  g.start(a)
  g.start(b, OTHER)
  await until(() => a.prompts === 2 && b.prompts === 2)
  await wait(30)
  assert.deepEqual([a.prompts, b.prompts], [2, 2])
})

test('a missing or damaged position starts from now and never counts older history', async t => {
  const g = guest(t), host = fakeHost()
  g.start(host)()
  const good = g.saved(), file = g.file()
  for (const text of [null, '', '{"version":1', '[]', 'null', JSON.stringify({ ...good, files: null }), JSON.stringify({ ...good, at: 'x' }), JSON.stringify({ ...good, queue: [{ tool: 'claude', prompts: -1 }] }), JSON.stringify({ ...good, batch: { id: KEY, size: 3 } })]) {
    if (text === null) rmSync(file)
    else writeFileSync(file, text)
    g.prompt()
    g.start(host)()
    assert.equal(g.saved().queue.length, 0, text)
  }
  assert.equal(g.said.filter(s => s.includes('could not be read')).length, 8)
  g.prompt()
  g.start(host)
  await until(() => host.prompts === 1)
})

test('a position from the future still continues known logs exactly', async t => {
  const g = guest(t), host = fakeHost()
  g.prompt()
  g.start(host)()
  const s = g.saved()
  writeFileSync(g.file(), JSON.stringify({ ...s, from: s.from + 9000 * HOUR, at: s.at + 9000 * HOUR }))
  g.prompt(Date.now() - 5)
  g.prompt(Date.now() + 5)
  const stop = g.start(host)
  assert(g.saved().at < Date.now() + 1000)
  await until(() => host.prompts && !g.saved().queue.length)
  stop()
  g.prompt()
  g.start(host)
  await until(() => host.prompts >= 3)
  await wait(30)
  assert.equal(host.prompts, 3)
})

test('an online game hears from a tracker at most once a minute, with everything since', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const g = guest(t), host = fakeHost()
  const soon = async ok => {
    for (let i = 0; i < 1e5 && !ok(); i++) await new Promise(setImmediate)
    assert(ok(), 'timed out')
  }
  g.start(host, KEY, 'https://play.test')
  g.prompt()
  await soon(() => host.prompts === 1 && !g.saved().queue.length)
  g.prompt()
  await soon(() => g.saved().queue[0]?.prompts === 1)
  g.prompt()
  await soon(() => g.saved().queue[0]?.prompts === 2)
  t.mock.timers.tick(59_000)
  assert.equal(host.bodies.length, 1)
  host.next = ['refuse']
  t.mock.timers.tick(1000)
  await soon(() => g.said.some(s => s.includes('ECONNREFUSED')))
  // Trying again waits as long.
  t.mock.timers.tick(59_000)
  g.prompt()
  await soon(() => g.saved().queue[0]?.prompts === 3)
  assert.equal(host.bodies.length, 1)
  t.mock.timers.tick(1000)
  await soon(() => host.prompts === 4)
  assert.equal(host.bodies.length, 2)
})

test('neither the pairing key, project names nor prompt text are written to the position', async t => {
  const g = guest(t), host = fakeHost()
  g.start(host)
  g.prompt()
  await until(() => host.prompts === 1)
  const text = readFileSync(g.file(), 'utf8')
  for (const secret of [KEY, 'secret', 'history', 'claude/']) assert(!(text + g.file()).replace(/"tool":"claude"/g, '').includes(secret), secret)
  assert(!JSON.stringify(host.bodies).includes('secret'))
})
