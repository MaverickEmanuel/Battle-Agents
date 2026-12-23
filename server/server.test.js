import test from 'node:test'
import assert from 'node:assert/strict'
import { Server } from 'node:http'
import { Readable } from 'node:stream'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

// Run the real HTTP handler in the isolated test worker. No port is opened.
async function start(t) {
  const dir = mkdtempSync(join(tmpdir(), 'agent-swarm-server-'))
  const save = join(dir, 'test.db')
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
  // What is on disk, read the way another program would.
  function saved() {
    const db = new DatabaseSync(save, { readOnly:true })
    const users = db.prepare('SELECT * FROM players').all().map(({data,...row}) => ({...row,...JSON.parse(data)}))
    const host = db.prepare("SELECT value FROM meta WHERE key='host'").get().value
    db.close()
    return { host, users }
  }
  return { get, host: client('127.0.0.1'), client, saved }
}
const TEAM = ['barista','tracer','astronomer']
// The first legal pick with a given move: the agent already in, or the next one ready.
const pick = (g, move) => {
  const team = g.p[0].team, up = g.up[0], can = a => a.hp > 0 && !a.compacting
  return { code:g.code, round:g.round, agent:up != null && can(team[up]) ? up : team.findIndex(can), move }
}
const report = (tool, tokens, prompts = 1) => ({tool,day:'2026-12-01',night:false,prompts,tokens})

test('solo: the CPU commits first and in secret, and a win counts once', async t => {
  const {host} = await start(t)
  t.mock.method(Math, 'random', () => 0.1)
  assert.equal((await host('state')).local, true)
  for (const team of [undefined, 'barista', ['barista','tracer'], ['barista','barista','tracer'], ['barista','tracer','headphones'], ['barista','tracer',0]]) await host('solo',{team},400)
  const cpu = ['detective','gamer','pilot']
  let {game} = await host('solo',{team:TEAM,cpu,difficulty:'spar'})
  assert.deepEqual(game.p[1].team.map(a => a.id), cpu)
  assert.deepEqual(game.locked, [false,true])
  assert(!('picks' in game) && game.mine === null)
  assert(!('left' in await host('state')))
  await host('solo',{team:TEAM},400)
  await host('pick',{...pick(game,0),agent:3},400)
  await host('pick',{...pick(game,0),move:3},400)
  await host('pick',{...pick(game,0),code:'wrong'},400)
  while (game.winner == null) {
    const next = (await host('pick',pick(game,1))).game
    assert.equal(next.round,game.round+1)
    await host('pick',pick(game,1),400)
    game = next
  }
  // Which side wins depends on the CPU's picks, so check both ways of counting.
  const {me} = await host('state'), won = game.winner === 0
  assert.deepEqual([me.score,me.wins,me.progress.cpuWins], won ? [10,1,1] : [0,0,0])
  if (won) assert.deepEqual(me.progress.cleared.spar,['Debug','Focus','Ship'])
  await host('pick',pick(game,1),400)
  const next = (await host('rematch',{team:TEAM})).game
  assert.equal(next.round,0)
  assert.equal(next.difficulty,'spar')
  assert.equal((await host('leave')).me.streak,0)
})

