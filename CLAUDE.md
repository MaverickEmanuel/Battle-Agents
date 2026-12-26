# SwarmBrawl

Retro pixel-art creature battler. 18 fighters in three families (Claude, Codex, Antigravity). New tokens in a family's own coding tool plus a league unlock its fighters, and coins level them up. Ranked fights, rooms and practice, on one computer, over Wi-Fi or in an online game with GitHub logins.

## Commands
- `npm start`: game server on :4321 (no install needed to play)
- `npm run online`: online mode on :4400 with a stand-in for GitHub and a save in the temp folder
- `npm run dev`: Vite hot-reload client; run `npm start` alongside, it proxies `/api`
- `npm test`: `node --test` (tests sit beside the code they cover)
- `npm run lint`: ESLint (recommended rules only; no Prettier on purpose)
- `npm run build`: standalone pages into `dist/` (gitignored)
- `npm run docs`: fills the number tables in the README and `docs/`. A test fails if they are out of date

Before finishing a change, run lint, test and build; CI runs the same three.

## Working together
More than one person works on this, each with their own coding agents. The board is under the repo's Projects tab (https://github.com/MaverickEmanuel/Battle-Agents/projects), and every card is a GitHub issue. `CONTRIBUTING.md` has the full steps.
- Before starting, look for an existing issue (`gh issue list`). If someone else is assigned, tell the user before going on.
- When starting on an issue, assign the user and move its card to In progress.
- Work on a branch and open a PR with `Closes #<number>`. Don't push to `main`: whatever lands there is deployed to the live game as soon as CI passes.
- Keep the cards true. When your work or a user decision changes what another open card says (rules, scope, dependencies, "Done when"), update that card without asking, and tell the user which cards you changed. Check for this before finishing a card. Change only what is out of date, and move a card from Backlog to Ready once nothing blocks it.
- Cards are the only instructions the next agent gets, so put needed details and open questions there, not in separate prompt files. Link to a decision instead of copying it.
- Ask the user before creating or closing issues. The repo is public.

## Layout
- `client/`: browser game, plain ES modules (`art/`, `audio/`, `fx/`, `labs/`). One `index.html` with a landing page and seven others (Arena, Agents, Leagues, Leaderboard, Progress, Connect, How to play), chosen by the address hash
- `server/`: Node only (HTTP server, fights between players, logins, database)
- `shared/`: pure game logic used by both sides (agents, fight rules, leagues, coins, unlocks, badges, CPU). `settings.js` has every number of the progression
- `plugin/`: what players install in Claude Code, Codex or Antigravity to count tokens. It must run without the rest of the repo
- `tools/`: Vite-based build scripts for `dist/`
- `tools/art/`: Python scripts that draw the agent-family sprites into `assets/sprites/` (needs Pillow; not part of the game or CI)
- `docs/README.md`: list of all docs. `docs/decisions.md` says why the game works as it does: add an entry when the user decides something
- `docs/architecture.md`: how a turn, tracking, pages and saves work, plus recipes for common changes
- `docs/art-style.md`: how the pixel art is made, and the approved style choices
- `docs/build-log.md`: historical log of the original multi-agent build. Its file names predate the folders; don't treat it as instructions.

## Rules
- **Zero runtime dependencies.** The game and server use only Node built-ins and browser APIs. Vite and ESLint are devDependencies only.
- **`shared/` must stay isomorphic**: no `node:` imports, no DOM. Imports use relative paths with the `.js` extension, because the server hands the browser the raw modules.
- The server serves only `client/`, `shared/` (never `*.test.js`) and, under `/sprites/`, the PNG and JSON files in `assets/sprites/{clawd,codex,spark}`. New browser files need no allowlist entry.
- `assets/sprites/` is the only copy of the fighters' art. `client/art/sheets.js` loads it from the server, and the builds pack it into the page as `SPRITE_DATA`.
- `client/fx/attacks.js` must draw attacks exactly as `scene()` in the art review pages does. Change timing or art in `tools/art/`, not there.
- The art folder and code name `spark` is the family players see as Antigravity.
- A player must never receive the other side's pick before the reveal. All match data goes out through `viewFor()` in `shared/match.js`.
- `dist/swarmbrawl.html` is built with `OFFLINE_BUILD=true`, which switches `client/app.js` to the in-browser `practice.js` engine instead of `/api`.
- Every sound is drawn in code: no audio files. `client/audio/effects.js`, `music.js`, `synth.js` and `*-audio.js` only calculate samples, so tests and the Sound Lab build can run them in Node. Only `cues.js` talks to the browser.
- `/health` returns `battle-agents-v2`. `Play.command` matches on it, so change both together.
- Coins, trophies, levels and unlocks change only in `shared/rewards.js` and what it calls, inside `store.update()`.
- The server never trusts a count from a player's computer. It limits what a false one can win, so there is no leaderboard for tokens.
- Never put a number of the progression in code or text. Import it from `shared/settings.js`.
- Tool logs have no documented format. Before changing a reader in `plugin/lib/harnesses/`, check the field names in real local logs (never print prompt text), and make test rows match them.
- `save.db`, and the `save.json` it replaced, hold player profiles and pairing keys. Never commit or print them. To test, run with `SAVE` set to a temporary `.db` file, `TEST_GAME=1` (no tracking of real logs) and another `PORT`. The first start copies a `save.json` beside the database into it, and never changes the old file.
- **Read `docs/art-style.md` before making or changing agent-family sprites** (Clawd, Codex, Spark). Claude places every pixel in code on a 40x40 grid; no image generation. Record new style decisions there.
- Style varies by file (several are dense: 1-space indent, no semicolons). Match the file you're editing and don't reformat files you aren't otherwise changing.
