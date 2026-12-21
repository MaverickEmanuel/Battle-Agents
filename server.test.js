import test from 'node:test'
import assert from 'node:assert/strict'
import { Server } from 'node:http'
import { Readable } from 'node:stream'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Run the real HTTP handler in the isolated test worker. No port is opened.
async function start(t) {
  const dir = mkdtempSync(join(tmpdir(), 'agent-swarm-server-'))
  const save = join(dir, 'test.json')
  const env = process.env
  const cwd = process.cwd()
  t.after(() => {
    process.env = env
    process.chdir(cwd)
    rmSync(dir, { recursive:true, force:true })
  })
  process.env = { ...env, SAVE:save, PORT:'0', TEST_GAME:'1' }
  let handler
  const listen = Server.prototype.listen
  Server.prototype.listen = function() {
    handler = this.listeners('request')[0]
    return this
  }
  try {
    await import('./server.js?test=' + encodeURIComponent(dir))
  } finally {
    Server.prototype.listen = listen
  }
  function client(ip) {
    let cookie = ''
    return async (act, data = {}, expected = 200) => {
      const req = Object.assign(Readable.from([JSON.stringify({act,...data})]), {
        method:'POST', url:'/api', headers:{'content-type':'application/json',cookie},
        socket:{remoteAddress:ip}
      })
      let body
      const res = {
        statusCode:200,
        setHeader(name,value) {
          if(name.toLowerCase()==='set-cookie') cookie=value.split(';')[0]
        },
        end(value) { body=JSON.parse(value) }
      }
      await handler(req,res)
      assert.equal(res.statusCode, expected, body.error || act)
      return body
    }
  }
  return { host: client('127.0.0.1'), client, saved: () => JSON.parse(readFileSync(save)) }
}
const attack = (g, m) => ({ code:g.code, round:g.round, m })

test('solo waits on CPU turns, credits a win once, and allows a faster CPU on rematch', async t => {
  const {host} = await start(t)
  let now = 10000
  t.mock.method(Date, 'now', () => now)
  t.mock.method(Math, 'random', () => 0.1)
  assert.equal((await host('state')).local, true)
  await host('solo',{a:2},400)
  let {game} = await host('solo',{a:0,cpu:2,difficulty:'spar'})
  assert.equal(game.turn,0)
  while (game.winner == null) {
    assert(game.round < 40)
    const m = game.p[0].cd[1] ? 0 : 1
    game = (await host('attack',attack(game,m))).game
    if (game.winner != null) break
    assert.equal(game.turn,1)
    await host('attack',attack(game,0),400)
    assert(game.cpuAt > now)
    now = game.cpuAt - 1
    assert.equal((await host('state')).game.round,game.round)
    now++
    const reply = (await host('state')).game
    assert.equal(reply.round,game.round+1)
    assert.equal(reply.turn,0)
    game = reply
  }
  assert.equal(game.winner,0)
  await host('attack',attack(game,0),400)
  const {me} = await host('state')
  assert.equal(me.score,10)
  assert.equal(me.wins,1)
  assert.equal(me.count,0)
  const next = (await host('rematch',{a:1,cpu:0})).game
  assert.equal(next.turn,1)
  assert.equal(next.round,0)
  assert(next.cpuAt > now)
  now = next.cpuAt
  assert.equal((await host('state')).game.round,1)
  const after = (await host('leave')).me
  assert.equal(after.streak,0)
  assert.equal(after.bestStreak,1)
  assert.equal(after.score,10)
})

const lan = '192.168.1.45'
test('Wi-Fi room, guest prompt unlock, alternating turns and persistent leaderboard', async t => {
  const {host,client,saved} = await start(t)
  const guest = client(lan)
  const local = await host('name',{name:'Host'})
  const visitor = await guest('name',{name:'Guest'})
  assert.equal(visitor.local,false)
  const {code} = (await host('create',{a:1})).game
  await guest('join',{code,a:2},400)
  await guest('track',{token:local.me.tracker,n:3},400)
  const token = visitor.me.tracker
  await guest('track',{token,n:-1},400)
  // High rolls miss: prompt counts increment, but agent stays uncaught
  let roll = 0.9
  t.mock.method(Math, 'random', () => roll)
  const missed = await guest('track',{token,n:2})
  assert.deepEqual(missed.caught,[])
  assert.equal((await guest('state')).me.count,2)
  await guest('join',{code,a:2},400)
  // Lucky low roll catches Sprig (index 2)
  roll = 0.01
  const hit = await guest('track',{token,n:1})
  assert.equal(hit.caught.length,1)
  assert.equal(hit.caught[0].agent,2)
  const guestState = await guest('state')
  assert.equal(guestState.me.count,3)
  assert.deepEqual(guestState.me.unlocked,[0,1,2])
  assert.equal((await host('state')).me.count,0)
  let {game} = await guest('join',{code,a:2})
  assert.equal(game.i,1)
  assert.equal(game.turn,1)
  const opening = attack(game,1)
  await host('attack',opening,400)
  await guest('attack',{...opening,code:'wrong'},400)
  game = (await guest('attack',opening)).game
  assert.equal(game.round,1)
  assert(game.p[0].hp < 100)
  assert.equal(game.turn,0)
  assert(!('move' in game.p[0] || 'key' in game.p[0]))
  game = (await host('attack',attack(game,0))).game
  await guest('attack',opening,400)
  await guest('attack',attack(game,1),400)
  while(game.winner == null) {
    assert(game.round < 40)
    const actor = game.turn === 0 ? host : guest
    const next = (await actor('attack',attack(game,0))).game
    assert.equal(next.round,game.round+1)
    assert.equal(next.turn,1-game.turn)
    game = next
  }
  await host('attack',attack(game,0),400)
  assert.equal(game.winner,1)
  await guest('leave')
  const {board} = await host('leave')
  assert.deepEqual(board[0],{name:'Guest',score:30,wins:1})
  assert.equal(Object.values(saved().users).find(u=>u.name==='Guest').score,30)
  await guest('join',{code,a:2},400)
})

test('room players see the same switch and only the active side can swap once',async t=>{
 const {host,client}=await start(t)
 const guest=client(lan)
 const {code}=(await host('create',{a:0})).game
 await guest('join',{code,a:1})
 const choice={code,round:0,a:1}
 await guest('switch',{...choice,a:0},400)
 await host('switch',{...choice,a:7},400)
 const {game}=await host('switch',choice)
 assert.equal(game.turn,0)
 assert.equal(game.round,0)
 assert.equal((await guest('state')).game.p[0].a,1)
 await host('switch',{...choice,a:0},400)
 const next=await host('attack',attack(game,0))
 assert.equal(next.game.log[0].moveName,'Jet Shot')
})