const lan = '192.168.1.45'
test('Wi-Fi: guest tracking, secret picks and a leaderboard that is saved', async t => {
  const {host,client,saved} = await start(t)
  const guest = client(lan)
  const local = await host('name',{name:'Host'})
  const visitor = await guest('name',{name:'Guest'})
  assert.equal(visitor.local,false)
  const waiting = (await host('create',{team:TEAM})).game, {code} = waiting
  assert.equal(waiting.p.length,1)
  await host('pick',pick(waiting,0),400)
  const mine = ['headphones','tracer','barista']
  await guest('join',{code,team:mine},400)
  await guest('track',{token:local.me.tracker,reports:[report('claude',5)]},400)
  const token = visitor.me.tracker
  for (const reports of [undefined,[],[report('claude',-1)],[report('other',1)],Array(21).fill(report('claude',1))]) await guest('track',{token,reports},400)
  await guest('track',{token,n:3},400)
  assert.deepEqual((await guest('track',{token,reports:[report('claude',24e6)]})).earned,['claude-first'])
  await guest('join',{code,team:mine},400)
  assert.deepEqual((await guest('track',{token,reports:[report('claude',1e6,2)]})).earned,['claude-25m'])
  const {me,openRooms} = await guest('state')
  assert.equal(me.count,3)
  assert.equal(me.progress.tools.claude.tokens,25e6)
  assert.deepEqual(openRooms,[{code,host:'Host',title:''}])
  assert.equal((await host('state')).me.count,0)
  await guest('name',{name:'Guest',title:'centurion'},400)
  assert.equal((await guest('name',{name:'Guest',title:'claude-25m'})).me.title,'claude-25m')
  let theirs = (await guest('join',{code,team:mine})).game
  assert.deepEqual(theirs.p.map(p => [p.name,p.title]),[['Guest','claude-25m'],['Host','']])
  let ours = (await host('state')).game
  const opening = pick(ours,1)
  // The guest learns that the host has picked, and nothing about what.
  assert.deepEqual((await host('pick',opening)).game.mine,{agent:0,move:1,id:'barista'})
  await host('pick',{...opening,move:2},400)
  const peek = await guest('state')
  assert.deepEqual(peek.game.locked,[false,true])
  assert.equal(peek.game.mine,null)
  assert.deepEqual(peek.game,{...theirs,locked:[false,true]})
  assert(!JSON.stringify(peek).includes(saved().host))
  theirs = (await guest('pick',pick(peek.game,0))).game
  assert.equal(theirs.round,1)
  assert.deepEqual(theirs.log[0].picks.map(p => [p.id,p.move]),[['headphones',0],['barista',1]])
  assert.deepEqual((await host('state')).game.log[0].picks,theirs.log[0].picks.toReversed())
  while (theirs.winner == null) {
    ours = (await host('state')).game
    await host('pick',pick(ours,0))
    theirs = (await guest('pick',pick(theirs,2))).game
  }
  // Quick always beats shield, so the host wins.
  assert.equal(theirs.winner,1)
  await guest('leave')
  const {me:winner} = await host('leave'), {board,rank} = await host('board')
  assert.deepEqual([board[0].name,board[0].score,board[0].wins],['Host',30,1])
  assert.equal(rank,1)
  assert(winner.earned['lan-champion'])
  assert.equal(saved().users.find(u => u.name === 'Host').score,30)
  await guest('join',{code,team:TEAM},400)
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
  assert.deepEqual(saved().users.find(u=>u.tracker===token).batches,{[from]:one,[laptop]:two})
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

test('Wi-Fi: picks have 20 seconds, one miss plays a random move and a second in a row forfeits', async t => {
  const {host,client} = await start(t), guest = client(lan)
  let now = 1e6
  t.mock.method(Date, 'now', () => now)
  const {code} = (await host('create',{team:TEAM})).game
  await guest('join',{code,team:TEAM})
  // The clock waits for both pages to be ready, but not forever.
  assert.equal((await host('state')).left,35000)
  await host('state',{seen:code+':0'})
  assert.equal((await guest('state',{seen:code+':1'})).left,35000)
  assert.equal((await guest('state',{seen:code+':0'})).left,20000)
  let {game} = await host('state')
  await host('pick',pick(game,1))
  now += 20500
  assert.equal((await host('state')).game.round,0)
  now += 600
  game = (await host('state')).game
  assert.equal(game.round,1)
  assert.deepEqual(game.log[0].picks.map(p => !!p.auto),[false,true])
  // A pick made in time clears the first miss.
  await guest('pick',pick((await guest('state')).game,0))
  await host('pick',pick(game,1))
  now += 40000
  game = (await host('state')).game
  assert.equal(game.round,3)
  assert.equal(game.winner,null)
  await host('pick',pick(game,1))
  now += 40000
  const end = await host('state')
  assert.equal(end.game.winner,0)
  assert.equal(end.game.ended,'time')
  assert.equal(end.me.wins,1)
  assert.equal((await guest('state')).game.winner,1)
})

test('Wi-Fi: leaving mid-fight gives the other player the win', async t => {
  const {host,client} = await start(t), guest = client(lan)
  const {code} = (await host('create',{team:TEAM})).game
  await guest('join',{code,team:TEAM})
  assert.equal((await guest('leave')).game,undefined)
  const {game,me} = await host('state')
  assert.deepEqual([game.winner,game.ended,me.wins],[0,'left',1])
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
 for(const path of ['/save.json','/save.db','/assets/roster.png','/sprites/roster.png','/sprites/../roster.png','/sprites/clawd/../../roster.png','/sprites/clawd/%2e%2e/idle.json','/sprites/clawd/','/sprites/clawd/none.png','/sprites/kindle.png','/package.json','/server/server.js','/shared/fight.test.js','/tools/lib.js'])assert.equal((await get(path)).status,400,path)
})

test('the tutorial only records that this player has had it', async t => {
  const {host,client,saved} = await start(t)
  const guest = client('192.168.1.20')
  const before = (await host('state')).me
  assert.equal(before.tutored,false)
  const after = await host('tutored')
  assert.deepEqual(after.me,{...before,tutored:true})
  assert.equal(after.game,undefined)
  assert.equal((await guest('state')).me.tutored,false)
  assert.equal(saved().users.filter(u=>u.tutored).length,1)
})
