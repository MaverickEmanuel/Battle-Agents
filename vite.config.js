// Dev server with hot reload. Run `npm start` in another terminal first:
// Vite serves the browser code and proxies the game API to the Node server.
import {defineConfig} from 'vite'

const target = 'http://127.0.0.1:' + (process.env.PORT || 4321)
// The game server only accepts same-origin POSTs, so present the proxied
// request as coming from the game server itself.
const proxy = {target, changeOrigin: true, headers: {Origin: target}}

export default defineConfig({
  root: 'client',
  // Only for the page itself, from the folders it uses. The paths start from client/.
  server: {cors: false, fs: {allow: ['.', '../shared']}, proxy: {'/api': proxy, '/events': proxy, '/login': proxy, '/health': proxy, '/sprites': proxy}},
})
