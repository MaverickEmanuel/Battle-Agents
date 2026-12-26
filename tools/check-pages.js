// Opens the real pages in Chrome and plays: npm run pages, after npm run build.
/* global document, innerHeight */
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import test from 'node:test'
import {pathToFileURL} from 'node:url'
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
    }
  }
  assert.deepEqual(page.errors, [])
})

function readable() {
  const [tip, button] = ['.tip', '.suggested'].map(selector => document.querySelector(selector).getBoundingClientRect())
  return tip.top >= 0 && button.bottom <= innerHeight && (button.top >= tip.bottom || button.bottom <= tip.top)
}
test('a visitor learns the rules by pressing what is suggested', async t => {
  const {url} = await online(t, ONLINE), page = await player(t, url, PHONE)
  await page.click('#play')
  await page.see('.tip')
  await until(async () => {
    const [round, waits] = await page.run(() => [document.querySelector('#turn').textContent, !!document.querySelector('.suggested:not(:disabled)')])
    if (round.startsWith('Round 4.')) return true
    if (waits) {
      await until(() => page.run(readable), 'the tip and its button are on the screen together', 5000)
      await page.click('.suggested')
    }
  }, 'three rounds are played', 40000)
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
  for (let i = 0; i < 2; i++) await Promise.all([playRound(ada), playRound(bob)])
  await bob.click('#controls [data-do=askgiveup]')
  await bob.click('dialog [data-do=giveup]')
  await ada.see('.result', 'Victory')
  assert.deepEqual([ada.errors, bob.errors], [[], []])
})

const OFFLINE = join(import.meta.dirname, '../dist/swarmbrawl.html')
test('the page for practice without internet opens from a file and plays a round', {skip: !existsSync(OFFLINE) && 'npm run build makes it'}, async t => {
  const page = await player(t, pathToFileURL(OFFLINE).href)
  await page.click('#play')
  await page.click('[data-do=practice]')
  await page.click('dialog [data-do^="solo:"]')
  await playRound(page)
  assert.deepEqual(page.errors, [])
})
