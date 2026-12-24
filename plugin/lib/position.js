// What this computer remembers, in ~/.swarmbrawl: how far the counting got, in one file per key, and an id of its own.
// The files are named by a hash of the key, since a player can be in several games and a game can change its address.
// They hold counts and places in logs, never the key itself.
import { createHash, randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const LOCK_FRESH_MS = 60_000
export const newId = () => randomBytes(16).toString('hex')
export const isId = x => typeof x === 'string' && /^[a-f0-9]{32}$/.test(x)
export function home() {
  const own = process.env.SWARMBRAWL_HOME || homedir() && join(homedir(), '.swarmbrawl')
  if (!own) throw new Error('This computer says you have no home folder. Set HOME, then try again.')
  return own
}

export function writeJson(file, data) {
  mkdirSync(join(file, '..'), { recursive: true, mode: 0o700 })
  const draft = file + '.tmp'
  writeFileSync(draft, JSON.stringify(data), { mode: 0o600 })
  renameSync(draft, file)
}

const time = n => Number.isFinite(n) && n > 0
const count = n => Number.isSafeInteger(n) && n >= 0
const isObject = x => !!x && typeof x === 'object' && !Array.isArray(x)
const isReport = r => typeof r?.tool === 'string' && /^\d{4}-\d\d-\d\d$/.test(r.day) && typeof r.night === 'boolean' &&
  count(r.prompts) && count(r.tokens) && /^[a-f0-9]{16}$/.test(r.log)

// at, files: see usage.js. queue: reports the game hasn't confirmed. batch: set while the first `size` of them
// may have reached it. greeted: the game has heard from this computer.
const isState = s => s?.version === 1 && time(s.at) &&
  isObject(s.files) && Object.values(s.files).every(file => count(file?.at) && time(file.from)) &&
  Array.isArray(s.queue) && s.queue.every(isReport) &&
  (s.batch === null || isId(s.batch?.id) && count(s.batch.size) && s.batch.size > 0 && s.batch.size <= s.queue.length)

function running(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (err) { return err.code === 'EPERM' }
}

const read = file => {
  try { return readFileSync(file, 'utf8') } catch { return '' }
}
const nameOf = key => join(home(), createHash('sha256').update(key).digest('hex').slice(0, 16))

// Kept apart from the positions, so a new key or a damaged position doesn't turn this computer into another one.
function computerId() {
  const file = join(home(), 'computer.json')
  let id = null
  try { id = JSON.parse(read(file)).id } catch { /* the first time */ }
  if (isId(id)) return id
  id = newId()
  writeJson(file, { id })
  return id
}

export class Busy extends Error {}

function takeLock(lock, me) {
  try {
    // A crash leaves the lock behind, and its process number may since belong to something else, so a tracker that
    // keeps running also keeps the file's time fresh.
    if (Math.abs(Date.now() - statSync(lock).mtimeMs) < LOCK_FRESH_MS && running(Number.parseInt(read(lock), 10))) throw new Busy()
    rmSync(lock, { force: true })
  } catch (err) {
    if (err.code !== 'ENOENT') throw err
  }
  try {
    writeFileSync(lock, me, { flag: 'wx', mode: 0o600 })
  } catch (err) { throw err.code === 'EEXIST' ? new Busy() : err }
}

// Throws Busy while another process counts for this key.
export function openPosition(key) {
  const name = nameOf(key), file = name + '.json', lock = name + '.lock', me = process.pid + ' ' + newId()
  mkdirSync(home(), { recursive: true, mode: 0o700 })
  takeLock(lock, me)
  let state = null
  const text = read(file)
  try { state = JSON.parse(text) } catch { /* handled as damaged */ }
  const fresh = !isState(state)
  if (fresh) state = { version: 1, at: Date.now(), files: {}, queue: [], batch: null, greeted: false }
  const held = () => read(lock) === me
  return {
    state, fresh, damaged: fresh && !!text, computer: computerId(),
    // Another process that took this one for dead has the newer state.
    save() {
      if (!held()) throw new Busy()
      writeJson(file, state)
    },
    touch() {
      if (held()) utimesSync(lock, new Date(), new Date())
    },
    close() {
      if (held()) rmSync(lock, { force: true })
    }
  }
}
