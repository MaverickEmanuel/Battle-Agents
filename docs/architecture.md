# Architecture

How the game fits together, and where to make common changes. The rules that must not be broken are in [CLAUDE.md](../CLAUDE.md).

## The big picture

One Node process on the host's computer does everything: it serves the browser files, runs every duel, keeps the save file and reads the host's usage logs. Friends on the same Wi-Fi open it in a browser. There is no online service.

```mermaid
flowchart LR
    Logs["Claude Code, Codex and Antigravity logs"] --> Tracker["server/tracker.js"]
    Tracker --> Server["server/server.js"]
    Guest["Guest's server/track.js"] -- counts only --> Server
    Server <--> Save["save.db"]
    Browser["client/app.js"] -- "POST /api" --> Server
    Shared["shared/ rules"] --- Server
    Shared --- Browser
```

- `shared/` holds the rules, and both sides import it. The server uses it to decide what happens; the browser uses it to preview damage and show progress.
- The offline build has no server. `client/practice.js` answers the same calls inside the browser.

## One round, from click to animation

1. A move button in `client/app.js` calls `call('pick', {agent, move, round, code})`, a `POST /api`. `agent` is the place in the team, 0 to 2.
2. `server/app.js` works out who is asking, `server/fights.js` checks the pick, and `lockIn()` in `shared/match.js` stores it. Nothing else happens until both sides have picked. In solo fights the CPU picks as soon as a round opens, before the player.
3. With both picks in, `resolve()` in `shared/fight.js` plays the round and it is added to `game.log`.
4. The reply comes from `viewFor()`: everything that player may know, turned around so they are always side 0. **It never contains the other side's pick**, only `locked`, which says whether they have made one. Send new match data through `viewFor()`, never straight from the match.
5. `call()` hands new rounds in the log to `round()` in `client/fight.js`: the reveal, then each attack. `client/art/arena.js` draws them. `planTurn()` in `client/fx/attacks.js` works out when each thing launches and lands, and sounds and HP changes are tied to those moments.

Browsers have no open connection to the server, so they poll: about every 300 ms while waiting for the other player, and every second or two otherwise.

**The Wi-Fi clock.** A pick has 20 seconds. The clock starts once both pages have shown the last round (`seen` in each request), or 15 seconds after it at the latest. The server checks it on every request and once a second, so a fight ends even when both pages are gone. `left` in the reply is the time remaining.

## Pages

`client/index.html` contains all four pages, and the address picks one: `#` (landing), `#arena`, `#agents` or `#agents/<id>`, and `#progress`. `route()` in `client/app.js` switches between them. Two cases skip the landing page: an invite link (`?room=`) and a duel in progress.

| File | Job |
| :--- | :--- |
| `client/app.js` | State, server calls, the lobby and Progress page, dialogs and hotkeys |
| `client/fight.js` | The fight screen: team bars, choosing, the reveal and playing each round |
| `client/tutorial.js` | Runs the tutorial fight and shows its tips. `client/tutorial-script.js` has the opponent's moves and all the text |
| `client/landing.js` | The landing page's battle loop and family panels |
| `client/agents-page.js` | The Agents page: stage, details, filters |
| `client/art/demo.js` | Sets up single moves outside a duel, for those two pages and the Attack Lab |
| `client/ui.js` | HTML helpers shared by pages |

Buttons use `data-do="action"` or `data-do="action:value"`, and one click listener in `app.js` handles them all.

## The tutorial fight

A player's first solo fight is a tutorial, run by `client/practice.js` inside the page with its own opponent, Beta. `ask()` in `app.js` sends its picks there instead of to the server, so it can't touch score, streaks or achievements. When it is finished or skipped, the browser sends `tutored`, which saves that flag on the player. The offline build keeps the flag in `localStorage`.

- **Beta** follows a script for 5 rounds, then plays into the habits it saw in past rounds. It commits first, like every CPU. It starts with less HP, and leaves after `LIMIT` rounds, so careless play still wins. `tutorial.test.js` checks how often.
- **Tips** come from `tipFor()`, which looks at the fight on screen and returns the text and the `data-do` of the button to highlight. Tips go in `#coach`, a speech bubble over the arena. In the guided rounds the tip has `only` set: `tutorial.js` switches off every other choice, `allows()` does the same for the keyboard, and `#spot` dims the rest of the page around the button. Skipping always works. Numbers in the text come from `RULES`.
- **Refresh:** Beta always does the same in the same position, so `sessionStorage` keeps only the player's picks, and they are played again.

After changing a rule or an agent's damage, run the tests: they check that the guided rounds still teach every idea.

## The tuning lab

