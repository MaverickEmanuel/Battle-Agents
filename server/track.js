#!/usr/bin/env node
import { closeSync, openSync, readSync, statSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { watchPrompts } from './tracker.js'
import { antigravityPromptFiles, parseAntigravityPrompt } from '../shared/combat-kit.js'

const USAGE = `Battle Agents Guest Prompt Tracker

Usage:
  node track.js <serverUrl> <token>

Example:
  node track.js http://192.168.1.42:4321 0123456789abcdef0123456789abcdef

Watches local Codex, Claude, and Antigravity prompts and credits your LAN
Battle Agents profile. Press Ctrl+C to stop.`

function parseJsonLine(bytes) {
  try {
    return JSON.parse(bytes.toString('utf8'))
  } catch {
    return null
  }
}

function watchAntigravityPrompts(onCount, { root, interval = 2000 } = {}) {
  const start = Date.now()
  const positions = new Map()
  const seen = new Set()

  function poll(initial = false) {
    let count = 0
    for (const filePath of antigravityPromptFiles(root)) {
      let fd
      try {
        const { size, dev, ino } = statSync(filePath)
        const fileKey = `${dev}:${ino}`
        let state = positions.get(fileKey)
        if (!state || size < state.offset) {
          state = { offset: initial ? size : 0, skip: false }
          positions.set(fileKey, state)
        }
        if (size === state.offset) continue
        fd = openSync(filePath, 'r')
        const bytes = Buffer.alloc(Math.min(size - state.offset, 2 ** 20))
        const length = readSync(fd, bytes, 0, bytes.length, state.offset)
        let begin = 0
        for (let end = bytes.indexOf(10); end >= 0; end = bytes.indexOf(10, begin)) {
          if (!state.skip) {
            const parsed = parseAntigravityPrompt(parseJsonLine(bytes.subarray(begin, end)), start)
            if (parsed) {
              const dedupeKey = `${fileKey}:${parsed.key}`
              if (!seen.has(dedupeKey)) {
                seen.add(dedupeKey)
                if (seen.size > 4096) seen.delete(seen.values().next().value)
                count++
              }
            }
          }
          state.skip = false
          begin = end + 1
        }
        if (!begin && length === 2 ** 20) {
          state.skip = true
          begin = length
        }
        state.offset += begin
      } catch {
        // Ignore transient rotation or unreadable transcript files.
      } finally {
        if (fd !== undefined) closeSync(fd)
      }
    }
    if (count) onCount(count)
  }

  poll(true)
  const timer = setInterval(poll, interval)
  return () => clearInterval(timer)
}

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
  let pending = 0
  let inflight = false
  let stopped = false
  let retryMs = 1000
  let retryTimer = null

  function scheduleRetry() {
    if (stopped || retryTimer || pending <= 0) return
    const wait = retryMs
    retryMs = Math.min(maxBackoffMs, retryMs * 2)
    retryTimer = setTimeout(() => {
      retryTimer = null
      void flush()
    }, wait)
  }

  async function flush() {
    if (stopped || inflight || pending <= 0) return
    inflight = true
    const batch = Math.min(pending, 10000)
    pending -= batch
    try {
      const res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ act: 'track', token, n: batch })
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
          pending += batch
          log.error(`[track] Server error ${detail}; retrying in ${retryMs}ms`)
          scheduleRetry()
        } else {
          log.error(`[track] Rejected by server: ${detail}. Check your token and server URL.`)
        }
      } else {
        retryMs = 1000
        log.log(`[track] +${batch} prompt${batch === 1 ? '' : 's'} credited to ${endpoint}`)
      }
    } catch (err) {
      pending += batch
      log.error(`[track] Network error (${err?.message || err}); retrying in ${retryMs}ms`)
      scheduleRetry()
    } finally {
      inflight = false
      if (!stopped && pending > 0 && !retryTimer) void flush()
    }
  }

  function onCount(n) {
    if (!Number.isSafeInteger(n) || n <= 0) return
    pending += n
    void flush()
  }

  const stopCore = watchPrompts(onCount, { interval })
  // Only run our Antigravity tailer if tracker.js does not already watch Antigravity.
  const stopAntigravity = watchPrompts.supportsAntigravity
    ? () => {}
    : watchAntigravityPrompts(onCount, { interval })

  // Keep the event loop alive since watchPrompts unrefs its interval timer.
  const keepAlive = setInterval(() => {}, 60_000)

  log.log(`[track] Watching Codex, Claude, and Antigravity prompts -> ${endpoint}`)
  log.log('[track] Press Ctrl+C to stop.')

  return function stop() {
    if (stopped) return
    stopped = true
    stopCore()
    stopAntigravity()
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
