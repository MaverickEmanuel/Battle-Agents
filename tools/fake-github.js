// A stand-in for GitHub's login, for the tests and for trying online play without a GitHub app:
//   PORT=4451 PUBLIC_URL=http://127.0.0.1:4450 node tools/fake-github.js
// It prints how to start the game with it. It refuses what GitHub refuses, so a mistake shows up here too.
import {createHash, randomBytes} from 'node:crypto'
import http from 'node:http'
import {pathToFileURL} from 'node:url'

const LIFETIME = 600000
const sha = (text, as) => createHash('sha256').update(text).digest(as)
const html = text => String(text).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';')

function page(params) {
  const form = content => `<form>${[...params].map(([k, v]) => `<input type=hidden name="${html(k)}" value="${html(v)}">`).join('')}${content}</form>`
  return `<!doctype html><meta charset=utf-8><title>Not GitHub</title><link rel=icon href="data:,">
<style>body{font:18px system-ui;max-width:26em;margin:4em auto;padding:0 1em}button,input{font:inherit;padding:.4em .8em;margin:.2em}</style>
<h1>Not GitHub</h1><p>Who do you want to be?</p>
${form(['ada', 'grace', 'linus'].map(name => `<button name=as value=${name}>${name}</button>`).join(''))}
${form('<input name=as placeholder="Another login" required><button>Log in</button>')}
${form('<button name=deny value=1>Cancel</button>')}`
}

export function createFakeGithub({clientId, clientSecret, callback}) {
  const codes = new Map(), tokens = new Map(), ids = new Map()
  // People keep their number when they change their login.
  const numberFor = text => parseInt(sha(text, 'hex').slice(0, 8), 16)
  const idOf = login => ids.get(login.toLowerCase()) ?? numberFor(login.toLowerCase())

  function authorize(query, res) {
    if (query.get('client_id') !== clientId) return send(res, 404, 'text/plain', 'Not Found')
    const wanted = query.get('redirect_uri') ?? callback
    const back = (to, params) => {
      const target = new URL(to)
      for (const [k, v] of Object.entries({...params, state: query.get('state')})) if (v != null) target.searchParams.set(k, v)
      res.writeHead(302, {Location: target.href}).end()
    }
    if (wanted !== callback && !wanted.startsWith(callback + '/')) return back(callback, {error: 'redirect_uri_mismatch'})
    const challenge = query.get('code_challenge')
    if (challenge && (query.get('code_challenge_method') !== 'S256' || !/^[\w-]{43}$/.test(challenge))) return send(res, 400, 'text/plain', 'Unsupported code challenge')
    if (query.has('deny')) return back(wanted, {error: 'access_denied', error_description: 'The user has denied your application access.'})
    const login = query.get('as')
    if (!login) return send(res, 200, 'text/html; charset=utf-8', page(query))
    const code = randomBytes(10).toString('hex')
    codes.set(code, {login, challenge, wanted, at: Date.now()})
    back(wanted, {code})
  }

  function exchange(b) {
    if (b.client_id !== clientId || b.client_secret !== clientSecret) return {error: 'incorrect_client_credentials'}
    const grant = codes.get(b.code)
    codes.delete(b.code)
    if (!grant || Date.now() - grant.at > LIFETIME) return {error: 'bad_verification_code'}
    if (b.redirect_uri && b.redirect_uri !== grant.wanted) return {error: 'redirect_uri_mismatch'}
    if (grant.challenge && sha(b.code_verifier ?? '', 'base64url') !== grant.challenge) return {error: 'bad_verification_code'}
    const access_token = 'gho_' + randomBytes(18).toString('hex')
    tokens.set(access_token, grant.login)
    return {access_token, token_type: 'bearer', scope: ''}
  }

  function send(res, status, type, body) {
    res.writeHead(status, {'Content-Type': type}).end(body)
  }

  async function handler(req, res) {
    const {pathname, searchParams} = new URL(req.url, 'http://fake')
    if (req.method === 'GET' && pathname === '/login/oauth/authorize') return authorize(searchParams, res)
    if (req.method === 'POST' && pathname === '/login/oauth/access_token') {
      let body = ''
      for await (const chunk of req) body += chunk
      const answer = exchange(req.headers['content-type']?.includes('json') ? JSON.parse(body) : Object.fromEntries(new URLSearchParams(body)))
      // Like GitHub, even a refusal is a 200, and it is only JSON for those who ask for that.
      if (req.headers.accept?.includes('json')) return send(res, 200, 'application/json', JSON.stringify(answer))
      return send(res, 200, 'application/x-www-form-urlencoded', String(new URLSearchParams(answer)))
    }
    if (req.method === 'GET' && pathname === '/user') {
      const login = tokens.get(req.headers.authorization?.replace(/^(bearer|token) /i, ''))
      if (!req.headers['user-agent']) return send(res, 403, 'text/plain', 'Request forbidden by administrative rules.')
      if (!login) return send(res, 401, 'application/json', '{"message":"Bad credentials"}')
      return send(res, 200, 'application/json', JSON.stringify({login, id: idOf(login), type: 'User'}))
    }
    send(res, 404, 'text/plain', 'Not Found')
  }

  return {
    handler,
    // Whoever takes the old login after that is someone else.
    rename(from, to) {
      ids.set(to.toLowerCase(), idOf(from))
      ids.set(from.toLowerCase(), numberFor('next ' + from))
    },
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {PORT = 4451, PUBLIC_URL = 'http://127.0.0.1:4450', GITHUB_CLIENT_ID = 'fake-id', GITHUB_CLIENT_SECRET = 'fake-secret'} = process.env
  const game = new URL(PUBLIC_URL)
  const {handler} = createFakeGithub({clientId: GITHUB_CLIENT_ID, clientSecret: GITHUB_CLIENT_SECRET, callback: game.origin + '/login/callback'})
  http.createServer(handler).listen(PORT, '127.0.0.1', () => {
    const me = 'http://127.0.0.1:' + PORT
    console.log('A stand-in for GitHub is at ' + me + '. Start the game in another terminal with:\n')
    console.log(`PORT=${game.port || 4321} PUBLIC_URL=${game.origin} GITHUB_URL=${me} GITHUB_API_URL=${me} GITHUB_CLIENT_ID=${GITHUB_CLIENT_ID} GITHUB_CLIENT_SECRET=${GITHUB_CLIENT_SECRET} PLAYERS='*' SAVE=/tmp/swarmbrawl-online.db npm start`)
  })
}