`npm run build:team` writes `dist/team-fights.html`: fights with the live rules, where every number in `RULES` can be changed. Changes stay on that page. `node tools/simulate-team-fights.js` plays many CPU matches and prints how long they last, how the levels compare and whether one habit wins too often. Pass a setting such as `--hp=50` to try a change.

## Usage tracking

`server/tracker.js` checks the three tools' logs every 2 seconds and reports `{tool, day, night, prompts, tokens}`. Prompt text is read only to decide whether a line is a real prompt.

- **Host:** `trackedAt` in the database stores when tracking last saved, so the next start catches up on what happened in between.
- **Guests:** `server/track.js` sends the same reports with the guest's pairing key, and also catches up on its next start. The first run counts from now on.
  - **Position:** `server/position.js` keeps one file per pairing key in `~/.battle-agents` (or `BATTLE_AGENTS_HOME`), named by a hash of the key. It holds the byte each log was read up to and the reports the host hasn't confirmed. Both are saved in one write, before anything is sent, so a crash can't lose or repeat work. Byte offsets are used because rows can share a timestamp or be logged late; time only decides for logs the file doesn't list.
  - **Resending:** each batch of up to 20 reports carries `from` (a random id for this tracker) and `batch` (a random id). The host keeps the last batch of each tracker in the player's `batches`, and only confirms one it has already counted.
  - **Unclear replies:** before sending such a batch again, the tracker asks with the same ids and no `reports`. An older host answers with an error, and the tracker then drops that batch, so it counts at most once.
  - **Rejections:** nothing is dropped. The reports wait in the file and are tried again.
  - **One at a time:** a `.lock` file beside the position stops a second tracker for the same player.
- **Where the logs are:** see the table in the README. `CODEX_HOME`, `CLAUDE_CONFIG_DIR` and `ANTIGRAVITY_HOME` override the defaults.

These log formats are undocumented and can change without notice. If a count stops moving, compare a recent log's field names with what the parser expects. Tests should copy the real structure with made-up text: Antigravity prompts once went uncounted because the tests used `source: "USER"` while real logs say `USER_EXPLICIT`.

## The database

`save.db` is an SQLite database, and `server/store.js` is the only file that touches it. `players` has one row per player: name, title, score, wins and pairing key (`tracker`) have their own columns, and `data` holds the rest as JSON. `fights` holds every unfinished fight and waiting room as JSON, so they survive a restart. `meta` holds the few single values, such as which player is the host.

A player has a name, title, score, streaks, `tutored` (has had the tutorial), a `tracker` pairing key, `batches` (the last batch counted from each guest tracker), `progress` (raw counts) and `earned` (achievement id to time). Unlocked agents are never stored. `owned()` works them out from `earned`.

Change a player only inside `store.update(id, fn)`, which reads the row, lets `fn` change it and writes it back. Don't keep a player from before another update and save it afterwards: that undoes the other change.

Before the database, players were kept in `save.json`. On the first start the store copies one that sits beside the database, through `server/save.js`, which repairs damaged fields, upgrades version 1 files and refuses files it can't read. The old file is never changed. If you change the format, raise `SCHEMA`, upgrade older databases and add a test.

## Recipes

**Change a stat or move name.** Edit the row in `shared/agents.js`, then update the README tables. Check with `node tools/simulate-team-fights.js` that one change doesn't make an agent dominate.

**Change a rule.** Its number is probably in `RULES` in `shared/fight.js`. Try it in the tuning lab first. Anything that depends on which agent is fighting belongs in `resolve()`.

**Add an achievement.** Add it in `shared/achievements.js` with an id, a goal and a function that reads `progress`. It then appears on the Progress page. If it needs a new count, add it to `newProgress()`, to `cleanUser()` in `server/save.js`, which drops fields it doesn't know, and to the players already in the database. Update the totals in `shared/achievements.test.js` and the README. Never rename an id: saves refer to it.

**Change a sound.** Edit its `draw` in `client/audio/effects.js` (or `element-audio.js` for an element's attacks), or the melody in `client/audio/music.js`, then listen with `npm run build:sound`. `loud` sets how loud it is next to the others. Mark something `tune` if it should wait for the tune before it and turn the music down.

**Change an attack's art or timing.** Work in `tools/art/`, following [art-style.md](art-style.md). `client/fx/attacks.js` must keep drawing exactly what the review pages show.

**Add a server action.** Anything about rooms and fights is a function in `acts` in `server/fights.js`. The rest goes in `play()` in `server/app.js`. Validate everything the browser sends, and cover it in `server/app.test.js`. If solo play needs it, add it to `client/practice.js` too.

**Add a browser file.** Put it in `client/` or `shared/`. The server and builds pick it up through imports.
