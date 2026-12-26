import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { worth } from '../shared/league.js'
import { COINS } from '../shared/settings.js'
import { online, pick, start, TEAM } from './testkit.js'

test('two accounts finish a fight by room code, told by their streams when to look', async t => {
  const game = await online(t), ada = await game.player('ada'), bob = await game.player('bob')
  const adas = await ada.listen('a'), bobs = await bob.listen('b')
  assert.match(adas.headers['content-type'], /^text\/event-stream/)
  assert.equal(adas.headers['x-accel-buffering'], 'no')
  const replies = []
  const see = async (who, act, data) => {
    const reply = await who(act, data)
    replies.push(reply)
    return reply
  }
  const {code} = (await see(ada, 'create', {team:TEAM,tab:'a'})).game
  assert.deepEqual((await see(bob, 'state')).openRooms, [])
  assert.notEqual((await see(bob, 'ranked', {team:TEAM,tab:'b'})).game.code, code)
  await see(bob, 'leave', {tab:'b'})
  let theirs = (await see(bob, 'join', {code,team:TEAM,tab:'b'})).game, mine
  await adas.told()
  for (;;) {
    mine = (await see(ada, 'state', {tab:'a'})).game
    if (mine.winner != null) break
    await see(ada, 'pick', {...pick(mine,0),tab:'a'})
    await bobs.told()
    const waiting = (await see(bob, 'state', {tab:'b'})).game
    assert.deepEqual([waiting.locked,waiting.mine,'picks' in waiting], [[false,true],null,false])
    assert.deepEqual({...waiting,locked:[false,false]}, theirs)
    theirs = (await see(bob, 'pick', {...pick(theirs,2),tab:'b'})).game
    await adas.told()
  }
  assert.deepEqual([mine.winner,theirs.winner], [0,1])
  const {me} = await see(ada, 'leave')
  assert.deepEqual([me.name,me.streak,me.progress.lanWins], ['ada',1,1])
  assert.deepEqual(await see(bob, 'board'), {board:[],rank:null,total:0})
  for (const page of [adas,bobs]) {
    await page.close()
    // A slow computer has time for a sign of life in between.
    assert.equal(page.text.replace('retry: 2000\n\n','').replaceAll('data: changed\n\n','').replaceAll('event: beat\ndata: .\n\n',''), '')
  }
  const {users,sessions} = game.saved()
  for (const secret of [...users.map(u => u.id),...sessions.map(s => s.hash)]) assert(!JSON.stringify(replies).includes(secret))
  const keyOf = name => users.find(u => u.name === name).tracker
  assert(!JSON.stringify(await bob('state')).includes(keyOf('ada')))
})

test('Find a fight pairs strangers, and skips someone whose page is gone', async t => {
  const game = await online(t), [ada,bob,cy] = await Promise.all(['ada','bob','cy'].map(game.player))
  const adas = await ada.listen('a'), bobs = await bob.listen('b')
  const {code} = (await ada('ranked', {team:TEAM,tab:'a'})).game
  await adas.close()
  const {game:second} = await bob('ranked', {team:TEAM,tab:'b'})
  assert.notEqual(second.code, code)
  const {game:fight} = await cy('ranked', {team:TEAM})
  assert.deepEqual([fight.code,fight.p.map(p => p.name)], [second.code,['cy','bob']])
  await bobs.told()
  assert.deepEqual((await bob('state')).game.p.map(p => p.name), ['bob','cy'])
  assert.equal((await ada('state')).game.p.length, 1)
  await bobs.close()
})

test('a fight between accounts goes on after a restart, and nobody has to log in again', async t => {
  const game = await online(t), ada = await game.player('ada'), bob = await game.player('bob')
  const {code} = (await ada('create', {team:TEAM})).game
  const {game:fight} = await bob('join', {code,team:TEAM}), before = await bob.listen('b')
  await ada('pick', pick(fight,1))
  game.restart()
  await before.ended()
  const after = await bob('state')
  assert.deepEqual([after.game.code,after.game.locked,after.game.mine], [code,[false,true],null])
  assert.deepEqual((await bob('pick', pick(fight,0))).game.log[0].picks.map(p => p.move), [0,1])
})

test('online, a request from this computer is nobody special', async t => {
  const github = { clientId:'id', clientSecret:'secret', url:'http://github.test', apiUrl:'http://github.test' }
  const {host,client,saved} = start(t, { url:'https://play.test', github })
  for (const who of [host,client('10.0.0.7')]) {
    assert.deepEqual(await who('state'), {online:true,signedOut:true,url:'https://play.test',closed:false})
    await who('create', {team:TEAM}, 401)
  }
  assert.equal((await host.listen('one')).status, 401)
  assert.deepEqual([saved().users,saved().host], [[],undefined])
})

