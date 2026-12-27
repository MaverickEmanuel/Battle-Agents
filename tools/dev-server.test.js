import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

const repo = resolve(import.meta.dirname, '..')
// The tests also run without npm install.
const vite = await import('vite').catch(() => null)

test('the hot-reload server serves the files the page uses', { skip: !vite }, async t => {
  const { default: config } = await import('../vite.config.js')
  const server = await vite.createServer({ ...config, configFile: false, root: resolve(repo, config.root), logLevel: 'silent', optimizeDeps: { noDiscovery: true }, server: { ...config.server, port: 0, watch: null } })
  t.after(() => server.close())
  await server.listen()
  const { port } = server.httpServer.address()
  const open = async file => {
    const res = await fetch(`http://localhost:${port}/@fs/${vite.normalizePath(repo).replace(/^\//, '')}/${file}`, { headers: { origin: 'http://localhost:9999' } })
    return [res.status, res.headers.get('access-control-allow-origin')]
  }
  for (const file of ['client/app.js', 'client/labs/sound-lab.js', 'shared/agents.js']) assert.deepEqual(await open(file), [200, null], file)
  for (const file of ['package.json', 'server/app.js', 'package.json?raw']) assert.deepEqual(await open(file), [403, null], file)
})
