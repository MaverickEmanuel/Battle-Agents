#!/usr/bin/env node
// Counts for as long as it runs, without a plugin: node watch.js <game address> <key>

// The computer's list of running programs shows what each one was started with. This title takes the place of the key
// there, and comes before the imports because they take time.
process.title = 'swarmbrawl'
const { Busy } = await import('../lib/position.js')
const { startTracker } = await import('../lib/watch.js')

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
