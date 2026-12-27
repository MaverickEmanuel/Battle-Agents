import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import { DatabaseSync } from 'node:sqlite'
import { join } from 'node:path'
import { createLimiter, largerBlock, networkOf } from './limits.js'
import { text } from 'node:stream/consumers'
import { setTimeout as wait } from 'node:timers/promises'
import { folder, launch, listen, online, start, TEAM } from './testkit.js'

const CSP = `script-src 'self' 'sha256-${createHash('sha256').update(readFileSync(new URL('../client/index.html', import.meta.url), 'utf8').replaceAll('\r\n', '\n').split('<script id="boot">')[1].split('</script>')[0]).digest('base64')}'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'`
const github = { clientId:'id', clientSecret:'secret', url:'http://github.test', apiUrl:'http://github.test' }
async function until(status, go) {
  for (let n = 0; n < 2000; n++) if ((await go()).status === status) return n
  return Infinity
}

test('the page has one script of its own, because the server only allows that one', () => {
  const page = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8')
  assert.deepEqual(page.match(/<script(?![^>]*\ssrc=)[^>]*>/g), ['<script id="boot">'])
  assert.doesNotMatch(page, /<[^>]+\son\w+=/)
})

test('a bucket empties, fills up again, and is forgotten when there are too many', t => {
  let now = 1e6
  t.mock.method(Date, 'now', () => now)
  const take = createLimiter({ burst:2, rate:1, most:2 }), often = (key, n) => Array.from({length:n}, () => take(key))
  assert.deepEqual(often('a', 4), [true,true,false,false])
  now += 1000
  assert.deepEqual(often('a', 2), [true,false])
  now += 60000
  assert.deepEqual(often('a', 3), [true,true,false])
  now -= 36e5
  assert.equal(take('a'), false)
  now += 1000
  assert.equal(take('a'), true)
  take('b')
  assert.deepEqual(often('a', 1), [false])
  take('c')
  assert.deepEqual(often('b', 2), [true,true])
})

test('a player who hammers the game is slowed down, and nobody else is', async t => {
  const game = await online(t), ada = await game.player('ada'), bob = await game.player('bob'), now = Date.now()
  const clock = t.mock.method(Date, 'now', () => now)
  const state = who => who.visit('/api', { method:'POST', headers:{'content-type':'application/json'}, body:'{"act":"state"}' })
  const calls = await until(429, () => state(ada))
  assert(calls >= 60 && calls < 1000, calls)
  assert.deepEqual(JSON.parse(await (await state(ada)).body()), {error:'Too many requests. Wait a moment and try again.'})
  assert.equal((await ada.visit('/events?tab=a')).status, 429)
  assert.equal((await state(bob)).status, 200)
  assert.equal((await state(game.browser())).status, 200)
  clock.mock.mockImplementation(() => now + 5000)
  assert.equal((await state(ada)).status, 200)
})

test('visitors are told apart by the address the proxy gives, and logins have their own limit', async t => {
  t.mock.method(Date, 'now', () => 1e12)
  const {client} = start(t, { url:'https://play.test', github, ipHeader:'Fly-Client-IP' })
  const from = ip => client('127.0.0.1', {'fly-client-ip':ip}), rude = from('203.0.113.5')
  let calls = 0
  while (calls < 1000 && await rude('state').catch(() => null)) calls++
  assert(calls >= 60 && calls < 1000, calls)
  await rude('state', {}, 429)
  await from('203.0.113.6')('state')
  const game = await online(t), page = game.browser()
  const logins = await until(429, () => page.visit('/login'))
  assert(logins >= 30 && logins < 1000, logins)
  assert.equal((await page.visit('/login/callback?code=x&state=y')).status, 429)
  await page('state')
})

test('a game among friends has no limits', async t => {
  const {host} = start(t)
  for (let n = 0; n < 1000; n++) await host('state')
  assert.equal((await host('solo', {team:TEAM})).game.round, 0)
})

test('every reply online carries the safety headers', async t => {
  const game = await online(t, { app:{ url:'https://play.test' } }), page = game.browser()
  for (const path of ['/','/health','/shared/agents.js','/login','/login/callback','/events','/nothing']) {
    const {headers} = await page.visit(path)
    assert.deepEqual(['x-content-type-options','referrer-policy','content-security-policy','strict-transport-security'].map(k => headers[k]),
      ['nosniff','same-origin',CSP,'max-age=31536000'], path)
  }
  const plain = await online(t)
  assert.equal((await plain.browser().visit('/')).headers['strict-transport-security'], undefined)
  const local = await launch(t, { SAVE:join(folder(t), 'local.db') }), {headers} = await fetch(local.url + '/')
  assert.deepEqual([headers.get('content-security-policy'),headers.get('strict-transport-security')], [CSP,null])
})

