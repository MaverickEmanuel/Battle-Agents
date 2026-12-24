// Online play on this computer, with a stand-in for GitHub: npm run online
// To be two players at once, open the address in two browsers, or in a normal and a private window.
import {spawn} from 'node:child_process'
import http from 'node:http'
import os from 'node:os'
import {join, resolve} from 'node:path'
import {createFakeGithub} from './fake-github.js'

const {env} = process
const PORT = env.PORT || '4400'
const PUBLIC_URL = `http://127.0.0.1:${PORT}`
const GITHUB_CLIENT_ID = 'fake-id', GITHUB_CLIENT_SECRET = 'fake-secret'
const {handler} = createFakeGithub({clientId: GITHUB_CLIENT_ID, clientSecret: GITHUB_CLIENT_SECRET, callback: PUBLIC_URL + '/login/callback'})
const github = http.createServer(handler).listen(0, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${github.address().port}`
  const SAVE = env.SAVE || join(os.tmpdir(), 'swarmbrawl-online.db')
  const game = spawn(process.execPath, [resolve(import.meta.dirname, '../server/server.js')], {
    stdio: 'inherit',
    env: {PLAYERS: '*', ...env, PORT, PUBLIC_URL, SAVE, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_URL: url, GITHUB_API_URL: url},
  })
  game.on('exit', code => process.exit(code ?? 1))
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => game.kill(signal))
})
