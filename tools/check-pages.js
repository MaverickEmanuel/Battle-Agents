// Opens the real pages in Chrome and plays: npm run pages, after npm run build.
/* global AudioBufferSourceNode, AudioNode, Element, HTMLElement, document, innerHeight, location, scrollY, window */
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import test from 'node:test'
import {setTimeout as wait} from 'node:timers/promises'
import {pathToFileURL} from 'node:url'
import {readSong} from '../client/audio/score.js'
import {SONGS} from '../client/audio/songs/index.js'
import {online} from '../server/testkit.js'
import {openChrome, until} from './chrome.js'

const PAGES = {'': 'SwarmBrawl', arena: 'Arena', agents: 'Agents', leagues: 'Leagues', leaderboard: 'Leaderboard', progress: 'Progress', connect: 'Connect', guide: 'How to play'}
// The page treats 127.0.0.1 as a game on one's own computer. tools/chrome.js sends every .test address there.
const ONLINE = {host: 'swarmbrawl.test'}
const SIZES = [[1280, 900], [390, 844], [320, 640]]
// What Safari's bars leave of a phone.
const PHONE = [390, 664]

async function player(t, url, [width, height] = SIZES[0]) {
  const chrome = await openChrome()
  t.after(() => chrome.close())
  const page = await chrome.page()
  await page.size(width, height)
  await page.goto(url)
  return page
}
async function login(page, name) {
  await page.see('button[name=as]')
  await page.run(name => {
    const field = document.querySelector('input[name=as]')
    field.value = name
    field.form.requestSubmit()
  }, name)
}
// Sends in whoever is offered first, then plays one of the moves that can be pressed.
async function playRound(page) {
  const agent = '#picker [data-do^="agentin:"]', move = '#controls [data-do^="move:"]'
  // A fight ignores presses in its first moment, against double clicks.
  await until(async () => await page.find(move) || await page.find(agent) && void await page.click(agent), 'a turn')
  const before = await turn(page)
  await page.click(move)
  await until(async () => await turn(page) !== before, 'the round is played')
}
// More than one press if need be: after a round the page glides back to the buttons, and a press can land beside this one.
const openEmotes = page => until(async () => await page.find('#emote-menu') || void await page.click('#emote'), 'the emotes open')
// Sends an emote, which the player's own page shows at once.
async function say(page, id) {
  await openEmotes(page)
  // The game takes a faster press than this for the second half of a double press.
  await wait(250)
  await page.click(`#emote-menu [data-do="emote:${id}"]`)
  await page.see('.say:not(.theirs)')
}
const turn = page => page.run(() => document.querySelector('#turn').textContent)

test('every page opens at three sizes, without errors and without scrolling sideways', async t => {
  const {url} = await online(t, ONLINE), page = await player(t, url)
  for (const [width, height] of SIZES) {
    await page.size(width, height)
    for (const [hash, title] of Object.entries(PAGES)) {
      await page.goto(`${url}/?${width}#${hash}`)
      await until(() => page.run(title => document.title.startsWith(title) && !document.querySelector('#loading')?.getClientRects().length, title).catch(() => false), `${title} opens at ${width}`)
      // Not innerWidth, which grows along with the page on a phone.
      const wide = await page.run(() => document.documentElement.scrollWidth) - width
      assert.ok(wide <= 0, `${title} is ${wide} pixels too wide at ${width}`)
      assert.ok(await page.run(width => {
        const {left, right, height} = document.querySelector('#music').getBoundingClientRect()
        return left >= 0 && right <= width && height > 0
      }, width), `${title} has no music button at ${width}`)
    }
  }
  const music = () => page.run(() => [document.querySelector('#music').ariaPressed, localStorage.getItem('agentLeagueBgm')])
  assert.deepEqual(await music(), ['true', null], 'on, although nobody has chosen')
  for (const on of ['false', 'true']) {
    await page.click('#music')
    assert.deepEqual(await music(), [on, on])
  }
  await page.run(() => {
    localStorage.removeItem('agentLeagueBgm')
    localStorage.setItem('mute', '1')
  })
  await page.goto(`${url}/?mute`)
  await until(async () => (await music().catch(() => []))[0] === 'false', 'no music for someone who has switched the sounds off')
  assert.deepEqual(page.errors, [])
})

// Where the page stands, or null if the tip and its button aren't on the screen together.
function readable() {
  const [tip, button] = ['.tip', '.suggested'].map(selector => document.querySelector(selector).getBoundingClientRect())
  return tip.height > 0 && tip.top >= 0 && button.bottom <= innerHeight && (button.top >= tip.bottom || button.bottom <= tip.top) ? scrollY : null
}
test('a visitor learns the rules by pressing what is suggested', async t => {
  const {url} = await online(t, ONLINE), page = await player(t, url, PHONE)
  await page.click('#play')
  await page.see('.tip')
  // Twice, because the page may still be scrolling.
  const together = () => until(async () => {
    const before = await page.run(readable)
    await wait(300)
    return before !== null && before === await page.run(readable)
  }, 'the tip and its button are on the screen together', 5000)
  await until(async () => {
    const [round, waits] = await page.run(() => [document.querySelector('#turn').textContent, !!document.querySelector('.suggested:not(:disabled)')])
    if (round.startsWith('Round 6.')) return true
    if (waits) {
      await together()
      await page.click('.suggested')
    }
  }, 'five rounds are played', 80000)
  // Barista has three full blocks now, so this one costs a round. Then the cards open above, and the page has to go there.
  await page.click('#controls [data-do="move:1"]')
  await page.see('.tip', 'sits out this round')
  await together()
  assert.deepEqual(page.errors, [])
})

