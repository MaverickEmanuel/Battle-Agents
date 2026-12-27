import test from 'node:test'
import assert from 'node:assert/strict'
import { createLive } from './live.js'
import { browser, listen, pick, report, sent, start, TEAM } from './testkit.js'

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
  assert.deepEqual(all(), [1,1,0])
  await host('pick', {...pick(game,1),tab:'two'})
  assert.deepEqual(all(), [1,0,1])
  game = (await guest('pick', {...pick(game,0),tab:'one'})).game
  assert.deepEqual([game.round,...all()], [1,1,1,0])
  await host('leave', {tab:'one'})
  assert.deepEqual(all(), [0,1,1])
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
  t.mock.method(Date, 'now', () => 1e12 + 37000 + 37000)
  await guest('pick', {...pick(game,0),round:1,tab:'one'}, 400)
  assert.deepEqual(pages(mine,theirs), [1,1])
  assert.equal(theirs.text().split('\n\n').filter(x => x === 'event: beat\ndata: .').length, 4)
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
  await guest('track', sent(me.tracker, [report('claude',5)]))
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

test('looking for a ranked fight, and finding one, is told to every page it concerns', async t => {
  const {host,guest,mine,mine2,theirs} = await players(t), all = () => pages(mine,mine2,theirs)
  await host('ranked', {team:TEAM,tab:'one'})
  assert.deepEqual(all(), [0,1,0])
  await host('ranked', {team:TEAM,tab:'one'})
  assert.deepEqual(all(), [0,0,0])
  await guest('ranked', {team:TEAM,tab:'one'})
  assert.deepEqual(all(), [1,1,0])
  await guest('leave', {tab:'one'})
  assert.deepEqual(all(), [1,1,0])
})

test('a stream says of a fight only that something changed', async t => {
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
    for (let i = 0; i < 10; i++) live.beat()
    await page.ended()
    assert.equal(page.text, 'retry: 2000\n\n')
    assert.equal(live.has('ada'), false)
  }
  await closing(() => live.end('ada', session => session === 'a login'))
  await closing(live.close)
})
