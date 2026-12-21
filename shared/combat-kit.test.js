import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { agents } from './agents.js'
import {
  TYPE_CHART,
  typeMatchup,
  getMatchupHints,
  resolveTurn,
  chooseCpuMove,
  pickSoloOpponent,
  antigravityPromptFiles,
  parseAntigravityPrompt
} from './combat-kit.js'

const makeGame = (a0, a1, overrides = {}) => ({
  round: 0,
  winner: null,
  p: [
    { a: a0, hp: 100, cd: [0, 0, 0], move: null },
    { a: a1, hp: 100, cd: [0, 0, 0], move: null }
  ],
  ...overrides
})

const noCrit = () => 0.99
const alwaysCrit = () => 0.01

test('TYPE_CHART covers all 8 agent types with balanced antisymmetric matchups', () => {
  const agentTypes = agents.map(a => a.type)
  assert.equal(agentTypes.length, 8)
  assert.deepEqual(Object.keys(TYPE_CHART).sort(), [...agentTypes].sort())

  for (const t of agentTypes) {
    // Mirror is always normal
    assert.deepEqual(typeMatchup(t, t), { mult: 1, label: 'normal' })

    const hints = getMatchupHints(t)
    assert.equal(hints.strong.length, 2, `${t} should have 2 strengths`)
    assert.equal(hints.weak.length, 2, `${t} should have 2 weaknesses`)

    for (const target of hints.strong) {
      assert.notEqual(target, t)
      assert.deepEqual(typeMatchup(t, target), { mult: 1.2, label: 'super' })
      assert.deepEqual(typeMatchup(target, t), { mult: 0.85, label: 'resist' })
    }
    for (const threat of hints.weak) {
      assert.deepEqual(typeMatchup(threat, t), { mult: 1.2, label: 'super' })
      assert.deepEqual(typeMatchup(t, threat), { mult: 0.85, label: 'resist' })
    }
  }

  // Key iconic matchup reinforcing server.test.js (Sprig Leaf vs Torrent Water)
  assert.deepEqual(typeMatchup('Leaf', 'Water'), { mult: 1.2, label: 'super' })
  assert.deepEqual(typeMatchup('Water', 'Leaf'), { mult: 0.85, label: 'resist' })

  // Unknown types fall back gracefully
  assert.deepEqual(typeMatchup('Cosmic', 'Fire'), { mult: 1, label: 'normal' })
  assert.deepEqual(getMatchupHints('Cosmic'), { strong: [], weak: [] })
})

test('resolveTurn handles normal, super-effective, resist, and deterministic crit hits', () => {
  // Neutral matchup: Fire (Kindle, hit 21) vs Volt (Voltik, hit 24)
  const neutral = makeGame(0, 3)
  neutral.p[0].move = 0
  neutral.p[1].move = 0
  const r1 = resolveTurn(neutral, agents, { rng: noCrit })
  assert.equal(neutral.round, 1)
  assert.equal(r1.round, 1)
  assert.equal(r1.events[0].dmg, 21)
  assert.equal(r1.events[0].eff, 'normal')
  assert.equal(r1.events[0].crit, false)
  assert.equal(r1.events[0].blocked, 0)
  assert.equal(r1.events[0].counter, false)
  assert.equal(r1.events[1].dmg, 24)
  assert.equal(neutral.p[0].hp, 76)
  assert.equal(neutral.p[1].hp, 79)
  assert.equal(neutral.p[0].move, null)
  assert.equal(neutral.p[1].move, null)
  assert.equal(neutral.p[0].last, 0)
  assert.equal(neutral.p[1].last, 0)

  // Super / Resist matchup: Fire (Kindle, hit 21) vs Leaf (Sprig, hit 18)
  const elem = makeGame(0, 2)
  elem.p[0].move = 0
  elem.p[1].move = 0
  const r2 = resolveTurn(elem, agents, { rng: noCrit })
  assert.equal(r2.events[0].eff, 'super')
  assert.equal(r2.events[0].dmg, Math.round(21 * 1.2)) // 25
  assert.equal(r2.events[1].eff, 'resist')
  assert.equal(r2.events[1].dmg, Math.round(18 * 0.85)) // 15

  // Deterministic crit (1.25x) on attack moves, never on Guard
  const critGame = makeGame(0, 3)
  critGame.p[0].move = 1 // Kindle Ember Rush (36) -> round(36 * 1.25) = 45
  critGame.p[1].move = 0 // Voltik Arc Fang (24) -> round(24 * 1.25) = 30
  const r3 = resolveTurn(critGame, agents, { rng: alwaysCrit })
  assert.equal(r3.events[0].crit, true)
  assert.equal(r3.events[0].dmg, 45)
  assert.equal(r3.events[1].crit, true)
  assert.equal(r3.events[1].dmg, 30)
})

