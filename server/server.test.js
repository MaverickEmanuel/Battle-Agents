import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { folder, launch, onDisk } from './testkit.js'

const A = 'a'.repeat(32)
const old = JSON.stringify({version:2,host:A,users:{[A]:{name:'Maker',score:420,wins:31,tracker:'1'.repeat(32)}}})
const ask = (game, body) => fetch(game.url + '/api', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(body) }).then(r => r.json())

test('the first start picks up save.json, and the player on this computer is its host', async t => {
  const dir = folder(t), save = join(dir, 'save.db')
  writeFileSync(join(dir, 'save.json'), old)
  const game = await launch(t, { SAVE:save })
  assert.equal(await (await fetch(game.url + '/health')).text(), 'battle-agents-v2')
  const {me,local} = await ask(game, {act:'state'})
  assert.deepEqual([me.name,me.score,local], ['Maker',420,true])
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
  assert.match(wrong.said, /other\.json is not a Battle Agents database/)
  assert(!existsSync(join(dir, 'other.json')))
})
