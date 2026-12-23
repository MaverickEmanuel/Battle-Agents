import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { createLimiter, networkOf } from './limits.js'
import { online, start, TEAM } from './testkit.js'

const github = { clientId:'id', clientSecret:'secret', url:'http://github.test', apiUrl:'http://github.test' }
// How many times something works before it is refused.
async function until(status, go) {
  for (let n = 0; n < 2000; n++) if ((await go()).status === status) return n
  return Infinity
}

test('a bucket empties, fills up again, and is forgotten when there are too many', t => {
  let now = 1e6
  t.mock.method(Date, 'now', () => now)
  const take = createLimiter({ burst:2, rate:1, most:2 }), often = (key, n) => Array.from({length:n}, () => take(key))
  assert.deepEqual(often('a', 4), [true,true,false,false])
  now += 1000
  assert.deepEqual(often('a', 2), [true,false])
  now += 60000
  assert.deepEqual(often('a', 3), [true,true,false])
  // A clock set back doesn't lock anyone out for as long.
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
  // Several rounds of a fight, at 7 requests each, fit in one burst.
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
      ['nosniff','same-origin','frame-ancestors \'none\'; base-uri \'none\'; object-src \'none\'','max-age=31536000'], path)
  }
  const plain = await online(t)
  assert.equal((await plain.browser().visit('/')).headers['strict-transport-security'], undefined)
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
