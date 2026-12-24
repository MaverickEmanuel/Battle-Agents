// Counts what is new and reports it to one game. The place in the logs and the reports up to there are saved in one
// write, before anything is sent, so a run that is killed at any moment neither loses work nor counts it twice.
import { newId, openPosition } from './position.js'
import { localDay, openUsage } from './usage.js'

const BATCH = 20
// The game ignores days more than 14 days ago. Its days are UTC, so this leaves one to spare.
export const WINDOW = 15 * 864e5

// A game is someone else's computer, and its address can lead to anything. So this reads only what a short answer needs,
// goes nowhere else with the key, and shows no characters that a terminal would obey.
const LONGEST = 10_000
const plain = said => String(said).replace(/\p{C}+/gu, ' ').slice(0, 200)

async function answerOf(res) {
  const decoder = new TextDecoder()
  let said = ''
  for await (const part of res.body ?? []) {
    said += decoder.decode(part, { stream: true })
    if (said.length > LONGEST) return null
  }
  try { return JSON.parse(said) } catch { return null }
}

async function ask(game, body, signal) {
  let res, data
  try {
    res = await fetch(game + '/api', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ act: 'track', ...body }), redirect: 'manual', signal })
    data = await answerOf(res)
  } catch (err) {
    throw new Error(`Could not reach ${game} (${err.cause?.code || err.name}).`, { cause: err })
  }
  if (res.ok && typeof data?.name === 'string') return { ...data, name: plain(data.name) }
  if (data?.error) throw new Error(`${game} says: ${plain(data.error)}`)
  throw new Error(res.status >= 500 ? `${game} has a problem (HTTP ${res.status}).` : `${game} doesn't answer like a SwarmBrawl game.`)
}

// Throws Busy while another process counts for this key.
export function openTracker({ game, key }, options) {
  const position = openPosition(key), { state } = position, read = openUsage(state, options)
  let looked = false

  // Adds to a report that is still waiting for the same conversation and day, so a long wait stays small.
  function enqueue(report) {
    const same = r => r.tool === report.tool && r.day === report.day && r.night === report.night && r.log === report.log
    const old = state.queue.slice(state.batch?.size ?? 0).find(same)
    if (!old) return state.queue.push(report)
    old.prompts += report.prompts
    old.tokens += report.tokens
  }

  const tell = (body, signal) => ask(game, { token: key, from: position.computer, os: process.platform, ...body }, signal)

  return {
    fresh: position.fresh, damaged: position.damaged, since: state.at, touch: position.touch, close: position.close,
    count() {
      const reports = read(), first = localDay(Date.now() - WINDOW)
      reports.forEach(enqueue)
      state.queue = state.queue.filter((r, i) => i < state.batch?.size || r.day >= first)
      if (!looked || reports.length) position.save()
      looked = true
    },
    async greet(signal) {
      const { name } = await tell({ hello: true }, signal)
      state.greeted = true
      position.save()
      return name
    },
    greeted: () => state.greeted,
    // Sends the next reports, and returns null when there are none. The game counts a batch once, however often it
    // arrives, so one without a clear answer is sent again under the same name.
    async send(signal) {
      if (!state.queue.length) return null
      state.batch ??= { id: newId(), size: Math.min(BATCH, state.queue.length) }
      position.save()
      const { size, id: batch } = state.batch, reports = state.queue.slice(0, size)
      await tell({ batch, reports }, signal)
      state.queue.splice(0, size)
      state.batch = null
      state.greeted = true
      position.save()
      return { prompts: reports.reduce((n, r) => n + r.prompts, 0), tokens: reports.reduce((n, r) => n + r.tokens, 0) }
    }
  }
}
