#!/usr/bin/env node
// Antigravity waits for its hooks and reads what they print, so this one answers at once and leaves the counting to a
// process of its own.
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const count = fileURLToPath(new URL('count.js', import.meta.url))
spawn(process.execPath, [count, ...process.argv.slice(2)], { detached: true, stdio: 'ignore', windowsHide: true }).unref()
console.log('{}')
