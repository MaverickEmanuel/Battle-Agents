import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const pages = ['README.md', 'CONTRIBUTING.md', 'CLAUDE.md', 'plugin/README.md', ...readdirSync(join(root, 'docs')).filter(f => f.endsWith('.md')).map(f => 'docs/' + f)]
// GitHub's anchor for a heading. It keeps the invisible character of some emojis.
const anchors = text => [...text.matchAll(/^#+ (.+)$/gm)].map(([, h]) => h.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-'))

test('every link between the docs leads somewhere', () => {
  const broken = []
  for (const page of pages) {
    const text = readFileSync(join(root, page), 'utf8')
    for (const [, link] of text.matchAll(/(?:\]\(|(?:href|src)=")(?!https?:|mailto:)([^)"\s]+)[)"]/g)) {
      const [path, anchor] = link.split('#'), file = path ? resolve(root, dirname(page), path) : join(root, page)
      if (!existsSync(file) || anchor && !anchors(readFileSync(file, 'utf8')).includes(anchor)) broken.push(page + ': ' + link)
    }
  }
  assert.deepEqual(broken, [])
})
