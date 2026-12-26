import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { browser, folder, launch, onDisk, pick, TEAM } from './testkit.js'

const A = 'a'.repeat(32)
const old = JSON.stringify({version:2,host:A,users:{[A]:{name:'Maker',score:420,wins:31,tracker:'1'.repeat(32)}}})
const ask = (game, body) => fetch(game.url + '/api', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(body) }).then(r => r.json())

test('the first start picks up save.json, and the player on this computer is its host', async t => {
  const dir = folder(t), save = join(dir, 'save.db')
  writeFileSync(join(dir, 'save.json'), old)
  const game = await launch(t, { SAVE:save })
  assert.equal(await (await fetch(game.url + '/health')).text(), 'battle-agents-v2')
  const {me,local} = await ask(game, {act:'state'})
  assert.deepEqual([me.name,me.coins,local], ['Maker',420,true])
  assert.equal(readFileSync(join(dir, 'save.json'), 'utf8'), old)
})

test('a second start beside a running game copies nothing', async t => {
  const dir = folder(t), busy = createServer().listen(0, '0.0.0.0')
  t.after(() => busy.close())
  await once(busy, 'listening')
  writeFileSync(join(dir, 'save.json'), old)
  const game = await launch(t, { SAVE:join(dir, 'save.db'), PORT:String(busy.address().port) })
  assert.deepEqual(await game.exit, [1,null])
  assert.match(game.said, /could not start on port \d+ \(EADDRINUSE\)/)
  assert.deepEqual(readdirSync(dir), ['save.json'])
})

test('a save it cannot read stops the start with a plain message', async t => {
  const dir = folder(t), save = join(dir, 'save.db')
  writeFileSync(join(dir, 'save.json'), '{"host":"a')
  const game = await launch(t, { SAVE:save })
  assert.deepEqual(await game.exit, [1,null])
  assert.match(game.said, /save\.json is damaged and could not be read\. It has not been changed/)
  assert.equal(onDisk(save).users.length, 0)
  const wrong = await launch(t, { SAVE:join(dir, 'other.json') })
  assert.deepEqual(await wrong.exit, [1,null])
  assert.match(wrong.said, /other\.json is not a SwarmBrawl database/)
  assert(!existsSync(join(dir, 'other.json')))
})

for (const [signal,result] of [['SIGTERM',[0,null]],['SIGINT',[0,null]],['SIGKILL',[null,'SIGKILL']]]) test('a fight is still there after ' + signal, async t => {
  const env = { SAVE:join(folder(t), 'save.db') }, first = await launch(t, env)
  let {game} = await ask(first, {act:'solo',team:TEAM})
  game = (await ask(first, {act:'pick',...pick(game,0)})).game
  first.child.kill(signal)
  assert.deepEqual(await first.exit, result)
  const second = await launch(t, env)
  assert.deepEqual((await ask(second, {act:'state'})).game, game)
  assert.equal((await ask(second, {act:'pick',...pick(game,0)})).game.round, 2)
})

test('stopping ends open streams straight away', async t => {
  const game = await launch(t, { SAVE:join(folder(t), 'save.db') })
  const stream = (await fetch(game.url + '/events?tab=one')).text(), asked = Date.now()
  game.child.kill('SIGTERM')
  assert.equal(await stream, 'retry: 2000\n\n')
  assert.deepEqual(await game.exit, [0,null])
  assert(Date.now() - asked < 2500, 'waited for the time limit')
})

test('an online game says what it is missing, and has no host once it runs', async t => {
  const env = { SAVE:join(folder(t), 'save.db'), PUBLIC_URL:'https://play.test' }
  const bare = await launch(t, env), half = await launch(t, { ...env, GITHUB_CLIENT_ID:'id' })
  assert.deepEqual([await bare.exit,await half.exit], [[1,null],[1,null]])
  assert.match(bare.said, /needs GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET\./)
  assert.match(half.said, /needs GITHUB_CLIENT_SECRET\./)
  const open = await launch(t, { ...env, GITHUB_CLIENT_ID:'id', GITHUB_CLIENT_SECRET:'secret' })
  assert.deepEqual(await open.exit, [1,null])
  assert.match(open.said, /^PUBLIC_URL is set, so this is an online game\. PLAYERS must say who can log in/)
  const keys = { GITHUB_CLIENT_ID:'id', GITHUB_CLIENT_SECRET:'secret', PLAYERS:'ada' }, wrong = await launch(t, { ...env, ...keys, PUBLIC_URL:'play.test' })
  assert.deepEqual(await wrong.exit, [1,null])
  assert.match(wrong.said, /PUBLIC_URL must be a full address/)
  const game = await launch(t, { ...env, ...keys })
  assert.deepEqual(await ask(game, {act:'state'}), {online:true,signedOut:true,url:'https://play.test',closed:true})
  const {status,headers} = await browser(game.url).visit('/login', { headers:{host:'play.test'} })
  assert.deepEqual([status,headers.location.split('?')[0]], [302,'https://github.com/login/oauth/authorize'])
})

test('the host\'s own work counts, also what was done while the game was closed', async t => {
  const dir = folder(t), claude = join(dir, 'claude'), env = { SAVE:join(dir, 'save.db'), TEST_GAME:'', HOME:dir, CODEX_HOME:join(dir, 'codex'), CLAUDE_CONFIG_DIR:claude, ANTIGRAVITY_HOME:join(dir, 'ag') }
  let sent = 0
  const prompt = () => appendFileSync(join(claude, 'history.jsonl'), JSON.stringify({display:'secret',timestamp:Date.now(),sessionId:'s' + sent++}) + '\n')
  const counted = async (game, n) => {
    let me
    for (let i = 0; i < 100 && me?.progress.tools.claude.prompts !== n; i++) {
      await wait(50)
      me = (await ask(game, {act:'state'})).me
    }
    assert.deepEqual([me.progress.tools.claude.prompts,Object.keys(me.earned)], [n,['claude-first']])
  }
  mkdirSync(claude)
  prompt()
  const first = await launch(t, env)
  prompt()
  await counted(first, 1)
  first.child.kill('SIGTERM')
  await first.exit
  prompt()
  await counted(await launch(t, env), 2)
})
