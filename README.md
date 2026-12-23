<div align="center">

<img src="assets/hero-banner.png" alt="Battle Agents: Prompt. Unlock. Duel." width="100%" />

<br />

# ⚔️ BATTLE AGENTS

### **Prompt your AI coding agents. Unlock their fighters. Duel solo, over Wi-Fi or online.**

<p>
  <img src="https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22+" />
  <img src="https://img.shields.io/badge/Runtime%20Dependencies-ZERO-ff9d33?style=for-the-badge" alt="Zero Runtime Dependencies" />
  <img src="https://img.shields.io/badge/Graphics-Canvas%202D%20Pixel%20Art-21a7e2?style=for-the-badge" alt="Canvas 2D pixel art" />
  <img src="https://img.shields.io/badge/Audio-Web%20Audio%20Chiptune-9c5cff?style=for-the-badge" alt="Web Audio Chiptune" />
  <a href="https://github.com/MaverickEmanuel/Battle-Agents/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/MaverickEmanuel/Battle-Agents/ci.yml?branch=main&style=for-the-badge&label=CI" alt="CI status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-ffda54?style=for-the-badge" alt="MIT License" /></a>
</p>

<p>
  <a href="#-in-action">In Action</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-unlocking-agents">Unlocking</a> •
  <a href="#-meet-the-18-agents">Roster</a> •
  <a href="#-team-fights">Combat</a> •
  <a href="#-zero-dependency-craft--built-in-labs">Dev Labs</a> •
  <a href="#-behind-the-scenes">AI Swarm Story</a>
</p>

</div>

---

**Battle Agents** is a zero-dependency retro pixel-art battler built for developers who live in AI coding agents. Its 18 fighters come in three families: **Claude**, **Codex** and **Antigravity**. While the local server runs, the work you do in Claude Code, Codex and Antigravity unlocks that tool's fighters. Then lead a team of three against a three-level CPU, friends on your Wi-Fi, or anyone in an online game.

## 🎬 In Action

<div align="center">
  <img src="assets/battle-demo.gif" alt="A team fight: both sides pick in secret, then the two moves are revealed and play out" width="84%" />
  <br />
  <sub><em>Both sides pick in secret. Barista guesses right, and Steam Screen stops Scholar's power. All 54 attacks are drawn by hand, pixel by pixel.</em></sub>
</div>

<br />

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshot-lobby.png" alt="Battle Agents lobby with the arena and the agents you own" width="100%" />
      <br />
      <sub><strong>Battle Arena &amp; Roster</strong> — Choose your team of three and who to fight.</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshot-battle.png" alt="A 3v3 fight in progress" width="100%" />
      <br />
      <sub><strong>Team Fights</strong> — Secret picks, both teams' health and context, and every past round to read your rival by.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshot-agents.png" alt="The Agents page playing Scientist's Chain Reaction" width="100%" />
      <br />
      <sub><strong>Agents</strong> — See all 18, locked or not. Play any attack on its own or into a shield.</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshot-landing.png" alt="The landing page with two agents battling behind the Play button" width="100%" />
      <br />
      <sub><strong>Landing Page</strong> — A live battle, how it works, and one big Play button.</sub>
    </td>
  </tr>
</table>

---

## ⚡ Quick Start

Run the game server to unlock agents and duel over Wi-Fi, or build a single offline file for solo practice.

### 🚀 Option 1 — Full Mode (Unlocks + LAN Wi-Fi Multiplayer)

Requires **Node.js 22.13+**. The game server has zero runtime npm packages, so there is nothing to install to play.

```bash
git clone https://github.com/MaverickEmanuel/Battle-Agents.git
cd Battle-Agents
npm start
```

> **macOS shortcut:** Double-click [`Play.command`](Play.command) to launch the server automatically and keep the terminal window open.

