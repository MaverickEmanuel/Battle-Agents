#!/usr/bin/env node
import { pathToFileURL } from 'node:url'
import { watchUsage } from './tracker.js'

const USAGE = `Battle Agents Guest Tracker

Usage:
  node track.js <serverUrl> <token>

Example:
  node track.js http://192.168.1.42:4321 0123456789abcdef0123456789abcdef

Watches your local Codex, Claude Code and Antigravity logs and credits your LAN
Battle Agents profile with prompt counts, token counts and active days for each
tool. Prompt text never leaves this computer. Press Ctrl+C to stop.`

export function startTracker(serverUrl, token, {
  fetchImpl = globalThis.fetch,
  interval = 2000,
  maxBackoffMs = 15000,
  log = console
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

  const endpoint = `${parsedUrl.origin}${parsedUrl.pathname.replace(/\/+$/, '')}/api`
  let pending = []
  let inflight = false
  let stopped = false
  let retryMs = 1000
  let retryTimer = null

  function scheduleRetry() {
    if (stopped || retryTimer || !pending.length) return
    const wait = retryMs
    retryMs = Math.min(maxBackoffMs, retryMs * 2)
    retryTimer = setTimeout(() => {
      retryTimer = null
      void flush()
    }, wait)
  }

  async function flush() {
    if (stopped || inflight || !pending.length) return
    inflight = true
    const batch = pending.splice(0, 20)
    try {
      const res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ act: 'track', token, reports: batch })
      })
      if (!res.ok) {
        let detail = `HTTP ${res.status}`
        try {
          const data = await res.json()
          if (data?.error) detail += ` (${data.error})`
        } catch {
          // Non-JSON error body
        }
        // Only requeue transient server errors; avoid infinite tight loops on 4xx bad tokens.
        if (res.status >= 500) {
          pending.unshift(...batch)
          log.error(`[track] Server error ${detail}; retrying in ${retryMs}ms`)
          scheduleRetry()
        } else {
          log.error(`[track] Rejected by server: ${detail}. Check your token and server URL.`)
        }
      } else {
        retryMs = 1000
        const prompts = batch.reduce((n, r) => n + r.prompts, 0), tokens = batch.reduce((n, r) => n + r.tokens, 0)
        log.log(`[track] +${prompts} prompts, +${tokens.toLocaleString('en')} tokens credited to ${endpoint}`)
      }
    } catch (err) {
      pending.unshift(...batch)
      log.error(`[track] Network error (${err?.message || err}); retrying in ${retryMs}ms`)
      scheduleRetry()
    } finally {
      inflight = false
      if (!stopped && pending.length && !retryTimer) void flush()
    }
  }

  const stopCore = watchUsage(reports => {
    pending.push(...reports)
    void flush()
  }, { interval })

  // Keep the event loop alive since watchUsage unrefs its interval timer.
  const keepAlive = setInterval(() => {}, 60_000)

  log.log(`[track] Watching Codex, Claude Code and Antigravity -> ${endpoint}`)
  log.log('[track] Press Ctrl+C to stop.')

  return function stop() {
    if (stopped) return
    stopped = true
    stopCore()
    clearInterval(keepAlive)
    if (retryTimer) {
      clearTimeout(retryTimer)
      retryTimer = null
    }
  }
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
