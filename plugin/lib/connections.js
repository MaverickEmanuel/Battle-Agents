// Which games to report to. connect.js writes them to connections.json, and Claude Code passes its own as plugin options.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { home, isId, writeJson } from './position.js'

// Claude Code doesn't tell a hook about an option that was left at its default.
const GAME = 'https://swarmbrawl.fly.dev'
const file = () => join(home(), 'connections.json')

// Throws if this can't be a connection.
export function connection(game, key) {
  const url = URL.canParse(game) ? new URL(game) : null
  if (!/^https?:$/.test(url?.protocol)) throw new Error(`${game} is not a web address. It should look like ${GAME}`)
  if (!isId(key)) throw new Error('That key is not complete. Copy the whole line from the Connect page.')
  return { game: url.origin + url.pathname.replace(/\/+$/, ''), key }
}

function known(list) {
  return list.flatMap(({ game, key }) => {
    try { return [connection(game, key)] } catch { return [] }
  })
}

function saved() {
  try { return known(JSON.parse(readFileSync(file(), 'utf8'))) } catch { return [] }
}

export function connections(env = process.env) {
  const own = known([{ game: env.CLAUDE_PLUGIN_OPTION_GAME || GAME, key: env.CLAUDE_PLUGIN_OPTION_KEY }])
  return [...own, ...saved().filter(({ key }) => key !== own[0]?.key)]
}

// A new key for the same game replaces the old one, and so does a new address for the same key.
export function saveConnection({ game, key }) {
  writeJson(file(), [...saved().filter(old => old.game !== game && old.key !== key), { game, key }])
}
