#!/usr/bin/env node
// Counts for as long as it runs, without a plugin: node watch.js <game address> <key>
import { Busy } from '../lib/position.js'
import { startTracker } from '../lib/watch.js'

const [game, key] = process.argv.slice(2)
try {
  if (!game || !key) throw new Error('Copy the whole line from the Connect page: node watch.js <game address> <key>')
  const stop = startTracker(game, key)
  for (const name of ['SIGINT', 'SIGTERM']) process.once(name, () => {
    stop()
    process.exit(0)
  })
} catch (err) {
  console.error(err instanceof Busy ? 'A tracker for this player is already running on this computer.' : err.message)
  process.exitCode = 1
}
