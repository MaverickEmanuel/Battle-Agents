#!/usr/bin/env node
// Connects this computer to a player in a game: node connect.js <game address> <key>
import { setTimeout as pause } from 'node:timers/promises'

const PATIENCE = 25_000

async function main() {
  if (Number.parseInt(process.versions.node, 10) < 22) throw new Error(`SwarmBrawl needs Node 22 or newer, and this is ${process.version}. Get it at https://nodejs.org`)
  // Loaded here, because an older Node can't.
  const { connection, saveConnection } = await import('../lib/connections.js')
  const { Busy } = await import('../lib/position.js')
  const { openTracker } = await import('../lib/tracker.js')
  const signal = AbortSignal.timeout(PATIENCE)

  // A hook may be counting right now. That ends by itself.
  async function open(connection) {
    for (;;) {
      try { return openTracker(connection) } catch (err) {
        if (!(err instanceof Busy)) throw err
        if (signal.aborted) throw new Error('Another tracker is running for this player on this computer. Stop it, then try again.', { cause: err })
        await pause(200)
      }
    }
  }

  const [game, key] = process.argv.slice(2)
  if (!game || !key) throw new Error('Copy the whole line from the Connect page: node connect.js <game address> <key>')
  const mine = connection(game, key), tracker = await open(mine)
  try {
    const name = await tracker.greet(signal)
    saveConnection(mine)
    tracker.count()
    let prompts = 0, tokens = 0
    for (let sent; (sent = await tracker.send(signal));) {
      prompts += sent.prompts
      tokens += sent.tokens
    }
    console.log(`Connected to ${mine.game} as ${name}.`)
    console.log(tracker.fresh ? 'What you do with your coding tools on this computer counts from now on.'
      : `Up to date: +${prompts} prompts, +${tokens.toLocaleString('en')} new tokens.`)
  } finally { tracker.close() }
}

main().then(() => process.exit(0), err => {
  console.error(err.message)
  process.exit(1)
})
