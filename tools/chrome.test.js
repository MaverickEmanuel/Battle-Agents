import assert from 'node:assert/strict'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import os from 'node:os'
import {join} from 'node:path'
import test from 'node:test'

// Stand-ins for a Chrome that misbehaves. They are shell scripts.
const skip = process.platform === 'win32'
async function openStandIn(t, script) {
  const dir = mkdtempSync(join(os.tmpdir(), 'swarmbrawl-stand-in-')), path = join(dir, 'chrome')
  t.after(() => rmSync(dir, {recursive: true, force: true}))
  writeFileSync(path, '#!/bin/sh\n' + script, {mode: 0o755})
  process.env.CHROME = path
  const {openChrome} = await import('./chrome.js?' + encodeURIComponent(path))
  return openChrome()
}

test('a Chrome that cannot start says why, at once', {skip, timeout: 10000}, async t => {
  await assert.rejects(openStandIn(t, 'echo "No usable sandbox!" >&2\nexit 1\n'), /Chrome ended by itself.*No usable sandbox!/)
})
test('a Chrome that ignores the request to stop is stopped anyway', {skip, timeout: 20000}, async t => {
  const chrome = await openStandIn(t, 'trap "" TERM\necho "DevTools listening on ws://127.0.0.1:9/devtools" >&2\nwhile :; do sleep 1; done\n')
  await chrome.close()
})
