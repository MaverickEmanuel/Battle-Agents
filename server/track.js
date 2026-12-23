#!/usr/bin/env node
import { pathToFileURL } from 'node:url'
import { validReport } from '../shared/achievements.js'
import { openPosition } from './position.js'
import { id } from './save.js'
import { watchUsage } from './tracker.js'

const BATCH = 20
// The connection was never made, so the server can't have counted anything.
const NEVER_ARRIVED = new Set(['ECONNREFUSED', 'EHOSTUNREACH', 'EHOSTDOWN', 'ENETUNREACH', 'ENOTFOUND', 'EAI_AGAIN', 'UND_ERR_CONNECT_TIMEOUT'])
// What servers from before batches had names say when asked about one.
const CANNOT_TELL = /^Update Battle Agents/

const USAGE = `Battle Agents Guest Tracker

Usage:
  node track.js <serverUrl> <token>

Example:
  node track.js http://192.168.1.42:4321 0123456789abcdef0123456789abcdef

Watches your local Codex, Claude Code and Antigravity logs and credits your LAN
Battle Agents profile with prompt counts, token counts and active days for each
tool. Prompt text never leaves this computer. Press Ctrl+C to stop.

The first run counts from now on. Later runs catch up on what you did in between.
The position is kept in ~/.battle-agents (or BATTLE_AGENTS_HOME).`