test('two friends log in, meet by an invite and fight until one gives up', async t => {
  const {url} = await online(t, ONLINE), [ada, bob] = await Promise.all([player(t, url + '/login'), player(t, 'about:blank', SIZES[1])])
  await login(ada, 'ada')
  await ada.click('dialog [data-do=save]')
  await ada.click('[data-do=friend]')
  await ada.see('dialog [data-do=create]')
  assert.equal(await ada.run(() => document.activeElement.dataset.do), 'create', 'Enter opens a room')
  await ada.click('dialog [data-do=create]')
  await ada.see('#controls code')
  await bob.goto(await ada.run(() => document.querySelector('#controls code').textContent))
  await bob.see('dialog', 'ada wants to fight you')
  await bob.click('dialog [data-do=joinroom]')
  await login(bob, 'bob')
  await bob.click('dialog [data-do=save]')
  await bob.click('dialog [data-do=joinroom]')
  await Promise.all([playRound(ada), playRound(bob)])
  await say(ada, 'gg')
  await bob.see('.say.theirs', 'Good game!')
  assert.equal(await bob.run(() => document.querySelector('#heard').textContent), 'ada: Good game!')
  await say(bob, 'laugh')
  await ada.see('.say.theirs canvas')
  await Promise.all([playRound(ada), playRound(bob)])
  // A press beside the open emotes only closes them, also on a move.
  await ada.see('#controls [data-do^="move:"]')
  const round = await turn(ada)
  await openEmotes(ada)
  await ada.click('#controls [data-do^="move:"]')
  await until(async () => !await ada.find('#emote-menu'), 'the emotes close')
  await wait(300)
  assert.equal(await turn(ada), round)
  // Nor does the second half of a double press beside them, or one on a link behind them.
  await openEmotes(ada)
  await ada.run(() => {
    for (let n = 0; n < 2; n++) document.querySelector('#controls [data-do^="move:"]').click()
    document.querySelector('nav a[href="#leagues"]').click()
  })
  await wait(300)
  assert.deepEqual([await turn(ada), await ada.run(() => document.querySelector('#arena-view').hidden)], [round, false])
  await openEmotes(ada)
  await ada.click('#emote-menu .mute')
  await ada.click('#emote')
  await say(bob, 'gg')
  // The game ignores presses for a moment after an emote, too.
  await wait(800)
  assert.deepEqual([await ada.find('.say.theirs'), await ada.run(() => document.querySelector('#heard').textContent)], [false, ''], 'ada has muted bob')
  await bob.click('#controls [data-do=askgiveup]')
  await bob.click('dialog [data-do=giveup]')
  await ada.see('.result', 'Victory')
  assert.deepEqual([ada.errors, bob.errors], [[], []])
  // The second half of a double press on an emote lands on what was under it. The emote itself is refused, because bob is
  // gone. Only Chrome's console says so.
  await ada.see('#controls [data-do=rematch]')
  await openEmotes(ada)
  await ada.run(() => {
    document.querySelector('#emote-menu [data-do="emote:gg"]').click()
    document.querySelector('#controls [data-do=rematch]').click()
  })
  await wait(300)
  assert(await ada.find('.result', 'Victory'), 'the result is still there')
})

