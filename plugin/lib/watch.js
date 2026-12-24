// The tracker for people who would rather leave a window open than install a plugin.
import { setTimeout as pause } from 'node:timers/promises'
import { connection } from './connections.js'
import { Busy } from './position.js'
import { openTracker } from './tracker.js'

// Throws Busy while another process counts for this key.
export function startTracker(address, token, { every, interval = 2000, longest = 15_000, log = console, ...options } = {}) {
  const { game, key } = connection(address, token), tracker = openTracker({ game, key }, options)
  // An online game has many trackers, so each one waits, and what it counts meanwhile goes in the same report.
  every ??= game.startsWith('https:') ? 60_000 : 0
  const ending = new AbortController(), rest = ms => pause(ms, null, { signal: ending.signal }).catch(() => {})
  let problem = ''

  function stop() {
    if (ending.signal.aborted) return
    ending.abort()
    clearInterval(looking)
    clearInterval(staying)
    tracker.close()
  }

  function complain(err) {
    if (err instanceof Busy) {
      log.error('Another tracker took over for this player, so this one stopped.')
      return stop()
    }
    // Once is enough for as long as the game is closed.
    if (err.message !== problem) log.error(`${err.message} Nothing is lost. Trying again until it works.`)
    problem = err.message
  }

  function look() {
    try { tracker.count() } catch (err) { complain(err) }
  }

  async function deliver() {
    let retry = 1000
    while (!ending.signal.aborted) {
      try {
        const patience = AbortSignal.timeout(30_000)
        if (!tracker.greeted()) log.log(`Connected as ${await tracker.greet(patience)}.`)
        const sent = await tracker.send(patience)
        if (sent) log.log(`+${sent.prompts} prompts, +${sent.tokens.toLocaleString('en')} new tokens`)
        problem = ''
        retry = 1000
        await rest(sent ? every : interval)
      } catch (err) {
        if (ending.signal.aborted) return
        complain(err)
        await rest(Math.max(every, Math.min(retry, longest)))
        retry *= 2
      }
    }
  }

  log.log(tracker.fresh ? 'Counting starts now.' : `Catching up since ${new Date(tracker.since).toLocaleString()}.`)
  if (tracker.damaged) log.error('The remembered place could not be read, so it starts again.')
  log.log(`Reporting to ${game}. Press Ctrl+C to stop. The next start catches up on what you do in between.`)
  const staying = setInterval(tracker.touch, 10_000), looking = setInterval(look, interval)
  look()
  void deliver()
  return stop
}
