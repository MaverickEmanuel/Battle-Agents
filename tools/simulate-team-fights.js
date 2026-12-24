// Simulates 3v3 matches: how long they last, and whether one habit wins too often.
// node tools/simulate-team-fights.js [--matches=300] [--levels=2,1] [--hp=50 --powerFill=3 ...any number in RULES, shared/fight.js]
// levels: of all three agents on each side. With --levels=2,1 the first line of the last table is what one level more is worth.
import {isMainThread, parentPort, Worker, workerData} from 'node:worker_threads'
import os from 'node:os'
import {newFight, options, resolve, RULES} from '../shared/fight.js'
import {chooseCpu} from '../shared/cpu.js'

const any = list => list[Math.floor(Math.random() * list.length)] ?? null
// A habit always picks from the same moves, using whichever ready agent has the most room.
const habit = moves => g => {
  const move = any(moves)
  return options(g.p[0]).filter(o => o.move === move)
    .sort((a, b) => g.p[0].team[a.agent].context - g.p[0].team[b.agent].context)[0] ?? null
}
const styles = {
  'Boss': (g, seen, rules) => chooseCpu(g, 0, seen, {rules, level: 'boss'}),
  'Rival': (g, seen, rules) => chooseCpu(g, 0, seen, {rules, level: 'rival'}),
  'Spar': (g, seen, rules) => chooseCpu(g, 0, seen, {rules, level: 'spar'}),
  'random': g => any(options(g.p[0])),
  'always quick': habit([0]),
  'always power': habit([1]),
  'always shield': habit([2]),
  'quick or power': habit([0, 1]),
  'power or shield': habit([1, 2]),
  'quick or shield': habit([0, 2]),
}

function simulate({style, matches, rules, levels}) {
  const r = {style, points: 0, draws: 0, rounds: [], moves: [0, 0, 0], agents: {}, compacts: 0, firstKo: [0, 0]}
  for (let i = 0; i < matches; i++) {
    let g = newFight(undefined, rules, levels), lead = null
    const seen = [[], []]
    while (g.winner == null) {
      const picks = [styles[style](g, seen[1], rules), chooseCpu(g, 1, seen[0], {rules, level: 'boss'})]
      picks.forEach((k, s) => {
        if (!k) return
        seen[s].push(k.move)
        r.moves[k.move]++
        const id = g.p[s].team[k.agent].id
        r.agents[id] = (r.agents[id] || 0) + 1
      })
      g = resolve(g, picks, rules).next
      r.compacts += g.p.flatMap(p => p.team).filter(a => a.compacting).length
      const [a, b] = g.p.map(p => p.team.filter(x => x.hp > 0).length)
      if (lead == null && a !== b) lead = a > b ? 0 : 1
    }
    r.points += g.winner === 2 ? .5 : 1 - g.winner
    r.draws += g.winner === 2
    r.rounds.push(g.round)
    if (lead != null && g.winner !== 2) { r.firstKo[1]++; r.firstKo[0] += g.winner === lead }
  }
  return r
}

if (!isMainThread) {
  parentPort.on('message', job => parentPort.postMessage(simulate({...workerData, ...job})))
} else {
  const rules = {...RULES}
  let matches = 300, levels = [1, 1]
  for (const arg of process.argv.slice(2)) {
    const [, key, text] = arg.match(/^--(\w+)=(.+)$/) || []
    const value = Number.isNaN(Number(text)) ? text : Number(text)
    if (key === 'matches') matches = value
    else if (key === 'levels' && /^\d+,\d+$/.test(text)) levels = text.split(',').map(Number)
    else if (key in RULES && typeof value === typeof RULES[key]) rules[key] = value
    else { console.error('Unknown setting: ' + arg + '\nSettings: ' + ['matches', 'levels', ...Object.keys(RULES)].join(', ')); process.exit(1) }
  }
  const jobs = Object.keys(styles), results = {}
  await Promise.all(Array.from({length: Math.min(jobs.length, Math.max(1, os.availableParallelism() - 2))}, () => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), {workerData: {matches, rules, levels: levels.map(n => [n, n, n])}})
    const next = () => { const style = jobs.shift(); if (style) worker.postMessage({style}); else { worker.terminate(); done() } }
    worker.on('message', r => { results[r.style] = r; next() })
    worker.on('error', fail)
    next()
  })))
  const share = (n, all) => Math.round(n / all * 100) + '%', sum = list => list.reduce((a, b) => a + b, 0)
  const mirror = results.Boss, rounds = mirror.rounds.sort((a, b) => a - b), at = q => rounds[Math.floor((rounds.length - 1) * q)]
  console.log(`Boss at level ${levels[0]} against Boss at level ${levels[1]}, ${matches} matches`)
  console.log(`  rounds: ${at(.5)} typical, ${at(.1)}-${at(.9)} for most`)
  console.log('  moves:  ' + ['quick', 'power', 'shield'].map((m, i) => m + ' ' + share(mirror.moves[i], sum(mirror.moves))).join(', '))
  console.log('  agents: ' + Object.entries(mirror.agents).map(([id, n]) => id + ' ' + share(n, sum(mirror.moves))).join(', '))
  console.log(`  first knockout goes on to win ${share(mirror.firstKo[0], mirror.firstKo[1])}, draws ${share(mirror.draws, matches)}, compacts per match ${(mirror.compacts / matches).toFixed(1)}`)
  console.log(`Wins at level ${levels[0]} against Boss at level ${levels[1]} (a draw counts as half)`)
  for (const style of Object.keys(styles)) console.log('  ' + style.padEnd(16) + share(results[style].points, matches))
}
