#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export PORT="${PORT:-4321}"
game_url="http://127.0.0.1:$PORT"
open_game() {
  open -a "Google Chrome" "$1" || open "$1"
}
open_solo() {
  if [[ -f "$PWD/dist/battle-agents.html" ]]; then
    open_game "$PWD/dist/battle-agents.html"
  else
    print "No offline build found. Run 'npm install && npm run build' to create dist/battle-agents.html."
  fi
}
server_ready() {
  [[ "$(curl --noproxy '*' --max-time 1 -fs "$game_url/health")" == "battle-agents-poses-5" ]]
}
if server_ready; then
  open_game "$game_url/"
  exit 0
fi
if curl --noproxy '*' --max-time 2 -s -o /dev/null "$game_url/"; then
  print "Port $PORT is in use. If an older Battle Agents window is running, press Control-C in its Terminal first."
  print "Opening solo practice. This window will retry multiplayer when the port is free."
  open_solo
  while curl --noproxy '*' --max-time 2 -s -o /dev/null "$game_url/"; do
    if server_ready; then open_game "$game_url/"; exit 0; fi
    sleep 2
  done
fi
if ! command -v node >/dev/null; then
  print "Node.js 22 or newer is needed for Wi-Fi play. Opening solo practice."
  open_solo
  exit 1
fi
node server/server.js &
pid=$!
trap 'kill "$pid" 2>/dev/null' EXIT
for attempt in {1..60}; do
  kill -0 "$pid" 2>/dev/null || break
  if server_ready; then
    print "Battle Agents is ready. Leave this window open for Wi-Fi play."
    open_game "$game_url/"
    wait "$pid"
    exit $?
  fi
  sleep .2
done
print "Wi-Fi startup failed. Opening standalone solo practice."
open_solo
exit 1
