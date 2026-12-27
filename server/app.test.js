import test from 'node:test'
import assert from 'node:assert/strict'
import { hostname } from 'node:os'
import { gunzipSync } from 'node:zlib'
import { online, pick, report, sent, start, TEAM } from './testkit.js'

test('solo: the CPU commits first and in secret, and a win counts once', async t => {
  const {host} = start(t)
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
    assert.deepEqual((await host('pick',pick(game,1))).game,next,'the same pick again changes nothing')
    game = next
  }
  // Which side wins depends on the CPU's picks, so check both ways of counting.
  const {me} = await host('state'), won = game.winner === 0
  assert.deepEqual([me.streak,me.progress.cpuWins], won ? [1,1] : [0,0])
  if (won) assert.deepEqual(me.progress.cleared.spar,['Debug','Focus','Ship'])
  await host('pick',pick(game,1),400)
  const next = (await host('rematch',{team:TEAM})).game
  assert.equal(next.round,0)
  assert.equal(next.difficulty,'spar')
  assert.equal((await host('leave')).me.streak,0)
})

const lan = '192.168.1.45'
test('Wi-Fi: guest tracking, secret picks and a leaderboard that is saved', async t => {
  const {host,client,saved} = start(t)
  const guest = client(lan)
  await host('name',{name:'Host'})
  const visitor = await guest('name',{name:'Guest'})
  assert.equal(visitor.local,false)
  const waiting = (await host('create',{team:TEAM})).game, {code} = waiting
  assert.equal(waiting.p.length,1)
  await host('pick',pick(waiting,0),400)
  const mine = ['headphones','tracer','barista']
  await guest('join',{code,team:mine},400)
  const token = visitor.me.tracker
  await guest('track',sent(token,[report('claude',9e5)]))
  await guest('join',{code,team:mine},400)
  await guest('track',sent(token,[report('claude',41e5,2)]))
  const {me,openRooms} = await guest('state')
  assert.equal(me.progress.tools.claude.prompts,3)
  assert.equal(me.progress.tools.claude.tokens,5e6)
  assert.deepEqual(openRooms,[{code,host:'Host',title:''}])
  await guest('name',{name:'Guest',title:'centurion'},400)
  assert.equal((await guest('name',{name:'Guest',title:'claude-25m'})).me.title,'claude-25m')
  let theirs = (await guest('join',{code,team:mine})).game
  assert.deepEqual(theirs.p.map(p => [p.name,p.title]),[['Guest','claude-25m'],['Host','']])
  let ours = (await host('state')).game
  const opening = pick(ours,1)
  // The guest learns that the host has picked, and nothing about what.
  assert.deepEqual((await host('pick',opening)).game.mine,{agent:0,move:1,id:'barista'})
  assert.deepEqual((await host('pick',{...opening,move:2})).game.mine,{agent:0,move:1,id:'barista'})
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
  const {me:winner} = await host('leave'), board = await host('board')
  assert.deepEqual(board,{board:[],rank:null,total:0})
  assert(winner.earned['lan-champion'])
  assert.equal(saved().users.find(u => u.name === 'Host').progress.lanWins,1)
  await guest('join',{code,team:TEAM},400)
})

test('Wi-Fi: picks have 20 seconds, one miss plays a random move and a second in a row forfeits', async t => {
  const {host,client} = start(t), guest = client(lan)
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
  assert.equal(end.me.progress.lanWins,1)
  assert.equal((await guest('state')).game.winner,1)
})

test('Wi-Fi: leaving mid-fight gives the other player the win', async t => {
  const {host,client} = start(t), guest = client(lan)
  const {code} = (await host('create',{team:TEAM})).game
  await guest('join',{code,team:TEAM})
  assert.equal((await guest('leave')).game,undefined)
  const {game,me} = await host('state')
  assert.deepEqual([game.winner,game.ended,me.progress.lanWins,game.result.coins],[0,'left',0,0])
})

test('serves the game and the fighters\' art, and nothing else',async t=>{
 const {get}=start(t)
 for(const [path,type] of [['/','text/html; charset=utf-8'],['/shared/agents.js','text/javascript'],['/sprites/clawd/barista.1x.png','image/png'],['/sprites/spark/pilot.power.fx.png','image/png'],['/sprites/codex/moves.json','application/json']]){
  const r=await get(path)
  assert.equal(r.status,200,path)
  assert.equal(r.type,type)
  assert(r.size>0)
 }
 assert.equal((await get('/health')).text,'battle-agents-v2')
 for(const path of ['/save.json','/save.db','/assets/roster.png','/sprites/roster.png','/sprites/../roster.png','/sprites/clawd/../../roster.png','/sprites/clawd/%2e%2e/idle.json','/sprites/clawd/','/sprites/clawd/none.png','/sprites/kindle.png','/package.json','/server/server.js','/shared/fight.test.js','/tools/lib.js'])assert.equal((await get(path)).status,400,path)
})

