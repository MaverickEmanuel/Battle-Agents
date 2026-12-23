import test from 'node:test'
import assert from 'node:assert/strict'
import { online, pick, report, start, TEAM } from './testkit.js'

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
  // A private room: listed nowhere, and not for people looking for just anyone.
  assert.deepEqual((await see(bob, 'state')).openRooms, [])
  assert.notEqual((await see(bob, 'quick', {team:TEAM,tab:'b'})).game.code, code)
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
    // All that changed is that a pick was made.
    assert.deepEqual({...waiting,locked:[false,false]}, theirs)
    theirs = (await see(bob, 'pick', {...pick(theirs,2),tab:'b'})).game
    await adas.told()
  }
  assert.deepEqual([mine.winner,theirs.winner], [0,1])
  const {me} = await see(ada, 'leave')
  assert.deepEqual([me.name,me.score,me.wins,me.progress.lanWins], ['ada',30,1,1])
  assert.deepEqual(await see(bob, 'board'), {board:[{name:'ada',wins:1,score:30,title:''}],rank:null})
  assert.equal((await see(ada, 'board')).rank, 1)
  for (const page of [adas,bobs]) {
    await page.close()
    assert.equal(page.text.replace('retry: 2000\n\n','').replaceAll('data: changed\n\n',''), '')
  }
  const {users,sessions} = game.saved()
  for (const secret of [...users.map(u => u.id),...sessions.map(s => s.hash)]) assert(!JSON.stringify(replies).includes(secret))
  const keyOf = name => users.find(u => u.name === name).tracker
  assert(!JSON.stringify(await bob('state')).includes(keyOf('ada')))
})

test('Find a fight pairs strangers, and skips someone whose page is gone', async t => {
  const game = await online(t), [ada,bob,cy] = await Promise.all(['ada','bob','cy'].map(game.player))
  const adas = await ada.listen('a'), bobs = await bob.listen('b')
  const {code} = (await ada('quick', {team:TEAM,tab:'a'})).game
  await adas.close()
  const {game:second} = await bob('quick', {team:TEAM,tab:'b'})
  assert.notEqual(second.code, code)
  const {game:fight} = await cy('quick', {team:TEAM})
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
    assert.deepEqual(await who('state'), {online:true,signedOut:true,url:'https://play.test'})
    await who('create', {team:TEAM}, 401)
  }
  assert.equal((await host.listen('one')).status, 401)
  assert.deepEqual([saved().users,saved().host], [[],undefined])
})

test('only the game\'s own pages may ask, and its cookies stay on https', async t => {
  const game = await online(t), ada = await game.player('ada')
  const post = origin => ada.visit('/api', { method:'POST', headers:{'content-type':'application/json',origin}, body:'{"act":"state"}' }).then(r => r.status)
  assert.deepEqual([await post(game.url),await post('https://evil.test'),await post('null')], [200,400,400])
  assert.equal((await ada.visit('/events', { headers:{origin:'https://evil.test'} })).status, 400)
  const secure = await online(t, { app:{ url:'https://play.test' } }), {headers} = await secure.browser().visit('/login')
  assert.match(headers['set-cookie'][0], /^login=[^;]+; HttpOnly; SameSite=Lax; Path=\/login; Max-Age=600; Secure$/)
})

test('a tracker counts for its account, whichever computer it runs on', async t => {
  const game = await online(t), ada = await game.player('ada'), page = await ada.listen('a')
  const {me} = await ada('state'), tracker = game.browser()
  assert.deepEqual(await tracker('track', {token:me.tracker,reports:[report('claude',25e6)]}), {earned:['claude-first','claude-25m']})
  await page.told()
  assert.equal((await ada('state')).me.count, 1)
  for (const token of ['0'.repeat(32),{},undefined]) await tracker('track', {token,reports:[report('claude',5)]}, 400)
  await page.close()
})
