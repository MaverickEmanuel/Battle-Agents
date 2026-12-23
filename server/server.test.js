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
  // Pages and art are plain GETs.
  async function get(url) {
    const headers = {}, out = {}
    const res = { statusCode:200, setHeader(k,v) { headers[k.toLowerCase()]=v }, end(v) { out.body=v } }
    await handler(Object.assign(Readable.from([]), { method:'GET', url, headers:{}, socket:{remoteAddress:'127.0.0.1'} }), res)
    return { status:res.statusCode, type:headers['content-type'], size:out.body.length, text:String(out.body) }
  }
  return { get, host: client('127.0.0.1'), client, saved: () => JSON.parse(readFileSync(save)) }
}
const attack = (g, m) => ({ code:g.code, round:g.round, m })

const report = (tool, tokens, prompts = 1) => ({tool,day:'2026-12-01',night:false,prompts,tokens})

test('solo waits on CPU turns, credits a win once, and allows a faster CPU on rematch', async t => {
  const {host} = await start(t)
  let now = 10000
  t.mock.method(Date, 'now', () => now)
  t.mock.method(Math, 'random', () => 0.1)
  assert.equal((await host('state')).local, true)
  await host('solo',{a:'headphones'},400)
  await host('solo',{a:0},400)
  let {game} = await host('solo',{a:'barista',cpu:'detective',difficulty:'spar'})
  assert.equal(game.turn,0)
  assert.equal(game.p[1].a,'detective')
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
    game = reply
  }
  assert.equal(game.winner,0)
  await host('attack',attack(game,0),400)
  const {me} = await host('state')
  assert.equal(me.score,10)
  assert.equal(me.wins,1)
  assert.equal(me.count,0)
  assert.equal(me.progress.cpuWins,1)
  assert.deepEqual(me.progress.cleared.spar,['Debug'])
  assert.deepEqual(Object.keys(me.earned),['first-blood'])
  const next = (await host('rematch',{a:'tracer',cpu:'pilot'})).game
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
test('Wi-Fi room, guest tracking, alternating turns and persistent leaderboard', async t => {
  const {host,client,saved} = await start(t)
  const guest = client(lan)
  const local = await host('name',{name:'Host'})
  const visitor = await guest('name',{name:'Guest'})
  assert.equal(visitor.local,false)
  const {code} = (await host('create',{a:'tracer'})).game
  await guest('join',{code,a:'headphones'},400)
  await guest('track',{token:local.me.tracker,reports:[report('claude',5)]},400)
  const token = visitor.me.tracker
  for (const reports of [undefined,[],[report('claude',-1)],[report('other',1)],Array(21).fill(report('claude',1))]) await guest('track',{token,reports},400)
  await guest('track',{token,n:3},400)
  assert.deepEqual((await guest('track',{token,reports:[report('claude',24e6)]})).earned,['claude-first'])
  await guest('join',{code,a:'headphones'},400)
  assert.deepEqual((await guest('track',{token,reports:[report('claude',1e6,2)]})).earned,['claude-25m'])
  const {me} = await guest('state')
  assert.equal(me.count,3)
  assert.equal(me.progress.tools.claude.tokens,25e6)
  assert.equal((await host('state')).me.count,0)
  await guest('name',{name:'Guest',title:'centurion'},400)
  assert.equal((await guest('name',{name:'Guest',title:'claude-25m'})).me.title,'claude-25m')
  let {game} = await guest('join',{code,a:'headphones'})
  assert.equal(game.i,1)
  assert.equal(game.p[1].title,'claude-25m')
  assert.equal(game.turn,0)
  const opening = attack(game,1)
  await guest('attack',opening,400)
  await host('attack',{...opening,code:'wrong'},400)
  game = (await host('attack',opening)).game
  assert.equal(game.round,1)
  assert(game.p[1].hp < 100)
  assert(!('key' in game.p[0]))
  await host('attack',opening,400)
  while(game.winner == null) {
    assert(game.round < 40)
    const actor = game.turn === 0 ? host : guest
    const next = (await actor('attack',attack(game,0))).game
    assert.equal(next.round,game.round+1)
    assert.equal(next.turn,1-game.turn)
    game = next
  }
  await host('attack',attack(game,0),400)
  const won = game.winner ? guest : host, lost = game.winner ? host : guest
  await lost('leave')
  const {board,me:winner} = await won('leave')
  assert.deepEqual([board[0].score,board[0].wins],[30,1])
  assert(winner.earned['lan-champion'])
  assert.equal(Object.values(saved().users).find(u=>u.name===board[0].name).score,30)
  assert.equal(saved().version,2)
  await guest('join',{code,a:'barista'},400)
})

test('a batch that is sent again counts once, and older trackers keep working', async t => {
  const {host,client,saved} = await start(t)
  const guest = client(lan), token = (await guest('state')).me.tracker
  const [from,laptop,one,two] = ['a','b','c','d'].map(x => x.repeat(32))
  const send = (data,status) => guest('track',{token,reports:[report('claude',5)],...data},status)
  const prompts = async () => (await guest('state')).me.count
  // Asking about a batch counts nothing, needs a valid key, and isn't something older servers accept.
  assert.deepEqual(await send({from,batch:one,reports:undefined}),{earned:[]})
  await guest('track',{token:'nope',from,batch:one},400)
  assert.equal(await prompts(),0)
  await send({from,batch:one})
  await send({from:laptop,batch:two})
  await send({from,batch:one})
  assert.equal(await prompts(),2)
  assert.deepEqual(Object.values(saved().users).find(u=>u.tracker===token).batches,{[from]:one,[laptop]:two})
  await send({from,batch:two})
  assert.equal(await prompts(),3)
  // A rejected batch isn't remembered as counted.
  await send({from,batch:one,reports:[report('claude',-1)]},400)
  await send({from,batch:one})
  assert.equal(await prompts(),4)
  // Trackers from before batches had names.
  await send({})
  await send({})
  assert.equal(await prompts(),6)
  await send({from:'__proto__',batch:one})
  assert.equal(await prompts(),7)
  assert.equal((await host('state')).me.count,0)
})

test('room players see the same switch and only the active side can swap once',async t=>{
 const {host,client}=await start(t)
 const guest=client(lan)
 const {code}=(await host('create',{a:'barista'})).game
 await guest('join',{code,a:'tracer'})
 const choice={code,round:0,a:'tracer'}
 await guest('switch',{...choice,a:'barista'},400)
 await host('switch',{...choice,a:'pilot'},400)
 const {game}=await host('switch',choice)
 assert.equal(game.turn,0)
 assert.equal(game.round,0)
 assert.equal((await guest('state')).game.p[0].a,'tracer')
 await host('switch',{...choice,a:'barista'},400)
 const next=await host('attack',attack(game,0))
 assert.equal(next.game.log[0].moveName,'Breakpoint')
})

test('serves the game and the fighters\' art, and nothing else',async t=>{
 const {get}=await start(t)
 for(const [path,type] of [['/','text/html; charset=utf-8'],['/shared/agents.js','text/javascript'],['/sprites/clawd/barista.1x.png','image/png'],['/sprites/spark/pilot.power.fx.png','image/png'],['/sprites/codex/moves.json','application/json']]){
  const r=await get(path)
  assert.equal(r.status,200,path)
  assert.equal(r.type,type)
  assert(r.size>0)
 }
 assert.equal((await get('/health')).text,'battle-agents-v2')
 for(const path of ['/save.json','/assets/roster.png','/sprites/roster.png','/sprites/../roster.png','/sprites/clawd/../../roster.png','/sprites/clawd/%2e%2e/idle.json','/sprites/clawd/','/sprites/clawd/none.png','/sprites/kindle.png','/package.json','/server/server.js','/shared/turns.test.js','/tools/lib.js'])assert.equal((await get(path)).status,400,path)
})