export function startTracker(serverUrl, token, {
  fetchImpl = globalThis.fetch,
  sendEvery,
  interval = 2000,
  maxBackoffMs = 15000,
  log = console,
  dir
} = {}) {
  let parsedUrl
  try {
    parsedUrl = new URL(serverUrl)
  } catch {
    throw new Error(`Invalid serverUrl: ${serverUrl}`)
  }
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error(`serverUrl must start with http:// or https:// (got ${serverUrl})`)
  }
  if (!token || typeof token !== 'string' || !token.trim()) {
    throw new Error('A non-empty tracker token is required')
  }

  // An online game has many trackers, so each one waits, and what it counts meanwhile goes in the same report.
  sendEvery ??= parsedUrl.protocol === 'https:' ? 60_000 : 0
  const endpoint = `${parsedUrl.origin}${parsedUrl.pathname.replace(/\/+$/, '')}/api`
  const position = openPosition(token.trim(), dir)
  const { state } = position
  let inflight = false
  let stopped = false
  let retryMs = Math.min(1000, maxBackoffMs)
  let nextSend = null
  let lastProblem = ''
  let stopCore = () => {}

  // The position and the reports up to it are saved together, so a crash can't separate them.
  function save() {
    if (!position.held()) {
      stop()
      throw new Error('Another tracker took over for this player, so this one stopped.')
    }
    position.save()
  }

  function problem(message) {
    // Don't repeat the same line for as long as the host is closed.
    if (message !== lastProblem) log.error(`[track] ${message}`)
    lastProblem = message
  }

  // Adds to a report that is still waiting for the same tool and day, so a long wait stays small.
  function enqueue(report) {
    const { tool, day, night } = report
    for (let i = state.batch?.size ?? 0; i < state.queue.length; i++) {
      const old = state.queue[i]
      if (old.tool !== tool || old.day !== day || old.night !== night) continue
      const both = { ...old, prompts: old.prompts + report.prompts, tokens: old.tokens + report.tokens }
      if (!validReport(both)) continue
      state.queue[i] = both
      return
    }
    if (validReport(report)) state.queue.push(report)
    else log.error(`[track] Skipped an impossible count for ${tool} on ${day}.`)
  }

  async function post(reports) {
    const body = { act: 'track', token: token.trim(), from: state.sender, batch: state.batch.id, reports }
    let res
    try {
      res = await fetchImpl(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    } catch (err) {
      throw Object.assign(new Error(`Network error (${err?.cause?.code || err?.message || err})`), { unsent: NEVER_ARRIVED.has(err?.cause?.code) })
    }
    const data = await res.json().catch(() => null)
    if (res.ok && Array.isArray(data?.earned)) return
    if (res.ok) throw new Error('Unexpected reply. Check your server URL')
    const detail = `HTTP ${res.status}` + (data?.error ? ` (${data.error})` : '')
    throw Object.assign(new Error(res.status >= 500 ? `Server error ${detail}` : `Rejected by server: ${detail}. Check your token and server URL`),
      { rejected: res.status < 500, detail: String(data?.error || '') })
  }

  function takeBatch() {
    const batch = state.queue.splice(0, state.batch.size)
    state.batch = null
    save()
    return `${batch.reduce((n, r) => n + r.prompts, 0)} prompts, +${batch.reduce((n, r) => n + r.tokens, 0).toLocaleString('en')} tokens`
  }

  async function deliver() {
    // This batch may have been counted already: its reply was lost, or the last run ended too soon.
    const again = Boolean(state.batch)
    if (again) {
      try {
        await post()
      } catch (err) {
        if (stopped || !CANNOT_TELL.test(err.detail)) throw err
        log.error(`[track] The host has an older Battle Agents that can't tell if it counted the last reports, so they aren't sent twice: +${takeBatch()}`)
        return
      }
    } else {
      state.batch = { id: id(), size: Math.min(BATCH, state.queue.length) }
      try {
        save()
      } catch (err) {
        state.batch = null
        throw err
      }
    }
    if (stopped) return
    try {
      await post(state.queue.slice(0, state.batch.size))
    } catch (err) {
      if (err.unsent && !again && !stopped) {
        state.batch = null
        save()
      }
      throw err
    }
    // After stop() another tracker may own the file. It will ask the server about this batch.
    if (!stopped) log.log(`[track] +${takeBatch()} credited to ${endpoint}`)
  }

  async function flush() {
    if (stopped || inflight || nextSend || !state.queue.length) return
    inflight = true
    let wait = sendEvery
    try {
      await deliver()
      retryMs = Math.min(1000, maxBackoffMs)
      lastProblem = ''
    } catch (err) {
      if (stopped) return
      // Nothing is dropped on a rejection: the reports wait here, and in the file, until it's fixed.
      wait = Math.max(sendEvery, err.rejected ? maxBackoffMs : retryMs)
      retryMs = Math.min(maxBackoffMs, retryMs * 2)
      problem(`${err.message}. Nothing is lost; trying again until it works.`)
    } finally {
      inflight = false
      if (wait && !stopped) nextSend = setTimeout(() => {
        nextSend = null
        void flush()
      }, wait)
      else void flush()
    }
  }

  function stop() {
    if (stopped) return
    stopped = true
    stopCore()
    clearInterval(keepAlive)
    clearTimeout(nextSend)
    position.close()
  }

  // Shows that this tracker is alive, and keeps the event loop going since watchUsage unrefs its timer.
  const keepAlive = setInterval(position.touch, 10_000)

  if (position.damaged) log.error('[track] The remembered position could not be read. Counting starts from now.')
  else if (position.fresh) log.log('[track] First time for this player on this computer. Counting starts from now.')
  else log.log(`[track] Catching up since ${new Date(state.at).toLocaleString()}.`)

  stopCore = watchUsage((reports, at, files) => {
    reports.forEach(enqueue)
    Object.assign(state, { at, files })
    try {
      save()
    } catch (err) {
      problem(err.message)
    }
    void flush()
  }, { interval, since: position.fresh ? undefined : state.at, from: state.from, files: state.files })

  log.log(`[track] Watching Codex, Claude Code and Antigravity -> ${endpoint}`)
  log.log('[track] Press Ctrl+C to stop. The next start catches up on what you do in between.')

  return stop
}

function main() {
  const args = process.argv.slice(2)
  if (args.includes('-h') || args.includes('--help')) {
    console.log(USAGE)
    process.exit(0)
  }
  const [serverUrl, token] = args
  if (!serverUrl || !token) {
    console.error(USAGE)
    process.exit(1)
  }

  let stop
  try {
    stop = startTracker(serverUrl, token)
  } catch (err) {
    console.error(`[track] ${err.message}\n\n${USAGE}`)
    process.exit(1)
  }

  const shutdown = signal => {
    console.log(`\n[track] Received ${signal}; shutting down cleanly.`)
    stop()
    process.exit(0)
  }
  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
}