// Plays the fight these two are in until someone has won.
async function toTheEnd(...players) {
  for (;;) for (const [i, who] of players.entries()) {
    const {game:g} = await who('state')
    if (g.winner != null) return
    if (!g.mine) await who('pick', pick(g, i))
  }
}

test('after a fight in a room, both can ask for another one, and nobody else hears of it', async t => {
  const game = await online(t), [ada,bob,cy] = await Promise.all(['ada','bob','cy'].map(game.player)), seen = []
  const ask = async (who, act, data) => { seen.push((await who(act, data)).game); return seen.at(-1) }
  const {code} = await ask(ada, 'create', {team:TEAM})
  await ask(bob, 'join', {code,team:TEAM})
  assert.equal((await ask(ada, 'leave')) , undefined)
  assert.equal((await ask(bob, 'state')).again, false)
  const bobs = await bob.listen('b')

  // Ada is back in the arena, so Bob waits. She can still come with the code.
  const waiting = await ask(bob, 'rematch', {team:TEAM,tab:'b'})
  assert.deepEqual([waiting.p.length,waiting.meant], [1,'ada'])
  assert.equal(await ask(ada, 'state'), undefined)
  await ask(ada, 'join', {code:waiting.code,team:TEAM})
  await ask(bob, 'pick', pick(await ask(bob, 'state'), 1))
  await bobs.told()

  // This time Ada stays on the result, and sees that Bob wants to go again. Pressing the same button joins him.
  const adas = await ada.listen('a')
  await toTheEnd(ada, bob)
  await adas.told()
  const next = await ask(bob, 'rematch', {team:TEAM})
  await adas.told()
  assert.equal((await ask(ada, 'state')).again, true)
  assert.equal(await ask(cy, 'state'), undefined)
  const g = await ask(ada, 'rematch', {team:TEAM})
  assert.deepEqual([g.code,g.p.map(p => p.name),g.again,g.meant], [next.code,['ada','bob'],undefined,undefined])
  assert.equal((await ask(bob, 'state')).code, next.code)

  for (const {id,tracker} of game.saved().users) for (const secret of [id,tracker]) assert(!JSON.stringify(seen).includes(secret))
  for (const page of [adas,bobs]) await page.close()
})

test('fighting again brings two players together only if one asked for the other', async t => {
  const game = await online(t), [ada,bob] = await Promise.all(['ada','bob'].map(game.player))
  const {code} = (await ada('create', {team:TEAM})).game
  await bob('join', {code,team:TEAM})
  await ada('leave')
  await ada('create', {team:TEAM})
  assert.equal((await bob('state')).game.again, false, 'this room is for anyone')
  await ada('leave')
})

test('who no longer wants to fight again, no longer asks for it', async t => {
  const game = await online(t), [ada,bob] = await Promise.all(['ada','bob'].map(game.player))
  await bob('join', {code:(await ada('create', {team:TEAM})).game.code,team:TEAM})
  await toTheEnd(ada, bob)
  await bob('rematch', {team:TEAM})
  const page = await ada.listen('a')
  assert.equal((await ada('state')).game.again, true)
  await bob('leave')
  await page.told()
  assert.equal((await ada('state')).game.again, false)
  await page.close()
})

test('an invite link says who waits there, before logging in, and nothing else', async t => {
  const game = await online(t), ada = await game.player('ada'), visitor = game.browser()
  const {code} = (await ada('create', {team:TEAM})).game, seen = []
  const ask = async (who, code) => { seen.push(await who('invite', {code})); return seen.at(-1) }
  assert.deepEqual(await ask(visitor, code), {host:'ada'})
  const bob = await game.player('bob')
  assert.deepEqual(await ask(bob, code), {host:'ada'})
  for (const other of ['FFFFFF','',null,{},'__proto__']) assert.deepEqual(await ask(visitor, other), {host:null})
  const {code:search} = (await bob('ranked', {team:TEAM})).game
  assert.deepEqual(await ask(visitor, search), {host:null}, 'a search is not a room')
  await bob('leave')
  await bob('join', {code,team:TEAM})
  assert.deepEqual(await ask(visitor, code), {host:null}, 'the fight has started')
  const {users} = game.saved()
  for (const u of users) for (const secret of [u.id,u.tracker]) assert(!JSON.stringify(seen).includes(secret))
})