Then open **`http://127.0.0.1:4321`** in your browser:
1. Press **Play**, then click your player badge in the top-right to set your callsign.
2. Start with **Barista**, **Tracer** and **Astronomer**, one from each family. Keep coding to unlock the other 15, and watch all their attacks on the **Agents** page.
3. Battle the CPU (`+10 pts` per win) or click **Create Room** to challenge anyone on the same Wi-Fi (`+30 pts` per win).

### 🕹️ Option 2 — Offline Solo Practice (single HTML file)

```bash
git clone https://github.com/MaverickEmanuel/Battle-Agents.git
cd Battle-Agents
npm install && npm run build
open dist/battle-agents.html   # or double-click it
```

The build needs npm packages, but it produces one self-contained file that runs in Chrome, Safari, or Firefox with no server.

- All **18 agents** are unlocked for solo practice.
- Practice scores persist for your browser session without touching your main save.

### 🌍 Option 3: Online Game

The same server can run a public game. Players log in with GitHub, press **Find a fight** to meet someone, or send a friend an invite link. Solo fights work without logging in.

Try it on your own computer first. This uses a stand-in for GitHub, so you can log in as anyone:

```bash
npm run online
```

Then open **`http://127.0.0.1:4400`**. To play both sides, open it in two different browsers. [`docs/deploy.md`](docs/deploy.md) explains how to put a game on the internet.

---

## 🎯 Unlocking Agents

There are no random drops. Each agent has one achievement, and it only counts work in that family's own tool:

| Achievement | Claude | Codex | Antigravity |
| :--- | :--- | :--- | :--- |
| Use 25M tokens | Headphones | Gamer | Boombox |
| Use the tool on 7 different days | Detective | Night-shift | Probe |
| Use 100M tokens | Hard-hat | Janitor | Gardener |
| Win the Gauntlet: knock out all 6 elements with that family's agents, in fights you win on Rival or Boss | Rocket | Courier | Pilot |
| Use 300M tokens | Scholar | Scientist | Matcha |

Another 22 achievements cover total tokens, habits and battles. Wear any of them as a title in fights against other players. The **Progress** page tracks all 37.

| Tool | Files read |
| :--- | :--- |
| **Codex** | `~/.codex/sessions/**/*.jsonl` |
| **Claude Code** | `~/.claude/history.jsonl` (prompts) and `~/.claude/projects/**/*.jsonl` (tokens) |
| **Antigravity** | `~/.gemini/antigravity-cli/brain/*/.system_generated/logs/transcript.jsonl` (command line) and the same path under `~/.gemini/antigravity/` (desktop app) |