test('serves a file only under its own name, in capitals and small letters too',async t=>{
 const {get}=start(t)
 for(const path of ['/connect-page.TEST.js','/shared/fight.Test.js','/App.js','/ART/arena.js','/art/Arena.js','/shared/Agents.js','/INDEX.html'])assert.equal((await get(path)).status,400,path)
 for(const path of ['/app.js','/art/arena.js','/shared/agents.js','/index.html'])assert.equal((await get(path)).status,200,path)
})

test('sends a file again only when it has changed',async t=>{
 const {get}=start(t),{tag}=await get('/shared/agents.js')
 for(const known of [tag,'W/'+tag]){
  const {status,size}=await get('/shared/agents.js',{'if-none-match':known})
  assert.deepEqual([status,size],[304,0])
 }
 assert.equal((await get('/shared/agents.js',{'if-none-match':'"older"'})).status,200)
 assert.equal((await get('/style.css',{'if-none-match':tag})).status,200)
})

test('packs text for a browser that can unpack it, and nothing else',async t=>{
 const {get}=start(t),ask=(path,accept)=>get(path,{'accept-encoding':accept}),plain=await get('/style.css')
 assert.deepEqual([plain.headers['content-encoding'],plain.headers.vary],[undefined,'Accept-Encoding'])
 for(const path of ['/','/style.css','/app.js','/sprites/codex/moves.json']){
  const whole=await get(path),packed=await ask(path,'gzip, deflate, br, zstd')
  assert.deepEqual([packed.headers['content-encoding'],packed.headers.vary,packed.type,packed.tag],['gzip','Accept-Encoding',whole.type,'W/'+whole.tag])
  assert(packed.size<whole.size/2,path)
  assert.equal(String(gunzipSync(packed.body)),whole.text)
  for(const name of ['cache-control','content-security-policy','x-content-type-options','referrer-policy'])assert.equal(packed.headers[name],whole.headers[name])
  assert.deepEqual([(await get(path,{'accept-encoding':'gzip','if-none-match':packed.tag})).status,(await get(path,{'if-none-match':packed.tag})).status],[304,304])
 }
 for(const accept of ['br','gzip;q=0','gzip;q=0.0, br',''])assert.equal((await ask('/style.css',accept)).headers['content-encoding'],undefined,accept)
 for(const accept of ['gzip;q=0.5','br, gzip','GZIP'])assert.equal((await ask('/style.css',accept)).headers['content-encoding'],'gzip',accept)
 for(const path of ['/bits.ttf','/sprites/clawd/barista.1x.png','/health'])assert.deepEqual([(await ask(path,'gzip')).headers['content-encoding'],(await ask(path,'gzip')).headers.vary],[undefined,undefined],path)
})
test('a local game is open at an address, at localhost and at the name of its computer', async t => {
  const game = start(t), {tracker} = (await game.host('state')).me, own = hostname().split('.')[0], before = game.saved().users.length
  for (const host of ['127.0.0.1:4321','localhost:4321','localhost','0.0.0.0:4321',hostname() + ':4321',own + '.local:4321']) assert.equal((await game.client('127.0.0.1', {host})('state')).me.tracker, tracker)
  const friend = host => game.client(lan, {host,origin:'http://' + host})
  for (const host of ['192.168.1.9:4321','[fe80::1]:4321',own + ':4321',own.toUpperCase() + '.fritz.box:4321',own + '.local']) assert.equal((await friend(host)('state')).local, false)
  assert.equal(game.saved().users.length, before + 5)
  const refused = {error:'Open this game at http://game.test'}
  for (const host of ['other.example:4321','localhost.other.example','127.0.0.1.other.example:4321','192.168.1.9.other.example','not' + own + '.local','']) {
    for (const who of [friend(host),game.client('127.0.0.1', {host,origin:'http://' + host})]) {
      assert.deepEqual(await who('state', {}, 400), refused, host)
      assert.equal((await who.listen('a')).status, 400, host)
    }
  }
  assert.deepEqual(await friend('other.example')('track', sent(tracker, []), 400), refused)
  assert.equal(game.saved().users.length, before + 5)
})

test('the tutorial only records that this player has had it', async t => {
  const {host,client,saved} = start(t)
  const guest = client('192.168.1.20')
  const before = (await host('state')).me
  assert.equal(before.tutored,false)
  const after = await host('tutored')
  assert.deepEqual(after.me,{...before,tutored:true})
  assert.equal(after.game,undefined)
  assert.equal((await guest('state')).me.tutored,false)
  assert.equal(saved().users.filter(u=>u.tutored).length,1)
})

test('a request names one action, as text', async t => {
  const {host} = start(t), game = await online(t), ada = await game.player('ada')
  for (const act of [['state'],['join'],{},7,null,undefined]) {
    for (const who of [host,ada,game.browser()]) assert.deepEqual(await who('no text', {act,code:'000000',team:TEAM}, 400), {error:'Invalid request'})
  }
  assert.equal((await host('state')).local, true)
})
