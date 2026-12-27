import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { once } from 'node:events'
import http from 'node:http'
import { readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { startTracker } from '../lib/watch.js'
import { HOUR, KEY, OTHER, computer, folder, game, nowhere, rows, until } from '../testkit.js'

test('connecting says who you are, and from then on every run counts what is new, once', async t => {
  const pc = computer(t), g = await game(t)
  pc.prompt('one', Date.now() - HOUR)
  const { code, out } = await pc.connect(g.url)
  assert.deepEqual([code, out], [0, `Connected to ${g.url} as Ada.\nWhat you do with your coding tools on this computer counts from now on.\n`])
  await pc.count()
  assert.deepEqual([g.me.prompts, Object.values(g.me.computers).map(c => c.os)], [0, [process.platform]])
  pc.prompt()
  pc.log(pc.paths.session('one'), rows.reply('m1', 5))
  await pc.count()
  await pc.count()
  assert.deepEqual([g.me.prompts, g.me.tokens], [1, 115])
  const again = await pc.connect(g.url)
  assert.match(again.out, /as Ada\.\nUp to date: \+0 prompts/)
})

test('works from the options of the Claude Code plugin alone, and says hello on its first run', async t => {
  const pc = computer(t), g = await game(t), options = { CLAUDE_PLUGIN_OPTION_KEY: KEY, CLAUDE_PLUGIN_OPTION_GAME: g.url }
  await pc.count(options)
  assert.deepEqual([Object.keys(g.me.computers).length, g.bodies.length], [1, 1])
  await pc.count(options)
  assert.equal(g.bodies.length, 1)
  pc.prompt()
  await pc.count(options)
  assert.equal(g.me.prompts, 1)
  assert(!readdirSync(pc.home).includes('connections.json'))
})

test('without a connection a run does nothing', async t => {
  const pc = computer(t)
  pc.prompt()
  await pc.count()
  assert.throws(() => readdirSync(pc.home), /ENOENT/)
})

test('rows with the same time as the last look, or logged late, are neither lost nor repeated', async t => {
  const pc = computer(t), g = await game(t)
  await pc.connect(g.url)
  const ts = Date.now()
  pc.prompt('a', ts)
  await pc.count()
  pc.log(pc.paths.history, rows.prompt('b', ts), rows.prompt('a', ts - 1), rows.prompt('a', pc.saved().at))
  await pc.count()
  assert.equal(g.me.prompts, 4)
})

test('whatever the game answers, nothing is printed or lost', async t => {
  const pc = computer(t), g = await game(t)
  await pc.connect(g.url)
  let prompts = 0
  for (const trouble of ['lose request', 'lose reply', 'error', 'html']) {
    g.plan = [trouble]
    pc.prompt()
    await pc.count()
    pc.prompt()
    prompts += 2
    await pc.count()
    assert.equal(g.me.prompts, prompts, trouble)
  }
  g.reject = 'Invalid tracker'
  pc.prompt()
  await pc.count()
  g.reject = ''
  await pc.count()
  assert.equal(g.me.prompts, prompts + 1)
})

test('without a network the reports wait, and those of one conversation and day stay one report', async t => {
  const pc = computer(t), g = await game(t), file = join(pc.home, 'connections.json'), noon = pc.noon(1)
  await pc.connect(g.url)
  pc.away(48 * HOUR)
  const list = readFileSync(file)
  writeFileSync(file, JSON.stringify([{ game: await nowhere(), key: KEY }]))
  for (let i = 0; i < 4; i++) {
    pc.log(pc.paths.history, rows.prompt('a', noon + i), rows.prompt('b', noon + i))
    await pc.count()
  }
  // The first two were already on their way when the others came.
  assert.deepEqual(pc.saved().queue.map(r => r.prompts), [1, 1, 3, 3])
  writeFileSync(file, list)
  await pc.count()
  assert.equal(g.me.prompts, 8)
})

test('a run that is killed while it reports counts everything once', async t => {
  for (const moment of ['before the game counts', 'after']) {
    const pc = computer(t), g = await game(t)
    await pc.connect(g.url)
    pc.prompt()
    const kill = async () => {
      run.kill('SIGKILL')
      await run.done
    }
    let arrived = false
    g.plan = [async () => {
      if (moment === 'after') return arrived = true
      await kill()
      arrived = true
    }]
    const run = pc.start('count.js')
    await until(() => arrived && (moment !== 'after' || g.me.prompts))
    await kill()
    await pc.count()
    assert.equal(g.me.prompts, 1, moment)
    await pc.count()
    assert.equal(g.me.prompts, 1, moment)
  }
})

test('several tools that finish at once count once, and what the first run missed is not lost', async t => {
  const pc = computer(t), g = await game(t)
  await pc.connect(g.url)
  pc.prompt()
  // The first run is still waiting for the game when the next reply ends.
  let first = false
  g.plan = [async () => {
    first = true
    await wait(1500)
  }]
  const slow = pc.count()
  await until(() => first)
  pc.prompt()
  await Promise.all([slow, ...Array.from({ length: 4 }, () => pc.count())])
  assert.equal(g.me.prompts, 2)
})

test('a lock left by a crash is replaced', async t => {
  const pc = computer(t), g = await game(t)
  await pc.connect(g.url)
  const lock = pc.files()[0].replace('.json', '.lock')
  // From a process that is gone, then from one whose number now belongs to something else.
  writeFileSync(lock, '999999999 x')
  pc.prompt()
  await pc.count()
  assert.equal(g.me.prompts, 1)
  writeFileSync(lock, process.pid + ' x')
  utimesSync(lock, new Date(Date.now() - HOUR), new Date(Date.now() - HOUR))
  pc.prompt()
  await pc.count()
  assert.equal(g.me.prompts, 2)
})

test('a long absence arrives in batches of 20, without the days the game would ignore', async t => {
  const pc = computer(t), g = await game(t)
  await pc.connect(g.url)
  pc.away(960 * HOUR)
  for (let day = 30; day; day--) for (const session of ['a', 'b', 'c', 'd']) pc.prompt(session, pc.noon(day))
  g.plan = [undefined, 'lose reply']
  await pc.count()
  assert.equal(g.me.prompts, 40)
  await pc.count()
  assert.deepEqual([g.me.prompts, g.me.days.size], [60, 15])
  assert(g.bodies.every(b => b.hello || b.reports.length <= 20))
})

test('a log folder that is synced between two computers counts once', async t => {
  const logs = folder(t), g = await game(t), [one, two] = [computer(t, logs), computer(t, logs)]
  await one.connect(g.url)
  await two.connect(g.url)
  one.prompt('shared')
  one.log(one.paths.session('shared'), rows.reply('m1', 5))
  one.log(one.paths.codex('shared'), rows.codexMeta(), rows.codexUse(300, 300))
  one.log(one.paths.ag('shared'), rows.agReply(1, 40, 2))
  await one.count()
  await two.count()
  assert.deepEqual([g.me.prompts, g.me.tokens, Object.keys(g.me.computers).length], [1, 457, 2])
})

test('two computers with their own logs add up', async t => {
  const g = await game(t), [one, two] = [computer(t), computer(t)]
  for (const pc of [one, two]) await pc.connect(g.url)
  one.prompt('a')
  two.prompt('b')
  await Promise.all([one.count(), two.count()])
  assert.equal(g.me.prompts, 2)
})

test('each game gets the full count, and one that is gone does not hold up the others', async t => {
  const pc = computer(t), [g, h] = [await game(t), await game(t)]
  await pc.connect(g.url)
  await pc.connect(h.url, OTHER)
  h.plan = ['lose request']
  pc.prompt()
  await pc.count()
  assert.deepEqual([g.me.prompts, h.players[OTHER].prompts], [1, 0])
  pc.prompt()
  await pc.count()
  assert.deepEqual([g.me.prompts, h.players[OTHER].prompts], [2, 2])
})

test('a damaged or missing place starts from now, and a new key too, on what is still the same computer', async t => {
  const pc = computer(t), g = await game(t)
  await pc.connect(g.url)
  const good = pc.saved(), file = pc.files()[0], report = { tool: 'claude', day: '2026-12-24', night: false, prompts: 1, tokens: 1, log: 'a'.repeat(16) }
  for (const text of [null, '', '{"version":1', '[]', 'null', JSON.stringify({ ...good, files: null }), JSON.stringify({ ...good, files: { x: 5 } }), JSON.stringify({ ...good, at: 'x' }),
    JSON.stringify({ ...good, queue: [{ ...report, prompts: -1 }] }), JSON.stringify({ ...good, queue: [report], batch: { id: KEY, size: 3 } })]) {
    if (text === null) rmSync(file)
    else writeFileSync(file, text)
    pc.prompt('a', Date.now() - 1000)
    await pc.count()
    assert.equal(g.me.prompts, 0, text)
  }
  pc.prompt()
  await pc.count()
  assert.equal(g.me.prompts, 1)
  assert.match((await pc.connect(g.url, OTHER)).out, /as Grace/)
  pc.prompt()
  await pc.count()
  assert.deepEqual([g.me.prompts, g.players[OTHER].prompts], [1, 1])
  assert.deepEqual(Object.keys(g.players[OTHER].computers), Object.keys(g.me.computers))
})

test('connecting explains what is wrong, and keeps the connection that worked', async t => {
  const pc = computer(t), g = await game(t), file = join(pc.home, 'connections.json')
  await pc.connect(g.url)
  const before = readFileSync(file, 'utf8')
  g.plan = [undefined, 'html', 'error']
  for (const [url, key, problem] of [
    [g.url, '3'.repeat(32), /says: Invalid tracker/], [g.url, KEY, /doesn't answer like a SwarmBrawl game/], [g.url, KEY, /says: Something went wrong/],
    [await nowhere(), KEY, /^Could not reach http:\/\/127\.0\.0\.1:\d+ \(ECONNREFUSED\)/], [g.url, '123', /key is not complete/], ['swarmbrawl', KEY, /not a web address/], [g.url, '', /Copy the whole line/]
  ]) {
    const { code, out, err } = await pc.connect(url, key)
    assert.deepEqual([code, out], [1, ''])
    assert.match(err, problem)
    assert(!err.includes('    at '), err)
  }
  assert.equal(readFileSync(file, 'utf8'), before)
  assert.equal(before, JSON.stringify([{ game: g.url, key: KEY }]))
})

test('an answer that is too long, leads elsewhere or steers the terminal does no harm', async t => {
  const got = [], serve = async handler => {
    const server = http.createServer(handler).listen(0, '127.0.0.1')
    t.after(() => { server.closeAllConnections(); server.close() })
    await once(server, 'listening')
    return 'http://127.0.0.1:' + server.address().port
  }
  const other = await serve((req, res) => { got.push(req.url); res.end('{"name":"Ada"}') })
  const elsewhere = await serve((req, res) => { req.resume(); res.writeHead(307, { location: other + '/x' }).end() })
  let sent = 0
  const endless = await serve(async (req, res) => {
    req.resume()
    res.write('{"name":"')
    for (; sent < 5e7 && !res.destroyed; sent += 1e6) if (!res.write('x'.repeat(1e6))) await Promise.race([once(res, 'drain'), once(res, 'close')])
    res.end('"}')
  })
  const steering = await serve((req, res) => { req.resume(); res.end(JSON.stringify({ name: '\u001b[2JAda' + 'a'.repeat(5000) })) })
  const refusing = await serve((req, res) => { req.resume(); res.writeHead(400).end(JSON.stringify({ error: '\u001b[2JNo' })) })
  const [led, long, steered, refused] = await Promise.all([elsewhere, endless, steering, refusing].map(url => computer(t).connect(url)))
  for (const { code, err } of [led, long]) {
    assert.equal(code, 1)
    assert.match(err, /doesn't answer like a SwarmBrawl game/)
  }
  assert.deepEqual(got, [])
  assert(sent < 1e7, sent)
  assert.match(refused.err, /says: {2}\[2JNo\n$/)
  assert.match(steered.out, /^Connected to .* as {2}\[2JAdaa{1,200}\.\n/)
})

test('without a home folder it says so, and leaves nothing where it was started', async t => {
  const here = folder(t), args = [join(import.meta.dirname, 'connect.js'), 'http://127.0.0.1:9', KEY]
  const { status, stderr } = spawnSync(process.execPath, args, { cwd: here, env: { PATH: process.env.PATH, HOME: '' }, encoding: 'utf8' })
  assert.deepEqual([status, readdirSync(here)], [1, []])
  assert.match(stderr, /no home folder/)
})

test('keeps the key to its owner, and writes and sends no names, paths or text', async t => {
  const pc = computer(t), g = await game(t)
  await pc.connect(g.url)
  pc.prompt()
  pc.log(pc.paths.session('one'), rows.reply('m1', 5))
  pc.log(pc.paths.codex('one'), rows.codexMeta(), rows.codexPrompt())
  pc.log(pc.paths.ag('one'), rows.agPrompt(0))
  await pc.count()
  assert.equal(g.me.prompts, 3)
  assert(!JSON.stringify(g.bodies).includes('secret'))
  for (const name of readdirSync(pc.home)) {
    const text = readFileSync(join(pc.home, name), 'utf8')
    assert(!text.includes('secret') && !text.includes(pc.logs), name)
    assert.equal(text.includes(KEY), name === 'connections.json', name)
    if (process.platform !== 'win32') assert.equal(statSync(join(pc.home, name)).mode & 0o777, 0o600, name)
  }
})

test('the Antigravity hook answers at once and counts afterwards', async t => {
  const pc = computer(t), g = await game(t)
  await pc.connect(g.url)
  pc.log(pc.paths.ag('one'), rows.agPrompt(0), rows.agReply(1, 40, 2))
  let released = false
  g.plan = [() => until(() => released)]
  assert.deepEqual(await pc.start('antigravity.js').done, { code: 0, out: '{}\n', err: '' })
  assert.equal(g.me.prompts, 0)
  released = true
  await until(() => g.me.prompts === 1)
  assert.equal(g.me.tokens, 42)
  await pc.counted()
})

test('the tracker that stays open reports as it happens, alone, and catches up on its next start', async t => {
  const pc = computer(t), g = await game(t), watch = pc.start('watch.js', [g.url, KEY])
  await until(() => Object.keys(g.me.computers).length === 1)
  const second = await pc.start('watch.js', [g.url, KEY]).done
  assert.deepEqual([second.code, second.err], [1, 'A tracker for this player is already running on this computer.\n'])
  pc.prompt()
  await until(() => g.me.prompts === 1)
  watch.kill('SIGTERM')
  const { code, out } = await watch.done
  assert.equal(code, 0)
  assert.match(out, /Connected as Ada\.[\s\S]*\+1 prompts/)
  pc.prompt()
  pc.start('watch.js', [g.url, KEY])
  await until(() => g.me.prompts === 2)
})

test('the tracker that stays open does not show its key in the list of programs', { skip: process.platform === 'win32' }, async t => {
  const pc = computer(t), g = await game(t), { pid } = pc.start('watch.js', [`${g.url}/${'x'.repeat(300)}`, KEY])
  await until(() => Object.keys(g.me.computers).length === 1)
  for (const column of ['command', 'args']) {
    assert.equal(spawnSync('ps', ['-ww', '-o', column + '=', '-p' + pid], { encoding: 'utf8' }).stdout.trim(), 'swarmbrawl', column)
  }
})

test('the tracker that stays open waits between reports, says a problem once, and stops when it lost its place', async t => {
  const pc = computer(t), g = await game(t), said = [], note = text => said.push(text), before = { ...process.env }
  Object.assign(process.env, pc.env)
  const stop = startTracker(g.url, KEY, { every: 400, interval: 5, longest: 5, log: { log: note, error: note }, env: pc.env })
  t.after(() => {
    stop()
    process.env = before
  })
  pc.prompt()
  await until(() => g.me.prompts === 1)
  const { length } = g.bodies
  for (let i = 0; i < 5; i++) {
    pc.prompt()
    await wait(20)
  }
  assert.equal(g.bodies.length, length)
  g.reject = 'Closed'
  await until(() => g.bodies.length >= length + 3)
  g.reject = ''
  await until(() => g.me.prompts === 6)
  assert.equal(said.filter(s => s.includes('Closed')).length, 1)
  writeFileSync(pc.files()[0].replace('.json', '.lock'), process.pid + ' y')
  pc.prompt()
  await until(() => said.some(s => s.includes('took over')))
  assert.equal(g.me.prompts, 6)
})
