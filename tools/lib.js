// Shared helpers for the build scripts. Output goes to dist/ (gitignored).
import fs from 'node:fs'
import path from 'node:path'
import {build} from 'vite'

export const root = path.resolve(import.meta.dirname, '..')
export const dist = path.join(root, 'dist')

export const read = file => fs.readFileSync(path.join(root, file), 'utf8')

export function write(name, content) {
  fs.mkdirSync(dist, {recursive: true})
  fs.writeFileSync(path.join(dist, name), content)
  console.log('wrote dist/' + name)
}

// Bundle a browser entry point into one minified IIFE string.
export async function bundle(entry, define = {}) {
  const out = await build({
    root,
    configFile: false,
    logLevel: 'silent',
    define,
    build: {
      write: false,
      minify: true,
      lib: {entry: path.join(root, entry), formats: ['iife'], name: 'BattleAgents'},
    },
  })
  return [out].flat()[0].output[0].code
}

// style.css with the pixel font inlined, so a page works from file://.
export function inlineStyle() {
  const font = fs.readFileSync(path.join(root, 'client/bits.ttf')).toString('base64')
  return read('client/style.css').replace('bits.ttf', 'data:font/ttf;base64,' + font)
}

// The fighters' art as one script, so pages work from file://. The source stays assets/sprites/.
// The enlarged stills (<id>.png) are for people to look at, so they are left out.
export function spriteScript() {
  const data = {}
  for (const family of ['clawd', 'codex', 'spark']) {
    const dir = path.join(root, 'assets/sprites', family)
    for (const file of fs.readdirSync(dir).sort()) {
      const bytes = () => fs.readFileSync(path.join(dir, file))
      if (file.endsWith('.json')) data[family + '/' + file] = JSON.parse(bytes())
      else if (/\..+\.png$/.test(file)) data[family + '/' + file] = 'data:image/png;base64,' + bytes().toString('base64')
    }
  }
  return '<script>globalThis.SPRITE_DATA=' + JSON.stringify(data) + '</script>'
}

// For client/labs/volume.js.
export const volumeSlider = '<label class=volume>Volume <input id=volume class=slider type=range min=0 max=100 value=50><span id=level></span></label>'

export const stylesheetTag = '<link rel=stylesheet href="/style.css">'