test('an error of ours is a plain 500, and the log holds nothing private', async t => {
  const game = await online(t), ada = await game.player('ada'), {value} = ada.jar.get('session')
  const back = ada.next(await ada.visit(await ada.toGithub() + '&as=bob'))
  await ada('solo', {}, 400)
  await ada.visit('/api', { method:'POST', headers:{'content-type':'application/json'}, body:'{"secret' })
  assert.deepEqual(game.said, [])
  const db = new DatabaseSync(game.save)
  t.after(() => db.close())
  db.exec('DROP TABLE fights')
  assert.deepEqual(await ada('create', {team:TEAM,note:'secret'}, 500), {error:'Something went wrong. Try again.'})
  db.exec('DROP TABLE sessions')
  assert.equal((await ada.visit(back)).status, 500)
  assert.equal(game.said.length, 2)
  assert.match(game.said[0], /^POST \/api failed\. Error: no such/)
  assert.match(game.said[1], /^GET \/login\/callback failed\. Error: /)
  for (const secret of ['secret',value,new URL(back).searchParams.get('code')]) assert(!game.said.join().includes(secret))
})

test('everyone in one block of IPv6 addresses counts as one visitor', () => {
  assert.equal(networkOf('2001:db8:1:2:aaaa::1'), networkOf('2001:db8:1:2::ffff'))
  assert.equal(networkOf('2001:db8::1'), '2001:db8:0:0')
  assert.equal(networkOf('2001:db8::3:4:5:6:7'), '2001:db8:0:3')
  assert.notEqual(networkOf('2001:db8:1:2::1'), networkOf('2001:db8:1:3::1'))
  assert.notEqual(networkOf('::ffff:10.0.0.1'), networkOf('::ffff:10.0.0.2'))
  assert.equal(networkOf('203.0.113.5'), '203.0.113.5')
})

test('changing your name over and over is refused before it costs the other side their moves', async t => {
  const game = await online(t), ada = await game.player('ada'), bob = await game.player('bob')
  const {code} = (await ada('create', {team:TEAM})).game
  await bob('join', {code,team:TEAM})
  for (const name of ['Bob1','Bob2','Bob3','Bob4','Bob5']) await bob('name', {name})
  assert.deepEqual(await bob('name', {name:'Bob6'}, 429), {error:'Too many requests. Wait a moment and try again.'})
  assert.equal((await bob('state')).me.name, 'Bob5')
})

test('files are limited by how much is sent, and a file that has not changed is free', async t => {
  t.mock.method(Date, 'now', () => 1e12)
  const game = await online(t), page = game.browser(), {headers,res} = await page.visit('/style.css'), size = Number(headers['content-length'] ?? 0) || (await text(res)).length
  res.resume()
  const get = async more => {
    const answer = await page.visit('/style.css', more)
    answer.res.resume()
    return answer
  }
  const loads = await until(429, get), whole = 1e8 / size
  assert(loads > whole * .9 && loads < whole * 1.1, `${loads} of ${whole}`)
  assert.equal((await get({ headers:{'if-none-match':headers.etag} })).status, 304)
  // The leaderboard is large when there are many players, so it counts too. Something small uses up the rest first.
  await until(429, () => page.visit('/store.js').then(answer => { answer.res.resume(); return answer }))
  let boards = 0
  while (boards < 100 && await page('board').catch(() => null)) boards++
  assert(boards < 100, 'the leaderboard is free')
  assert.equal((await page('state')).signedOut, true)
})

test('files keep coming at a small rate once a network has used up its share, and a larger block has four of those', async t => {
  let now = 1e12
  t.mock.method(Date, 'now', () => now)
  const {get} = start(t, { url:'https://play.test', github, ipHeader:'x-ip' }), {size} = await get('/style.css')
  const megabytes = async ipOf => {
    let n = 0
    while (n < 20000 && (await get('/style.css', {'x-ip':ipOf(n)})).status === 200) n++
    return n * size / 1e6
  }
  const near = (got, wanted) => assert(got > wanted * .9 && got < wanted * 1.1, `${got} MB, not ${wanted}`)
  near(await megabytes(() => '203.0.113.5'), 100)
  near(await megabytes(n => `2001:db8:0:${n.toString(16)}::1`), 400)
  now += 600e3
  near(await megabytes(() => '203.0.113.5'), 12)
  near(await megabytes(n => `2001:db8:0:${n.toString(16)}::1`), 48)
})