test('resolveTurn applies Guard mitigation and +6 Guard Counter vs Heavy Power', () => {
  // Side 0 uses Power (Kindle 36, neutral vs Voltik), Side 1 uses Guard (Voltik d=5)
  const g = makeGame(0, 3)
  g.p[0].move = 1
  g.p[1].move = 2
  const res = resolveTurn(g, agents, { rng: alwaysCrit })
  // Power crits: round(36 * 1.25) = 45, blocked 26 => 19 dmg
  assert.equal(res.events[0].crit, true)
  assert.equal(res.events[0].blocked, 26)
  assert.equal(res.events[0].dmg, 19)
  assert.equal(res.events[0].counter, false)
  // Guard never crits, gets +6 counter bonus vs move 1 => 5 + 6 = 11 dmg
  assert.equal(res.events[1].crit, false)
  assert.equal(res.events[1].counter, true)
  assert.equal(res.events[1].eff, 'normal')
  assert.equal(res.events[1].dmg, 11)
  assert.equal(g.p[0].hp, 89)
  assert.equal(g.p[1].hp, 81)

  // Guard vs Quick Hit (move 0): blocks fully, NO counter bonus
  const g2 = makeGame(0, 3)
  g2.p[0].move = 0 // 21 dmg
  g2.p[1].move = 2 // d=5
  const res2 = resolveTurn(g2, agents, { rng: noCrit })
  assert.equal(res2.events[0].blocked, 21)
  assert.equal(res2.events[0].dmg, 0)
  assert.equal(res2.events[1].counter, false)
  assert.equal(res2.events[1].dmg, 5)

  // Double Guard: both deal 0, no counter
  const g3 = makeGame(0, 1)
  g3.p[0].move = 2
  g3.p[1].move = 2
  const res3 = resolveTurn(g3, agents, { rng: noCrit })
  assert.equal(res3.events[0].dmg, 0)
  assert.equal(res3.events[1].dmg, 0)
  assert.equal(res3.events[0].counter, false)
  assert.equal(res3.events[1].counter, false)
})

test('resolveTurn preserves exact cooldowns, KO/round-20 winners, and caps log at 8 rounds', () => {
  const g = makeGame(0, 3)
  // Turn 1: p0 uses Power (1), p1 uses Guard (2)
  g.p[0].move = 1
  g.p[1].move = 2
  resolveTurn(g, agents, { rng: noCrit })
  assert.deepEqual(g.p[0].cd, [0, 2, 0])
  assert.deepEqual(g.p[1].cd, [0, 0, 2])

  // Turn 2: both use Quick Hit (0) -> cooldowns tick down by 1
  g.p[0].move = 0
  g.p[1].move = 0
  resolveTurn(g, agents, { rng: noCrit })
  assert.deepEqual(g.p[0].cd, [0, 1, 0])
  assert.deepEqual(g.p[1].cd, [0, 0, 1])

  // Turn 3: both use Quick Hit (0) -> cooldowns reach 0
  g.p[0].move = 0
  g.p[1].move = 0
  resolveTurn(g, agents, { rng: noCrit })
  assert.deepEqual(g.p[0].cd, [0, 0, 0])
  assert.deepEqual(g.p[1].cd, [0, 0, 0])

  // Log capped at last 8 rounds
  const longGame = makeGame(0, 1)
  for (let r = 0; r < 12; r++) {
    longGame.p[0].hp = 100
    longGame.p[1].hp = 100
    longGame.p[0].move = 0
    longGame.p[1].move = 0
    resolveTurn(longGame, agents, { rng: noCrit })
  }
  assert.equal(longGame.log.length, 8)
  assert.match(longGame.log[0], /^R5:/)
  assert.match(longGame.log[7], /^R12:/)
  assert.equal(longGame.lastRound.round, 12)
  assert.equal(longGame.lastRound.events.length, 2)

  // KO winner
  const ko = makeGame(0, 3)
  ko.p[1].hp = 15
  ko.p[0].move = 0
  ko.p[1].move = 0
  resolveTurn(ko, agents, { rng: noCrit })
  assert.equal(ko.p[1].hp, 0)
  assert.equal(ko.winner, 0)

  // Double KO -> draw (2)
  const dbl = makeGame(0, 3)
  dbl.p[0].hp = 10
  dbl.p[1].hp = 10
  dbl.p[0].move = 0
  dbl.p[1].move = 0
  resolveTurn(dbl, agents, { rng: noCrit })
  assert.equal(dbl.winner, 2)

  // Round 20 limit -> higher HP wins
  const cap = makeGame(0, 1, { round: 19 })
  cap.p[0].hp = 60
  cap.p[1].hp = 90
  cap.p[0].move = 2
  cap.p[1].move = 2
  resolveTurn(cap, agents, { rng: noCrit })
  assert.equal(cap.round, 20)
  assert.equal(cap.winner, 1)
})

