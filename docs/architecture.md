# Architecture

How the game fits together, and where to make common changes. The rules that must not be broken are in [CLAUDE.md](../CLAUDE.md).

## The big picture

One Node process does everything: it serves the browser files, runs every fight and keeps the database. It runs in one of two modes.

- **Local** is a game on someone's own computer, started with `npm start`. It also reads the host's usage logs. Friends on the same Wi-Fi open it in a browser, and a cookie tells players apart. It answers only when it is opened at an IP address, at `localhost` or at the computer's own name.
- **Online** is a public game. It is on when `PUBLIC_URL` is set. Players log in with GitHub, and the server reads no logs. [deploy.md](deploy.md) explains how to put it on the internet. `npm run online` starts one on your own computer, with a stand-in for GitHub.

```mermaid
flowchart LR
    Plugin["plugin/ on each player's computer"] -- "counts, POST /api" --> Server["server/"]
    Host["Logs of this computer"] -- "local mode" --> Server
    GitHub -- "who is logging in, online mode" --> Server
    Server <--> Save["save.db"]
    Browser["client/"] -- "POST /api" --> Server
    Server -- "/events: something changed" --> Browser
    Shared["shared/ rules"] --- Server
    Shared --- Browser
```

| Folder | What is in it |
| :--- | :--- |
| `shared/` | The rules: fights, leagues, coins, levels, unlocks and badges. Every number of the progression is in `shared/settings.js` |
| `server/` | Requests, fights between players, logins and the database |
| `client/` | The page in the browser |
| `plugin/` | What players install in their coding tools to count tokens |
| `tools/` | Builds, simulations, and a test game with a stand-in for GitHub |

- `shared/` holds the rules, and both sides import it. The server uses it to decide what happens; the browser uses it to preview damage and show progress.
- The offline build has no server. `client/practice.js` answers the same calls inside the browser. An online game uses it too, for solo fights by people who are not logged in. Their fight is kept in the tab's `sessionStorage`, so it survives a reload.

The page has four ways to play: `practice` (the offline build), `local`, `visitor` (online, not logged in) and `online`. `reply()` in `client/app.js` reads which one it is from the server's answer, never from the address, and puts it on every state as `mode`. Text that differs between them is in the table in `client/words.js`.

## One round, from click to animation

1. A move button runs `send()` in `client/app.js`, which calls `call('pick', {agent, move, round, code})`, a `POST /api`. `agent` is the place in the team, 0 to 2.
2. `server/app.js` works out who is asking and whether they ask too often, `server/fights.js` checks the pick, and `lockIn()` in `shared/match.js` stores it. Nothing else happens until both sides have picked. In solo fights the CPU picks as soon as a round opens, before the player.
3. With both picks in, `resolve()` in `shared/fight.js` plays the round and it is added to `game.log`.
4. The reply comes from `viewFor()`: everything that player may know, turned around so they are always side 0. **It never contains the other side's pick**, only `locked`, which says whether they have made one. Send new match data through `viewFor()`, never straight from the match.
5. `call()` hands new rounds in the log to `round()` in `client/fight.js`: the reveal, then each attack. `client/art/arena.js` draws them. `planTurn()` in `client/fx/attacks.js` works out when each thing launches and lands, and sounds and HP changes are tied to those moments.

The player who picked second gets the round as the answer to their own pick. The other player's page has to be told.

**The clock.** In a fight between two players, a pick has 20 seconds. The clock starts once both pages have shown the last round (`seen` in each request), or 15 seconds after it at the latest. The server checks it on every request and once a second, so a fight ends even when both pages are gone. `left` in the reply is the time remaining. The page shows it for this player's pick, and after that for the other one's. It never shows more than a pick has.

## How a page hears about changes

Every page that plays on a server keeps one event stream open, `GET /events`. It says that something changed, and the page then asks `/api` for the state. So match data still has one way out, `viewFor()`. The only thing that travels on the stream itself is an emote, because it isn't part of the fight: the server checks it, passes it on and forgets it.

