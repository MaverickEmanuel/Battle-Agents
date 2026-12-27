import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import net from 'node:net'
import { text } from 'node:stream/consumers'
import { setTimeout as wait } from 'node:timers/promises'
import { KEEP } from '../shared/settings.js'
import { accessList } from './accounts.js'
import { listen, online, report, sent, TEAM } from './testkit.js'

const FAILED = '/?login=failed#arena', DAY = 864e5

test('logging in makes an account once, and only a hash of the session is stored', async t => {
  const game = await online(t), ada = game.browser()
  assert.deepEqual(await ada('state'), {online:true,signedOut:true,url:game.url,closed:false})
  assert.equal(await ada.login('Ada-Lovelace'), '/#arena')
  const {me,online:on,local,url,openRooms} = await ada('state')
  assert.deepEqual([me.name,me.named,me.trophies,on,local,url,openRooms], ['Ada-Lovelace',false,0,true,false,game.url,[]])
  const {value,line} = ada.jar.get('session')
  assert.match(line, /; HttpOnly; SameSite=Strict; Path=\/; Max-Age=7776000$/)
  assert(!ada.jar.has('login'))
  const {users,sessions,host} = game.saved()
  assert.equal(host, undefined)
  assert.equal(users.length, 1)
  assert.deepEqual(sessions.map(s => [s.hash,s.player]), [[createHash('sha256').update(value).digest('hex'),users[0].id]])
  assert(!JSON.stringify([users,sessions]).includes(value))
  await ada('name', {name:'Ada'})
  game.github.rename('Ada-Lovelace', 'countess')
  const phone = await game.player('countess')
  assert.deepEqual([(await phone('state')).me.name,(await phone('state')).me.named], ['Ada',true])
  assert.equal(game.saved().users.length, 1)
  assert.equal(game.saved().sessions.length, 2)
})

test('GitHub is asked for nothing but who it is, and an invite survives the trip', async t => {
  const game = await online(t), ada = game.browser(), address = new URL(await ada.toGithub('/login?room=ab12cd'))
  assert.equal(address.pathname, '/login/oauth/authorize')
  assert.deepEqual([...address.searchParams.keys()], ['client_id','redirect_uri','state','code_challenge','code_challenge_method'])
  assert.equal(address.searchParams.get('redirect_uri'), game.url + '/login/callback')
  assert.match(ada.jar.get('login').line, /; HttpOnly; SameSite=Lax; Path=\/login; Max-Age=600$/)
  assert.equal(await ada.login('ada', '/login?room=ab12cd'), '/?room=AB12CD#arena')
  assert.equal(await ada.login('ada', '/login?room=//evil.test'), '/#arena')
})

test('a login that is denied, forged, reused or tampered with creates nothing', async t => {
  const game = await online(t), ada = game.browser()
  const untouched = () => assert.deepEqual([game.saved().users.length,game.saved().sessions.length,ada.jar.has('session')], [0,0,false])
  const callback = async (page, change = () => {}) => {
    const back = new URL(page.next(await page.visit(await page.toGithub() + '&as=ada')))
    change(back)
    return page.next(await page.visit(back))
  }
  const denied = ada.next(await ada.visit(await ada.toGithub() + '&deny=1'))
  assert.match(denied, /error=access_denied/)
  assert.equal(ada.next(await ada.visit(denied)), FAILED)
  assert.equal(ada.next(await ada.visit(ada.next(await ada.visit(await ada.toGithub('/login?room=ab12cd') + '&deny=1')))), '/?login=failed&room=AB12CD#arena')
  untouched()
  assert.equal(await callback(ada, back => back.searchParams.set('state', 'x'.repeat(43))), FAILED)
  assert.equal(await callback(ada, back => back.searchParams.delete('state')), FAILED)
  assert.equal(await callback(ada, () => ada.jar.clear()), FAILED)
  assert.equal(await callback(ada, back => back.searchParams.set('code', 'nope')), FAILED)
  untouched()
  assert.equal(await callback(ada, () => {
    const login = ada.jar.get('login'), [state] = login.value.split('.')
    login.value = state + '.' + 'v'.repeat(43) + '.'
  }), FAILED)
  untouched()
  const other = game.browser()
  let code
  assert.equal(await callback(other, back => { code = back.searchParams.get('code') }), '/#arena')
  assert.equal(await callback(ada, back => back.searchParams.set('code', code)), FAILED)
  assert.equal(ada.jar.has('session'), false)
  assert.equal(game.saved().sessions.length, 1)
  assert(game.said.every(x => /^GitHub login failed at code: bad_verification_code$/.test(x)), game.said.join('\n'))
})

