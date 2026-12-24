#!/usr/bin/env node
// What the hooks run: count what is new, report it, and end. It never prints, because a tool can show that to the
// player or its model, and it never fails, because the next run catches up.
// With "reply" it runs at the end of a reply, which the tool may still be writing to its log.
import { setTimeout as pause } from 'node:timers/promises'

// A game that was asleep needs about 5 seconds to answer.
const PATIENCE = 20_000
const BUSY = 5000
const WRITING = 1000

async function main() {
  // Loaded here, because an older Node can't.
  const { connections } = await import('../lib/connections.js')
  const { Busy } = await import('../lib/position.js')
  const { openTracker } = await import('../lib/tracker.js')
  const signal = AbortSignal.timeout(PATIENCE)
  if (process.argv.includes('reply')) await pause(WRITING)

  async function open(connection) {
    try { return openTracker(connection) } catch (err) {
      if (!(err instanceof Busy)) throw err
      // Two tools finished at once. The other run may have looked before this reply was logged.
      await pause(BUSY)
      return openTracker(connection)
    }
  }

  await Promise.allSettled(connections().map(async connection => {
    const tracker = await open(connection)
    try {
      tracker.count()
      if (!tracker.greeted()) await tracker.greet(signal)
      while (await tracker.send(signal));
    } finally { tracker.close() }
  }))
}

// Exits by hand: connections kept open for a next request would hold the process for some seconds.
main().catch(() => {}).finally(() => process.exit(0))