test('resolveTurn stays 100% compatible with server.test.js Torrent vs Sprig duel', () => {
  // Even under adversarial RNG (Torrent always crits, Sprig never crits), Sprig wins.
  const g = makeGame(1, 2) // Torrent (Water) vs Sprig (Leaf)
  let step = 0
  const hostileRng = () => (step++ % 2 === 0 ? 0.01 : 0.99)
  while (g.winner == null) {
    assert(g.round < 20)
    g.p[0].move = 0
    g.p[1].move = g.p[1].cd[1] ? 0 : 1
    resolveTurn(g, agents, { rng: hostileRng })
  }
  assert.equal(g.winner, 1)
})

test('chooseCpuMove takes guaranteed lethal and never returns an unavailable move', () => {
  // Guaranteed lethal with Quick Hit when foe's Guard is on cooldown
  for (const difficulty of ['rival', 'boss']) {
    const bot = { a: 0, hp: 60, cd: [0, 0, 0] } // Kindle hit 21 vs Voltik (neutral)
    const foe = { a: 3, hp: 18, cd: [0, 0, 2] } // Guard on CD
    assert.equal(chooseCpuMove(bot, foe, agents, { difficulty, rng: () => 0.5 }), 0)

    // Guaranteed lethal with Power when Quick Hit isn't enough and Guard is on CD
    const foeMid = { a: 3, hp: 30, cd: [0, 0, 2] }
    assert.equal(chooseCpuMove(bot, foeMid, agents, { difficulty, rng: () => 0.5 }), 1)
  }

  // Rival strategically guards when foe Power is ready and foe didn't just guard
  const botRival = { a: 1, hp: 40, cd: [0, 0, 0] }
  const foeThreat = { a: 2, hp: 80, cd: [0, 0, 0], last: 0 }
  assert.equal(chooseCpuMove(botRival, foeThreat, agents, { difficulty: 'rival', rng: () => 0.1 }), 2)

  // Rival punishes foe's Guard cooldown with Power
  const foeNoGuard = { a: 2, hp: 80, cd: [0, 2, 2], last: 2 }
  assert.equal(chooseCpuMove(botRival, foeNoGuard, agents, { difficulty: 'rival', rng: () => 0.1 }), 1)

  // Boss guards to survive lethal Power from foe
  const botLow = { a: 1, hp: 35, cd: [0, 2, 0] }
  const foeLethal = { a: 2, hp: 90, cd: [0, 0, 0], last: 0 } // Sprig Power vs Torrent = 41 >= 35
  assert.equal(chooseCpuMove(botLow, foeLethal, agents, { difficulty: 'boss', rng: () => 0.5 }), 2)

  // Fuzz cooldown legality across all 3 difficulties and all cooldown combinations
  const cds = [
    [0, 0, 0],
    [0, 2, 0],
    [0, 1, 0],
    [0, 0, 2],
    [0, 0, 1],
    [0, 2, 1],
    [0, 1, 2]
  ]
  let seed = 1337
  const lcg = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 0x100000000)
  for (const difficulty of ['spar', 'rival', 'boss']) {
    for (const botCd of cds) {
      for (const foeCd of cds) {
        const bot = { a: Math.floor(lcg() * 8), hp: 20 + Math.floor(lcg() * 80), cd: botCd, last: 0 }
        const foe = { a: Math.floor(lcg() * 8), hp: 20 + Math.floor(lcg() * 80), cd: foeCd, last: 0 }
        const move = chooseCpuMove(bot, foe, agents, { difficulty, rng: lcg })
        assert.ok([0, 1, 2].includes(move), `move ${move} out of range`)
        assert.equal(bot.cd[move], 0, `${difficulty} chose move ${move} on cd ${JSON.stringify(botCd)}`)
      }
    }
  }
})

test('pickSoloOpponent supports explicit selection and full ladder progression without mirroring', () => {
  // Explicit CPU selection (including mirror)
  assert.equal(pickSoloOpponent(0, { requestedCpu: 5 }), 5)
  assert.equal(pickSoloOpponent(2, { requestedCpu: 2 }), 2)

  // Invalid requestedCpu falls back to ladder
  assert.equal(pickSoloOpponent(0, { requestedCpu: -1, streak: 0 }), 1)
  assert.equal(pickSoloOpponent(0, { requestedCpu: 99, streak: 0 }), 1)

  // Streak 0 matches classic starter rivalry
  assert.equal(pickSoloOpponent(0, { streak: 0 }), 1)
  assert.equal(pickSoloOpponent(1, { streak: 0 }), 0)

  // Full 7-step ladder visits every non-player fighter once and never mirrors
  for (let player = 0; player < 8; player++) {
    const seen = new Set()
    for (let streak = 0; streak < 7; streak++) {
      const cpu = pickSoloOpponent(player, { streak })
      assert.notEqual(cpu, player)
      assert.ok(cpu >= 0 && cpu < 8)
      seen.add(cpu)
    }
    assert.equal(seen.size, 7)

    // Endless mode (streak >= 7) never mirrors
    for (const roll of [0, 0.25, 0.5, 0.75, 0.999]) {
      const cpu = pickSoloOpponent(player, { streak: 10, rng: () => roll })
      assert.notEqual(cpu, player)
      assert.ok(cpu >= 0 && cpu < 8)
    }
  }
})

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
