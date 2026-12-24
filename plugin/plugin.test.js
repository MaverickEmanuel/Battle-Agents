import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { text } from 'node:stream/consumers'
import { computer, folder, game, until } from './testkit.js'

const here = import.meta.dirname, windows = process.platform === 'win32'
const json = path => JSON.parse(readFileSync(join(here, path), 'utf8'))
const claude = json('.claude-plugin/plugin.json'), codex = json('.codex-plugin/plugin.json'), antigravity = json('plugin.json')

// The hooks as each tool finds them. Antigravity runs them in the plugin's folder and reads JSON from them.
const nested = file => Object.entries(json(file).hooks).map(([event, [group]]) => [event, group.hooks[0]])
const hooks = [
  ...nested(claude.hooks).map(([event, hook]) => ({ name: 'claude ' + event, command: hook.command.replace('${CLAUDE_PLUGIN_ROOT}', here), answer: '' })),
  ...nested(codex.hooks).map(([event, hook]) => ({ name: 'codex ' + event, command: hook.command, answer: '' })),
  ...Object.entries(json('hooks.json').swarmbrawl).map(([event, [hook]]) => ({ name: 'antigravity ' + event, command: hook.command, answer: '{}\n', cwd: here }))
]

async function run({ command, cwd }, env) {
  const child = spawn('/bin/sh', ['-c', command], { cwd: cwd ?? env.HOME, env: { ...env, PLUGIN_ROOT: here } })
  const [[code], out, err] = await Promise.all([once(child, 'exit'), text(child.stdout), text(child.stderr)])
  return { code, out, err }
}

test('all three tools get the same version of the same plugin', () => {
  assert.deepEqual([codex, antigravity].map(m => [m.name, m.version]), Array(2).fill(['swarmbrawl', claude.version]))
})

test('both marketplaces lead to this folder', () => {
  const [forClaude] = json('../.claude-plugin/marketplace.json').plugins, [forCodex] = json('../.agents/plugins/marketplace.json').plugins
  for (const source of [forClaude.source, forCodex.source.path]) assert(existsSync(join(here, '..', source, 'bin', 'count.js')), source)
})

test('every tool counts when a session starts and when a reply ends', { skip: windows }, async t => {
  assert.deepEqual(hooks.map(h => h.name), ['claude', 'codex', 'antigravity'].flatMap(tool => [tool + ' SessionStart', tool + ' Stop']))
  await Promise.all(hooks.map(async hook => {
    const pc = computer(t), g = await game(t)
    await pc.connect(g.url)
    pc.prompt()
    assert.deepEqual(await run(hook, pc.env), { code: 0, out: hook.answer, err: '' }, hook.name)
    await until(() => g.me.prompts === 1, hook.name)
    await pc.counted()
  }))
})

// cmd.exe looks for a program in the current folder first, and Codex runs hooks in the project that is open.
test('on Windows, a project can not put its own Node in the place of the real one', { skip: !windows }, async t => {
  const project = folder(t), marker = join(project, 'ran.txt'), commands = nested(codex.hooks).map(([, hook]) => hook.commandWindows)
  writeFileSync(join(project, 'node.cmd'), `@echo ran> "${marker}"\r\n`)
  async function open(command, env = {}) {
    const all = { ...process.env, ...env, PLUGIN_ROOT: here }
    delete all.NoDefaultCurrentDirectoryInExePath
    const child = spawn(command, { shell: true, cwd: project, env: all })
    const [[code], out, err] = await Promise.all([once(child, 'exit'), text(child.stdout), text(child.stderr)])
    return { code, out, err }
  }
  await open('node -v')
  assert(existsSync(marker), 'the danger this test is about is gone')
  rmSync(marker)
  assert.equal(commands.length, 2)
  for (const command of commands) {
    const pc = computer(t), g = await game(t)
    await pc.connect(g.url)
    pc.prompt()
    assert.deepEqual(await open(command, pc.env), { code: 0, out: '', err: '' })
    assert(!existsSync(marker), command)
    assert.equal(g.me.prompts, 1)
  }
})

test('without Node a hook still ends well, so the tool has nothing to complain about', { skip: windows }, async t => {
  for (const hook of hooks) {
    const { code, out } = await run(hook, { HOME: folder(t), PATH: '/nowhere' })
    assert.deepEqual([code, out], [0, hook.answer], hook.name)
  }
})
