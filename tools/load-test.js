// How many people can play at once? This plays real online fights against the game in a container that gets as much
// processor time as a small Fly machine. Needs Docker, and the image: docker build -t battle-agents:test .
//   node tools/load-test.js --players 600 --share 0.0625
// share is the part of one processor core the game may use. Fly's shared-cpu-1x is promised 0.0625, 5 ms in every 80.
import {execFileSync} from 'node:child_process'
import http from 'node:http'
import {parseArgs} from 'node:util'
import {STARTERS} from '../shared/agents.js'
import {options} from '../shared/fight.js'
import {createFakeGithub} from './fake-github.js'

const {values} = parseArgs({options: {
  players: {type: 'string', default: '600'},
  share: {type: 'string', default: '0.0625'},
  round: {type: 'string', default: '10'},
  seconds: {type: 'string', default: '30'},
  memory: {type: 'string', default: '512m'},
  image: {type: 'string', default: 'battle-agents:test'},
  port: {type: 'string', default: '4460'},
  json: {type: 'boolean', default: false},
}})
const count = Number(values.players), share = Number(values.share), pace = Number(values.round) * 1000
const url = 'http://127.0.0.1:' + values.port
const sleep = ms => new Promise(done => setTimeout(done, ms))
const agent = new http.Agent({keepAlive: true, maxSockets: Infinity})
const stats = {replies: [], news: [], rounds: 0, fights: 0, requests: 0, bytes: 0, errors: {}}
let measuring = false, playing = true
const failed = what => { if (measuring) stats.errors[what] = (stats.errors[what] ?? 0) + 1 }

function send(address, {method = 'GET', headers = {}, body} = {}) {
  return new Promise((done, fail) => {
    const req = http.request(address, {method, headers, agent, timeout: 30000}, res => {
      let text = ''
      res.setEncoding('utf8').on('data', c => { text += c }).on('end', () => done({status: res.statusCode, headers: res.headers, text})).on('error', fail)
    })
    req.on('error', fail).on('timeout', () => req.destroy(Error('timeout'))).end(body)
  })
}

// Does what the page does: one request at a time, and another one when news came meanwhile.
function createPlayer(n) {
  const headers = {'Content-Type': 'application/json', 'X-Player': '10.0.' + (n >> 8) + '.' + (n & 255)}
  const me = {view: null, news: false, busy: false, heard: null}
  async function logIn() {
    const start = await send(url + '/login', {headers})
    const github = await send(start.headers.location.replace('host.docker.internal', '127.0.0.1') + '&as=load' + n)
    const cookie = start.headers['set-cookie'][0].split(';')[0]
    const end = await send(github.headers.location, {headers: {...headers, Cookie: cookie}})
    headers.Cookie = end.headers['set-cookie'].find(c => c.startsWith('session=')).split(';')[0]
  }
  async function ask(act, data = {}) {
    while (me.busy) await sleep(5)
    me.busy = true
    me.news = false
    const from = performance.now()
    try {
      const {status, text} = await send(url + '/api', {method: 'POST', headers, body: JSON.stringify({act, tab: 'a', ...data})})
      if (measuring) {
        stats.replies.push(performance.now() - from)
        stats.requests++
        stats.bytes += text.length
      }
      if (status !== 200) return failed(status + ' ' + JSON.parse(text).error)
      me.view = JSON.parse(text)
      me.heard?.()
    } catch (e) { failed(e.code ?? e.message) } finally { me.busy = false }
  }
  function listen() {
    return new Promise(done => http.get(url + '/events?tab=a', {headers, agent: false}, res => {
      if (res.statusCode !== 200) failed('stream ' + res.statusCode)
      done()
      res.on('data', c => {
        if (!String(c).includes('changed') || me.news) return
        me.news = true
        void ask('state')
      }).on('close', () => playing && failed('stream closed')).on('error', () => {})
    }).on('error', e => failed(e.code)))
  }
  return Object.assign(me, {logIn, ask, listen})
}

function untilView(player, ok) {
  return new Promise(done => {
    const check = () => {
      if (playing && !ok(player.view)) return
      player.heard = null
      clearTimeout(late)
      done()
    }
    const late = setTimeout(() => { failed('no news for 40 seconds'); player.heard = null; done() }, 40000)
    player.heard = check
    check()
  })
}

