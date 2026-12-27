// Shared by the server's tests.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { EventEmitter, once } from 'node:events'
import http from 'node:http'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { Readable } from 'node:stream'
import { text } from 'node:stream/consumers'
import { setTimeout as wait } from 'node:timers/promises'
import { createFakeGithub } from '../tools/fake-github.js'
import { accessList } from './accounts.js'
import { createApp } from './app.js'

const socketFrom = remoteAddress => Object.assign(new EventEmitter(), { remoteAddress })

export function folder(t) {
  const dir = mkdtempSync(join(tmpdir(), 'swarmbrawl-server-'))
  t.after(() => rmSync(dir, { recursive:true, force:true }))
  return dir
}
export function onDisk(save) {
  const db = new DatabaseSync(save, { readOnly:true })
  const users = db.prepare('SELECT * FROM players').all().map(({data,...row}) => ({...row,...JSON.parse(data)}))
  const host = db.prepare("SELECT value FROM meta WHERE key='host'").get()?.value
  const sessions = db.prepare('SELECT * FROM sessions').all()
  db.close()
  return { host, users, sessions }
}
// Sets a player's columns or data from outside, for what would take a test weeks to reach.
export function adjust(save, name, { trophies, wins, ...data }) {
  const db = new DatabaseSync(save)
  const { changes } = db.prepare('UPDATE players SET trophies=coalesce(?,trophies), wins=coalesce(?,wins), data=json_patch(data,?) WHERE name=?').run(trophies ?? null, wins ?? null, JSON.stringify(data), name)
  db.close()
  assert.equal(changes, 1, 'no player ' + name)
}
export function clock(t, now = 1e12) {
  t.mock.timers.enable({ apis:['setInterval','Date'], now })
  return ms => t.mock.timers.tick(ms)
}
// Both sides of a request close once it is answered, as over a real connection.
function answerTo(req, { end, ...more }) {
  return Object.assign(new EventEmitter(), { statusCode:200, socket:req.socket, ...more, end(value) {
    end(value)
    req.emit('close')
    this.emit('close')
  } })
}
export function start(t, options) {
  const save = join(folder(t), 'test.db')
  const open = () => createApp({ save, url:'http://game.test', allows:accessList('*'), ...options })
  let app = open()
  t.after(() => app.close())
  function restart() {
    app.close()
    app = open()
  }
  function client(ip, headers) {
    let cookie = ''
    const ask = async (act, data = {}, expected = 200) => {
      const req = Object.assign(Readable.from([JSON.stringify({act,...data})]), {
        method:'POST', url:'/api', headers:{'content-type':'application/json',cookie,...headers},
        socket:socketFrom(ip)
      })
      let body
      const res = answerTo(req, {
        setHeader(name,value) {
          if(name.toLowerCase()==='set-cookie') cookie=value.split(';')[0]
        },
        end(value) { body=JSON.parse(value) }
      })
      await app.handler(req,res)
      assert.equal(res.statusCode, expected, body.error || act)
      return body
    }
    ask.listen = async tab => {
      const res = Object.assign(new EventEmitter(), {
        statusCode:200, socket:{}, text:'', setHeader() {}, write(x) { this.text+=x }, end() { this.emit('close') }
      })
      await app.handler(Object.assign(Readable.from([]), { method:'GET', url:'/events?tab='+tab, headers:{cookie,...headers}, socket:socketFrom(ip) }), res)
      let read = 0
      return {
        status:res.statusCode, close:() => res.emit('close'), text:() => res.text,
        news() {
          const fresh = res.text.slice(read)
          read = res.text.length
          return fresh.split('data: changed\n\n').length - 1
        }
      }
    }
    return ask
  }
  // Pages and art are plain GETs.
  async function get(url, sent = {}) {
    const headers = {}, out = {body:''}
    const req = Object.assign(Readable.from([]), { method:'GET', url, headers:sent, socket:socketFrom('127.0.0.1') })
    const res = answerTo(req, { setHeader(k,v) { headers[k.toLowerCase()]=v }, end(v = '') { out.body=v } })
    await app.handler(req, res)
    return { status:res.statusCode, headers, body:out.body, type:headers['content-type'], tag:headers.etag, size:out.body.length, text:String(out.body) }
  }
  return { get, save, host: client('127.0.0.1'), client, restart, saved: () => onDisk(save), adjust: (name, data) => adjust(save, name, data) }
}
export function browser(base) {
  const jar = new Map()
  async function visit(to, options = {}) {
    const url = new URL(to, base), ours = url.origin === base
    const cookie = [...jar].filter(([,c]) => ours && (url.pathname + '/').startsWith(c.path.replace(/\/?$/, '/'))).map(([k,c]) => k + '=' + c.value).join('; ')
    // Not fetch: in Node 26 it waits up to half a second before it uses a quiet connection again.
    const req = http.request(url, { method:options.method, headers:{...(cookie && {cookie}),...options.headers} })
    req.end(options.body)
    const [res] = await once(req, 'response')
    if (ours) for (const line of res.headers['set-cookie'] ?? []) {
      const [,name,value] = line.match(/^(\w+)=([^;]*)/), path = line.match(/Path=([^;]+)/)[1]
      if (/Max-Age=0\b/.test(line)) jar.delete(name)
      else jar.set(name, { value, path, line })
    }
    return { status:res.statusCode, headers:res.headers, res, body:() => text(res) }
  }
  const next = ({headers,res}) => {
    res.resume()
    return headers.location
  }
  async function ask(act, data = {}, expected = 200) {
    const res = await visit('/api', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({act,...data}) }), body = JSON.parse(await res.body())
    assert.equal(res.status, expected, body.error || act)
    return body
  }
  return Object.assign(ask, {
    jar, visit, next,
    toGithub: async (from = '/login') => next(await visit(from)),
    async login(as, from) {
      const back = next(await visit(await this.toGithub(from) + '&as=' + as))
      return next(await visit(back))
    },
    async listen(tab) {
      const { status, headers, res } = await visit('/events?tab=' + tab), page = { status, headers, text:'' }
      res.on('data', chunk => { page.text += chunk })
      res.on('error', () => {})
      let read = 0
      return Object.assign(page, {
        async close() { res.destroy(); await wait(50) },
        ended:() => until(() => res.closed, 'never ended'),
        async told() {
          await until(() => page.text.includes('data: changed\n\n', read), 'never told')
          read = page.text.length
        }
      })
    }
  })
}
async function until(ok, problem) {
  for (let i = 0; i < 400 && !ok(); i++) await wait(5)
  assert(ok(), problem)
}
export const listen = async (t, handler, patience = {}) => {
  const server = http.createServer(patience, handler).listen(0, '127.0.0.1')
  t.after(() => { server.closeAllConnections(); server.close() })
  await once(server, 'listening')
  return 'http://127.0.0.1:' + server.address().port
}
// host: another name for this computer, as only a browser that is told so can use.
export async function online(t, options = {}) {
  const save = join(folder(t), 'online.db'), said = [], log = { log() {}, error:(...x) => said.push(x.map(e => e?.stack ?? e).join(' ')) }
  let app, github
  const url = (await listen(t, (req, res) => app.handler(req, res), options.patience)).replace('127.0.0.1', options.host ?? '127.0.0.1'), keys = { clientId:'an-id', clientSecret:'a-secret' }
  const githubUrl = await listen(t, (req, res) => github.handler(req, res))
  github = createFakeGithub({ ...keys, callback:url + '/login/callback' })
  let players = options.players ?? '*'
  const open = () => createApp({ save, url, allows:accessList(players), github:{ ...keys, url:githubUrl, apiUrl:githubUrl, ...options.github }, log, ...options.app })
  app = open()
  t.after(() => app.close())
  return {
    url, save, github, said, saved:() => onDisk(save), adjust:(name, data) => adjust(save, name, data), browser:() => browser(url),
    async player(name) {
      const page = browser(url)
      await page.login(name)
      return page
    },
    restart(list = players) {
      app.close()
      players = list
      app = open()
    }
  }
}
export async function launch(t, env) {
  const child = spawn(process.execPath, [join(import.meta.dirname, 'server.js')], { env:{ PATH:process.env.PATH, TEST_GAME:'1', PORT:'0', ...env } })
  t.after(() => child.kill('SIGKILL'))
  const game = { child, said:'', exit:once(child, 'exit') }
  const ready = new Promise(resolve => {
    for (const stream of [child.stdout, child.stderr]) stream.on('data', text => {
      game.said += text
      const port = game.said.match(/(?:^Host http:\/\/127\.0\.0\.1:|is online at .*, on port )(\d+)/m)?.[1]
      if (port) resolve(game.url = 'http://127.0.0.1:' + port)
    })
  })
  await Promise.race([ready, game.exit])
  return game
}
export const TEAM = ['barista','tracer','astronomer']
// The first legal pick with a given move: the agent already in, or the next one ready.
export const pick = (g, move) => {
  const team = g.p[0].team, up = g.up[0], can = a => a.hp > 0 && !a.compacting
  return { code:g.code, round:g.round, agent:up != null && can(team[up]) ? up : team.findIndex(can), move }
}
export const report = (tool, tokens, prompts = 1, log = '0123456789abcdef') => ({tool,day:new Date().toISOString().slice(0,10),night:false,prompts,tokens,log})
// What the plugin on one computer sends: a new batch each time, unless told otherwise.
let batches = 0
export const sent = (token, reports, more) => ({token,from:'f'.repeat(32),os:'darwin',batch:(++batches).toString(16).padStart(32,'0'),reports,...more})
