import test from 'node:test'
import assert from 'node:assert/strict'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { computer, line } from '../../testkit.js'
import antigravity from './antigravity.js'
import { harnesses } from './index.js'

test('the game and the plugin know the same tools', async () => {
  const { TOOLS } = await import('../../../shared/harnesses.js')
  assert.deepEqual(harnesses.map(h => h.id).sort(), [...TOOLS].sort())
})

test('finds one transcript per Antigravity conversation, in the command line tool and the desktop apps', t => {
  const pc = computer(t)
  for (const name of ['a', 'b']) pc.log(pc.paths.ag(name), line({}))
  pc.log(join(pc.paths.ag('a'), '..', 'transcript_full.jsonl'), line({}))
  assert.deepEqual(antigravity.logs(pc.env), ['a', 'b'].map(log => ({ path: pc.paths.ag(log), log })))
  assert.deepEqual(antigravity.logs({ ANTIGRAVITY_HOME: join(homedir(), 'nothing-here') }), [])
})

test('tells what a person typed in Antigravity from everything around it', () => {
  const at = '2026-12-17T19:05:00Z', row = extra => ({ step_index: 3, source: 'USER_EXPLICIT', type: 'USER_INPUT', status: 'DONE', created_at: at, content: 'Build the arena', ...extra })
  const wrapped = words => `<USER_REQUEST>\n${words}\n</USER_REQUEST>\n<ADDITIONAL_METADATA>\nThe current local time is noon.\n</ADDITIONAL_METADATA>`
  const read = extra => antigravity.read(row(extra), {}, 'one')
  assert.deepEqual(read(), { at, id: 'one:3:' + at, prompt: true })
  for (const yes of [{ source: 'USER' }, { content: [{ type: 'text', text: 'Ship it' }] }, { content: wrapped('Fix the login page') }, { source: undefined, type: undefined, role: 'user' }]) {
    assert.equal(read(yes)?.prompt, true, JSON.stringify(yes))
  }
  for (const no of [{ source: 'MODEL' }, { source: 'SYSTEM', type: 'SYSTEM_MESSAGE' }, { type: 'TOOL_RESULT' }, { content: '/help' }, { content: wrapped('/help') }, { content: wrapped('  ') },
    { content: '   ' }, { content: '<SYSTEM_MESSAGE>hello</SYSTEM_MESSAGE>' }, { source: undefined, type: undefined }]) {
    assert.equal(read(no), null, JSON.stringify(no))
  }
})