// Keeps every song that starts in the page, and says how loud each of its layers comes out of the last volume control.
function listen() {
  const {connect} = AudioNode.prototype, {start, stop} = AudioBufferSourceNode.prototype, next = new WeakMap(), playing = new Set()
  AudioNode.prototype.connect = function (to, ...rest) {
    next.set(this, to)
    return connect.call(this, to, ...rest)
  }
  AudioBufferSourceNode.prototype.start = function (...args) {
    if (this.loop) playing.add(this)
    return start.apply(this, args)
  }
  AudioBufferSourceNode.prototype.stop = function (...args) {
    playing.delete(this)
    return stop.apply(this, args)
  }
  window.songs = () => {
    const found = {}
    for (const source of playing) {
      let loud = 1
      for (let node = next.get(source); node.gain; node = next.get(node)) loud *= node.gain.value
      const song = found[source.buffer.duration.toFixed(3)] ??= []
      song.push(loud / document.querySelector('#volume').value * 100)
    }
    return found
  }
}
test('the music follows the pages and the fight, and stops when it should', async t => {
  // Told apart by their length. A song that is not expected here has no name.
  const names = new Map(await Promise.all(['title', 'calm', 'neon'].map(async id => [readSong((await SONGS[id].load()).default).seconds.toFixed(3), id])))
  const {url} = await online(t, ONLINE), page = await player(t, 'about:blank')
  await page.send('Page.addScriptToEvaluateOnNewDocument', {source: `(${listen})()`})
  await page.goto(url)
  // Every layer of every song that plays, as it should be once nothing fades any more.
  const plays = async (expected, what) => {
    let heard
    await until(async () => {
      heard = Object.fromEntries(Object.entries(await page.run(() => window.songs())).map(([length, layers]) => [names.get(length), layers]))
      return Object.keys(heard).join() === Object.keys(expected).join()
        && Object.entries(expected).every(([id, layers]) => layers.length === heard[id].length && layers.every((loud, i) => Math.abs(loud - heard[id][i]) < .03))
    }, what).catch(e => { throw Error(`${e.message}. Heard: ${JSON.stringify(heard)}`) })
  }
  const hide = hidden => page.run(hidden => {
    Object.defineProperty(document, 'hidden', {value: hidden, configurable: true})
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
  await page.see('#play')
  await wait(1000)
  await plays({}, 'silence before the first press')
  await page.click('nav a[href="#leagues"]')
  await plays({calm: [1]}, 'the song of the quiet pages')
  await page.click('#music')
  await plays({}, 'silence after the button')
  await page.click('#music')
  await plays({calm: [1]}, 'the same song again')
  await hide(true)
  await plays({}, 'silence in a hidden tab')
  await hide(false)
  await plays({calm: [1]}, 'the song when the tab is back')
  await page.click('header .brand')
  await plays({title: [1]}, 'the song of the landing page')
  await page.click('#play')
  await page.see('.tip')
  await plays({neon: [1, .4, 0]}, 'the song of the fight, while the player chooses')
  await until(async () => await page.find('.suggested[data-do^="move:"]') || void await page.click('.suggested'), 'a move is suggested')
  await page.click('.suggested')
  await plays({neon: [1, 1, 1]}, 'the attack')
  await plays({neon: [1, .4, 0]}, 'calm again after the attack')
  // As for somebody who has never pressed the music button.
  await page.run(() => localStorage.removeItem('agentLeagueBgm'))
  await page.click('[data-do=sound]')
  await page.goto(url + '/?again#leagues')
  await until(() => page.run(() => location.search && document.querySelector('#music').ariaPressed === 'true').catch(() => false), 'without the other sounds, the music is still on')
  assert.deepEqual(page.errors, [])
})

// Some phones and locked-down browsers have no Web Audio at all.
test('a browser without sound plays on, and does not try again and again', async t => {
  const {url} = await online(t, ONLINE), page = await player(t, 'about:blank')
  await page.send('Page.addScriptToEvaluateOnNewDocument', {source: `(${() => {
    for (const name of ['AudioContext', 'webkitAudioContext', 'OfflineAudioContext', 'webkitOfflineAudioContext']) delete window[name]
    const {warn} = console
    window.warnings = 0
    console.warn = (...args) => { window.warnings++; warn(...args) }
  }})()`})
  await page.goto(url + '/login')
  await login(page, 'ada')
  await page.click('dialog [data-do=save]')
  await page.click('[data-do=friend]')
  await page.click('dialog [data-do=create]')
  await page.see('#controls code')
  await wait(1000)
  // The landing page or the lobby, the search, and the song of the fight to come: one try for each time a song is wanted.
  const warnings = await page.run(() => window.warnings)
  assert.ok(warnings > 0 && warnings < 9, warnings + ' tries')
  assert.deepEqual(page.errors, [])
})

const OFFLINE = join(import.meta.dirname, '../dist/swarmbrawl.html')
test('the page for practice without internet opens from a file and plays a round', {skip: !existsSync(OFFLINE) && 'npm run build makes it'}, async t => {
  const page = await player(t, pathToFileURL(OFFLINE).href)
  await page.click('#play')
  await page.click('[data-do=practice]')
  await page.click('dialog [data-do^="solo:"]')
  await playRound(page)
  await say(page, 'party')
  assert.deepEqual(page.errors, [])
})

// Safari before 17 and Firefox before 125.
test('a browser that can not show the emotes plays without them', {skip: !existsSync(OFFLINE) && 'npm run build makes it'}, async t => {
  const page = await player(t, 'about:blank')
  await page.send('Page.addScriptToEvaluateOnNewDocument', {source: `(${() => {
    const {matches} = Element.prototype
    Element.prototype.matches = function (selector) {
      if (selector.includes(':popover-open')) throw new DOMException('Unknown selector', 'SyntaxError')
      return matches.call(this, selector)
    }
    for (const name of ['popover', 'showPopover', 'hidePopover', 'togglePopover']) delete HTMLElement.prototype[name]
    document.addEventListener('DOMContentLoaded', () => { for (const el of document.querySelectorAll('[popover]')) el.removeAttribute('popover') })
  }})()`})
  await page.goto(pathToFileURL(OFFLINE).href)
  await page.click('#play')
  await page.click('[data-do=practice]')
  await page.click('dialog [data-do^="solo:"]')
  await playRound(page)
  assert.deepEqual([await page.find('#emotes button'), await page.find('output'), page.errors], [false, false, []])
})
