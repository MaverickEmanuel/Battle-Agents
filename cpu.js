import { agents as defaultAgents } from './agents.js'
import { TYPE_CHART, typeMatchup, getMatchupHints } from './matchups.js'

export { TYPE_CHART, typeMatchup, getMatchupHints }

const GUARD_BLOCK = 26
const GUARD_COUNTER_BONUS = 6
const CRIT_CHANCE = 0.1
const CRIT_MULT = 1.25
const MAX_ROUNDS = 20
const MAX_LOG = 8

function estimateDamage(atkAgent, defAgent, atkMove, defMove) {
  const base = atkAgent.moves[atkMove].d
  const foeGuarded = defMove === 2
  let raw
  if (atkMove === 2) {
    raw = base + (defMove === 1 ? GUARD_COUNTER_BONUS : 0)
  } else {
    const { mult } = typeMatchup(atkAgent.type, defAgent.type)
    raw = Math.round(base * mult)
  }
  return Math.max(0, raw - (foeGuarded ? GUARD_BLOCK : 0))
}

function formatEventLog(agentName, ev) {
  const tags = []
  if (ev.counter) tags.push('COUNTER')
  if (ev.crit) tags.push('CRIT')
  if (ev.eff === 'super') tags.push('SUPER')
  if (ev.eff === 'resist') tags.push('RESIST')
  const dmgText = ev.dmg > 0 ? `${ev.dmg} dmg` : ev.blocked ? 'BLOCKED' : '0 dmg'
  return `${agentName} ${ev.moveName} ${dmgText}${tags.length ? ` (${tags.join(' ')})` : ''}`
}

export function resolveTurn(game, agents = defaultAgents, { rng = Math.random } = {}) {
  const events = game.p.map((p, i) => {
    const foe = game.p[1 - i]
    const atkAgent = agents[p.a]
    const defAgent = agents[foe.a]
    const move = p.move
    const spec = atkAgent.moves[move]
    const isGuard = move === 2
    const foeGuarded = foe.move === 2
    const matchup = isGuard ? { mult: 1, label: 'normal' } : typeMatchup(atkAgent.type, defAgent.type)
    const crit = !isGuard && rng() < CRIT_CHANCE
    const counter = isGuard && foe.move === 1
    const raw = isGuard
      ? spec.d + (counter ? GUARD_COUNTER_BONUS : 0)
      : Math.round(spec.d * matchup.mult * (crit ? CRIT_MULT : 1))
    const blocked = foeGuarded ? Math.min(raw, GUARD_BLOCK) : 0
    const dmg = Math.max(0, raw - blocked)
    return {
      side: i,
      move,
      moveName: spec.name,
      type: atkAgent.type,
      dmg,
      blocked,
      eff: matchup.label,
      crit,
      counter
    }
  })

  game.round++
  game.p.forEach((p, i) => {
    p.hp = Math.max(0, p.hp - events[1 - i].dmg)
    p.last = p.move
    p.cd = [0, 1, 2].map(j => (j && j === p.move ? 2 : Math.max(0, p.cd[j] - 1)))
    p.move = null
  })

  const [a, b] = game.p
  if (!a.hp || !b.hp || game.round >= MAX_ROUNDS) {
    game.winner = a.hp === b.hp ? 2 : +(b.hp > a.hp)
  }

  game.lastRound = { round: game.round, events }
  const summary = `R${game.round}: ${events.map((ev, i) => formatEventLog(agents[game.p[i].a].name, ev)).join(' · ')}`
  const log = Array.isArray(game.log) ? game.log : []
  log.push(summary)
  game.log = log.length > MAX_LOG ? log.slice(-MAX_LOG) : log
  return game.lastRound
}

function pickWeighted(entries, rng) {
  const total = entries.reduce((sum, [, w]) => sum + w, 0)
  if (total <= 0) return entries[0][0]
  let roll = rng() * total
  for (const [choice, weight] of entries) {
    roll -= weight
    if (roll < 0) return choice
  }
  return entries[entries.length - 1][0]
}

function findGuaranteedLethal(botAgent, foeAgent, avail, foeAvail, botHp, foeHp) {
  const lethals = avail.filter(m => foeAvail.every(fm => estimateDamage(botAgent, foeAgent, m, fm) >= foeHp))
  if (!lethals.length) return null
  // Prefer a lethal that also keeps the bot alive against all foe replies, then lowest cooldown.
  const safeLethal = lethals.find(m => foeAvail.every(fm => estimateDamage(foeAgent, botAgent, fm, m) < botHp))
  return safeLethal ?? lethals[0]
}