- `server/live.js` holds the open streams. Whatever changes a player's screen calls `nudge()`. The page that made the change is left out, because it already has its answer.
- `client/live.js` decides when to ask. It sends one request at a time, and finishes showing one answer before it asks for the next. When nothing happens, the page sends nothing.
- **Without a stream** the page asks every 2 seconds in a fight or a waiting room, and every 10 seconds otherwise. After a lost answer it asks every 2 seconds, 15 times, and then every 10.
- **After a restart** the browser opens the stream again by itself, and the fight goes on. A search ends, and the page says so. The server has forgotten the fights that are over, so `ask()` in `client/app.js` keeps a result on the screen until the player leaves it. If the server answers with an error, the browser gives up, and `client/live.js` tries again after 2, 4, 8, 16 and then every 30 seconds.
- **A dead connection** can look open to the browser. So the game sends a `beat` on every stream each 10 seconds, and a page that hears nothing for 25 seconds opens a new one.
- **Leaving the page** closes the stream, so nobody is matched with a player who is gone.
- **After an error** the page always asks for the state, because the answer to its last action may have been lost. A pick is then sent once more, if its round still waits for it and the player hasn't started to choose again. The game takes one pick a round and ignores another, so nothing counts twice. Only two other things are sent again by themselves: the chosen team, by `client/keeper.js`, and that the tutorial is over. Saving those twice changes nothing.
- **An emote** goes to `/api` as `{act: 'emote'}`, past the queue in `client/live.js`, so it never waits for a round to finish. The server checks that it is one of `EMOTES` in `shared/emotes.js` and that both players are in that fight. Then it sends an `emote` event to the other player. The sender's page shows it without waiting. The other page checks it again with `heardIn()`. An emote that gets lost is not sent again, and a page without a stream shows none.
- A player can have four streams open. A fifth tab does without, and tries again now and then.

## Accounts

This part is only for online mode. `server/accounts.js` sends the player to GitHub, checks who came back and starts a session. The game asks GitHub for no permissions and doesn't keep GitHub's token.

- The session cookie lasts 90 days. The database keeps only a hash of it. Asking for a new connection key ends the player's other sessions. A player can be logged in at ten places (`KEEP.sessions`), and one more login ends the oldest.
- `/login?room=<code>` remembers an invite, so the player lands back on it after logging in.
- Player names are unique online. A new player starts with a free name close to their GitHub name, and the page asks them to choose one.
- When nobody is logged in, `/api` answers `state` with `{signedOut: true}`, and the page then plays inside the browser. `closed` in that answer says whether `PLAYERS` is a list, never who is on it. `board` works for everyone, and so does `invite`, which gives the name of whoever waits in a room, or null when nobody does. Any other request is refused. A login that ends while a page is open has the same result.
- `PLAYERS` lists the GitHub names that may log in, or is `*` for everyone. The game doesn't start without it. Someone else is sent back to `/?login=closed#arena`, and no account is made. When the game starts, it ends the sessions of players who are no longer listed.
- With a list, a name on it belongs to the first GitHub account that used it here. Someone who takes over a name later is refused, and the log says so.
- Rooms are private: only someone with the code or the link gets in.
- `server/limits.js` slows down whoever asks too much: requests, requests that are open at the same time, logins, room codes and the bytes of files each have a limit, set at the top of `createApp()` in `server/app.js`. A local game has none, apart from how many guests one address can start.

## Fights and what they pay

A fight has a `kind`. `server/fights.js` runs all three, and `settle()` in `shared/rewards.js` works out what each player gets.

| Kind | Opponent | Levels | Pays |
| :--- | :--- | :--- | :--- |
| `ranked` | Someone with about as many trophies, or the computer | Each player's own | Trophies, and coins by league for a win |
| `room` | A friend, by link or code | Everyone at 1 | Nothing |
| `practice` | The computer | The player's own, and their average for the computer | A few coins for a win |

