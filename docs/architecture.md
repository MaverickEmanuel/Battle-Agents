# Architecture

How the game fits together, and where to make common changes. The rules that must not be broken are in [CLAUDE.md](../CLAUDE.md).

## The big picture

One Node process on the host's computer does everything: it serves the browser files, runs every duel, keeps the save file and reads the host's usage logs. Friends on the same Wi-Fi open it in a browser. There is no online service.

```mermaid
flowchart LR
    Logs["Claude Code, Codex and Antigravity logs"] --> Tracker["server/tracker.js"]
    Tracker --> Server["server/server.js"]
    Guest["Guest's server/track.js"] -- counts only --> Server
    Server <--> Save["save.json"]
    Browser["client/app.js"] -- "POST /api" --> Server
    Shared["shared/ rules"] --- Server
    Shared --- Browser
```

- `shared/` holds the rules, and both sides import it. The server uses it to decide what happens; the browser uses it to preview damage and show progress.
- The offline build has no server. `client/practice.js` answers the same calls inside the browser.

## One turn, from click to animation

1. A move button in `client/app.js` calls `call('attack', {m, round, code})`, a `POST /api`.
2. `server.js` checks that it's the player's turn, then `strike()` in `shared/turns.js` applies the move and adds an event to `game.log`.
3. The reply contains the whole state. Browsers have no open connection to the server, so they poll: about every 300 ms while waiting for an opponent, and every 2 seconds otherwise.
4. `call()` finds the events it hasn't shown and passes each one to `animateMove()`.
5. `client/art/arena.js` plays the event. `planTurn()` in `client/fx/attacks.js` works out when each thing launches and lands, and sounds and HP changes are tied to those moments. `client/audio/attack-sounds.js` decides which sound each moment gets.

In solo games the server makes the CPU's move when the browser next polls after `cpuAt`.

## Pages

`client/index.html` contains all four pages, and the address picks one: `#` (landing), `#arena`, `#agents` or `#agents/<id>`, and `#progress`. `route()` in `client/app.js` switches between them. Two cases skip the landing page: an invite link (`?room=`) and a duel in progress.

| File | Job |
| :--- | :--- |
| `client/app.js` | State, server calls, the Arena and Progress pages, dialogs and hotkeys |
| `client/landing.js` | The landing page's battle loop and family panels |
| `client/agents-page.js` | The Agents page: stage, details, filters |
| `client/art/demo.js` | Sets up single moves outside a duel, for those two pages and the Attack Lab |
| `client/ui.js` | HTML helpers shared by pages |

Buttons use `data-do="action"` or `data-do="action:value"`, and one click listener in `app.js` handles them all.

## The 3v3 prototype

`client/labs/team-fights/` is a playable test of team fights (issue #15), separate from the live game. `npm run build:team` writes `dist/team-fights.html`. `rules.js` holds the rules and every number, and `node tools/simulate-team-fights.js` checks match length and one-move habits; pass a setting such as `--hp=50` to try a change.

## Usage tracking

`server/tracker.js` checks the three tools' logs every 2 seconds and reports `{tool, day, night, prompts, tokens}`. Prompt text is read only to decide whether a line is a real prompt.

- **Host:** `db.trackedAt` stores when tracking last saved, so the next start catches up on what happened in between.
- **Guests:** `server/track.js` sends the same reports with the guest's pairing key, and also catches up on its next start. The first run counts from now on.
  - **Position:** `server/position.js` keeps one file per pairing key in `~/.battle-agents` (or `BATTLE_AGENTS_HOME`), named by a hash of the key. It holds the byte each log was read up to and the reports the host hasn't confirmed. Both are saved in one write, before anything is sent, so a crash can't lose or repeat work. Byte offsets are used because rows can share a timestamp or be logged late; time only decides for logs the file doesn't list.
  - **Resending:** each batch of up to 20 reports carries `from` (a random id for this tracker) and `batch` (a random id). The host keeps the last batch of each tracker in the player's `batches`, and only confirms one it has already counted.
  - **Unclear replies:** before sending such a batch again, the tracker asks with the same ids and no `reports`. An older host answers with an error, and the tracker then drops that batch, so it counts at most once.
  - **Rejections:** nothing is dropped. The reports wait in the file and are tried again.
  - **One at a time:** a `.lock` file beside the position stops a second tracker for the same player.
- **Where the logs are:** see the table in the README. `CODEX_HOME`, `CLAUDE_CONFIG_DIR` and `ANTIGRAVITY_HOME` override the defaults.

These log formats are undocumented and can change without notice. If a count stops moving, compare a recent log's field names with what the parser expects. Tests should copy the real structure with made-up text: Antigravity prompts once went uncounted because the tests used `source: "USER"` while real logs say `USER_EXPLICIT`.

## The save file

`save.json` is `{version, host, trackedAt, users}`. `users` maps a private 32-character key to a player; `host` is the key of whoever plays on the server's own computer.

A player has a name, title, score, streaks, a `tracker` pairing key, `batches` (the last batch counted from each guest tracker), `progress` (raw counts) and `earned` (achievement id to time). Unlocked agents are never stored. `owned()` works them out from `earned`.

`server/save.js` repairs damaged fields when loading and refuses files it can't read. If you change the format, raise `VERSION`, upgrade old files, copy the original aside first and add a test.

## Recipes

**Change a stat or move name.** Edit the row in `shared/agents.js`, then update the README tables. Stats were tuned together with simulated matches, so check that one change doesn't make an agent dominate.

**Add an achievement.** Add it in `shared/achievements.js` with an id, a goal and a function that reads `progress`. It then appears on the Progress page. If it needs a new count, add it to `newProgress()` and to `cleanUser()` in `server/save.js`, which drops fields it doesn't know. Update the totals in `shared/achievements.test.js` and the README. Never rename an id: saves refer to it.

**Change a sound.** Edit its `draw` in `client/audio/effects.js` (or `element-audio.js` for an element's attacks), or the melody in `client/audio/music.js`, then listen with `npm run build:sound`. `loud` sets how loud it is next to the others. Mark something `tune` if it should wait for the tune before it and turn the music down.

**Change an attack's art or timing.** Work in `tools/art/`, following [art-style.md](art-style.md). `client/fx/attacks.js` must keep drawing exactly what the review pages show.

**Add a server action.** Add a branch to `api()` in `server/server.js`, validate everything the browser sends, and cover it in `server/server.test.js`. If solo play needs it, add it to `client/practice.js` too.

**Add a browser file.** Put it in `client/` or `shared/`. The server and builds pick it up through imports.