test('a network that has used up its share stays limited, however many others come by', () => {
  const take = createLimiter({ burst:2, rate:0, more:2, most:5 }), from = (block, n) => take(`2001:db8:${block}:${n}`)
  while (take('203.0.113.5'));
  assert.deepEqual([1,2,3].map(block => Array.from({length:20}, (_, n) => from(block, n)).filter(Boolean).length), [4,4,4])
  assert.deepEqual([take('203.0.113.5'),from(1, 0),from(1, 99)], [false,false,false])
})

test('one network can not use up what its larger block has left', () => {
  const take = createLimiter({ burst:2, rate:0, more:2 }), often = (key, n) => Array.from({length:n}, () => take(key))
  assert.equal(often('2001:db8:1:1', 50).filter(Boolean).length, 2)
  assert.deepEqual([...often('2001:db8:1:2', 3),...often('2001:db8:1:3', 1),...often('2001:db8:2:1', 1)], [true,true,false,false,true])
})

test('one larger block of IPv6 addresses has a limit of its own, and other visitors do not notice', async t => {
  t.mock.method(Date, 'now', () => 1e12)
  const game = await online(t, { app:{ ipHeader:'x-ip' } })
  const from = ip => game.browser().visit('/api', { method:'POST', headers:{'content-type':'application/json','x-ip':ip}, body:'{"act":"state"}' }).then(answer => { answer.res.resume(); return answer })
  let n = 0
  const calls = await until(429, () => from(`2001:db8:0:${(++n).toString(16)}::1`))
  assert(calls > 1000 && calls < 2000, calls)
  assert.deepEqual([(await from('2001:db8:1:1::1')).status,(await from('203.0.113.5')).status], [200,200])
  assert.deepEqual(['2001:db8:7:3','203.0.113.5','::ffff:10.0.0.1','a'.repeat(32)].map(largerBlock), ['2001:db8:7::/48',null,null,null])
})

test('made-up logins and room codes run out long before the game does', async t => {
  t.mock.method(Date, 'now', () => 1e12)
  const game = await online(t), ada = await game.player('ada'), page = game.browser()
  const logins = await until(429, () => page.visit('/login/callback?state=x&code=y', { headers:{cookie:'login=x.v.'} }).then(answer => { answer.res.resume(); return answer }))
  assert(logins >= 10 && logins <= 30, logins)
  let guesses = 0
  while (await ada('join', { code:'000000', team:TEAM }, 400).catch(() => null)) guesses++
  assert(guesses >= 10 && guesses <= 30, guesses)
  assert.match((await ada('join', { code:'000000', team:TEAM }, 429)).error, /^Too many requests/)
  await ada('state')
})

test('someone on the Wi-Fi can not fill a local game with guests', async t => {
  t.mock.method(Date, 'now', () => 1e12)
  const game = start(t)
  let guests = 0
  while (guests < 200 && await game.client('192.168.1.9')('state').catch(() => null)) guests++
  assert(guests >= 10 && guests < 100, guests)
  await game.client('192.168.1.8')('state')
  await game.host('state')
})

const BODY = '{"act":"state"}'
// A connection that sends this and then waits.
async function send(t, url, ip, path, { headers = '', body = '' } = {}) {
  const {port} = new URL(url), socket = net.connect(port, '127.0.0.1').on('error', () => {}), sender = { socket, said:'', ended:once(socket, 'close') }
  t.after(() => socket.destroy())
  socket.on('data', data => { sender.said += data })
  await once(socket, 'connect')
  socket.write(`${path} HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nX-IP: ${ip}\r\n${headers}\r\n${body}`)
  return sender
}
const half = (t, url, ip, path = 'POST /api', type = 'application/json') => send(t, url, ip, path, { headers:`Content-Type: ${type}\r\nContent-Length: ${BODY.length}\r\n`, body:BODY.slice(0, 5) })
// Sends many, and returns those that still hold a connection. The game has to hang up on the ones it refuses, and a busy
// computer takes its time for that.
async function fill(count, one, room = 100) {
  const senders = [], held = () => senders.filter(sender => !sender.socket.closed)
  while (senders.length < count) senders.push(await one(senders.length))
  for (let n = 0; n < 100 && held().length > room; n++) await wait(50)
  await wait(100)
  return held()
}
const behindProxy = (t, more) => online(t, { app:{ ipHeader:'x-ip' }, ...more })
const asks = (game, ip) => game.browser().visit('/api', { method:'POST', headers:{'content-type':'application/json','x-ip':ip}, body:BODY }).then(answer => { answer.res.resume(); return answer.status })
const HOME = '203.0.113.5', inBlock = n => `2001:db8:0:${n.toString(16)}::1`

