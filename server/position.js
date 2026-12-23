// Remembers how far a guest's tracker got, in ~/.battle-agents on the guest's own computer.
// One file per pairing key, named by a hash of the key: a guest can play on several hosts, and a
// host keeps its file when its address changes. It holds counts and log offsets, never the key itself.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { validReport } from '../shared/achievements.js'
import { id, isId, writeSave } from './save.js'

const LOCK_FRESH_MS = 60_000
const time = n => Number.isFinite(n) && n > 0
const offset = n => Number.isSafeInteger(n) && n >= 0

// at, files: the position. queue: reports up to there that the server hasn't confirmed.
// batch: set while the first `size` reports in the queue may have reached the server.
function valid(s) {
  return s?.version === 1 && isId(s.sender) && time(s.from) && time(s.at) &&
    !!s.files && typeof s.files === 'object' && Object.values(s.files).every(offset) &&
    Array.isArray(s.queue) && s.queue.every(validReport) &&
    (s.batch === null || (isId(s.batch?.id) && offset(s.batch.size) && s.batch.size > 0 && s.batch.size <= s.queue.length))
}

function running(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (err) { return err.code === 'EPERM' }
}

export function openPosition(token, dir = process.env.BATTLE_AGENTS_HOME || join(homedir(), '.battle-agents')) {
  const name = join(dir, 'guest-' + createHash('sha256').update(token).digest('hex').slice(0, 16))
  const file = name + '.json', lock = name + '.lock', me = process.pid + ' ' + id()
  const holder = () => {
    try { return readFileSync(lock, 'utf8') } catch { return '' }
  }
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  try {
    // A crash leaves the lock behind, and its process number may since belong to something else, so a
    // running tracker also keeps the file's time fresh.
    if (Math.abs(Date.now() - statSync(lock).mtimeMs) < LOCK_FRESH_MS && running(Number.parseInt(holder(), 10))) {
      throw new Error('A tracker for this player is already running on this computer. Use that one, or stop it first.')
    }
    rmSync(lock, { force: true })
  } catch (err) {
    if (err.code !== 'ENOENT') throw err
  }
  writeFileSync(lock, me, { flag: 'wx', mode: 0o600 })

  let state = null, found = true
  try {
    state = JSON.parse(readFileSync(file, 'utf8'))
  } catch (err) { found = err.code !== 'ENOENT' }
  const damaged = found && !valid(state)
  const fresh = !found || damaged
  if (fresh) state = { version: 1, sender: id(), from: Date.now(), at: Date.now(), files: {}, queue: [], batch: null }
  const held = () => holder() === me

  return {
    file, state, fresh, damaged, held,
    save: () => writeSave(file, state),
    touch: () => {
      if (held()) utimesSync(lock, new Date(), new Date())
    },
    close: () => {
      if (held()) rmSync(lock, { force: true })
    }
  }
}
