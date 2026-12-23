// Shared by the server's tests.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { Readable } from 'node:stream'
import { createApp } from './app.js'

export function folder(t) {
  const dir = mkdtempSync(join(tmpdir(), 'battle-agents-server-'))
  t.after(() => rmSync(dir, { recursive:true, force:true }))
  return dir
}
// What is on disk, read the way another program would.
export function onDisk(save) {
  const db = new DatabaseSync(save, { readOnly:true })
  const users = db.prepare('SELECT * FROM players').all().map(({data,...row}) => ({...row,...JSON.parse(data)}))
  const host = db.prepare("SELECT value FROM meta WHERE key='host'").get()?.value
  db.close()
  return { host, users }
}
// A game with a throwaway database, played through the real HTTP handler. No port is opened.
export function start(t, options) {
  const save = join(folder(t), 'test.db')
  const open = () => createApp({ save, url:'http://game.test', ...options })
  let app = open()
  t.after(() => app.close())
  // Players keep their cookies, as they do when the real server comes back.
  function restart() {
    app.close()
    app = open()
  }
  function client(ip) {
    let cookie = ''
    return async (act, data = {}, expected = 200) => {
      const req = Object.assign(Readable.from([JSON.stringify({act,...data})]), {
        method:'POST', url:'/api', headers:{'content-type':'application/json',cookie},
        socket:{remoteAddress:ip}
      })
      let body
      const res = {
        statusCode:200,
        setHeader(name,value) {
          if(name.toLowerCase()==='set-cookie') cookie=value.split(';')[0]
        },
        end(value) { body=JSON.parse(value) }
      }
      await app.handler(req,res)
      assert.equal(res.statusCode, expected, body.error || act)
      return body
    }
  }
  // Pages and art are plain GETs.
  async function get(url) {
    const headers = {}, out = {}
    const res = { statusCode:200, setHeader(k,v) { headers[k.toLowerCase()]=v }, end(v) { out.body=v } }
    await app.handler(Object.assign(Readable.from([]), { method:'GET', url, headers:{}, socket:{remoteAddress:'127.0.0.1'} }), res)
    return { status:res.statusCode, type:headers['content-type'], size:out.body.length, text:String(out.body) }
  }
  return { get, host: client('127.0.0.1'), client, restart, saved: () => onDisk(save) }
}
// The real program in its own process. Resolves once it says it is ready, or has stopped.
export async function launch(t, env) {
  const child = spawn(process.execPath, [join(import.meta.dirname, 'server.js')], { env:{ PATH:process.env.PATH, TEST_GAME:'1', PORT:'0', ...env } })
  t.after(() => child.kill('SIGKILL'))
  const game = { child, said:'', exit:once(child, 'exit') }
  const ready = new Promise(resolve => {
    for (const stream of [child.stdout, child.stderr]) stream.on('data', text => {
      game.said += text
      game.url = game.said.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
      if (game.url) resolve()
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
export const report = (tool, tokens, prompts = 1) => ({tool,day:'2026-12-01',night:false,prompts,tokens})
