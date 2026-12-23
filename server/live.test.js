import test from 'node:test'
import assert from 'node:assert/strict'
import { createLive } from './live.js'
import { browser, listen, pick, report, start, TEAM } from './testkit.js'

const lan = '192.168.1.45', other = '192.168.1.46'
const pages = (...list) => list.map(page => page.news())
async function players(t) {
  const game = start(t), guest = game.client(lan)
  await guest('state')
  return { ...game, guest, mine:await game.host.listen('one'), mine2:await game.host.listen('two'), theirs:await guest.listen('one') }
}

test('every step of a fight is announced to both sides, except to the page that made it', async t => {
  const {host,guest,mine,mine2,theirs} = await players(t), all = () => pages(mine,mine2,theirs)
  const {code} = (await host('create', {team:TEAM,tab:'one'})).game
  assert.deepEqual(all(), [0,1,1])
  let {game} = await guest('join', {code,team:TEAM,tab:'one'})
  // The host's page has the same name as the guest's, and isn't the one that did it.
  assert.deepEqual(all(), [1,1,0])
  await host('pick', {...pick(game,1),tab:'two'})
  assert.deepEqual(all(), [1,0,1])
  game = (await guest('pick', {...pick(game,0),tab:'one'})).game
  assert.deepEqual([game.round,...all()], [1,1,1,0])
  await host('leave', {tab:'one'})
  assert.deepEqual(all(), [0,1,1])
  // It is over, so the guest going back to the lobby is no news to the host.
  await guest('leave', {tab:'none'})
  assert.deepEqual(all(), [0,0,1])
})

test('looking is not news, but the clock moving is', async t => {
  const {host,guest,mine,theirs} = await players(t)
  const {code} = (await host('create', {team:TEAM})).game
  await guest('join', {code,team:TEAM})
  pages(mine,theirs)
  await host('state', {seen:code+':0',tab:'one'})
  assert.deepEqual(pages(mine,theirs), [0,0])
  await guest('state', {seen:code+':0',tab:'one'})
  assert.deepEqual(pages(mine,theirs), [1,0])
  await host('state', {seen:code+':0',tab:'one'})
  await guest('state', {seen:code+':0',tab:'one'})
  assert.deepEqual(pages(mine,theirs), [0,0])
})

test('running out of time is announced to both sides, and quiet pages get a sign of life', async t => {
  t.mock.timers.enable({ apis:['setInterval','Date'], now:1e12 })
  const {host,guest,mine,theirs} = await players(t)
  const {code} = (await host('create', {team:TEAM})).game
  const {game} = await guest('join', {code,team:TEAM})
  pages(mine,theirs)
  t.mock.timers.tick(37000)
  assert.deepEqual(pages(mine,theirs), [1,1])
  // Here a pick that comes too late is what finds out, before the timer does. Its page got an error, so it is told too.
  t.mock.method(Date, 'now', () => 1e12 + 37000 + 37000)
  await guest('pick', {...pick(game,0),round:1,tab:'one'}, 400)
  assert.deepEqual(pages(mine,theirs), [1,1])
  assert.equal(theirs.text().split('\n\n').filter(x => x === 'event: beat\ndata: .').length, 3)
})

test('open rooms, names and counted work reach the pages that show them', async t => {
  const {host,guest,mine,theirs} = await players(t)
  await guest('name', {name:'Guest',tab:'one'})
  assert.deepEqual(pages(mine,theirs), [0,0])
  const {me,game} = await guest('create', {team:TEAM,tab:'one'})
  assert.deepEqual(pages(mine,theirs), [1,0])
  await guest('name', {name:'Renamed',tab:'one'})
  assert.deepEqual(pages(mine,theirs), [1,0])
  assert.deepEqual((await host('state')).openRooms, [{code:game.code,host:'Renamed',title:''}])
  await guest('track', {token:me.tracker,reports:[report('claude',5)]})
  assert.deepEqual(pages(mine,theirs), [0,1])
  await guest('leave', {tab:'one'})
  assert.deepEqual(pages(mine,theirs), [1,0])
})

test('a stream needs a known player, and each has at most four', async t => {
  const {host,client,saved} = start(t), stranger = client(other)
  assert.equal((await stranger.listen('one')).status, 401)
  assert.equal(saved().users.length, 1)
  const open = await Promise.all(['a','b','c','d'].map(tab => host.listen(tab)))
  assert.deepEqual(open.map(x => x.status), [200,200,200,200])
  assert.equal((await host.listen('e')).status, 204)
  open[0].close()
  const page = await host.listen('f')
  assert.equal(page.status, 200)
  await host('name', {name:'Host',tab:'b'})
  assert.deepEqual(pages(page,...open), [1,0,0,1,1])
})

test('Find a fight pairs two players who both have the game open', async t => {
  const {host,guest,theirs} = await players(t)
  const waiting = (await host('quick', {team:TEAM,tab:'one'})).game
  assert.deepEqual([waiting.p.length,waiting.quick], [1,true])
  await host('quick', {team:TEAM}, 400)
  await host.listen('three')
  assert.equal((await host('state')).game.p.length, 1)
  await guest('quick', {team:['barista']}, 400)
  theirs.news()
  const {game} = await guest('quick', {team:['tracer','barista','astronomer'],tab:'one'})
  assert.deepEqual([game.code,game.p.length,game.p[0].team[0].id], [waiting.code,2,'tracer'])
  assert.equal(theirs.news(), 0)
  assert.equal((await host('state')).game.p[1].team[0].id, 'tracer')
})

test('Find a fight takes whoever has waited longest', async t => {
  const {host,guest,client} = await players(t)
  const {code} = (await host('create', {team:TEAM})).game
  await guest('create', {team:TEAM})
  assert.equal((await client(other)('quick', {team:TEAM})).game.code, code)
})

test('Find a fight never picks someone whose page is gone, and tries again when they come back', async t => {
  const {host,guest,client,mine,mine2} = await players(t)
  const first = (await host('quick', {team:TEAM})).game
  mine.close()
  mine2.close()
  const second = (await guest('quick', {team:TEAM})).game
  assert.notEqual(second.code, first.code)
  assert.equal(second.p.length, 1)
  // The host comes back and is paired with the guest, who started waiting in the meantime.
  await host.listen('one')
  const {game} = await host('state')
  assert.deepEqual([game.code,game.p.length], [second.code,2])
  assert.equal((await guest('state')).game.p.length, 2)
  // The room they left behind is gone, so nobody else ends up in it.
  assert.equal((await client(other)('quick', {team:TEAM})).game.p.length, 1)
})

test('a stream only ever says that something changed', async t => {
  const {host,guest,theirs} = await players(t)
  const {code} = (await host('create', {team:TEAM})).game
  const {game} = await guest('join', {code,team:TEAM})
  await host('pick', pick(game,1))
  assert.equal(theirs.text().replace('retry: 2000\n\n','').replaceAll('data: changed\n\n',''), '')
  assert.equal(theirs.news(), 3)
})

test('news for a page that is just being closed is dropped', async t => {
  const live = createLive(), url = await listen(t, (req, res) => live.open('ada', 'one', res, 'a login'))
  const closing = async close => {
    const page = await browser(url).listen('one')
    close()
    live.nudge(['ada'])
    live.beat()
    await page.ended()
    assert.equal(page.text, 'retry: 2000\n\n')
    assert.equal(live.has('ada'), false)
  }
  await closing(() => live.end('ada', 'a login'))
  await closing(live.close)
})
