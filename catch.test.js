import test from 'node:test'
import assert from 'node:assert/strict'
import { agents } from './agents.js'
import {
  STARTERS,
  RARITIES,
  formatRate,
  ensureUnlocked,
  hasAgent,
  wildPool,
  rollPromptCatch,
  recordPrompts
} from './catch.js'

test('rarity table has strictly lower catch rates for rarer, stronger agents', () => {
  assert.equal(RARITIES.length, agents.length)
  assert.deepEqual(STARTERS, [0, 1])

  // Wild agents (2..7) have strictly decreasing catch rates
  for (let i = 2; i < RARITIES.length - 1; i++) {
    assert.ok(
      RARITIES[i].rate > RARITIES[i + 1].rate,
      `${agents[i].name} (${RARITIES[i].rate}) should be more common than ${agents[i + 1].name} (${RARITIES[i + 1].rate})`
    )
  }

  // Total initial wild catch rate is a low 15%
  const { entries, totalRate } = wildPool(STARTERS)
  assert.equal(entries.length, 6)
  assert.equal(totalRate, 0.15)
  assert.equal(formatRate(0.06), '6%')
  assert.equal(formatRate(0.008), '0.8%')
  assert.equal(formatRate(0.004), '0.4%')

  // Stronger rare/epic/mythic tiers beat starters in total move power
  const movePower = a => a.moves.reduce((sum, m) => sum + m.d, 0)
  const starterAvg = (movePower(agents[0]) + movePower(agents[1])) / 2
  for (const idx of [4, 5, 6, 7]) {
    assert.ok(movePower(agents[idx]) > starterAvg, `${agents[idx].name} should be stronger than starters`)
  }
  assert.ok(movePower(agents[7]) >= movePower(agents[6]), 'Mythic Bloom should be top tier')
})

test('rollPromptCatch respects exact drop odds, misses on high rolls, and skips owned agents', () => {
  // High roll misses
  assert.equal(rollPromptCatch([0, 1], () => 0.5), null)
  assert.equal(rollPromptCatch([0, 1], () => 0.15), null)

  // Exact bucket boundaries for initial pool:
  // [0, 0.06) -> 2 Sprig, [0.06, 0.10) -> 3 Voltik, [0.10, 0.122) -> 4 Wisp,
  // [0.122, 0.138) -> 5 Crag, [0.138, 0.146) -> 6 Frostwing, [0.146, 0.150) -> 7 Bloom
  assert.equal(rollPromptCatch([0, 1], () => 0.01), 2)
  assert.equal(rollPromptCatch([0, 1], () => 0.07), 3)
  assert.equal(rollPromptCatch([0, 1], () => 0.11), 4)
  assert.equal(rollPromptCatch([0, 1], () => 0.13), 5)
  assert.equal(rollPromptCatch([0, 1], () => 0.14), 6)
  assert.equal(rollPromptCatch([0, 1], () => 0.149), 7)

  // Once Sprig (2) is owned, 0.01 catches Voltik (3) instead of wasting a duplicate roll
  assert.equal(rollPromptCatch([0, 1, 2], () => 0.01), 3)

  // Once all 8 are owned, no further catches occur
  assert.equal(rollPromptCatch([0, 1, 2, 3, 4, 5, 6, 7], () => 0.0), null)
})

test('recordPrompts rolls once per prompt, records catch history, and migrates legacy profiles', () => {
  const legacyUser = { name: 'Legacy', count: 50 }
  ensureUnlocked(legacyUser)
  assert.deepEqual(legacyUser.unlocked, [0, 1])
  assert.equal(hasAgent(legacyUser, 0), true)
  assert.equal(hasAgent(legacyUser, 7), false)

  // Sequence: miss, catch Mythic Bloom (0.149), miss, catch Sprig (0.01)
  const rolls = [0.8, 0.149, 0.4, 0.01]
  let idx = 0
  const caught = recordPrompts(legacyUser, 4, { rng: () => rolls[idx++], now: () => 12345 })
  assert.equal(legacyUser.count, 54)
  assert.deepEqual(legacyUser.unlocked, [0, 1, 2, 7])
  assert.equal(caught.length, 2)
  assert.deepEqual(caught[0], { agent: 7, rarity: 'Mythic', prompt: 52, at: 12345 })
  assert.deepEqual(caught[1], { agent: 2, rarity: 'Common', prompt: 54, at: 12345 })
  assert.equal(legacyUser.recentCatches[0].agent, 2)
  assert.equal(legacyUser.recentCatches[1].agent, 7)
})