test('codes of rooms can\'t be guessed by asking who waits there', async t => {
  const game = await online(t), ada = await game.player('ada'), visitor = game.browser()
  for (const who of [visitor,ada]) {
    const ask = async act => (await who.visit('/api', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({act,code:'FFFFFF',team:TEAM}) })).status
    let answers = 0
    while (answers < 60 && await ask('invite') === 200) answers++
    assert(answers >= 5 && answers <= 25, String(answers))
    if (who === ada) assert.equal(await ask('join'), 429, 'joining counts with it')
    assert.equal(await ask('state'), 200)
  }
})

test('visitors hear that only invited players can log in, never who', async t => {
  const said = await (await online(t, { players:'ada,bob' })).browser()('state')
  assert.equal(said.closed, true)
  assert.doesNotMatch(JSON.stringify(said), /ada|bob/)
})

test('only the game\'s own pages may ask, and its cookies stay on https', async t => {
  const game = await online(t), ada = await game.player('ada')
  const post = origin => ada.visit('/api', { method:'POST', headers:{'content-type':'application/json',origin}, body:'{"act":"state"}' }).then(r => r.status)
  assert.deepEqual([await post(game.url),await post('https://evil.test'),await post('null')], [200,400,400])
  assert.equal((await ada.visit('/events', { headers:{origin:'https://evil.test'} })).status, 400)
  const secure = await online(t, { app:{ url:'https://play.test' } }), {headers} = await secure.browser().visit('/login', { headers:{host:'play.test'} })
  assert.match(headers['set-cookie'][0], /^login=[^;]+; HttpOnly; SameSite=Lax; Path=\/login; Max-Age=600; Secure$/)
})

test('leaving at once gives the other side nothing, and leaving later does', async t => {
  const game = await online(t), ada = await game.player('ada'), bob = await game.player('bob')
  async function fight(rounds) {
    const {code} = (await ada('create', {team:TEAM})).game
    let theirs = (await bob('join', {code,team:TEAM})).game
    for (let i = 0; i < rounds; i++) {
      await ada('pick', pick((await ada('state')).game,2))
      theirs = (await bob('pick', pick(theirs,2))).game
    }
    await bob('leave')
    const {game:{winner,ended},me} = await ada('state')
    await ada('leave')
    return [winner,ended,me.streak]
  }
  assert.deepEqual(await fight(0), [0,'left',0])
  assert.deepEqual(await fight(2), [0,'left',0])
  assert.deepEqual(await fight(3), [0,'left',1])
})

test('a result is saved whole or not at all, and as soon as it can be', async t => {
  t.mock.timers.enable({ apis:['setInterval'] })
  const game = await online(t), ada = await game.player('ada'), bob = await game.player('bob'), adas = await ada.listen('a')
  await ada('ranked', {team:TEAM})
  let theirs = (await bob('ranked', {team:TEAM})).game
  for (let i = 0; i < 3; i++) {
    await ada('pick', pick((await ada('state')).game,2))
    theirs = (await bob('pick', pick(theirs,2))).game
  }
  const standing = async () => {
    const {me,game:{winner,result}} = await ada('state'), {history} = await ada('history')
    return [me.trophies,me.coins,me.wins,(await bob('state')).me.streak,history.length,winner,result?.trophies]
  }
  await bob('state')
  const other = new DatabaseSync(game.save)
  other.exec("CREATE TRIGGER broken BEFORE INSERT ON results BEGIN SELECT RAISE(ABORT,'no room'); END")
  await bob('leave', {}, 500)
  assert.deepEqual(await standing(), [0,0,0,0,0,0,undefined])
  t.mock.timers.tick(1000)
  assert.deepEqual(await standing(), [0,0,0,0,0,0,undefined])
  other.exec('DROP TRIGGER broken')
  other.close()
  await adas.told()
  t.mock.timers.tick(1000)
  await adas.told()
  const paid = await standing(), {win} = worth(0,0)
  assert.deepEqual([paid[0],paid[1] >= COINS.win.bronze + COINS.firstWin,...paid.slice(2)], [win,true,1,0,1,0,win])
  t.mock.timers.tick(5000)
  game.restart()
  const {me,game:left} = await ada('state')
  assert.deepEqual([me.trophies,me.coins,left], [win,paid[1],undefined])
  await adas.close()
})

test('a link to an older address leads to the public one', async t => {
  const game = await online(t), page = game.browser(), from = path => page.visit(path, { headers:{host:'old.test'} })
  for (const path of ['/','/?room=ABC123','/login?room=ABC123']) {
    const {status,headers} = await from(path)
    assert.deepEqual([status,headers.location], [302,game.url + path])
  }
  assert.equal(await (await from('/health')).body(), 'battle-agents-v2')
})
