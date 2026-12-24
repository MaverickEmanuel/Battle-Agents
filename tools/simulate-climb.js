// Simulates players day by day under the real rules: when they reach each league, unlock the agents of one family and
// raise their levels. Run it after changing a number in shared/settings.js.
// node tools/simulate-climb.js [--days=150] [--runs=10] [--fights=10] [--tokens=1500000] [--people=0.5]
// fights and tokens are for one day. people: the share of fights against another player, who is just as good and has as
// many trophies. The rest are against the computer. The three players only differ in how well they pick.
import os from 'node:os'
import {isMainThread, parentPort, Worker, workerData} from 'node:worker_threads'
import {agents} from '../shared/agents.js'
import {chooseCpu, cpuTeam} from '../shared/cpu.js'
import {DAY, dayOf} from '../shared/days.js'
import {knockoutsBy, lockIn, movesOf, newMatch} from '../shared/match.js'
import {cpuFor, worth} from '../shared/league.js'
import {levelOf, newPlayer} from '../shared/player.js'
import {recordReport, settle, upgrade, upgradeProblem} from '../shared/rewards.js'
import {LEAGUES, MATCH} from '../shared/settings.js'
import {owned, unlockFor} from '../shared/unlocks.js'

const PLAYERS = {weak: 'spar', average: 'rival', strong: 'boss'}, TOOL = 'claude'
const START = Date.parse('2026-01-01T12:00Z')
const LEAGUE_IDS = LEAGUES.slice(1).map(l => l.id), AGENTS = agents.map(a => a.id).filter(id => unlockFor(id)?.harness === TOOL)
const mean = list => list.reduce((a, b) => a + b, 0) / list.length

function fight(user, skill, person) {
  const {team, trophies} = user, levels = team.map(id => levelOf(user, id)), {level, difficulty} = cpuFor(trophies)
  const foes = cpuTeam(null, user.progress.cpuWins, team)
  const g = newMatch([team, foes], [levels, person ? levels : team.map(() => level)]), style = [skill, person ? skill : difficulty]
  while (g.winner == null) for (const s of [0, 1]) lockIn(g, s, chooseCpu(g, s, movesOf(g, 1 - s), {level: style[s]}))
  return {cpu: !person, difficulty, won: g.winner === 2 ? null : g.winner === 0, rounds: g.round, foes, knockouts: knockoutsBy(g, 0)}
}

// The three strongest, and every coin goes into the weakest of them.
function train(user, now) {
  user.team = owned(user).sort((a, b) => levelOf(user, b) - levelOf(user, a)).slice(0, 3)
  for (;;) {
    const id = user.team.toSorted((a, b) => levelOf(user, a) - levelOf(user, b))[0], to = levelOf(user, id) + 1
    if (upgradeProblem(user, id, to)) return
    upgrade(user, id, to, now)
  }
}

function live({player, days, fights, tokens, people}) {
  const user = newPlayer(), reached = {}, history = []
  let won = 0
  for (let day = 1; day <= days; day++) {
    const now = START + day * DAY
    recordReport(user, {tool: TOOL, day: dayOf(now), night: false, prompts: 20, tokens}, now)
    for (let n = 0, left = MATCH.computerADay; n < fights; n++) {
      train(user, now)
      const person = Math.random() < people, stake = person || left-- > 0 ? worth(user.trophies, user.trophies, {cpu: !person}) : undefined
      won += settle(user, {kind: 'ranked', worth: stake, ...fight(user, PLAYERS[player], person)}, now).won === true
    }
    for (const id of [...Object.keys(user.leagues), ...Object.keys(user.unlocked)]) reached[id] ??= day
    history.push({trophies: user.trophies, level: mean(user.team.map(id => levelOf(user, id)))})
  }
  return {player, reached, history, won: won / days / fights}
}

if (!isMainThread) parentPort.on('message', player => parentPort.postMessage(live({...workerData, player})))
else {
  const options = {days: 150, runs: 10, fights: 10, tokens: 1_500_000, people: 0}
  for (const arg of process.argv.slice(2)) {
    const [, key, value] = arg.match(/^--(\w+)=([\d._]+)$/) ?? []
    if (!Object.hasOwn(options, key)) { console.error('Unknown setting: ' + arg + '\nSettings: ' + Object.keys(options).join(', ')); process.exit(1) }
    options[key] = Number(value.replaceAll('_', ''))
  }
  const jobs = Object.keys(PLAYERS).flatMap(player => Array(options.runs).fill(player)), lives = []
  await Promise.all(Array.from({length: Math.min(jobs.length, Math.max(1, Math.floor(os.availableParallelism() / 2)))}, () => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), {workerData: options})
    const next = () => { const player = jobs.shift(); if (player) worker.postMessage(player); else { worker.terminate(); done() } }
    worker.on('message', life => { lives.push(life); next() })
    worker.on('error', fail)
    next()
  })))
  // The typical day, or never if fewer than half of the runs got there.
  const typical = list => { const at = list.toSorted((a, b) => a - b)[Math.floor(list.length / 2)]; return at === Infinity ? '-' : at }
  const row = (name, cells) => console.log('  ' + name.padEnd(9) + cells.map(x => String(x).padStart(10)).join(''))
  const table = (title, columns, cell) => {
    console.log('\n' + title)
    row('', columns)
    for (const player of Object.keys(PLAYERS)) row(player, columns.map(c => cell(lives.filter(l => l.player === player), c)))
  }
  const firstDay = (own, id) => typical(own.map(l => l.reached[id] ?? Infinity))
  const marks = [1, 7, 14, 30, 60, 90, 120, 150, 200, 300, 365].filter(d => d <= options.days)
  console.log(`${options.fights} fights and ${options.tokens.toLocaleString('en')} new tokens a day, ${Math.round(options.people * 100)}% of the fights against people. ${options.runs} runs of ${options.days} days.`)
  table('Day a league is reached', LEAGUE_IDS, firstDay)
  table('Day an agent of one family is unlocked', AGENTS, firstDay)
  table('Trophies after so many days', marks, (own, d) => Math.round(mean(own.map(l => l.history[d - 1].trophies))))
  table('Average level of the team', marks, (own, d) => mean(own.map(l => l.history[d - 1].level)).toFixed(1))
  table('Fights won', ['share'], own => Math.round(mean(own.map(l => l.won)) * 100) + '%')
}
