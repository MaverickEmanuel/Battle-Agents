import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { antigravityPromptFiles, parseAntigravityPrompt } from './antigravity.js'

test('antigravityPromptFiles and parseAntigravityPrompt safely detect only new user prompts', t => {
  const root = mkdtempSync(join(tmpdir(), 'ag-prompts-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))

  const convA = join(root, 'conv-a', '.system_generated', 'logs')
  const convB = join(root, 'conv-b', '.system_generated', 'logs')
  const chunks = join(convA, 'chunks')
  mkdirSync(chunks, { recursive: true })
  mkdirSync(convB, { recursive: true })
  mkdirSync(join(root, 'conv-empty'), { recursive: true })

  const transcriptA = join(convA, 'transcript.jsonl')
  const fullA = join(convA, 'transcript_full.jsonl')
  const chunkA = join(chunks, '0.jsonl')
  const transcriptB = join(convB, 'transcript.jsonl')
  writeFileSync(transcriptA, '')
  writeFileSync(fullA, '')
  writeFileSync(chunkA, '')
  writeFileSync(transcriptB, '')

  assert.deepEqual(antigravityPromptFiles(root), [transcriptA, transcriptB])
  assert.deepEqual(antigravityPromptFiles(join(root, 'does-not-exist')), [])

  const startTs = Date.parse('2026-12-17T19:00:00Z')

  // Valid Antigravity user prompt
  const valid = parseAntigravityPrompt({
    step_index: 3,
    source: 'USER',
    type: 'USER_INPUT',
    status: 'DONE',
    created_at: '2026-12-17T19:05:00Z',
    content: 'Build the battle arena!'
  }, startTs)
  assert.ok(valid)
  assert.equal(valid.text, 'Build the battle arena!')
  assert.equal(valid.ts, Date.parse('2026-12-17T19:05:00Z'))
  assert.equal(valid.key, `ag:step:3:${valid.ts}`)

  // Structured array content works too
  const parts = parseAntigravityPrompt({
    id: 'msg-42',
    source: 'USER',
    created_at: startTs + 1000,
    content: [{ type: 'text', text: 'Ship it' }]
  }, startTs)
  assert.deepEqual(parts, { key: 'ag:msg-42', ts: startTs + 1000, text: 'Ship it' })

  // Rejected rows: old timestamp, SYSTEM, MODEL, slash command, XML system wrapper, empty
  assert.equal(parseAntigravityPrompt({
    step_index: 1,
    source: 'USER',
    type: 'USER_INPUT',
    created_at: '2026-12-17T18:59:59Z',
    content: 'too old'
  }, startTs), null)

  assert.equal(parseAntigravityPrompt({
    step_index: 0,
    source: 'SYSTEM',
    type: 'SYSTEM_MESSAGE',
    created_at: '2026-12-17T19:05:00Z',
    content: 'system prompt'
  }, startTs), null)

  assert.equal(parseAntigravityPrompt({
    step_index: 2,
    source: 'MODEL',
    type: 'PLANNER_RESPONSE',
    created_at: '2026-12-17T19:05:00Z',
    content: 'model output'
  }, startTs), null)

  assert.equal(parseAntigravityPrompt({
    step_index: 4,
    source: 'USER',
    type: 'USER_INPUT',
    created_at: '2026-12-17T19:05:00Z',
    content: '/help'
  }, startTs), null)

  assert.equal(parseAntigravityPrompt({
    step_index: 5,
    source: 'USER',
    type: 'USER_INPUT',
    created_at: '2026-12-17T19:05:00Z',
    content: '<SYSTEM_MESSAGE>hello</SYSTEM_MESSAGE>'
  }, startTs), null)

  assert.equal(parseAntigravityPrompt({
    step_index: 6,
    source: 'USER',
    type: 'USER_INPUT',
    created_at: '2026-12-17T19:05:00Z',
    content: '   '
  }, startTs), null)

  assert.equal(parseAntigravityPrompt(null, startTs), null)
})