test('one network can have 100 requests open at once, and gets its places back', async t => {
  const game = await behindProxy(t, { patience:{ requestTimeout:3000, connectionsCheckingInterval:200 } })
  const full = await fill(150, () => half(t, game.url, HOME))
  assert.equal(full.length, 100)
  assert.deepEqual([await asks(game, HOME),await asks(game, '203.0.113.6')], [429,200])
  full[0].socket.write(BODY.slice(5))
  await wait(50)
  assert.match(full[0].said, /^HTTP\/1\.1 200 /)
  assert.equal(await asks(game, HOME), 200, 'after one arrived')
  const again = await half(t, game.url, HOME)
  await wait(50)
  assert.equal(await asks(game, HOME), 429)
  again.socket.destroy()
  await wait(50)
  assert.equal(await asks(game, HOME), 200, 'after one hung up')
  await Promise.all(full.slice(1).map(sender => sender.ended))
  assert.equal((await fill(150, () => half(t, game.url, HOME))).length, 100, 'after the rest took too long')
})

test('a request holds a place until its body is here, whatever it asks for', async t => {
  for (const options of [['GET /health'],['GET /'],['GET /events'],['POST /api','text/plain']]) {
    const game = await behindProxy(t, { patience:{ keepAliveTimeout:60000 } })
    const full = await fill(150, () => half(t, game.url, HOME, ...options))
    assert.equal(full.length, 100, options.join())
    full.forEach(({socket}, n) => n % 2 ? socket.destroy() : socket.write(BODY.slice(5)))
    await wait(100)
    assert.equal((await fill(150, () => half(t, game.url, HOME, ...options))).length, 100, options.join() + ', after the rest arrived or hung up')
  }
})

test('a connection has one request open at a time', async t => {
  const game = await behindProxy(t), ask = `GET /health HTTP/1.1\r\nHost: a\r\nX-IP: ${HOME}\r\n\r\n`
  const sender = await send(t, game.url, HOME, 'GET /health', { body:ask })
  await sender.ended
  assert.deepEqual(sender.said.match(/HTTP\/1\.1 \d+/g), ['HTTP/1.1 200','HTTP/1.1 429'])
})

test('a connection that stays open keeps nothing of its requests', async t => {
  const game = await behindProxy(t), warnings = [], heard = warning => warnings.push(warning.name)
  process.on('warning', heard)
  t.after(() => process.off('warning', heard))
  const agent = new http.Agent({ keepAlive:true, maxSockets:1 })
  t.after(() => agent.destroy())
  for (let n = 0; n < 30; n++) await new Promise((done, failed) => http.get(game.url + '/health', { agent, headers:{'x-ip':HOME} }, res => res.resume().on('end', done)).on('error', failed))
  assert.deepEqual(warnings, [])
})

test('a larger block of IPv6 addresses has 300 places, and an answer that is not out yet holds one', async t => {
  const game = await behindProxy(t, { github:{ url:await listen(t, () => {}) } })
  const login = n => send(t, game.url, inBlock(n), 'GET /login/callback?state=x&code=y', { headers:'Cookie: login=x.v.\r\n' })
  const waiting = await fill(350, login, 300)
  assert.equal(waiting.length, 300)
  assert.deepEqual([await asks(game, inBlock(999)),await asks(game, '2001:db8:1:1::1')], [429,200])
  for (const {socket} of waiting) socket.destroy()
  await wait(100)
  assert.equal(await asks(game, inBlock(999)), 200)
})

test('requests that did not wait for the answer before them leave no place taken when they hang up', async t => {
  const game = await behindProxy(t, { github:{ url:await listen(t, () => {}) } }), second = `POST /api HTTP/1.1\r\nHost: a\r\nContent-Type: application/json\r\nContent-Length: ${BODY.length}\r\nX-IP: ${HOME}\r\n\r\n${BODY}`
  for (const {socket} of await fill(350, n => send(t, game.url, inBlock(n), 'GET /login/callback?state=x&code=y', { headers:'Cookie: login=x.v.\r\n', body:second }), 300)) socket.destroy()
  await wait(100)
  assert.deepEqual([await asks(game, HOME),await asks(game, inBlock(999))], [200,200])
})

test('open pages take no places from their player', async t => {
  const game = await online(t), pages = []
  for (let i = 0; i < 30; i++) {
    const player = await game.player('p' + i)
    for (const tab of ['a','b','c','d']) pages.push(await player.listen(tab))
  }
  assert.deepEqual([pages.length,...new Set(pages.map(page => page.status))], [120,200])
  assert.equal((await game.browser()('state')).signedOut, true)
})
