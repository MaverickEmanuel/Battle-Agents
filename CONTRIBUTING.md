# Contributing

How to set up, test and share changes. For how the code fits together, read [docs/architecture.md](docs/architecture.md). Before touching sprites, read [docs/art-style.md](docs/art-style.md).

## Set up

You need Node.js 22.13 or newer.

```bash
git clone https://github.com/MaverickEmanuel/Battle-Agents.git
cd Battle-Agents
npm install   # only for linting, building and the dev server
```

## Run it without touching your real progress

`npm start` creates `save.db` and starts counting your real Claude Code, Codex and Antigravity use. While developing, use a throwaway save instead:

```bash
SAVE=/tmp/battle-test.db TEST_GAME=1 PORT=4400 npm start
```

- `SAVE`: which database file to use
- `TEST_GAME=1`: don't read your real usage logs
- `PORT`: stay clear of a real game on 4321

To work on online play, run `npm run online` and open `http://127.0.0.1:4400`. A stand-in for GitHub lets you log in as anyone. To be two players at once, use two browsers, or a normal and a private window. It keeps its players in your temp folder, so your real progress is safe.

For hot reload, leave a game running and start Vite in a second terminal with the game's port: `PORT=4400 npm run dev`. Logging in works only on the game's own address, so use hot reload for everything else.

`save.db` and an older `save.json` hold pairing keys. Never commit them, paste them into an issue or share them.

## Check your change

CI runs these on every pull request:

```bash
npm run lint
npm test
npm run build
```

If you changed a number in `shared/`, run `npm run docs` too. It fills the tables in the README and `docs/`.

Also open the page you changed in a browser. For attacks, `dist/attack-lab.html` plays all 54 with a timeline and slow motion.

## Share your change

Work is tracked on the board under the repo's [Projects tab](https://github.com/MaverickEmanuel/Battle-Agents/projects). Each card is a GitHub issue.

1. Pick a card from **Ready**, assign yourself and move it to **In progress**. If someone is already assigned, talk to them first.
2. Branch from an up-to-date `main`, for example `git switch -c 12-safari-check`.
3. Open a pull request with `Closes #12` in the description. Keep it to one card.
4. Merge it yourself once CI passes, then check that the card is in **Done**. Merging also puts your change online, at https://swarmbrawl.fly.dev.

Columns: **Backlog** (not decided or not ready), **Ready** (clear enough to start), **In progress**, **Done**.

If you use a coding agent, it reads its instructions from [CLAUDE.md](CLAUDE.md).
