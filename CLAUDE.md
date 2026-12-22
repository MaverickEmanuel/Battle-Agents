# Battle Agents

Retro pixel-art creature battler. Prompts sent to Codex, Claude Code or Antigravity roll wild catches while a local Node server runs. Solo vs CPU, or LAN duels.

## Commands
- `npm start`: game server on :4321 (no install needed to play)
- `npm run dev`: Vite hot-reload client; run `npm start` alongside, it proxies `/api`
- `npm test`: `node --test` (tests sit beside the code they cover)
- `npm run lint`: ESLint (recommended rules only; no Prettier on purpose)
- `npm run build`: standalone pages into `dist/` (gitignored)

Before finishing a change, run lint, test and build; CI runs the same three.

## Layout
- `client/`: browser game, plain ES modules (`art/`, `audio/`, `fx/`, `labs/`)
- `server/`: Node only (HTTP server, prompt tracker, guest CLIs)
- `shared/`: pure game logic used by both sides (agents, turns, matchups, catch, CPU)
- `tools/`: Vite-based build scripts for `dist/`
- `tools/art/`: Python scripts that draw the agent-family sprites into `assets/sprites/` (needs Pillow; not part of the game or CI)
- `docs/art-style.md`: how the pixel art is made, and the approved style choices
- `docs/build-log.md`: historical log of the original multi-agent build. Its file names predate the folders; don't treat it as instructions.

## Rules
- **Zero runtime dependencies.** The game and server use only Node built-ins and browser APIs. Vite and ESLint are devDependencies only.
- **`shared/` must stay isomorphic**: no `node:` imports, no DOM. Imports use relative paths with the `.js` extension, because the server hands the browser the raw modules.
- The server serves only `client/` and `shared/` (never `*.test.js`). New browser files need no allowlist entry.
- `dist/battle-agents.html` is built with `OFFLINE_BUILD=true`, which switches `client/app.js` to the in-browser `practice.js` engine instead of `/api`.
- `tools/build-sound-lab.js` inlines `client/audio/{element-audio,mystic-audio,cues}.js` by stripping `import`/`export`, so those three must not import anything else.
- `/health` returns `battle-agents-poses-5`. `Play.command` matches on it, so change both together.
- `save.json` holds player profiles and pairing keys. Never commit or print it.
- **Read `docs/art-style.md` before making or changing agent-family sprites** (Clawd, Codex, Spark). Claude places every pixel in code on a 40x40 grid; no image generation. Record new style decisions there.
- Style varies by file (several are dense: 1-space indent, no semicolons). Match the file you're editing and don't reformat files you aren't otherwise changing.