test('a code that is too old, wrong keys and a GitHub that does not answer all fail the same way', async t => {
  const game = await online(t), ada = game.browser()
  const back = ada.next(await ada.visit(await ada.toGithub() + '&as=ada')), now = Date.now()
  const late = t.mock.method(Date, 'now', () => now + 11 * 60000)
  assert.equal(ada.next(await ada.visit(back)), FAILED)
  late.mock.restore()
  const wrong = await online(t, { github:{ clientSecret:'typo' } }), bob = wrong.browser()
  assert.equal(await bob.login('bob'), FAILED)
  assert.deepEqual(wrong.said, ['GitHub login failed at code: incorrect_client_credentials'])
  const stuck = await online(t, { github:{ apiUrl:await listen(t, () => {}), timeout:500 } }), cy = stuck.browser()
  assert.equal(await cy.login('cy'), FAILED)
  assert.deepEqual(stuck.said, ['GitHub login failed at user: TimeoutError'])
  for (const x of [game,wrong,stuck]) assert.deepEqual([x.saved().users.length,x.saved().sessions.length], [0,0])
})

test('a session ends after 90 days, or when its player logs out', async t => {
  const game = await online(t), ada = await game.player('ada'), phone = await game.player('ada'), start = Date.now()
  const page = await ada.listen('one'), elsewhere = await phone.listen('one')
  const old = ada.jar.get('session')
  assert.deepEqual(await ada('logout'), {online:true,signedOut:true,url:game.url,closed:false})
  assert.equal(ada.jar.has('session'), false)
  await page.ended()
  ada.jar.set('session', old)
  await ada('name', {name:'Ada2'}, 401)
  await phone('name', {name:'Ada2'})
  assert.equal(elsewhere.status, 200)
  await elsewhere.close()
  assert.equal(game.saved().sessions.length, 1)
  let now = start + 89 * DAY
  t.mock.method(Date, 'now', () => now)
  assert.equal((await phone('state')).me.name, 'Ada2')
  now = start + 90 * DAY + 60000
  assert.equal((await phone('state')).signedOut, true)
  game.restart()
  assert.equal(game.saved().sessions.length, 0)
})

test('the access list takes names in any case, or everyone, and refuses what can\'t be a name', () => {
  const some = accessList(' Ada, grace-h ,'), all = accessList('ada,*')
  assert.deepEqual(['ada','ADA','Grace-H','grace','ada, grace-h',''].map(some), [true,true,true,false,false,false])
  assert.equal(all('whoever'), true)
  for (const nothing of [undefined,'',' , ']) assert.throws(() => accessList(nothing), /^Error: PLAYERS must say who can log in/)
  for (const wrong of ['ada grace','@ada','https://github.com/ada']) assert.throws(() => accessList('bob,' + wrong), /is not a GitHub name/)
})

test('someone who is not on the access list gets no account, and is told', async t => {
  const game = await online(t, { players:'Ada' }), eve = game.browser()
  assert.equal(await eve.login('eve', '/login?room=ab12cd'), '/?login=closed#arena')
  assert.deepEqual([eve.jar.size,game.saved().users,(await eve('state')).signedOut], [0,[],true])
  assert.equal(await game.browser().login('ADA'), '/#arena')
  assert.equal((await (await game.player('ada'))('state')).closed, true, 'so that Ada can tell a friend')
})