`solo` in the state means that side 1 is the computer. That can be a ranked fight too.

**Finding an opponent.** Someone who looks for a ranked fight waits in memory, never in the database, so a restart ends the search. Once a second, `look()` goes through everyone who waits. The distance in trophies that is allowed grows with every second, and the closest player with a page open is taken. When nobody fits in time, the computer steps in, at the level and difficulty that `cpuFor()` gives for the player's trophies. The search ends when its page has been gone for a few seconds. All the numbers are in `MATCH` in `shared/settings.js`.

**What is at stake** is worked out when the fight begins and stored with it as `worth`. The player sees it, and gets exactly that. After `computerADay` ranked fights against the computer in one day (UTC), the rest are worth no trophies.

**The end of a fight.** `finish()` saves both players, a row in `results` and the end of the fight in one transaction. If that fails, nothing has changed, and `tick()` tries again a second later.

**Leaving.** Three buttons send `leave`: give up, cancel and back to the arena. `from` says what the page showed when one was pressed: a `fight`, a `wait` or a `result`. The game may be further by then, so `LEAVES` in `server/fights.js` decides whether the press still means the same. Giving up a fight that has just ended does nothing, and neither does a cancel that comes after someone has joined.

**Where values change.** Coins, trophies, levels, unlocks and badges change only in `shared/rewards.js` and the two modules it calls, `unlocks.js` and `achievements.js`. After every fight and every report, `claim()` looks for leagues, agents and badges the player has now reached. Each is marked on the player with its time, so it pays once.

## Pages

`client/index.html` contains every page, and the address picks one: `#` (landing), `#arena`, `#agents` or `#agents/<id>`, `#leagues`, `#leaderboard`, `#progress`, `#connect` or `#connect/<tool>`, and `#guide` or `#guide/<section>`. `route()` in `client/app.js` switches between them. Three cases skip the landing page: an invite link (`?room=`), a fight in progress and coming back from a login.

