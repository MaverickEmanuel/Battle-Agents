// Shared by the plugin's tests: a player's computer with made-up logs, and a stand-in for the game.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import http from 'node:http'
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { text } from 'node:stream/consumers'
import { setTimeout as wait } from 'node:timers/promises'

export const KEY = '1'.repeat(32), OTHER = '2'.repeat(32), HOUR = 36e5
export const line = obj => JSON.stringify(obj) + '\n'
const iso = ts => new Date(ts).toISOString()

export async function until(ok, problem = 'timed out') {
  for (let i = 0; i < 1000 && !ok(); i++) await wait(10)
  assert(ok(), problem)
}

export function folder(t) {
  const dir = mkdtempSync(join(tmpdir(), 'swarmbrawl-plugin-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

// Rows with the fields of real logs and made-up text.
export const rows = {
  prompt: (sessionId, ts = Date.now(), display = 'secret words') => line({ display, pastedContents: {}, timestamp: ts, project: '/secret/project', sessionId }),
  // 10 input, 100 cache writes and what is given as output are new. The 1,000 cache reads are not.
  reply: (id, output, ts = Date.now()) => line({ type: 'assistant', timestamp: iso(ts), sessionId: 's', message: { id, usage: {
    input_tokens: 10, cache_creation_input_tokens: 100, cache_read_input_tokens: 1000, output_tokens: output } } }),
  // Codex counts the cached part of the input in the input and in the total.
  codexUse(total, last, ts = Date.now()) {
    const use = n => ({ input_tokens: n + 5000 - 10, cached_input_tokens: 5000, output_tokens: 10, reasoning_output_tokens: 5, total_tokens: n + 5000 })
    return line({ timestamp: iso(ts), type: 'event_msg', payload: { type: 'token_count', info: { total_token_usage: use(total), last_token_usage: use(last) } } })
  },
  codexMeta: (extra = {}, ts = Date.now()) => line({ timestamp: iso(ts), type: 'session_meta', payload: { id: 'x', source: 'cli', ...extra } }),
  codexPrompt: (message = 'secret words', ts = Date.now()) => line({ timestamp: iso(ts), type: 'event_msg', payload: { type: 'user_message', message } }),
  codexItem: (id, words = 'secret words', ts = Date.now()) => line({ timestamp: iso(ts), type: 'event_msg', payload: { type: 'item_completed', item: { type: 'UserMessage', id, content: [{ type: 'text', text: words }] } } }),
  agPrompt: (step_index, words = 'secret words', ts = Date.now()) => line({ step_index, source: 'USER_EXPLICIT', type: 'USER_INPUT', status: 'DONE', created_at: iso(ts),
    content: `<USER_REQUEST>\n${words}\n</USER_REQUEST>\n<ADDITIONAL_METADATA>\nnoon\n</ADDITIONAL_METADATA>` }),
  agReply: (step_index, input_tokens, output_tokens, ts = Date.now()) => line({ step_index, source: 'MODEL', type: 'PLANNER_RESPONSE', status: 'DONE', created_at: iso(ts), model: 'm', input_tokens, cache_read_tokens: 9000, output_tokens, content: 'secret words' })
}

export async function nowhere() {
  const server = http.createServer().listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address()
  await new Promise(resolve => server.close(resolve))
  return 'http://127.0.0.1:' + port
}

export function computer(t, logs = folder(t)) {
  const running = []
  // Before folder(), because the first cleanup runs first: a folder can't be removed while a program still writes in it.
  t.after(() => Promise.all(running.map(child => { child.kill('SIGKILL'); return child.done })))
  const root = folder(t), home = join(root, 'swarmbrawl')
  // HOME too: nothing here may read the real logs.
  const env = { PATH: process.env.PATH, HOME: root, USERPROFILE: root, SWARMBRAWL_HOME: home, CLAUDE_CONFIG_DIR: join(logs, 'claude'), CODEX_HOME: join(logs, 'codex'), ANTIGRAVITY_HOME: join(logs, 'ag') }
  const paths = {
    history: join(logs, 'claude', 'history.jsonl'),
    session: id => join(logs, 'claude', 'projects', '-secret-project', id + '.jsonl'),
    subagent: (id, agent) => join(logs, 'claude', 'projects', '-secret-project', id, 'subagents', `agent-${agent}.jsonl`),
    codex: id => join(logs, 'codex', 'sessions', '2026', '12', '24', `rollout-2026-12-24T10-00-00-${id}.jsonl`),
    ag: id => join(logs, 'ag', 'brain', id, '.system_generated', 'logs', 'transcript.jsonl')
  }
  function start(script, args = [], extra = {}) {
    const child = spawn(process.execPath, [join(import.meta.dirname, 'bin', script), ...args], { env: { ...env, ...extra }, stdio: ['ignore', 'pipe', 'pipe'] })
    child.done = Promise.all([once(child, 'exit'), text(child.stdout), text(child.stderr)]).then(([[code], out, err]) => ({ code, out, err }))
    running.push(child)
    return child
  }
  const files = () => readdirSync(home).filter(name => /^[a-f0-9]{16}\.json$/.test(name)).map(name => join(home, name))
  return {
    env, home, logs, paths, start, files,
    log(path, ...what) {
      mkdirSync(dirname(path), { recursive: true })
      appendFileSync(path, what.join(''))
    },
    prompt(session = 'one', ts) { this.log(paths.history, rows.prompt(session, ts)) },
    noon: daysAgo => new Date(new Date().setHours(12, 0, 0, 0)).setDate(new Date().getDate() - daysAgo),
    // As if the last run was this long ago, before any of these logs existed.
    away(ms) {
      const state = this.saved()
      writeFileSync(files()[0], JSON.stringify({ ...state, at: state.at - ms, files: {} }))
    },
    saved: () => JSON.parse(readFileSync(files()[0], 'utf8')),
    connect: (url, key = KEY) => start('connect.js', [url, key]).done,
    // Antigravity's hook leaves the counting to a program that outlives it. Its lock goes last.
    counted: () => until(() => !readdirSync(home).some(name => name.endsWith('.lock')), 'still counting'),
    // A hook may never print or fail, whatever happens.
    async count(extra) {
      assert.deepEqual(await start('count.js', [], extra).done, { code: 0, out: '', err: '' })
    }
  }
}

// Stands in for track() in server/app.js, for the players it is given.
// plan: what to do with the next requests: 'lose request', 'lose reply', 'error', 'html', or a function that is called
// before the request counts.
export async function game(t, players = { [KEY]: 'Ada', [OTHER]: 'Grace' }) {
  const g = { players: {}, plan: [], bodies: [], reject: '' }
  for (const [key, name] of Object.entries(players)) g.players[key] = { name, prompts: 0, tokens: 0, tools: {}, days: new Set(), computers: {}, logs: {} }
  const hex = (x, n) => typeof x === 'string' && new RegExp(`^[a-f0-9]{${n}}$`).test(x)
  const only = (x, ...keys) => assert.deepEqual(Object.keys(x).sort(), keys.sort())
  function track(raw) {
    const b = JSON.parse(raw)
    g.bodies.push(b)
    assert(raw.length < 4096, 'Too large')
    if (g.reject) throw Error(g.reject)
    const me = g.players[b.token]
    assert(b.act === 'track' && me, 'Invalid tracker')
    assert(hex(b.from, 32) && ['darwin', 'linux', 'win32'].includes(b.os), 'Invalid computer')
    const mine = me.computers[b.from] ??= { os: b.os }
    if (b.hello) {
      only(b, 'act', 'token', 'from', 'os', 'hello')
      return { name: me.name }
    }
    only(b, 'act', 'token', 'from', 'os', 'batch', 'reports')
    assert(hex(b.batch, 32) && b.reports.length > 0 && b.reports.length <= 20, 'Invalid batch')
    if (mine.batch === b.batch) return { ok: true, name: me.name }
    for (const r of b.reports) {
      only(r, 'tool', 'day', 'night', 'prompts', 'tokens', 'log')
      assert(['claude', 'codex', 'antigravity'].includes(r.tool) && /^\d{4}-\d\d-\d\d$/.test(r.day) && typeof r.night === 'boolean' && hex(r.log, 16), 'Invalid report')
      assert([r.prompts, r.tokens].every(n => Number.isSafeInteger(n) && n >= 0), 'Invalid count')
      if ((me.logs[r.log] ??= b.from) !== b.from) continue
      me.prompts += r.prompts
      me.tokens += r.tokens
      me.tools[r.tool] = (me.tools[r.tool] ?? 0) + r.tokens
      me.days.add(r.day)
    }
    mine.batch = b.batch
    return { ok: true, name: me.name }
  }
  const server = http.createServer(async (req, res) => {
    const raw = await text(req), plan = g.plan.shift()
    const answer = (status, body, type = 'application/json') => res.writeHead(status, { 'content-type': type }).end(body)
    if (typeof plan === 'function') await plan()
    if (plan === 'lose request') return req.socket.destroy()
    if (plan === 'error') return answer(500, '{"error":"Something went wrong. Try again."}')
    if (plan === 'html') return answer(200, '<!doctype html><title>Hotel Wi-Fi</title>', 'text/html')
    let status = 200, body
    try { body = track(raw) } catch (err) { [status, body] = [400, { error: err.message }] }
    if (plan === 'lose reply') return req.socket.destroy()
    answer(status, JSON.stringify(body))
  }).listen(0, '127.0.0.1')
  t.after(() => { server.closeAllConnections(); server.close() })
  await once(server, 'listening')
  return Object.assign(g, { url: 'http://127.0.0.1:' + server.address().port, me: g.players[KEY] })
}
