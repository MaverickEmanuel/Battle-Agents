import test from 'node:test'
import assert from 'node:assert/strict'
import { clock, pick, start, TEAM } from './testkit.js'

const lan = '192.168.1.45', HOUR = 36e5
async function duel(t) {
  const game = start(t), guest = game.client(lan)
  await game.host('name', {name:'Host'})
  await guest('name', {name:'Guest'})
  const {code} = (await game.host('create', {team:TEAM})).game
  return { ...game, guest, code, theirs:(await guest('join', {code,team:TEAM})).game }
}
const won = saved => Object.fromEntries(saved().users.map(u => [u.name,u.progress.lanWins]))

test('a team is kept as soon as it is chosen, also after a restart', async t => {
  const {host,restart} = start(t), team = ['astronomer','barista','tracer'], {created} = (await host('state')).me
  assert.deepEqual((await host('team', {team,created})).me.team, team)
  restart()
  assert.deepEqual((await host('state')).me.team, team)
  for (const wrong of [['astronomer','barista'],['astronomer','barista','barista'],['astronomer','barista','rocket'],undefined])
    await host('team', {team:wrong,created}, 400)
  await host('team', {team:TEAM,created:created + 1}, 400)
  assert.deepEqual((await host('state')).me.team, team)
})
test('a fight survives a restart, with its picks still secret and the round\'s full time back', async t => {
  const tick = clock(t), {host,guest,code,theirs,restart} = await duel(t)
  await host('pick', pick(theirs,1))
  tick(30000)
  const before = await guest('state')
  assert.equal(before.left, 5000)
  restart()
  const after = await guest('state')
  assert.equal(after.left, 35000)
  assert.deepEqual(after.game, before.game)
  assert.deepEqual([after.game.locked,after.game.mine], [[false,true],null])
  assert.deepEqual((await host('state')).game.mine, {agent:0,move:1,id:'barista'})
  assert.deepEqual((await host('pick', pick(theirs,2))).game.mine, {agent:0,move:1,id:'barista'})
  const next = (await guest('pick', {...pick(theirs,0),code})).game
  assert.deepEqual(next.log[0].picks.map(p => p.move), [0,1])
})

test('a second pick for a round changes nothing, whether the round is open or played', async t => {
  const {host,guest,theirs} = await duel(t), first = pick(theirs,1)
  await host('pick', first)
  await guest('pick', pick(theirs,0))
  const {game} = await host('pick', {...first,move:2})
  assert.deepEqual([game.round,game.mine,game.log.map(r => r.picks[0].move)], [1,null,[1]])
  await host('pick', {...first,round:2}, 400)
  await host('pick', {...first,code:'FFFFFF'}, 400)
})

test('waiting rooms and solo fights survive a restart too', async t => {
  const {host,client,restart} = start(t), guest = client(lan)
  const {code} = (await host('create', {team:TEAM})).game
  let {game} = await guest('solo', {team:TEAM,difficulty:'boss'})
  game = (await guest('pick', pick(game,0))).game
  restart()
  assert.deepEqual((await guest('state')).game, game)
  assert.equal((await guest('pick', pick(game,0))).game.round, 2)
  await guest('leave')
  assert.equal((await guest('join', {code,team:TEAM})).game.p.length, 2)
})

test('cancelling just as someone joins does not give up the fight', async t => {
  const {host,client} = start(t), guest = client(lan)
  const {code} = (await host('create', {team:TEAM})).game
  await guest('join', {code,team:TEAM})
  assert.equal((await host('leave', {code,waiting:true})).game.winner, null)
  assert.equal((await host('leave', {code})).game, undefined)
  assert.equal((await guest('state')).game.ended, 'left')
})

// The host picks Quick and the guest Shield, until the host has won.
async function toTheEnd({host,guest,theirs:g}) {
  while (g.winner == null) {
    await host('pick', pick((await host('state')).game,0))
    g = (await guest('pick', pick(g,2))).game
  }
}
test('giving up while the last round still plays leaves the result alone', async t => {
  const fight = await duel(t), {host,guest,code} = fight
  await toTheEnd(fight)
  assert.equal((await host('leave', {code,from:'fight'})).game.winner, 0)
  assert.equal((await guest('leave', {code,from:'fight'})).game.winner, 1)
  assert.equal((await host('leave', {code,from:'result'})).game, undefined)
  assert.equal((await guest('leave', {code})).game, undefined, 'an older page')
})

test('giving up a fight ends that one, and no other', async t => {
  const {host,guest,code} = await duel(t)
  for (const from of ['fight','wait','__proto__',7]) assert.equal((await host('leave', {code:'FFFFFF',from})).game.winner, null)
  assert.equal((await host('leave', {code,from:'fight'})).game, undefined)
  assert.deepEqual([(await guest('state')).game.winner,(await guest('state')).game.ended], [0,'left'])
})

test('back to the arena right after asking for another fight ends in the arena', async t => {
  const {host,guest,code} = await duel(t)
  await guest('leave')
  await host('rematch', {team:TEAM})
  assert.equal((await host('leave', {code,from:'result'})).game, undefined, 'the new room')
  const practice = (await host('solo', {team:TEAM})).game.code
  await host('leave')
  await host('solo', {team:TEAM})
  assert.equal((await host('leave', {code:practice,from:'result'})).game, undefined, 'the next opponents')
  assert.equal((await host('leave', {code:practice,from:'result'})).game, undefined, 'nothing left to leave')
})