| File | Job |
| :--- | :--- |
| `client/app.js` | State, switching pages, what each button does, and hotkeys |
| `client/live.js` | When to ask the server for news. It has no DOM and no network, so tests run it in Node |
| `client/api.js` | The requests to `/api` and the event stream |
| `client/words.js` | The text that differs between the ways to play |
| `client/header.js` | The bar at the top: pages, trophies, coins, the player's name and the button for Settings. Up to 900 pixels wide, the pages are a bar at the bottom, which a fight hides |
| `client/landing.js` | The landing page |
| `client/arena-page.js` | The Arena outside a fight: league, getting started, ways to fight, the team |
| `client/fight.js` | The fight screen: team bars, choosing, the reveal and playing each round |
| `client/emotes.js` | The emotes: their button and menu, the bubbles, and when the computer speaks. `spotFor()` finds a place for a bubble that hides nothing a player needs |
| `client/result.js` | What a fight brought, and what a win or a loss would bring |
| `client/agents-page.js` | The Agents page: stage, stats, what an agent needs, upgrades, filters |
| `client/leagues-page.js` | The Leagues page: the road and the last fights |
| `client/leaderboard-page.js` | The Leaderboard page: the podium, what the next place takes, and the list |
| `client/progress-page.js` | The Progress page: tokens, computers, what comes next, badges |
| `client/connect-page.js` | The Connect page. Its `SETUP` table has every line that players paste |
| `client/guide-page.js` | The How to play page. Its numbers come from `shared/`, and its small stage plays each pair of moves through `resolve()` |
| `client/goals.js` | What an agent still needs, and the next thing a player can do about it |
| `client/steps.js` | The getting started list |
| `client/news.js` | Which agents, badges and leagues are new to the player |
| `client/tutorial.js` | Runs the tutorial fight and shows its tips. `client/tutorial-script.js` has the opponent's moves and all the text |
| `client/overlay.js` | Dialogs, short messages, and where the keyboard goes after a redraw |
| `client/dialogs.js` | What is in the dialogs |
| `client/cards.js`, `road.js`, `stats.js`, `icons.js`, `ui.js` | Pieces that several pages share |
| `client/audio/` | Every sound, drawn in code. [Songs](#songs) explains the music |
| `client/sound-settings.js` | The volumes in the Settings dialog |
| `client/keeper.js` | Saves the chosen team on the side, and again after a lost connection |
| `client/store.js` | What this browser remembers, such as the team and the volumes |
| `client/art/arenas.js` | The six valleys around your team: `field.js` in the colours of each league |
| `client/art/stage.js`, `client/art/stages/` | Where a fight takes place. `stageOf()` picks one from the fight's code, `stage.js` shows it, and each stage has its own file |
| `client/art/backdrop.js` | The honeycomb behind every page |
| `client/art/home-*.js` | The landing page's scene. `home-hero.js` runs the banner: the valley (`home-valley.js`), the title (`home-title.js`), the crowd and a fight that never ends. `home-earth.js` draws the ground below it around the page's boxes, with the rock, caves and treasure of `home-rock.js`. `home-paint.js` has the pixel tools they share |
| `client/art/demo.js` | Sets up single moves outside a duel, for the landing page, the Agents page and the Attack Lab |

Buttons use `data-do="action"` or `data-do="action:value"`, and one click listener in `app.js` handles them all.

## The tutorial fight

**Learn the rules** starts the tutorial fight, and so does **Play now** for a visitor who hasn't had it. It is run by `client/practice.js` inside the page with its own opponent, Beta. `ask()` in `app.js` sends its picks there instead of to the server, so it can't touch trophies, coins or badges. When it is finished or skipped, the browser sends `tutored`, which saves that flag on the player. The offline build, and visitors to an online game, keep the flag in `localStorage`. The page tells the server after a visitor logs in.

- **Beta** follows a script for 5 rounds, then plays into the habits it saw in past rounds. It commits first, like every CPU. It starts with less HP, and leaves after `LIMIT` rounds, so careless play still wins. `tutorial.test.js` checks how often.
- **Tips** come from `tipFor()`, which looks at the fight on screen and returns the text and the `data-do` of the button to highlight. Tips go in `#coach`, a speech bubble over the arena. It stays at the top of the screen while the page scrolls, because on a phone the button can be far below it. In the guided rounds the tip has `only` set: `tutorial.js` switches off every other choice, `allows()` does the same for the keyboard, and `#spot` dims the rest of the page around the button. Skipping always works. Numbers in the text come from `RULES`.
- **Refresh:** Beta always does the same in the same position, so `sessionStorage` keeps only the player's picks, and they are played again.

After changing a rule or an agent's damage, run the tests: they check that the guided rounds still teach every idea.

## The tuning lab

`npm run build:team` writes `dist/team-fights.html`: fights with the live rules, where every number in `RULES` can be changed. Changes stay on that page. `node tools/simulate-team-fights.js` plays many CPU matches and prints how long they last, how the levels compare and whether one habit wins too often. Pass a setting such as `--hp=50` to try a change.

## Usage tracking

[Counting usage](tracking.md) explains what is counted and sent, and what stops cheating. This is how the code is split:

- `plugin/lib/harnesses/` has one reader for each coding tool. It is the only place that knows a log's format.
- `plugin/lib/usage.js` finds what is new in the logs since last time.
- `plugin/lib/position.js` remembers how far it got, and `plugin/lib/tracker.js` sends the counts. The place in the logs and the waiting counts are saved in one write before anything is sent, so a crash can't lose or repeat work.
- `track()` in `server/app.js` checks a request, and `recordReport()` in `shared/rewards.js` applies the daily maximum and pays.
- A local game counts its own computer with the same readers. `trackedAt` in the database stores when it last saved, so the next start catches up.

The log formats are undocumented and can change without notice. Tests should copy the real structure with made-up text: Antigravity prompts once went uncounted because the tests used `source: "USER"` while real logs say `USER_EXPLICIT`.

## The database

`save.db` is an SQLite database, and `server/store.js` is the only file that touches it.

| Table | Holds |
| :--- | :--- |
| `players` | One row per player. What the database searches or sorts by has a column: name, country, trophies, wins, connection key (`tracker`) and GitHub login. `data` holds the rest as JSON |
| `fights` | Every unfinished fight and waiting room as JSON, so they survive a restart |
| `results` | One row per finished fight, for 90 days. Of practice, rooms and ranked fights against the computer, only the newest 20 are kept, for each player or, in rooms, for each two players. Recent fights and the daily limits on opponents come from here |
| `logs` | Which computer counts a log of a coding tool, so that a synced folder doesn't count twice |
| `sessions` | The logins of an online game |
| `logins` | Which GitHub account used a GitHub name here first. Rows are never changed, because a name on GitHub can go to someone else |
| `meta` | The few single values, such as which player is the host |

`newPlayer()` in `shared/player.js` shows everything that is kept about a player. `unlocked`, `leagues` and `earned` map an id to the time it was reached. The three starters are in nobody's `unlocked`, so ask `owned()` or `hasAgent()`. An agent without an entry in `levels` is at level 1, so ask `levelOf()`.

Change a player only inside `store.update(id, fn)`, which reads the row, lets `fn` change it and writes it back. Don't keep a player from before another update and save it afterwards: that undoes the other change.

Before the database, players were kept in `save.json`. On the first start the store copies one that sits beside the database, through `server/save.js`, which repairs damaged fields, upgrades version 1 files and refuses files it can't read. The old score becomes coins, and token counts start again at nothing, because they included rereading. The old file is never changed. If you change the format, raise `SCHEMA`, upgrade older databases and add a test.

## Songs

The songs are in `client/audio/songs/`, one file each, and `index.js` lists them all with their names and places. A battle song has the id of its stage. A page loads a song's file only when it needs it.

**Which song plays.** `songFor()` in `client/audio/soundtrack.js` decides, and nothing else does. What is on the screen goes in: the page, the fight, and whether attacks are flying. Out come the song, its mood, the fight it belongs to, and a song to draw ahead. `playMusic()` in `client/app.js` asks it after everything that changes the screen. On the Arena page the fight decides. Every other page has its own song, also while a fight waits. In a waiting room or a search the code of the fight is already known, so its song is drawn ahead. That is a guess in a ranked search, because the other player's code may be the one that counts.

**Changing songs.** `client/audio/player.js` keeps the old song going until the new one is drawn, and then fades from one to the other. It keeps two songs in memory at most, so before it draws a third one it drops the song that isn't playing. It stops drawing a song that nobody wants any more. A song that comes back goes on where it stopped, but a new fight starts its song from the top, unless that song is still playing. A song that can't be drawn gets another try once a different song is wanted, or the music is switched on again. It has no DOM and no sound, so tests run it in Node.

**In the browser.** `client/audio/cues.js` draws a song into audio buffers with `record()` and plays it with `sing()`. All layers start at the same moment of the audio clock and loop by themselves, so they stay in time. Drawing starts before the first press, and the music starts with it, because browsers allow no sound before that. A hidden tab fades out and remembers the place. Without sound the game goes on: a song that can't be drawn leaves one warning in the console. Every press wakes a sound system that the browser has put to sleep.

**Volumes.** The music and the sound effects each have a level from 0 to 100, and 0 is off. Nothing else says whether it is on, so nothing can be on and silent. `client/audio/volume.js` turns a level into a gain, on a curve that suits ears, and reads what the browser has saved, also from before there were settings. `setVolume()` in `cues.js` applies a level. Each has a gain node of its own. The music has another one before that, which goes down while a tune plays. When the effects are off, none of them starts, because a silent tune would still turn the music down. `client/sound-settings.js` runs the rows in the Settings dialog, and saves a level under `music` or `effects` once the player changes it.

`score.js` turns the text of a song into notes, `instruments.js` has the band, and `music.js` draws the notes. `drawSong()` is a generator that yields after about a millisecond of work. `drawInPieces()` does the same for a page. Both can draw into audio buffers that the page hands out, so that a song is never in memory twice.

**Layers.** A battle song has three layers of the same length, which start together and stay in time: `base` (bass, light drums, chords), `lead` (the tune and the full drums) and `heat` (more percussion and a second voice). `MIX` in `music.js` says how loud each one is while a player chooses, while attacks fly, and when someone's last agent is nearly out. The base is in stereo and the other two are not, so that 65 seconds of music stay under 25 MB. A song for a page has only a base.

**The motif.** Six notes hold the soundtrack together: `D5:3 A5:3 B5:2 A5:2 E5:2 F#5:4`. Every song has them somewhere in some shape: in another key, in minor, slower, in the bass, upside down or backwards. `songs/motif.js` finds them, and a test fails if a song has none.

A song looks like this:

```js
export default {
 key:'A minor',bpm:150,             // key is for people. Also: swing, room (seconds), echo (steps), soft (decibels)
 form:'hook A A',                   // the parts in their order
 lines:{
  bass:{play:'bass',layer:'base',v:.36,low:'E1',duck:.25},
  kick:{play:'kick',layer:'base',v:.54},
  lead:{play:'lead',layer:'lead',v:.46,echo:.24,wet:.16}
 },
 parts:{
  A:{
   chords:'Fmaj7 | G Em7',
   lead:'A4:3 E5:3 ~F5:2 .:8 | _:4 G5!:4 E5:8',
   bass:'1:6 1:2 8:4 5:4',
   kick:'x... x... x... x..x'
  }, ...
```

A line has an instrument (`play`), a layer and a volume (`v`). It can also have `pan`, `echo`, `wet` (how much goes into the room), `duck` (how far the kick pushes it down), `gate` (how much of its length a note sounds) and `low` (the lowest note for its chords and numbers).

A bar has 16 steps, four to a beat. Set `bar:12` for a waltz, or `beat:3,bar:12` for a shuffle. A new line or `|` starts a new bar. Chords share their bar evenly. A line with fewer bars than the part starts over.

| Text | Meaning |
| --- | --- |
| `A4:3` | a note and its length in steps. `4/3` is a length too |
| `.:4` | a rest |
| `_:4` | the note before goes on, also into the next bar |
| `~F5:2` | the note before slides to this one |
| `A4!:3` `A4?:3` | louder, softer |
| `1:2` | the bass note of the chord. 3, 5 and 7 are its other notes, and 8, 10, 12 and 14 the same an octave higher |
| `c:16` | the whole chord |
| `x...` | drums, one sign for each step: `x` a hit, `X` a hard one, `o` a soft one, `r` two quick ones |
| `*3` | behind a bar: play it three times |
| `rest`, `stop` | an empty bar, and nothing more in this part |

A bar that doesn't add up, a chord or an instrument that doesn't exist: every mistake stops the song with an error that names the part, the line and the bar.

An instrument that only one song needs goes into that song as `band`, the way `forge.js` brings its anvil. An instrument that several songs need goes into `instruments.js`. `transpose()` in `score.js` moves a tune into another key, and `crush()` in `instruments.js` turns a drum up too far.

Every song comes out equally loud, because `music.js` measures it and sets the volume. So `v` only balances the lines. `soft:5` beside the tempo makes a song 5 decibels quieter than the others. Only songs for pages may have it.

Check a song with `node tools/draw-songs.js <folder> [song]`. It prints the range of every tune, notes outside the chord on a beat, half tones that rub, where the motif is, how loud every layer is and how far the attacks stand out. It also draws the notes and the loudness as pictures. Then listen to it with `npm run build:sound`, which has buttons for the three states of a fight.

## Recipes

**Change a word on a page.** Search `client/` for a few words without an apostrophe, because the pages use ’ and not '. Text that differs between the ways to play is in the table in `client/words.js`, and `client/words.test.js` checks what every way needs. Dialogs are in `client/dialogs.js`, and the tutorial is in `client/tutorial-script.js`.

**Change a stat or move name.** Edit the row in `shared/agents.js`, then run `npm run docs`, which fills the tables in `docs/`. Check with `node tools/simulate-team-fights.js` that one change doesn't make an agent dominate.

**Change a rule.** Its number is probably in `RULES` in `shared/fight.js`. Try it in the tuning lab first. Anything that depends on which agent is fighting belongs in `resolve()`.

**Change what a fight, a level or a league is worth.** Every number is in `shared/settings.js`, and [Settings](settings.md) explains them. Run `node tools/simulate-climb.js` before and after: it shows on which day a weak, an average and a strong player reach each league and agent. `node tools/simulate-team-fights.js --levels=2,1` shows how much one level helps.

**Add a badge.** Copy a line in `shared/achievements.js`: `add(id, group, name, rule, effort, goal, count)`. The group is `family`, `tokens`, `habits` or `battles`. The effort (`easy`, `fair`, `hard`, `long` or `epic`) sets the coins. If the count can fall back, such as days in a row, add `{now}`: where the player stands today. Choose its drawing in `SIGNS` in `client/progress-page.js`. Update the totals in `shared/achievements.test.js`, then look at the Progress page. If the badge needs a new count, add it to `newProgress()` in `shared/player.js`, and give existing players a starting value in `toUser()` in `server/store.js`. Never rename an id, because saves refer to it.

**Add a coding tool.** Follow [Counting usage](tracking.md#add-a-coding-tool).

**Change a sound.** Edit its `draw` in `client/audio/effects.js` (or `element-audio.js` for an element's attacks), then listen with `npm run build:sound`. `loud` sets how loud it is next to the others. Mark something `tune` if it should wait for the tune before it and turn the music down.

**Write or change a song.** Follow [Songs](#songs). A new one also needs its line in `client/audio/songs/index.js`.

**Add a stage.** Its song needs a line in `client/audio/songs/index.js`, with the same id. A test fails without it.

**Change an attack's art or timing.** Work in `tools/art/`, following [art-style.md](art-style.md). `client/fx/attacks.js` must keep drawing exactly what the review pages show.

**Add a server action.** Anything about rooms and fights is a function in `acts` in `server/fights.js`. The rest goes in `play()` in `server/app.js`. If it changes what another player sees, call `tell()`, or their page won't know. Validate everything the browser sends, and cover it in `server/app.test.js`. If solo play needs it, add it to `client/practice.js` too.

**Add an emote.** Add a line to `FACES` or `REMARKS` in `shared/emotes.js`, and put its id in `TONES`, so the computer knows how to answer. The lists in `CHARACTERS` say who uses it when. A face also needs a drawing in `client/art/emotes.js`, a sound named `emote-<id>` in `client/audio/effects.js`, and a line in `BITS` in `client/emotes.js` for what flies off it. The menu has room for five rows, so look at it on a small phone. Never rename an id, because a page that is still open knows the old one.

**Add a stage to fight in.** Draw it in a new file in `client/art/stages/`, following [art-style.md](art-style.md#stages). It exports `still(pen)`, which draws everything that doesn't move, and `live(pen, t)`, which draws the rest at `t` milliseconds. `live` may use nothing but `t`, so keep no state between frames. Then add the stage to `STAGES` in `index.js`. The page loads a stage only when a fight needs it. A new stage changes which one an unfinished fight gets, which does no harm.

**Add a browser file.** Put it in `client/` or `shared/`. The server and builds pick it up through imports.