test('someone taken off the list is logged out at the next start, and is known by their new name', async t => {
  const game = await online(t, { players:'ada,bob' }), ada = await game.player('ada'), bob = await game.player('bob')
  game.restart('ada')
  assert.deepEqual([(await ada('state')).me.name,(await bob('state')).signedOut], ['ada',true])
  assert.equal(await bob.login('bob'), '/?login=closed#arena')
  game.github.rename('ada', 'countess')
  game.restart('countess')
  assert.equal((await ada('state')).signedOut, true)
  await ada.login('countess')
  game.restart()
  assert.deepEqual([(await ada('state')).me.name,game.saved().users.length], ['ada',2])
})

test('the key of someone taken off the list stops counting too', async t => {
  const game = await online(t, { players:'ada,bob' }), bob = await game.player('bob'), {me} = await bob('state'), plugin = game.browser()
  assert.equal((await plugin('track', sent(me.tracker, [report('claude',5)]))).ok, true)
  game.restart('ada')
  assert.match((await plugin('track', sent(me.tracker, [report('claude',5)]), 400)).error, /^This connection key is not valid/)
  game.restart('ada,bob')
  assert.equal((await plugin('track', sent(me.tracker, [report('claude',5)]))).ok, true)
})

test('a GitHub name that someone gave up does not let the next one in', async t => {
  const game = await online(t, { players:'ada' })
  await game.player('ada')
  game.github.rename('ada', 'countess')
  assert.equal(await game.browser().login('ada'), '/?login=closed#arena')
  assert.deepEqual([game.saved().users.length,game.said], [1,['GitHub login refused: ada is on the list, but is another GitHub account than before']])
  game.restart('countess')
  assert.equal(await game.browser().login('countess'), '/#arena')
  game.restart('*')
  assert.equal(await game.browser().login('ada'), '/#arena')
  assert.equal(game.saved().users.length, 2)
})

test('names from GitHub are cut to fit, and no two accounts share one', async t => {
  const game = await online(t), name = async login => (await (await game.player(login))('state')).me.name
  assert.equal(await name('a-really-long-login-name'), 'a-really-long-lo')
  assert.equal(await name('A-REALLY-LONG-LOGIN-GAME'), 'A-REALLY-LONG-L2')
  assert.equal(await name('x'), 'Player')
  assert.equal(await name('y'), 'Player2')
  const ada = await game.player('ada'), bob = await game.player('bob')
  assert.deepEqual(await bob('name', {name:'ADA'}, 400), {error:'That name is taken'})
  assert.equal((await bob('state')).me.name, 'bob')
  assert.equal((await ada('name', {name:'ADA'})).me.name, 'ADA')
  assert.equal((await bob('name', {name:'Ada-2'})).me.named, true)
})

test('without an account you can look at the leaderboard, and nothing you do is kept', async t => {
  const game = await online(t), ada = await game.player('ada'), visitor = game.browser()
  await ada('ranked', {team:TEAM})
  for (const act of ['solo','ranked','create','join','pick','leave','name','upgrade','newkey','history','tutored','logout','nonsense']) assert.deepEqual(await visitor(act, {team:TEAM}, 401), {error:'Log in to do that'})
  assert.deepEqual(await visitor('board'), {board:[],rank:null,total:0})
  assert.equal((await visitor.visit('/events?tab=one')).status, 401)
  assert.equal(visitor.jar.size, 0)
  assert.equal(game.saved().users.length, 1)
})

test('a listed name stays with the account that had it first, however often names change hands', async t => {
  const game = await online(t, { players:'ada, countess' })
  await game.player('ada')
  game.github.rename('ada', 'countess')
  assert.equal(await game.browser().login('countess'), '/#arena')
  assert.equal(await game.browser().login('ada'), '/?login=closed#arena')
  assert.equal(game.saved().users.length, 1)
})