test('a press on an old result never gives up a fight that another player is in', async t => {
  const fight = await duel(t), {host,guest,code} = fight
  await toTheEnd(fight)
  await guest('rematch', {team:TEAM})
  const {game} = await host('rematch', {team:TEAM})
  assert.equal(game.p.length, 2)
  assert.equal((await host('leave', {code,from:'result'})).game.winner, null)
  assert.equal((await guest('state')).game.winner, null)
})

test('a finished fight counts once, and is not brought back', async t => {
  const {host,guest,theirs,restart,saved} = await duel(t)
  let g = theirs
  for (let i = 0; i < 3; i++) {
    await host('pick', pick((await host('state')).game,2))
    g = (await guest('pick', pick(g,2))).game
  }
  await guest('leave')
  assert.deepEqual(won(saved), {Host:1,Guest:0})
  restart()
  assert.equal((await host('state')).game, undefined)
  assert.deepEqual([won(saved),(await host('history')).history.length], [{Host:1,Guest:0},1])
})

test('a fight nobody watches still ends', async t => {
  const tick = clock(t), {host,guest,theirs,saved} = await duel(t)
  await host('pick', pick(theirs,0))
  tick(35000)
  assert.deepEqual(won(saved), {Host:0,Guest:0})
  tick(2000)
  tick(37000)
  assert.deepEqual(won(saved), {Host:0,Guest:0})
  const end = (await guest('state')).game
  assert.deepEqual([end.winner,end.ended,end.round], [1,'time',1])
  tick(HOUR / 2)
  assert.deepEqual(won(saved), {Host:0,Guest:0})
  assert.equal((await host('state')).game.winner, 0)
})

test('neither side picking twice in a row is a draw', async t => {
  const tick = clock(t), {host,saved} = await duel(t)
  tick(37000)
  tick(37000)
  const {game} = await host('state')
  assert.deepEqual([game.winner,game.ended], [2,'time'])
  assert.deepEqual(won(saved), {Host:0,Guest:0})
})

test('a room nobody comes back to for an hour is left for them, and a fight with the computer after a day', async t => {
  const tick = clock(t), {host,client,saved} = start(t), guest = client(lan)
  await guest('name', {name:'Guest'})
  await host('name', {name:'Host'})
  const {code} = (await host('create', {team:TEAM})).game
  await guest('solo', {team:TEAM})
  tick(HOUR - 60000)
  await guest('state')
  tick(120000)
  assert.equal((await host('state')).game, undefined)
  assert.equal((await guest('state')).game.code.length, 6)
  tick(23 * HOUR)
  assert.equal((await guest('state')).game.winner, null)
  await host('join', {code,team:TEAM}, 400)
  tick(24 * HOUR + 60000)
  assert.equal((await guest('state')).game, undefined)
  assert.deepEqual([won(saved),(await guest('history')).history], [{Host:0,Guest:0},[]])
})

test('a room that is gone is a wrong code to someone who typed it, and an old link to anyone else', async t => {
  const {host} = start(t), why = async data => (await host('join', {code:'ABCDEF',team:TEAM,...data}, 400)).error
  assert.equal(await why({typed:true}), 'No open room has this code. Check it, or ask for a new one.')
  assert.equal(await why({}), 'This room isn’t open any more. Ask for a new link.')
})

test('a room for the same friend again is not offered to anyone else', async t => {
  const {host,client} = start(t), [guest,other] = [client('10.0.0.7'),client('10.0.0.8')], offers = async who => (await who('state')).openRooms.length
  await guest('join', {code:(await host('create', {team:TEAM})).game.code,team:TEAM})
  await guest('leave')
  await host('rematch', {team:TEAM})
  assert.deepEqual([await offers(guest),await offers(other)], [1,0])
})

test('a room stays open for as long as its page does', async t => {
  const tick = clock(t), {host} = start(t), page = await host.listen('one'), {code} = (await host('create', {team:TEAM})).game
  tick(5 * HOUR)
  assert.equal((await host('state')).game.code, code)
  page.close()
  tick(HOUR + 60000)
  assert.equal((await host('state')).game, undefined)
})

test('a room that is joined just before its hour is up becomes a fight like any other', async t => {
  const tick = clock(t), {host,client} = start(t), guest = client(lan)
  const {code} = (await host('create', {team:TEAM})).game
  tick(HOUR - 30000)
  await guest('join', {code,team:TEAM})
  tick(30000)
  const {game} = await guest('state')
  assert.deepEqual([game.winner,game.round], [null,0])
})

test('no pick of the game can be worked out from earlier ones', async t => {
  const tick = clock(t), game = start(t)
  t.mock.method(Math, 'random', () => { throw Error('Math.random can be predicted') })
  let {game:g} = await game.host('solo', {team:TEAM,difficulty:'spar'})
  for (let i = 0; i < 3; i++) g = (await game.host('pick', pick(g, 0))).game
  assert.equal(g.round, 3)
  await game.host('leave')
  const guest = game.client('192.168.1.9'), {code} = (await game.host('create', {team:TEAM})).game
  await guest('join', {code,team:TEAM})
  tick(40000)
  assert.equal((await guest('state')).game.round, 1)
})