- **Counting starts at zero** the first time this version runs. After that, it catches up on what you did while the game (or a guest's tracker) was closed.
- **Tokens include cache reads**, so they add up faster than you might expect.
- Slash commands and subagent prompts don't count as prompts.

> [!NOTE]
> **Privacy**
> Battle Agents reads those files on your computer and keeps only prompt counts, token counts and the days you used each tool. **Prompt text is never saved or sent.** If you play on someone else's game, over Wi-Fi or online, your tracker sends that game the same counts, plus your private pairing key. Keep `save.db` and an older `save.json` private (both are gitignored), and share a local game only on Wi-Fi you trust.

---

## 👾 Meet the 18 Agents

Every agent is placed pixel by pixel on a **40×40 grid**, with an idle loop and three attacks of its own.

### Claude

| | Agent | Element | Moves | How to unlock |
| :---: | :--- | :--- | :--- | :--- |
| <img src="assets/sprites/clawd/barista.png" alt="Barista" width="64" /> | **Barista** | ☕ Caffeinated | Espresso Shot · Boil Over · Steam Screen | **Starter** |
| <img src="assets/sprites/clawd/headphones.png" alt="Headphones" width="64" /> | **Headphones** | 🎧 Focus | Sharp Note · Bass Drop · Noise Cancelling | Use 25M tokens in Claude Code |
| <img src="assets/sprites/clawd/detective.png" alt="Detective" width="64" /> | **Detective** | 🐛 Debug | Close Inspection · Burning Clue · Undercover | Use Claude Code on 7 different days |
| <img src="assets/sprites/clawd/hardhat.png" alt="Hard-hat" width="64" /> | **Hard-hat** | 🧹 Refactor | Wrench Toss · Wrecking Ball · Brick Up | Use 100M tokens in Claude Code |
| <img src="assets/sprites/clawd/rocket.png" alt="Rocket" width="64" /> | **Rocket** | 🚀 Ship | Booster Bump · Twin Launch · Retro Burn | Knock out all 6 elements with Claude agents, in fights you win on Rival or Boss. Needs one Claude Code prompt |
| <img src="assets/sprites/clawd/scholar.png" alt="Scholar" width="64" /> | **Scholar** | 🔬 Research | Paper Cut · Heavy Reading · Hardcover | Use 300M tokens in Claude Code |

### Codex

| | Agent | Element | Moves | How to unlock |
| :---: | :--- | :--- | :--- | :--- |
| <img src="assets/sprites/codex/tracer.png" alt="Tracer" width="64" /> | **Tracer** | 🐛 Debug | Breakpoint · Bug Swarm · High Beam | **Starter** |
| <img src="assets/sprites/codex/gamer.png" alt="Gamer" width="64" /> | **Gamer** | 🎧 Focus | Rapid Fire · Block Drop · Pause | Use 25M tokens in Codex |
| <img src="assets/sprites/codex/nightshift.png" alt="Night-shift" width="64" /> | **Night-shift** | ☕ Caffeinated | Kick the Can · Caffeine Rush · Family Size | Use Codex on 7 different days |
| <img src="assets/sprites/codex/janitor.png" alt="Janitor" width="64" /> | **Janitor** | 🧹 Refactor | Dust Bunny · Twister · Wet Floor | Use 100M tokens in Codex |
| <img src="assets/sprites/codex/courier.png" alt="Courier" width="64" /> | **Courier** | 🚀 Ship | Surprise Package · Special Delivery · Return to Sender | Knock out all 6 elements with Codex agents, in fights you win on Rival or Boss. Needs one Codex prompt |
| <img src="assets/sprites/codex/scientist.png" alt="Scientist" width="64" /> | **Scientist** | 🔬 Research | Bubble Trouble · Chain Reaction · Crystal Growth | Use 300M tokens in Codex |

### Antigravity

| | Agent | Element | Moves | How to unlock |
| :---: | :--- | :--- | :--- | :--- |
| <img src="assets/sprites/spark/astronomer.png" alt="Astronomer" width="64" /> | **Astronomer** | 🔬 Research | Home Run · Black Hole · Moon Phase | **Starter** |
| <img src="assets/sprites/spark/boombox.png" alt="Boombox" width="64" /> | **Boombox** | 🎧 Focus | Eject · Max Volume · Disco Ball | Use 25M tokens in Antigravity |
| <img src="assets/sprites/spark/probe.png" alt="Probe" width="64" /> | **Probe** | 🐛 Debug | Target Lock · Orbital Strike · Decoy | Use Antigravity on 7 different days |
| <img src="assets/sprites/spark/gardener.png" alt="Gardener" width="64" /> | **Gardener** | 🧹 Refactor | Quick Trim · Flytrap · Sunflower | Use 100M tokens in Antigravity |
| <img src="assets/sprites/spark/pilot.png" alt="Pilot" width="64" /> | **Pilot** | 🚀 Ship | Corkscrew · Bombs Away · Loop the Loop | Knock out all 6 elements with Antigravity agents, in fights you win on Rival or Boss. Needs one Antigravity prompt |
| <img src="assets/sprites/spark/matcha.png" alt="Matcha" width="64" /> | **Matcha** | ☕ Caffeinated | Whisk Fling · Tea Time · Singing Bowl | Use 300M tokens in Antigravity |

<details>
<summary><strong>📊 Full Move Table</strong> (click to expand)</summary>

<br />

Everyone has **100 HP**. A quick does 1.25x its damage into a shield.

| Agent | Quick | Power | Shield (hits back for) |
| :--- | :--- | :--- | :--- |
| **Barista** | Espresso Shot (`16`) | Boil Over (`32`) | Steam Screen (`13`) |
| **Headphones** | Sharp Note (`17`) | Bass Drop (`38`) | Noise Cancelling (`10`) |
| **Detective** | Close Inspection (`20`) | Burning Clue (`32`) | Undercover (`14`) |
| **Hard-hat** | Wrench Toss (`21`) | Wrecking Ball (`39`) | Brick Up (`16`) |
| **Rocket** | Booster Bump (`15`) | Twin Launch (`42`) | Retro Burn (`8`) |
| **Scholar** | Paper Cut (`18`) | Heavy Reading (`38`) | Hardcover (`17`) |
| **Tracer** | Breakpoint (`19`) | Bug Swarm (`41`) | High Beam (`10`) |
| **Gamer** | Rapid Fire (`17`) | Block Drop (`41`) | Pause (`8`) |
| **Night-shift** | Kick the Can (`17`) | Caffeine Rush (`39`) | Family Size (`8`) |
| **Janitor** | Dust Bunny (`21`) | Twister (`44`) | Wet Floor (`14`) |
| **Courier** | Surprise Package (`14`) | Special Delivery (`46`) | Return to Sender (`5`) |
| **Scientist** | Bubble Trouble (`19`) | Chain Reaction (`40`) | Crystal Growth (`13`) |
| **Astronomer** | Home Run (`18`) | Black Hole (`31`) | Moon Phase (`12`) |
| **Boombox** | Eject (`18`) | Max Volume (`35`) | Disco Ball (`10`) |
| **Probe** | Target Lock (`20`) | Orbital Strike (`32`) | Decoy (`7`) |
| **Gardener** | Quick Trim (`21`) | Flytrap (`37`) | Sunflower (`12`) |
| **Pilot** | Corkscrew (`13`) | Bombs Away (`41`) | Loop the Loop (`5`) |
| **Matcha** | Whisk Fling (`19`) | Tea Time (`31`) | Singing Bowl (`10`) |

</details>

---

## ⚔️ Team Fights

Each side brings **three agents**. Knock out all three to win.

- **🤫 Pick in secret:** Both sides choose a move, then both are revealed together. Neither side can see the other's pick early, not even in the network traffic.
- **⚡ If both sides attack, both attacks land.** Power hits about twice as hard as Quick, but Shield stops it and hits back. Quick smashes a shield for 25% more damage.
- **🧠 Context:** Each agent has 4 blocks. Quick fills 1, Power and Shield fill 2, and a round of rest clears 1. A full agent **compacts**: it sits out a round and returns empty, but takes 25% more damage for the rest of the fight. This adds up each time. Your last agent never compacts.
- **🔄 Change for free:** Your agent stays in until you change it, or it compacts or falls. The other side only finds out at the reveal.
- **💥 Last stand:** If both attacks land and one knocks an agent out, it still gets its own attack in. If both last agents fall together, the one that had more HP wins.
- **⏱️ Picks against another player have 20 seconds:** The first miss plays a random move. A second in a row forfeits.
- **🤖 Three CPU levels:** `Boss` plays a mix that is hard to exploit and learns your habits, `Rival` does the same but picks at random a quarter of the time, and `Spar` picks at random half the time. The ladder brings three elements at a time, or you can choose the CPU's team.
- **🎓 Tutorial:** Your first solo fight teaches all this against `Beta`, an opponent that leaks its plans. It takes about seven rounds, never counts towards anything, and can be skipped. Replay it with **Tutorial fight** on the Arena page.
- **⌨️ Keyboard:** `Q`, `W` and `E` use your moves, `C` opens the Change screen, and `1` to `3` choose an agent. `Enter` starts a fight or a rematch. On the Agents page, `1` to `3` play attacks and the arrow keys change agent.

Each agent has one of six elements: ☕ Caffeinated, 🎧 Focus, 🐛 Debug, 🚀 Ship, 🔬 Research or 🧹 Refactor. They set its sounds and colours, and count towards the element achievements. They don't change damage.

---

## 🛠️ Zero-Dependency Craft & Built-in Labs

Built entirely from scratch using **Node.js 22 built-ins**, **Vanilla ES Modules**, **Canvas 2D**, and **procedural Web Audio synthesis** — zero frameworks, zero runtime npm packages, no audio files.

- **54 hand-drawn attacks:** Each agent performs its own quick, power and shield moves, drawn on whole screen pixels so they stay sharp.
- **Procedural 8-Bit Audio Engine** — Lobby and battle music (`music.js`), 21 effects from shield clangs to victory fanfares (`effects.js`) and per-element attack sounds (`element-audio.js`, `coffee-audio.js`), all drawn in code, timed to each launch and hit, with live volume control.
- **5 Standalone Interactive Labs** — Run `npm run build`, then open any file in `dist/` straight in Chrome to explore the game's craft:

| Output (in `dist/`) | What It Does | Build Command |
| :--- | :--- | :--- |
| **`battle-agents.html`** | Self-contained offline solo practice with all 18 agents unlocked | `npm run build:game` |
| **`attack-lab.html`** | Plays all **54 attacks** from either side, alone or into a shield, with a timeline and slow motion | `npm run build:game` |
| **`art-review.html`** | Every agent in the arena, side by side | `npm run build:art` |
| **`team-fights.html`** | The tuning lab: team fights with every number in the rules open to change | `npm run build:team` |
| **`sound-lab.html`** | Plays every effect, element attack and music loop (also writes `battle-sounds.wav`) | `npm run build:sound` |

`npm run build` makes all of them.

---

<details>
<summary><strong>📡 LAN Wi-Fi Multiplayer &amp; Guest Tracker Pairing</strong> (click to expand)</summary>

<br />

1. **Host starts the game** (`npm start` or `Play.command`) and clicks **Create Room** to get a 6-character room code and one-click Wi-Fi invite link (`http://<host-lan-ip>:4321/?room=XXXXXX`).
2. **Friends on the same Wi-Fi** open the invite URL (or visit the host address, click **Join Room**, and enter the code — open rooms also appear for 1-click quick-join).
3. **Guest unlocks:** Guests who want their own work to unlock agents on the host can clone the repo and run the pairing command shown on their Progress page:
   ```bash
   node server/track.js http://<host-ip>:4321 <your-pairing-key>
   ```
   The first run counts from that moment on. After that, the tracker catches up on what you did while it was closed, and nothing counts twice. It remembers its place in `~/.battle-agents` on your own computer (set `BATTLE_AGENTS_HOME` to move it), which holds counts and log positions but no prompt text or pairing key. Run one tracker per player on each computer; a second one won't start. Guest profiles tie to their browser cookie. Rooms and unfinished fights are kept when the host stops, and go on when the game starts again.

</details>

<details>
<summary><strong>🗂️ Project Architecture &amp; File Map</strong> (click to expand)</summary>

<br />

```text
Battle-Agents/
├── client/                # Browser game (plain ES modules, no framework)
│   ├── index.html, style.css, bits.ttf
│   ├── app.js             # State, the Arena and Progress pages, and hotkeys
│   ├── live.js, api.js    # When to ask the server for news, and the requests themselves
│   ├── words.js, dialogs.js  # Text that differs between solo, Wi-Fi and online play, and the dialogs
│   ├── landing.js, agents-page.js, ui.js  # The other two pages, and shared HTML helpers
│   ├── fight.js           # The fight screen: choosing, the reveal and playing each round
│   ├── practice.js        # Solo engine that runs in the browser: the standalone build, the tutorial and online visitors
│   ├── tutorial.js, tutorial-script.js  # The tutorial fight, and its opponent's moves and tips
│   ├── store.js           # Browser storage that still works where it is blocked
│   ├── art/               # sheets.js (loads the sprites), arena.js (the two fighters), minis.js (cards), field.js (valley), demo.js (single moves)
│   ├── audio/             # cues.js (plays everything), effects.js, music.js and *-audio.js (the sounds), synth.js, attack-sounds.js (timing)
│   ├── fx/                # attacks.js (plays the 54 attacks), vfx.js (ambience, damage numbers, fireworks)
│   └── labs/              # Entry points for the Attack Lab, Art Review, Sound Lab and tuning lab
├── server/                # Node-only code
│   ├── server.js          # Starts the game: settings, port and tracking
│   ├── app.js             # Answers every request: files, the API and event streams
│   ├── fights.js          # Rooms, finding a fight, the clock and results
│   ├── live.js            # Tells open pages that something changed
│   ├── accounts.js, limits.js  # Online play: logging in with GitHub, and limits on requests
│   ├── store.js, save.js  # The database, and reading an older save.json into it
│   ├── tracker.js, antigravity.js  # Counts prompts, tokens and days in the three tools
│   └── guest.js, track.js, position.js # Tracker for Wi-Fi guests and online players, and where it remembers its place
├── shared/                # Pure logic imported by both browser and server
│   ├── agents.js          # The 18 agents: families, elements, moves and damage
│   ├── fight.js           # The rules of a team fight, one round at a time, and every number in them
│   ├── match.js           # A whole fight: secret picks, reveals and what each player may see
│   ├── achievements.js    # The 37 achievements and what they unlock
│   └── cpu.js             # CPU opponents and the ladder
├── tools/                 # Build scripts (Vite) that write the standalone pages to dist/
│   └── art/               # Python scripts that draw the sprites
├── docs/                  # Architecture, deploy guide, art style guide, and the log of the original build
├── assets/                # README banner, demo GIF, screenshots, roster & sprites
└── *.test.js              # node:test tests, beside the code they cover
```

</details>

---

## 🤖 Behind the Scenes

Battle Agents has a fun meta origin: not only does your AI coding unlock fighters inside the game, **the first version was itself co-built by a multi-agent swarm** of **Codex** and **Gemini (Antigravity)** specialist agents coordinating through a shared workspace contract — splitting pixel VFX choreography, procedural chiptune audio, tactical CPU AI, and cross-tool prompt tracking without clobbering each other's modules.

The 18 agents and their attacks came later, and replaced the original eight. [`docs/art-style.md`](docs/art-style.md) explains how they are drawn.

Curious how the swarm coordinated? Check out the preserved build log in [`docs/build-log.md`](docs/build-log.md).

---

## 🧪 Running Tests

Run the full native Node test suite (covers the fight rules, secret picks, achievements, CPU play, attack timing, audio cues, the database, usage tracking, Wi-Fi rooms, and online logins and fights):

```bash
npm test
```

### Development

| Command | What it does |
| :--- | :--- |
| `npm start` | Run the game server on port 4321 (no install needed) |
| `npm run online` | Run an online game on port 4400, with a stand-in for GitHub (no install needed) |
| `npm run dev` | Vite dev server with hot reload; proxies the API and sprites to `npm start` |
| `npm run lint` | ESLint |
| `npm run build` | Build the standalone pages into `dist/` |

Want to help? [`CONTRIBUTING.md`](CONTRIBUTING.md) covers setup, safe testing and pull requests, and [`docs/architecture.md`](docs/architecture.md) explains how it all fits together.

<div align="center">

<br />

<img src="assets/roster.png" alt="Battle Agents Full Pixel Roster" width="76%" />

<br /><br />

<sub>Built with pure Node.js, Canvas 2D, Web Audio, and a lot of AI prompts • Licensed under <a href="LICENSE">MIT</a></sub>

</div>