test('when a game for everyone gets a list, one name lets one account stay, and only its key counts', async t => {
  const game = await online(t), first = await game.player('ada')
  game.github.rename('ada', 'countess')
  const second = await game.player('ada'), keys = [(await first('state')).me.tracker,(await second('state')).me.tracker], plugin = game.browser()
  game.restart('ada')
  assert.deepEqual([(await first('state')).signedOut,(await second('state')).signedOut], [undefined,true])
  assert.equal((await plugin('track', sent(keys[0], [report('claude',5)]))).ok, true)
  assert.match((await plugin('track', sent(keys[1], [report('claude',5)]), 400)).error, /^This connection key is not valid/)
})

test('a new key ends the logins on other devices and their streams, and keeps this one', async t => {
  const game = await online(t), lost = await game.player('ada'), here = await game.player('ada'), bob = await game.player('bob')
  const theirs = await lost.listen('a'), mine = await here.listen('b')
  const {me} = await here('newkey')
  await theirs.ended()
  assert.equal((await lost('state')).signedOut, true)
  assert.deepEqual([(await here('state')).me.tracker,(await bob('state')).me.name], [me.tracker,'bob'])
  await bob('state')
  await mine.told()
  await lost.login('ada')
  assert.equal((await lost('state')).me.tracker, me.tracker)
})

test('a request that was still open when its session ended does nothing', async t => {
  const game = await online(t), ada = await game.player('ada'), {port} = new URL(game.url), body = '{"act":"tutored"}'
  const socket = net.connect(port, '127.0.0.1'), answer = text(socket)
  socket.write(`POST /api HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nCookie: session=${ada.jar.get('session').value}\r\nContent-Type: application/json\r\nContent-Length: ${body.length}\r\nConnection: close\r\n\r\n`)
  await wait(100)
  await ada('logout')
  socket.write(body)
  assert.match(await answer, /^HTTP\/1\.1 401 [^]*Log in to do that/)
  assert(!game.saved().users[0].tutored)
})

test('nobody can be called Computer', async t => {
  const game = await online(t), page = await game.player('computer')
  assert.equal((await page('state')).me.name, 'computer2')
  assert.equal((await page('name', { name:'Computer' }, 400)).error, 'That name is taken')
})

test('someone with a stolen session can not keep its player from ending it', async t => {
  t.mock.method(Date, 'now', () => 1e12)
  const game = await online(t), thief = await game.player('ada'), here = await game.player('ada')
  while (await thief('newkey').catch(() => null));
  await here.login('ada')
  await here('newkey')
  assert.equal((await thief('state')).signedOut, true)
  assert.equal((await here('state')).me.name, 'ada')
})

test('each login of a player has requests of its own', async t => {
  t.mock.method(Date, 'now', () => 1e12)
  const game = await online(t), busy = await game.player('ada'), here = await game.player('ada')
  let calls = 0
  while (calls < 1000 && await busy('state').catch(() => null)) calls++
  assert(calls >= 60 && calls < 1000, `${calls} calls`)
  assert.equal((await busy.visit('/events?tab=a')).status, 429)
  const page = await here.listen('a'), {me} = await here('newkey')
  assert.deepEqual([page.status,me.name], [200,'ada'])
  assert.equal((await busy('state')).signedOut, true)
})

test('a player stays logged in at the ten places where they logged in last', async t => {
  const game = await online(t), bob = await game.player('bob'), places = []
  for (let i = 0; i < KEEP.sessions; i++) places.push(await game.player('ada'))
  const [first,second] = places, theirs = await first.listen('a'), mine = await second.listen('a')
  assert.equal((await first('state')).me.name, 'ada')
  const last = await game.player('ada')
  await theirs.ended()
  assert.equal((await first('state')).signedOut, true)
  assert.deepEqual(await Promise.all([second,last,bob].map(async who => (await who('state')).me.name)), ['ada','ada','bob'])
  await last('tutored')
  await mine.told()
  assert.equal(game.saved().sessions.length, KEEP.sessions + 1)
})