export function chooseCpuMove(bot, foe, agents = defaultAgents, { difficulty = 'rival', rng = Math.random } = {}) {
  const avail = [0, 1, 2].filter(m => !bot.cd[m])
  if (avail.length === 1) return avail[0]

  const botAgent = agents[bot.a]
  const foeAgent = agents[foe.a]
  const foeAvail = [0, 1, 2].filter(m => !foe.cd[m])

  if (difficulty === 'spar') {
    const weights = { 0: 0.48, 1: 0.28, 2: 0.24 }
    return pickWeighted(avail.map(m => [m, weights[m]]), rng)
  }

  // Both 'rival' and 'boss' always seize a guaranteed lethal.
  const lethal = findGuaranteedLethal(botAgent, foeAgent, avail, foeAvail, bot.hp, foe.hp)
  if (lethal !== null) return lethal

  if (difficulty === 'boss') {
    // Model opponent move probabilities from cooldowns, HP pressure, and last move patterns.
    const foeWeights = new Map(foeAvail.map(fm => [fm, fm === 1 ? 1.4 : fm === 0 ? 1.1 : 0.7]))
    for (const fm of foeAvail) {
      const dmgToBot = estimateDamage(foeAgent, botAgent, fm, 0)
      if (dmgToBot >= bot.hp) foeWeights.set(fm, foeWeights.get(fm) * 2.4)
    }
    if (!foe.cd[1] && bot.cd[2] > 0) {
      foeWeights.set(1, (foeWeights.get(1) || 0) * 2.2)
    }
    if (foe.last === 0 && !foe.cd[1]) {
      foeWeights.set(1, (foeWeights.get(1) || 0) * 1.35)
    }
    if (foe.last === 1 && !bot.cd[1] && foeWeights.has(2)) {
      foeWeights.set(2, foeWeights.get(2) * 1.8)
    }
    if (foe.last === 2 && foeWeights.has(1)) {
      foeWeights.set(1, foeWeights.get(1) * 1.5)
    }
    const weightSum = [...foeWeights.values()].reduce((s, w) => s + w, 0) || 1

    const scored = avail.map(m => {
      let ev = 0
      for (const fm of foeAvail) {
        const prob = foeWeights.get(fm) / weightSum
        const myDmg = estimateDamage(botAgent, foeAgent, m, fm)
        const foeDmg = estimateDamage(foeAgent, botAgent, fm, m)
        const nextFoeHp = Math.max(0, foe.hp - myDmg)
        const nextBotHp = Math.max(0, bot.hp - foeDmg)
        let utility = myDmg - foeDmg
        if (nextFoeHp === 0 && nextBotHp > 0) utility += 65
        else if (nextBotHp === 0 && nextFoeHp > 0) utility -= 75
        else if (nextBotHp === 0 && nextFoeHp === 0) utility += bot.hp < foe.hp ? 8 : -10
        if (m === 1 || m === 2) utility -= 1.5
        ev += prob * utility
      }
      return { m, ev }
    }).sort((a, b) => b.ev - a.ev)

    const best = scored[0]
    const close = scored.filter(s => best.ev - s.ev <= 2)
    return close.length > 1 ? close[Math.floor(rng() * close.length)].m : best.m
  }

  // 'rival': tactical heuristic bot
  const foePowerReady = !foe.cd[1]
  const foeGuardDown = foe.cd[2] > 0
  const foePowerThreat = foePowerReady ? estimateDamage(foeAgent, botAgent, 1, 0) : 0

  // Guard against an active Heavy Power threat when foe hasn't just guarded.
  if (avail.includes(2) && foePowerReady && foe.last !== 2) {
    const guardChance = foePowerThreat >= bot.hp ? 0.8 : 0.62
    if (rng() < guardChance) return 2
  }

  // Punish with Power while opponent's Guard is on cooldown.
  if (avail.includes(1) && foeGuardDown) {
    if (rng() < 0.85) return 1
  }

  // Balanced tactical fallback
  const weights = avail.map(m => {
    if (m === 1) return [1, foeGuardDown ? 0.65 : 0.44]
    if (m === 2) return [2, foePowerReady ? 0.24 : 0.08]
    return [0, 0.36]
  })
  return pickWeighted(weights, rng)
}

export function pickSoloOpponent(playerAgentIdx, { requestedCpu, streak = 0, total = 8, rng = Math.random } = {}) {
  const count = Math.max(2, Math.floor(total))
  if (Number.isInteger(requestedCpu) && requestedCpu >= 0 && requestedCpu < count) {
    return requestedCpu
  }
  const playerIdx = Number.isInteger(playerAgentIdx) ? playerAgentIdx : 0
  const ladder = Array.from({ length: count }, (_, idx) => idx).filter(idx => idx !== playerIdx)
  const s = Number.isFinite(streak) && streak > 0 ? Math.floor(streak) : 0
  if (s < ladder.length) return ladder[s]
  const idx = Math.min(ladder.length - 1, Math.max(0, Math.floor(rng() * ladder.length)))
  return ladder[idx]
}

