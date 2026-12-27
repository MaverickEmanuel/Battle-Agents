import test from 'node:test'
import assert from 'node:assert/strict'
import { PAUSE } from '../shared/emotes.js'
import { online, pick, start, TEAM } from './testkit.js'

const lan = '192.168.1.45', other = '192.168.1.46'
const said = page => page.text().split('\n\n').filter(x => x.startsWith('event: emote')).map(x => JSON.parse(x.split('\ndata: ')[1]))
async function duel(t) {
  const game = start(t), guest = game.client(lan), stranger = game.client(other)
  await guest('state')
  await stranger('state')
  const {code} = (await game.host('create', {team:TEAM})).game
  await guest('join', {code,team:TEAM})
  const [mine,theirs,theirs2,far] = await Promise.all([game.host.listen('one'),guest.listen('one'),guest.listen('two'),stranger.listen('one')])
  return { ...game, guest, stranger, code, mine, theirs, theirs2, far }
}

test('an emote reaches every page of the other player, and nobody else', async t => {
  const {host,guest,code,mine,theirs,theirs2,far,saved} = await duel(t), before = saved()
  assert.deepEqual(await host('emote', {emote:'gg',code,tab:'one',note:'something nasty'}), {ok:true})
  assert.deepEqual([mine,theirs,theirs2,far].map(said), [[],[{code,emote:'gg'}],[{code,emote:'gg'}],[]])
  await guest('emote', {emote:'laugh',code})
  assert.deepEqual([mine,theirs].map(said), [[{code,emote:'laugh'}],[{code,emote:'gg'}]])
  assert.deepEqual([mine,theirs].map(page => page.news()), [0,0], 'the page has nothing to ask for')
  assert.deepEqual(saved(), before)
})

test('only what is in the table is sent on', async t => {
  const {host,code,theirs} = await duel(t)
  for (const emote of ['constructor','__proto__','toString','','GG','<b>',undefined,null,7,['gg'],{gg:1},{toString:'gg'}]) assert.match((await host('emote', {emote,code}, 400)).error, /Unknown/)
  assert.deepEqual(said(theirs), [])
})

test('an emote needs the fight that both are in, up to and on its result', async t => {
  const {host,guest,stranger,code,mine,theirs} = await duel(t)
  for (const wrong of ['ABCDEF',undefined,null,['x'],{}]) await host('emote', {emote:'gg',code:wrong}, 400)
  await stranger('emote', {emote:'gg',code}, 400)
  await stranger('emote', {emote:'gg'}, 400)
  assert.deepEqual([mine,theirs].map(said), [[],[]])
  const {game} = await host('leave', {code,from:'fight',tab:'one'})
  assert.equal(game, undefined)
  await host('emote', {emote:'gg',code}, 400)
  await guest('emote', {emote:'gg',code}, 400)
  assert.deepEqual([mine,theirs].map(said), [[],[]])
})

test('after the last round they can still talk, until one of them goes', async t => {
  const {host,guest,code,theirs} = await duel(t)
  let {game} = await host('state')
  while (game.winner == null) {
    await host('pick', pick(game,1))
    game = (await guest('pick', pick((await guest('state')).game,0))).game
    if (game.winner == null) game = (await host('state')).game
  }
  await host('emote', {emote:'well',code})
  assert.deepEqual(said(theirs), [{code,emote:'well'}])
  // One of them wants another fight. The room is a new one, and the other hasn't come yet.
  const next = (await host('rematch', {team:TEAM})).game
  assert.notEqual(next.code, code)
  for (const room of [code,next.code]) await host('emote', {emote:'gg',code:room}, 400)
  await guest('emote', {emote:'gg',code}, 400)
  assert.equal(said(theirs).length, 1)
})

test('the computer gets no emotes from the game', async t => {
  const {host} = start(t), {game} = await host('solo', {team:TEAM}), page = await host.listen('one')
  assert.equal((await host('emote', {emote:'gg',code:game.code}, 400)).error, 'Nobody is there to see it')
  assert.deepEqual(said(page), [])
})

test('someone who keeps to the pause is never refused, and someone who doesn’t soon is', async t => {
  let now = 1e12
  t.mock.method(Date, 'now', () => now)
  const game = await online(t), ada = await game.player('ada'), bob = await game.player('bob')
  const {code} = (await ada('create', {team:TEAM})).game
  await bob('join', {code,team:TEAM})
  for (let n = 0; n < 40; n++, now += PAUSE) await ada('emote', {emote:'gg',code})
  now += 60000
  let sent = 0
  while (sent < 50 && await ada('emote', {emote:'gg',code}).catch(() => null)) sent++
  assert(sent >= 2 && sent <= 6, sent)
  await ada('emote', {emote:'gg',code}, 429)
  assert.deepEqual(await bob('emote', {emote:'gg',code}), {ok:true})
  assert.equal((await ada('state')).game.code, code, 'everything else still works')
  await game.browser()('emote', {emote:'gg',code}, 401)
})
