import test from 'node:test'
import assert from 'node:assert/strict'
import { appendFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { watchPrompts } from './tracker.js'

test('counts only new local human events across both formats and stops cleanly', async t => {
  const root = mkdtempSync(join(tmpdir(), 'swarm-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const claude = join(root, 'history.jsonl')
  const codex = join(root, 'sessions')
  mkdirSync(codex)
  const session = join(codex, 'a.jsonl')
  const child = join(codex, 'child.jsonl')
  const legacy = join(codex, 'b.jsonl')
  const line = obj => JSON.stringify(obj) + '\n'
  const message = line({ type:'event_msg', payload:{ type:'user_message', message:'hello' } })
  const desktop = line({ type:'event_msg', payload:{ type:'item_completed',
    item:{ type:'UserMessage', id:'id', content:[{ type:'text', text:'hello' }] } } })
  appendFileSync(claude, line({ timestamp:Date.now(), display:'old' }))
  appendFileSync(session, message)
  appendFileSync(child, line({ type:'session_meta', payload:{ source:{ subagent:{} } } }))
  const calls = []
  const stop = watchPrompts(n => calls.push(n), { claude, codex, interval:5 })
  t.after(stop)
  appendFileSync(child, message)
  appendFileSync(session, desktop + desktop + message)
  appendFileSync(legacy, message.trimEnd())
  const input = line({ timestamp:Date.now(), display:'hi' })
  appendFileSync(claude, input + input + line({ timestamp:Date.now()+1, display:'/help' }))
  await wait(40)
  assert.deepEqual(calls, [2])
  appendFileSync(legacy, '\n')
  await wait(40)
  stop()
  appendFileSync(legacy, message)
  await wait(30)
  assert.deepEqual(calls, [2, 1])
})
