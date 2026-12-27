# Counting usage

How the tokens you use in Claude Code, Codex and Antigravity reach the game, and what stops people from cheating.

## The short version

1. You install the SwarmBrawl plugin in the coding tool you use most, with a key from the game's **Connect** page.
2. Your tool runs the plugin when a session starts and after each reply.
3. The plugin reads the new lines in the logs of all three tools, counts prompts and new tokens, and sends the counts.
4. The server checks the counts, cuts them to the daily maximum and gives you what they are worth.

```mermaid
flowchart LR
    Tool["Your coding tools"] -- write --> Logs["Their own logs"]
    Tool -- "start it after each reply" --> Plugin["SwarmBrawl plugin"]
    Logs -- "new lines" --> Plugin
    Plugin -- "counts and your key" --> Server["The game's server"]
    Server -- "tokens, coins, unlocks" --> Player["Your account"]
```

The plugin stops as soon as it has sent the counts. You can install it in all three tools, and nothing counts twice. How to install it is in the [plugin's README](../plugin/README.md).

## What counts

- **New tokens** are input, output and cache writes.
- **Cache reads don't count.** Your tool sends the whole conversation again with every message, and that part is nearly all of the total.
- **Prompts** are messages that a person typed. Slash commands and messages that the tool writes itself don't count.
- **Days** are days on your own clock. They count for streaks and the daily maximum.

Counting starts when you connect. What you did before that doesn't count.

## What is sent

One report looks like this:

```json
{"tool": "claude", "day": "2026-12-24", "night": false, "prompts": 3, "tokens": 48210, "log": "9f2c4e1ab03d77c5"}
```

`log` is a scrambled form of the conversation's id. `night` says whether it was between midnight and 4 am, for a badge. Your prompts, the replies and the names of your files never leave your computer.

Each request also carries your key, a random id for the computer and its operating system.

## Several computers

Coding tools keep their logs on the computer you use them on, not in your account. So you install the plugin on each computer with the same line, and the server adds the counts together. The daily maximum is for your account and doesn't grow with more computers.

Some people sync their logs between computers. The server gives each conversation to the first computer that reports it and ignores the others, so it counts once. If that computer is silent for a week, another one may take over.

## What stops cheating

Anyone can change a program on their own computer, so the server never trusts the counts. It limits what they can win.

| Attempt | What happens |
|---|---|
| Sending huge numbers | Each tool counts up to the daily maximum, and no more. |
| Sending years of old work | Reports from before you joined, or older than two weeks, are ignored. The one day before you joined is open, because days follow your own clock and not the server's. |
| Sending the same report again | Each batch has its own id, and the server counts it once. |
| Reporting one log from two computers | The first computer owns it. |
| Making up thousands of conversations | An account can have a limited number at a time, so nobody can fill the server's disk. |
| Using one tool to unlock another tool's agents | Each family counts only its own tool. |
| Faking the maximum every day | It works, and brings what a busy real user gets. You still need to win ranked fights for every agent after the first. |

There is no leaderboard for tokens, so a fake number has nothing to win there.

## If something goes wrong

- **No network, or the game is asleep:** the counts wait on your computer and go out after a later reply. The game accepts them for two weeks.
- **The plugin is stopped halfway:** it saves its place and the waiting counts in one step before it sends anything. Nothing is lost and nothing counts twice.
- **An answer gets lost:** the plugin sends the same batch again under the same id.
- **You set `CLAUDE_CONFIG_DIR` or `CODEX_HOME`:** use a full path, starting with `/` or a drive, and set it for all your coding tools. Each run looks where its own tool's settings point, and only counts what is new since the last run.
- **A count stops moving:** the tool may have changed its log format, which none of them document. Compare a recent log's field names with the reader in `plugin/lib/harnesses/`. Never print or commit prompt text.

What the plugin remembers is in `~/.swarmbrawl`. If you delete that folder, ask for a new key on the Progress page before you connect again. The game takes the computer for a new one, and its open conversations would not count for a week. `SWARMBRAWL_HOME` moves it.

## Add a coding tool

1. Write `plugin/lib/harnesses/<tool>.js` with three exports: `id`, `logs(env)` and `read(row, memo, log)`. `plugin/lib/harnesses/index.js` explains each one. Add the tool to the list there.
2. Add tests that copy the structure of a real log, with made-up text.
3. Name the tool in `shared/harnesses.js`. Its work now counts for coins, streaks and badges.
4. Decide how it starts. If the tool can run plugins, give `plugin/` the files it needs, like `hooks/claude.json` and `.claude-plugin/`. If it can't, its work still counts whenever one of the other tools runs the plugin.
5. Add its steps to `SETUP` in `client/connect-page.js`, its line to `plugin/README.md`, and the tool to the list in `server/reports.test.js`. Then search for `Antigravity` to find the texts that name every tool.
6. To give it agents of its own, add a family in `shared/agents.js` and draw them. [Art style](art-style.md) explains how.

## In a local game

`npm start` runs the game on your own computer. That game reads the logs of its own computer directly, with the same readers, and needs no plugin. Friends who join over Wi-Fi install the plugin with the address of your game.

Starting it with `TEST_GAME=1` turns that off, so testing never touches your real progress.

## Use it without the plugin

If you don't want to install anything in your coding tools, keep this running while you work:

```bash
node plugin/bin/watch.js <game address> <key>
```
