// Drives the Chrome on this computer over its debugging port, without any package.
/* global document */
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {existsSync, mkdtempSync, rmSync} from 'node:fs'
import os from 'node:os'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'

const PATHS = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe']
// Set CHROME to use another one.
export const chromePath = PATHS.find(path => path && existsSync(path))

export async function until(test, what, ms = 30000) {
  for (const end = Date.now() + ms; ;) {
    const found = await test()
    if (found) return found
    if (Date.now() > end) throw Error('Never happened: ' + what)
    await wait(50)
  }
}

// One browser with a profile of its own, so one player.
export async function openChrome() {
  if (!chromePath) throw Error('No Chrome found. Set CHROME to its path.')
  const profile = mkdtempSync(join(os.tmpdir(), 'swarmbrawl-chrome-'))
  const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check',
    '--mute-audio', '--hide-scrollbars', '--host-resolver-rules=MAP *.test 127.0.0.1', 'about:blank'], {stdio: ['ignore', 'ignore', 'pipe']})
  const gone = once(chrome, 'exit')
  let said = ''
  chrome.stderr.on('data', text => { said += text })
  async function close() {
    chrome.kill()
    await gone
    // Chrome's helpers can live longer than Chrome. They would keep this process waiting, and may still be writing.
    // Then the system clears the temp folder one day.
    chrome.stderr.destroy()
    try { rmSync(profile, {recursive: true, force: true, maxRetries: 5, retryDelay: 100}) } catch { /* see above */ }
  }
  try {
    const address = await until(() => said.match(/ws:\/\/([^/]+)\//)?.[1], 'Chrome starts', 30000)
    return {page: () => openPage(address), close}
  } catch (e) {
    await close()
    throw e
  }
}

async function openPage(address) {
  const {webSocketDebuggerUrl} = await (await fetch(`http://${address}/json/new?about:blank`, {method: 'PUT'})).json()
  const socket = new WebSocket(webSocketDebuggerUrl), waiting = new Map(), errors = []
  await once(socket, 'open')
  let count = 0
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    waiting.set(++count, {resolve, reject})
    socket.send(JSON.stringify({id: count, method, params}))
  })
  socket.onmessage = ({data}) => {
    const {id, result, error, method, params} = JSON.parse(data)
    if (id) {
      const {resolve, reject} = waiting.get(id)
      waiting.delete(id)
      return error ? reject(Error(error.message)) : resolve(result)
    }
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text)
    if (method === 'Log.entryAdded' && params.entry.level === 'error') errors.push(params.entry.text + ' ' + (params.entry.url ?? ''))
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') errors.push(params.args.map(a => a.value ?? a.description).join(' '))
  }
  for (const domain of ['Page', 'Runtime', 'Log']) await send(domain + '.enable')

  const page = {
    errors,
    send,
    size: (width, height) => send('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: width < 700}),
    goto: url => send('Page.navigate', {url}),
    // Runs a function in the page. It can't use anything from outside but its arguments.
    async run(fn, ...args) {
      const {result, exceptionDetails} = await send('Runtime.evaluate', {expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true})
      if (exceptionDetails) throw Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
      return result.value
    },
    // Between two pages there is nothing to run in, which counts as not there yet.
    find: (selector, text = '') => page.run((selector, text) => [...document.querySelectorAll(selector)]
      .some(e => e.getClientRects().length && !e.disabled && e.textContent.includes(text)), selector, text).catch(() => false),
    see: (selector, text = '', ms) => until(() => page.find(selector, text), `the page shows ${selector} ${text}`, ms),
    // A real click in the middle of the element, once nothing covers it any more.
    async click(selector) {
      const {x, y} = await until(() => page.run(selector => {
        const e = [...document.querySelectorAll(selector)].find(e => e.getClientRects().length && !e.disabled)
        e?.scrollIntoView({block: 'center', behavior: 'instant'})
        const r = e?.getBoundingClientRect(), at = r && {x: r.x + r.width / 2, y: r.y + r.height / 2}
        return at && e.contains(document.elementFromPoint(at.x, at.y)) ? at : null
      }, selector).catch(() => null), `${selector} can be pressed`)
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: 1})
    },
    picture: async clip => Buffer.from((await send('Page.captureScreenshot', {format: 'png', ...(clip && {clip: {scale: 1, ...clip}})})).data, 'base64'),
  }
  return page
}
