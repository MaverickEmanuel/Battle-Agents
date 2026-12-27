// Shows a song to somebody who can't hear it: node tools/draw-songs.js <folder> [song ...]
// Prints what a musician and a sound engineer would check, and draws the notes and the loudness as pictures (with Chrome, or as SVG).
// A song is an id of client/audio/songs/index.js, or the path of a file.
/* global document */
import {mkdirSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {KINDS, renderElement} from '../client/audio/element-audio.js'
import {loudnessOf} from '../client/audio/loudness.js'
import {drawSong, MIX} from '../client/audio/music.js'
import {noteName, readSong, tonesOf} from '../client/audio/score.js'
import {SONGS} from '../client/audio/songs/index.js'
import {findMotif} from '../client/audio/songs/motif.js'
import {SR} from '../client/audio/synth.js'
import {TYPES} from '../shared/agents.js'
import {chromePath, openChrome} from './chrome.js'

const COLORS = {lead: '#ff5fa2', second: '#5fd0ff', bell: '#ffe066', bass: '#9b7bff', arp: '#58d68d', keys: '#f5a05a', pad: '#4a5a8a', brass: '#ff8c42', choir: '#8a6bbf', grit: '#c0392b'}
const colorOf = (id, i) => COLORS[id] ?? COLORS[id.replace(/\d+$/, '')] ?? `hsl(${i * 67} 60% 62%)`
const overlap = (a, b) => Math.min(a.at + a.len, b.at + b.len) - Math.max(a.at, b.at)
const db = x => 20 * Math.log10(x || 1e-9)

// Runs a drawing to its end. Every slice is timed, and a second try can only make its time shorter.
export function draw(song, tries = 3) {
  let drawn, slices = []
  for (let i = 0; i < tries; i++) {
    const work = drawSong(song), times = []
    for (let from = performance.now(), step; ; from = performance.now()) {
      step = work.next()
      times.push(performance.now() - from)
      if (step.done) { drawn = step.value; break }
    }
    slices = times.map((t, k) => Math.min(t, slices[k] ?? Infinity))
  }
  return {...drawn, slices}
}

// The song the way a player hears it, with every layer as loud as it is at that moment.
export function mixOf({base, lead, heat}, at) {
  return base.map(c => c.map((x, i) => x * at.base + (lead ? lead[0][i] * at.lead : 0) + (heat ? heat[0][i] * at.heat : 0)))
}

export function remarks(s) {
  const out = [], where = at => `bar ${Math.floor(at / s.bar) + 1}+${at % s.bar}`, chordAt = at => s.chords.findLast(c => c.at <= at + 1e-6)
  const tunes = s.lines.filter(l => !l.drum), fits = (pitch, at) => chordAt(at).tones.includes(pitch % 12) || chordAt(at).bass === pitch % 12
  const pitchAt = (n, at) => n.path.findLast(([x]) => n.at + x <= at)[1]
  const melody = line => line.notes.filter((n, i, all) => all[i - 1]?.at !== n.at && all[i + 1]?.at !== n.at)
  for (const line of tunes) {
    const notes = melody(line)
    if (notes.length < line.notes.length * .8) continue
    const pitches = notes.flatMap(n => n.path.map(p => p[1])), low = Math.min(...pitches), high = Math.max(...pitches)
    let run = 0, longest = 0
    notes.forEach((n, i) => { const last = notes[i - 1]; run = last && last.at + last.len >= n.at - 1e-6 ? run + n.len : n.len; longest = Math.max(longest, run) })
    out.push(`${line.id}: ${noteName(low)} to ${noteName(high)} (${high - low} semitones), ${notes.length} notes, the highest ${pitches.filter(p => p === high).length}x, longest stretch without a breath ${(longest / s.bar).toFixed(1)} bars`)
    if (line.play === 'bass' || line.play === 'pluck' || line.play === 'grit') continue
    notes.forEach((n, i) => {
      const next = notes[i + 1]
      for (let beat = Math.ceil(n.at / s.beat) * s.beat; beat < n.at + n.len; beat += s.beat) {
        if (fits(pitchAt(n, beat), beat)) continue
        const step = next && Math.abs(next.path[0][1] - n.path.at(-1)[1])
        if (n.path.some(([x, p]) => n.at + x > beat && Math.abs(p - pitchAt(n, beat)) <= 2)) continue
        const home = next && next.at - (n.at + n.len) < 1e-6 && step <= 2 && step > 0
        out.push(`  ${home ? 'passing' : 'OUTSIDE'} ${line.id} ${where(n.at)} ${noteName(pitchAt(n, beat))} over ${chordAt(beat).name}${next ? ', then ' + noteName(next.path[0][1]) : ''}`)
        break
      }
      if (next && Math.abs(next.path[0][1] - n.path.at(-1)[1]) > 12) out.push(`  LEAP ${line.id} ${where(n.at)} ${noteName(n.path[0][1])} to ${noteName(next.path[0][1])}`)
    })
  }
  const seen = new Set()
  tunes.forEach((a, i) => tunes.slice(i).forEach(b => tonesOf(a).forEach(n => tonesOf(b).forEach(m => {
    const far = Math.abs(n.pitch - m.pitch), both = overlap(n, m), key = [a.id, b.id, where(Math.max(n.at, m.at))].join(' ')
    if (far % 12 !== 1 || far > 25 || both < s.beat * .75 || seen.has(key)) return
    seen.add(key)
    out.push(`  RUB ${key}: ${noteName(n.pitch)} and ${noteName(m.pitch)} for ${both} steps`)
  }))))
  const bass = s.lines.find(l => l.id === 'bass'), lead = s.lines.find(l => l.id === 'lead')
  if (bass && lead) {
    const at = (line, x) => line.notes.find(n => n.at <= x && n.at + n.len > x)?.path[0][1], tops = lead.notes.map(n => [n.at, n.path[0][1], at(bass, n.at)]).filter(x => x[2])
    const same = tops.filter(([x, t, b], i) => { const p = tops[i - 1]; return p && t !== p[1] && b !== p[2] && Math.sign(t - p[1]) === Math.sign(b - p[2]) && [0, 7].includes((t - b) % 12) && (t - b) % 12 === (p[1] - p[2]) % 12 && x - p[0] <= s.bar })
    out.push(`bass and lead move in parallel fifths or octaves ${same.length}x${same.length ? ' (' + same.map(x => where(x[0])).join(', ') + ')' : ''}`)
    const hits = s.lines.filter(l => l.play === 'kick' && l.layer === 'base').flatMap(l => l.notes)
    if (hits.length) out.push(`${Math.round(hits.filter(h => bass.notes.some(n => n.at === h.at)).length / hits.length * 100)}% of the kicks have a bass note`)
  }
  const found = findMotif(s)
  out.push(`motif ${found.length}x: ${found.map(f => `${where(f.at)} ${f.line} ${f.shape} from ${noteName(f.first)}${f.rate > 1.3 ? ' slowly' : ''}`).join(' / ')}`)
  return out
}

// Loudness from moment to moment and the spectrum, by a Fourier transform over 4096 samples.
function spectrum([l, r = l]) {
  const N = 4096, power = new Float64Array(N / 2)
  for (let from = 0; from + N <= l.length; from += N * 4) {
    const re = new Float64Array(N), im = new Float64Array(N)
    for (let i = 0; i < N; i++) {
      let k = 0
      for (let b = 0; b < 12; b++) k |= (i >> b & 1) << 11 - b
      re[k] = (l[from + i] + r[from + i]) / 2 * (.5 - .5 * Math.cos(2 * Math.PI * i / N))
    }
    for (let size = 2; size <= N; size *= 2) for (let i = 0; i < N; i += size) for (let j = 0; j < size / 2; j++) {
      const a = i + j, b = a + size / 2, c = Math.cos(2 * Math.PI * j / size), s = -Math.sin(2 * Math.PI * j / size)
      const x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c
      re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y
    }
    for (let i = 0; i < N / 2; i++) power[i] += re[i] ** 2 + im[i] ** 2
  }
  return power
}
const share = (power, from, to) => power.reduce((n, p, i) => n + (i * SR / 4096 >= from && i * SR / 4096 < to ? p : 0), 0)
// The loudest 60 ms, the measure of the sound effects.
const punch = c => { let top = 0; for (let i = 0; i < c.length; i += 1440) { let e = 0; for (let j = i; j < i + 1440 && j < c.length; j++) e += c[j] ** 2; top = Math.max(top, e / 1440) } return Math.sqrt(top) }

export function measure({layers, slices, seconds}) {
  const out = [], all = Object.values(layers).flat(), size = all.reduce((n, c) => n + c.byteLength, 0) / 1e6
  out.push(`${seconds.toFixed(2)} s, ${size.toFixed(1)} MB, drawn in ${slices.reduce((a, b) => a + b).toFixed(0)} ms: ${slices.length} slices, the longest ${Math.max(...slices).toFixed(1)} ms, 99% under ${slices.toSorted((a, b) => a - b)[Math.floor(slices.length * .99)].toFixed(2)} ms`)
  const alone = Object.fromEntries(Object.entries(layers).map(([id, c]) => [id, {channels: c, loud: loudnessOf(c)}]))
  for (const [id, {loud}] of Object.entries(alone)) out.push(`  ${id.padEnd(9)}${loud.value.toFixed(1)} LUFS`)
  const mixes = {}
  for (const [id, at] of Object.entries(layers.lead ? MIX : {whole: MIX.attack})) {
    const channels = mixOf(layers, at), loud = loudnessOf(channels), power = spectrum(channels), sum = share(power, 20, 12000)
    mixes[id] = {channels, loud, power}
    const part = (a, b) => Math.round(share(power, a, b) / sum * 100) + '%'
    out.push(`  ${id.padEnd(9)}${loud.value.toFixed(1)} LUFS, peak ${Math.max(...channels.map(c => c.reduce((n, x) => Math.max(n, Math.abs(x)), 0))).toFixed(3)}, low ${part(20, 200)}, middle ${part(200, 2000)}, high ${part(2000, 12000)}`)
  }
  const seam = all.map(c => { let most = 0; for (let i = 1; i < c.length; i++) most = Math.max(most, Math.abs(c[i] - c[i - 1])); return [Math.abs(c[0] - c.at(-1)), most] })
  out.push(`step at the seam ${Math.max(...seam.map(s => s[0])).toFixed(4)}, the largest inside the song ${Math.max(...seam.map(s => s[1])).toFixed(4)}`)
  const hits = TYPES.flatMap(type => KINDS.slice(0, 2).map(kind => punch(renderElement(type, kind)[0])))
  const music = (mixes.attack ?? mixes.whole).channels[0], chunks = []
  for (let i = 0; i + 1440 < music.length; i += 1440) chunks.push(punch(music.subarray(i, i + 1440)))
  chunks.sort((a, b) => a - b)
  out.push(`attacks are ${(db(Math.min(...hits)) - db(chunks[chunks.length >> 1])).toFixed(1)} to ${(db(Math.max(...hits)) - db(chunks[chunks.length >> 1])).toFixed(1)} dB over the music, the quietest ${(db(Math.min(...hits)) - db(chunks.at(-1))).toFixed(1)} dB over its loudest moment`)
  return {lines: out, alone, mixes}
}

const text = (x, y, s, size = 11, color = '#cfd6f5', more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${more}>${String(s).replace(/[<&]/g, c => ({'<': '&lt;', '&': '&amp;'})[c])}</text>`
const box = (x, y, w, h, color, more = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${color}" ${more}/>`
const page = (w, h, inside) => ({w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="monospace"><rect width="100%" height="100%" fill="#151a30"/>${inside}</svg>`})

export function drawNotes(name, s, perRow = 8) {
  const left = 56, W = 1640, px = (W - left - 10) / (perRow * s.bar), lines = s.lines.filter(l => !l.drum), drums = s.lines.filter(l => l.drum)
  const pitches = lines.flatMap(l => l.notes.flatMap(n => n.path.map(p => p[1]))), low = Math.min(...pitches) - 1, high = Math.max(...pitches) + 1
  const key = 6.4, roll = (high - low + 1) * key, rowH = roll + 40 + drums.length * 9 + 18
  const motif = findMotif(s)
  let out = lines.map((l, i) => text(left + i * 105, 16, `■ ${l.id} (${l.layer})`, 11, colorOf(l.id, i))).join('') + text(left + lines.length * 105 + 8, 16, `${name}, ${s.bpm} bpm, white outline = motif`, 11)
  for (let row = 0; row * perRow < s.bars; row++) {
    const top = 28 + row * rowH, from = row * perRow * s.bar, to = from + perRow * s.bar, x = at => left + (at - from) * px, y = n => top + 24 + (high - n) * key
    const inside = at => at >= from && at < to && at < s.steps
    for (let n = low; n <= high; n++) {
      if ([1, 3, 6, 8, 10].includes(n % 12)) out += box(left, y(n), W - left - 10, key, '#1b2140')
      if (n % 12 === 0) out += text(24, y(n) + 7, noteName(n), 10) + box(left, y(n) + key, W - left - 10, .6, '#39426e')
    }
    for (let at = from; at <= to; at += s.beat) out += box(x(at), top + 14, at % s.bar ? .5 : 1.4, rowH - 34, at % s.bar ? '#2c3560' : '#6b78b8')
    for (let b = 0; b < perRow; b++) if (inside(from + b * s.bar)) out += text(x(from + b * s.bar) + 3, top + 10, row * perRow + b + 1, 10, '#8a96cc')
    for (const p of s.parts) if (inside(p.at)) out += text(x(p.at) + 22, top + 10, p.name, 12, '#ffda53', 'font-weight="bold"')
    for (const c of s.chords) if (inside(c.at)) out += text(x(c.at) + 3, top + 22, c.name, 11, '#ffffff')
    lines.forEach((l, i) => {
      const quiet = ['pad', 'choir'].includes(l.play) ? .45 : .92
      for (const n of l.notes) if (inside(n.at)) n.path.forEach(([d, pitch], k) => {
        const end = n.path[k + 1]?.[0] ?? n.len
        const known = motif.some(m => m.line === l.id && n.at + d >= m.at && n.at + d < m.at + m.rate * s.bar)
        out += box(x(n.at + d) + .5, y(pitch) + .4, Math.max(1.5, (end - d) * px - 1.4), key - .8, colorOf(l.id, i), `opacity="${quiet * Math.min(1, .4 + n.v * .6)}"${known ? ' stroke="#fff" stroke-width="1"' : ''}`)
      })
    })
    drums.forEach((l, i) => {
      const at = y(low) + key + 8 + i * 9
      out += text(4, at + 6, l.id.slice(0, 8), 9, {base: '#cfd6f5', lead: '#ff5fa2', heat: '#ffb35f'}[l.layer])
      for (const n of l.notes) if (inside(n.at)) out += box(x(n.at) + .5, at + 7 - 6 * Math.min(1.2, n.v), px * .7, 6 * Math.min(1.2, n.v), {base: '#cfd6f5', lead: '#ff5fa2', heat: '#ffb35f'}[l.layer])
    })
  }
  return page(W, Math.ceil(28 + Math.ceil(s.bars / perRow) * rowH), out)
}

export function drawSound(name, s, {lines, alone, mixes}) {
  const W = 1640, left = 56, wide = W - left - 10, H = 230
  let out = ''
  const y = (v, top) => top + H - (Math.max(-60, v) + 60) * H / 45
  const chart = (top, title, curves) => {
    out += text(left, top - 6, title, 12, '#ffda53')
    for (let v = -60; v <= -15; v += 10) out += box(left, y(v, top), wide, .6, '#39426e') + text(18, y(v, top) + 4, v, 10)
    for (const p of s.parts) out += box(left + p.at / s.steps * wide, top, 1, H, '#6b78b8') + text(left + p.at / s.steps * wide + 4, top + 12, p.name, 11, '#ffffff')
    curves.forEach(([name, color, course], i) => {
      out += `<polyline fill="none" stroke="${color}" stroke-width="1.3" points="${course.map((v, k) => `${(left + (k + 2) / (course.length + 3) * wide).toFixed(1)},${y(v, top).toFixed(1)}`).join(' ')}"/>` + text(left + 420 + i * 110, top - 6, name, 12, color)
    })
  }
  const colors = {base: '#cfd6f5', lead: '#ff5fa2', heat: '#ffb35f', choosing: '#58d68d', attack: '#ffda53', whole: '#ffda53', last: '#ff6b5f'}
  chart(30, `${name}: layers, LUFS over 400 ms`, Object.entries(alone).map(([id, a]) => [id, colors[id], a.loud.course]))
  chart(300, 'what is heard, LUFS over 400 ms', Object.entries(mixes).map(([id, a]) => [id, colors[id], a.loud.course]))
  const top = 570
  out += text(left, top - 6, 'spectrum in thirds of an octave, dB', 12, '#ffda53')
  const curve = power => { const sum = share(power, 20, 12000); return Array.from({length: 27}, (_, i) => { const f = 31.5 * 2 ** (i / 3); return [f, 10 * Math.log10(share(power, f / 2 ** (1 / 6), f * 2 ** (1 / 6)) / sum + 1e-9)] }) }
  const fx = f => left + Math.log2(f / 28) / 8.75 * wide, fy = v => top + H - (Math.max(-60, v) + 60) * H / 62
  for (const f of [50, 100, 200, 500, 1000, 2000, 5000, 10000]) out += box(fx(f), top, .6, H, '#39426e') + text(fx(f) + 3, top + H - 3, f < 1000 ? f : f / 1000 + 'k', 10)
  for (let v = -60; v <= 0; v += 10) out += box(left, fy(v), wide, .4, '#2c3560') + text(18, fy(v) + 4, v, 10)
  for (const [id, {power}] of Object.entries(mixes)) out += `<polyline fill="none" stroke="${colors[id]}" stroke-width="1.6" points="${curve(power).map(([f, v]) => `${fx(f).toFixed(1)},${fy(v).toFixed(1)}`).join(' ')}"/>`
  lines.forEach((l, i) => { out += text(left, top + H + 24 + i * 16, l, 12) })
  return page(W, top + H + 30 + lines.length * 16, out)
}

if (import.meta.main) {
  const [folder, ...names] = process.argv.slice(2)
  if (!folder) { console.error('node tools/draw-songs.js <folder> [song ...]'); process.exit(1) }
  mkdirSync(folder, {recursive: true})
  const chrome = chromePath && await openChrome(), tab = await chrome?.page()
  try {
    for (const name of names.length ? names : Object.keys(SONGS).filter(id => SONGS[id].load)) {
      const file = name.endsWith('.js'), id = file ? name.split('/').at(-1).slice(0, -3) : name
      const {default: song} = file ? await import(pathToFileURL(resolve(name))) : await SONGS[id].load()
      const s = readSong(song), sound = measure(draw(song)), called = SONGS[id]?.name ?? id
      console.log([`${called} (${id}), ${song.key}, ${s.bpm} bpm, ${s.bars} bars`, ...sound.lines, ...remarks(s), ''].join('\n'))
      for (const [kind, {w, h, svg}] of [['notes', drawNotes(called, s)], ['sound', drawSound(called, s, sound)]]) {
        if (!tab) { writeFileSync(join(folder, `${id}-${kind}.svg`), svg); continue }
        await tab.size(w, h)
        await tab.run(svg => { document.body.style.margin = 0; document.body.innerHTML = svg }, svg)
        writeFileSync(join(folder, `${id}-${kind}.png`), await tab.picture({x: 0, y: 0, width: w, height: h}))
      }
    }
  } finally {
    await chrome?.close()
  }
}