// One side of one fight, at the pace of a person: watch the round, think, pick. last is the latest pick either side sent.
async function fight(player, last) {
  while (playing && player.view.game?.winner === null) {
    const {code, round: n} = player.view.game
    await sleep(pace * .3)
    await player.ask('state', {seen: code + ':' + n})
    await sleep(pace * (.35 + .525 * Math.random()))
    const g = player.view.game
    if (!playing || g?.round !== n) continue
    const picks = options(g.p[0])
    if (!g.mine && picks.length) {
      Object.assign(last, {player, sent: performance.now()})
      await player.ask('pick', {code, round: n, ...picks[Math.floor(Math.random() * picks.length)]})
    }
    await untilView(player, v => v.game?.round !== n || v.game.winner !== null)
    if (!measuring) continue
    if (last.player === player) stats.rounds++
    else stats.news.push(performance.now() - last.sent)
  }
}

// Two people who keep playing each other.
async function pair(a, b) {
  await sleep(Math.random() * pace)
  while (playing) {
    await a.ask('create', {team: STARTERS})
    await b.ask('join', {team: STARTERS, code: a.view.game?.code})
    await untilView(a, v => v.game?.p.length === 2)
    const last = {}
    await Promise.all([fight(a, last), fight(b, last)])
    if (!playing) return
    if (measuring) stats.fights++
    await a.ask('leave')
    await b.ask('leave')
  }
}

const docker = (...args) => execFileSync('docker', args, {encoding: 'utf8'}).trim()
function usage() {
  const text = docker('exec', name, 'cat', '/sys/fs/cgroup/cpu.stat', '/sys/fs/cgroup/memory.current', '/proc/1/status')
  const of = key => Number(text.match(new RegExp('^' + key + ':?\\s+(\\d+)', 'm'))[1])
  return {cpu: of('usage_usec') / 1e6, slices: of('nr_periods'), throttled: of('nr_throttled'), rss: of('VmRSS') / 1024, at: performance.now()}
}
const pick = (list, part) => Math.round(list[Math.min(list.length - 1, Math.floor(list.length * part))] ?? NaN)
const spread = list => { list.sort((a, b) => a - b); return {p50: pick(list, .5), p95: pick(list, .95), p99: pick(list, .99)} }

const name = 'battle-load-' + values.port
const github = http.createServer(createFakeGithub({clientId: 'fake-id', clientSecret: 'fake-secret', callback: url + '/login/callback'}).handler)
await new Promise(done => github.listen(0, '127.0.0.1', done))
// How the container reaches this computer.
const hub = 'http://host.docker.internal:' + github.address().port
docker('run', '-d', '--rm', '--name', name, '--memory', values.memory, '--cpu-period', '80000', '--cpu-quota', '80000', '--tmpfs', '/data', '-p', '127.0.0.1:' + values.port + ':8080',
  ...Object.entries({PUBLIC_URL: url, IP_HEADER: 'x-player', GITHUB_CLIENT_ID: 'fake-id', GITHUB_CLIENT_SECRET: 'fake-secret', GITHUB_URL: hub, GITHUB_API_URL: hub}).flatMap(([k, v]) => ['-e', k + '=' + v]), values.image)
try {
  for (let i = 0; i < 100 && !await send(url + '/health').catch(() => null); i++) await sleep(100)
  const players = Array.from({length: count}, (_, i) => createPlayer(i))
  for (let i = 0; i < count; i += 50) await Promise.all(players.slice(i, i + 50).map(async p => { await p.logIn(); await p.listen(); await p.ask('state') }))
  // Everyone is in. From here the game gets only its share.
  docker('update', '--cpu-period', '80000', '--cpu-quota', String(Math.round(share * 80000)), name)
  const pairs = Promise.all(Array.from({length: count / 2}, (_, i) => pair(players[i * 2], players[i * 2 + 1])))
  await sleep(pace * 1.5)
  const before = usage()
  measuring = true
  await sleep(Number(values.seconds) * 1000)
  measuring = false
  const after = usage(), time = (after.at - before.at) / 1000, cpu = after.cpu - before.cpu
  playing = false
  players.forEach(p => p.heard?.())
  const result = {
    players: count, share, secondsPerRound: pace / 1000, measuredSeconds: Math.round(time),
    roundsPerSecond: +(stats.rounds / time).toFixed(1), roundsWanted: +(count / 2 / (pace / 1000)).toFixed(1), requestsPerSecond: Math.round(stats.requests / time),
    cpuShareUsed: +(cpu / time).toFixed(4), cpuMsPerRound: +(cpu * 1000 / stats.rounds).toFixed(2), throttledSlices: Math.round((after.throttled - before.throttled) / (after.slices - before.slices || 1) * 100) + '%',
    replyMs: spread(stats.replies), newsMs: spread(stats.news), kBPerPlayerMinute: Math.round(stats.bytes / 1024 / count / time * 60), memoryMB: Math.round(after.rss), errors: stats.errors,
  }
  console.log(JSON.stringify(result, null, values.json ? 0 : 1))
  void pairs
} finally {
  docker('kill', name)
  github.close()
}
process.exit(0)
