<div align="center">

<img src="assets/hero-banner.png" alt="Battle Agents: Prompt. Unlock. Duel." width="100%" />

<br />

# ⚔️ BATTLE AGENTS

### **Prompt your AI coding agents. Unlock their fighters. Duel solo or over Wi-Fi.**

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
  <a href="#-tactical-combat--elemental-web">Combat</a> •
  <a href="#-zero-dependency-craft--built-in-labs">Dev Labs</a> •
  <a href="#-behind-the-scenes">AI Swarm Story</a>
</p>

</div>

---

**Battle Agents** is a zero-dependency retro pixel-art battler built for developers who live in AI coding agents. Its 18 fighters come in three families: **Claude**, **Codex** and **Antigravity**. While the local server runs, the work you do in Claude Code, Codex and Antigravity unlocks that tool's fighters. Then take them against a three-level CPU, or friends on your Wi-Fi.

## 🎬 In Action

<div align="center">
  <img src="assets/battle-demo.gif" alt="A duel: Barista blocks Astronomer's Black Hole behind a steam shield, then Forks it back" width="84%" />
  <br />
  <sub><em>Barista blocks Astronomer's Black Hole, hits back, then Forks it. All 54 attacks are drawn by hand, pixel by pixel.</em></sub>
</div>

<br />

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshot-lobby.png" alt="Battle Agents lobby with the arena and the agents you own" width="100%" />
      <br />
      <sub><strong>Battle Arena &amp; Roster</strong> — Pick your fighter, check the matchup and choose an opponent.</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshot-battle.png" alt="A battle in progress with a Fork ready to use" width="100%" />
      <br />
      <sub><strong>Live Tactical HUD</strong> — Damage previews, shields, recharge timers, one switch per duel, and a Fork ready to fire.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshot-agents.png" alt="The Agents page playing Scientist's Chain Reaction" width="100%" />
      <br />
      <sub><strong>Agents</strong> — See all 18, locked or not. Play any attack on its own, into a shield or as a Fork.</sub>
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

Requires **Node.js 22+**. The game server has zero runtime npm packages, so there is nothing to install to play.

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

---

## 🎯 Unlocking Agents

There are no random drops. Each agent has one achievement, and it only counts work in that family's own tool:

| Achievement | Claude | Codex | Antigravity |
| :--- | :--- | :--- | :--- |
| Use 25M tokens | Headphones | Gamer | Boombox |
| Use the tool on 7 different days | Detective | Night-shift | Probe |
| Use 100M tokens | Hard-hat | Janitor | Gardener |
| Win the Gauntlet: beat a CPU of all 6 elements on Rival or Boss, using only that family | Rocket | Courier | Pilot |
| Use 300M tokens | Scholar | Scientist | Matcha |

Another 22 achievements cover total tokens, habits and battles. Wear any of them as a title in Wi-Fi rooms. The **Progress** page tracks all 37.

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
> Battle Agents reads those files on your computer and keeps only prompt counts, token counts and the days you used each tool. **Prompt text is never saved or sent.** Guest trackers send the same counts, plus a private pairing key, to your LAN host. Keep `save.json` private (it is gitignored) and run the game only on Wi-Fi you trust.

---

## 👾 Meet the 18 Agents

Every agent is placed pixel by pixel on a **40×40 grid**, with an idle loop and three attacks of its own.

### Claude

| | Agent | Element | SPD | Moves | How to unlock |
| :---: | :--- | :--- | :---: | :--- | :--- |
| <img src="assets/sprites/clawd/barista.png" alt="Barista" width="64" /> | **Barista** | ☕ Caffeinated | `88` | Espresso Shot · Boil Over · Steam Screen | **Starter** |
| <img src="assets/sprites/clawd/headphones.png" alt="Headphones" width="64" /> | **Headphones** | 🎧 Focus | `58` | Sharp Note · Bass Drop · Noise Cancelling | Use 25M tokens in Claude Code |
| <img src="assets/sprites/clawd/detective.png" alt="Detective" width="64" /> | **Detective** | 🐛 Debug | `64` | Close Inspection · Burning Clue · Undercover | Use Claude Code on 7 different days |
| <img src="assets/sprites/clawd/hardhat.png" alt="Hard-hat" width="64" /> | **Hard-hat** | 🧹 Refactor | `42` | Wrench Toss · Wrecking Ball · Brick Up | Use 100M tokens in Claude Code |
| <img src="assets/sprites/clawd/rocket.png" alt="Rocket" width="64" /> | **Rocket** | 🚀 Ship | `80` | Booster Bump · Twin Launch · Retro Burn | Beat a CPU of all 6 elements on Rival or Boss, using only Claude fighters. Needs one Claude Code prompt |
| <img src="assets/sprites/clawd/scholar.png" alt="Scholar" width="64" /> | **Scholar** | 🔬 Research | `46` | Paper Cut · Heavy Reading · Hardcover | Use 300M tokens in Claude Code |

### Codex

| | Agent | Element | SPD | Moves | How to unlock |
| :---: | :--- | :--- | :---: | :--- | :--- |
| <img src="assets/sprites/codex/tracer.png" alt="Tracer" width="64" /> | **Tracer** | 🐛 Debug | `62` | Breakpoint · Bug Swarm · High Beam | **Starter** |
| <img src="assets/sprites/codex/gamer.png" alt="Gamer" width="64" /> | **Gamer** | 🎧 Focus | `72` | Rapid Fire · Block Drop · Pause | Use 25M tokens in Codex |
| <img src="assets/sprites/codex/nightshift.png" alt="Night-shift" width="64" /> | **Night-shift** | ☕ Caffeinated | `90` | Kick the Can · Caffeine Rush · Family Size | Use Codex on 7 different days |
| <img src="assets/sprites/codex/janitor.png" alt="Janitor" width="64" /> | **Janitor** | 🧹 Refactor | `48` | Dust Bunny · Twister · Wet Floor | Use 100M tokens in Codex |
| <img src="assets/sprites/codex/courier.png" alt="Courier" width="64" /> | **Courier** | 🚀 Ship | `76` | Surprise Package · Special Delivery · Return to Sender | Beat a CPU of all 6 elements on Rival or Boss, using only Codex fighters. Needs one Codex prompt |
| <img src="assets/sprites/codex/scientist.png" alt="Scientist" width="64" /> | **Scientist** | 🔬 Research | `50` | Bubble Trouble · Chain Reaction · Crystal Growth | Use 300M tokens in Codex |

### Antigravity

| | Agent | Element | SPD | Moves | How to unlock |
| :---: | :--- | :--- | :---: | :--- | :--- |
| <img src="assets/sprites/spark/astronomer.png" alt="Astronomer" width="64" /> | **Astronomer** | 🔬 Research | `66` | Home Run · Black Hole · Moon Phase | **Starter** |
| <img src="assets/sprites/spark/boombox.png" alt="Boombox" width="64" /> | **Boombox** | 🎧 Focus | `78` | Eject · Max Volume · Disco Ball | Use 25M tokens in Antigravity |
| <img src="assets/sprites/spark/probe.png" alt="Probe" width="64" /> | **Probe** | 🐛 Debug | `84` | Target Lock · Orbital Strike · Decoy | Use Antigravity on 7 different days |
| <img src="assets/sprites/spark/gardener.png" alt="Gardener" width="64" /> | **Gardener** | 🧹 Refactor | `56` | Quick Trim · Flytrap · Sunflower | Use 100M tokens in Antigravity |
| <img src="assets/sprites/spark/pilot.png" alt="Pilot" width="64" /> | **Pilot** | 🚀 Ship | `96` | Corkscrew · Bombs Away · Loop the Loop | Beat a CPU of all 6 elements on Rival or Boss, using only Antigravity fighters. Needs one Antigravity prompt |
| <img src="assets/sprites/spark/matcha.png" alt="Matcha" width="64" /> | **Matcha** | ☕ Caffeinated | `94` | Whisk Fling · Tea Time · Singing Bowl | Use 300M tokens in Antigravity |

<details>
<summary><strong>📊 Full Move Table</strong> (click to expand)</summary>

<br />

Everyone starts at **100 HP**. Quick attacks never need to recharge.

| Agent | Quick | Power (damage / recharge) | Shield (block / hit back / recharge) |
| :--- | :--- | :--- | :--- |
| **Barista** | Espresso Shot (`16`) | Boil Over (`32` / `2t`) | Steam Screen (`26` / `13` / `2t`) |
| **Headphones** | Sharp Note (`17`) | Bass Drop (`38` / `2t`) | Noise Cancelling (`26` / `10` / `2t`) |
| **Detective** | Close Inspection (`20`) | Burning Clue (`32` / `2t`) | Undercover (`26` / `14` / `2t`) |
| **Hard-hat** | Wrench Toss (`21`) | Wrecking Ball (`39` / `2t`) | Brick Up (`30` / `16` / `2t`) |
| **Rocket** | Booster Bump (`15`) | Twin Launch (`42` / `3t`) | Retro Burn (`15` / `8` / `2t`) |
| **Scholar** | Paper Cut (`18`) | Heavy Reading (`38` / `2t`) | Hardcover (`26` / `17` / `2t`) |
| **Tracer** | Breakpoint (`19`) | Bug Swarm (`41` / `3t`) | High Beam (`26` / `10` / `2t`) |
| **Gamer** | Rapid Fire (`17`) | Block Drop (`41` / `3t`) | Pause (`26` / `8` / `2t`) |
| **Night-shift** | Kick the Can (`15`) | Caffeine Rush (`37` / `3t`) | Family Size (`26` / `8` / `2t`) |
| **Janitor** | Dust Bunny (`21`) | Twister (`44` / `3t`) | Wet Floor (`30` / `14` / `2t`) |
| **Courier** | Surprise Package (`14`) | Special Delivery (`46` / `3t`) | Return to Sender (`15` / `5` / `2t`) |
| **Scientist** | Bubble Trouble (`19`) | Chain Reaction (`40` / `3t`) | Crystal Growth (`26` / `13` / `2t`) |
| **Astronomer** | Home Run (`18`) | Black Hole (`31` / `2t`) | Moon Phase (`26` / `12` / `2t`) |
| **Boombox** | Eject (`18`) | Max Volume (`35` / `2t`) | Disco Ball (`26` / `10` / `2t`) |
| **Probe** | Target Lock (`20`) | Orbital Strike (`32` / `2t`) | Decoy (`26` / `7` / `2t`) |
| **Gardener** | Quick Trim (`21`) | Flytrap (`37` / `2t`) | Sunflower (`30` / `12` / `2t`) |
| **Pilot** | Corkscrew (`13`) | Bombs Away (`41` / `3t`) | Loop the Loop (`15` / `5` / `2t`) |
| **Matcha** | Whisk Fling (`19`) | Tea Time (`31` / `2t`) | Singing Bowl (`26` / `10` / `2t`) |

</details>

---

## ⚔️ Tactical Combat & Elemental Web

- **⚡ Speed opens, turns alternate:** Higher `SPD` goes first (ties go to the host). A knockout ends the match on the spot, and after 40 turns the higher HP wins.
- **🛡️ Shields hit back:** Raising a shield takes your turn and does no damage. It stays up until something hits it, blocks part of that hit, then hits back.
- **👻 Fork:** Block a power attack and you can Fork it on your next turn. A ghost of the agent you blocked steps out and performs its own power move, with its original element.
- **🔄 One free switch per duel:** Swap to any agent you own to fix a bad matchup. Your HP, shield, recharge and turn carry over.
- **🤖 Three CPU levels:** `Spar` makes beginner mistakes, `Rival` reads two turns ahead and `Boss` reads four. The Gauntlet Ladder brings a new element every fight.
- **⌨️ Keyboard:** `1`, `2` and `3` use your moves. `Enter` starts a duel or a rematch. On the Agents page, the arrow keys change agent.

### Six Elements

Attacks do **+10%** against the two elements yours beats, and **−8%** against the two that beat yours. Each element also has its own strength.

| Element | Beats | Own strength |
| :--- | :--- | :--- |
| ☕ **Caffeinated** | Focus, Debug | Quick attacks recharge other moves twice as fast. |
| 🎧 **Focus** | Debug, Ship | The next attack after raising a shield does 30% more. |
| 🐛 **Debug** | Ship, Research | Hits back with an extra 30% of the damage it blocked. |
| 🚀 **Ship** | Research, Refactor | Biggest power move in the family, but the shield blocks only 15. |
| 🔬 **Research** | Refactor, Caffeinated | Gains 2 damage every turn, up to 10. |
| 🧹 **Refactor** | Caffeinated, Focus | The shield blocks 30 and heals 6 when hit. |

```mermaid
flowchart LR
    Caffeinated["☕ Caffeinated"] --> Focus["🎧 Focus"]
    Caffeinated["☕ Caffeinated"] --> Debug["🐛 Debug"]
    Focus["🎧 Focus"] --> Debug["🐛 Debug"]
    Focus["🎧 Focus"] --> Ship["🚀 Ship"]
    Debug["🐛 Debug"] --> Ship["🚀 Ship"]
    Debug["🐛 Debug"] --> Research["🔬 Research"]
    Ship["🚀 Ship"] --> Research["🔬 Research"]
    Ship["🚀 Ship"] --> Refactor["🧹 Refactor"]
    Research["🔬 Research"] --> Refactor["🧹 Refactor"]
    Research["🔬 Research"] --> Caffeinated["☕ Caffeinated"]
    Refactor["🧹 Refactor"] --> Caffeinated["☕ Caffeinated"]
    Refactor["🧹 Refactor"] --> Focus["🎧 Focus"]
```

---

## 🛠️ Zero-Dependency Craft & Built-in Labs

Built entirely from scratch using **Node.js 22 built-ins**, **Vanilla ES Modules**, **Canvas 2D**, and **procedural Web Audio synthesis** — zero frameworks, zero runtime npm packages, no audio files.

- **54 hand-drawn attacks:** Each agent performs its own quick, power and shield moves, drawn on whole screen pixels so they stay sharp.
- **Procedural 8-Bit Audio Engine** — Lobby and battle music (`music.js`), 27 effects from shield clangs to victory fanfares (`effects.js`) and per-element attack sounds (`element-audio.js`, `coffee-audio.js`), all drawn in code, timed to each launch and hit, with live volume control.
- **4 Standalone Interactive Labs** — Run `npm run build`, then open any file in `dist/` straight in Chrome to explore the game's craft:

| Output (in `dist/`) | What It Does | Build Command |
| :--- | :--- | :--- |
| **`battle-agents.html`** | Self-contained offline solo practice with all 18 agents unlocked | `npm run build:game` |
| **`attack-lab.html`** | Plays all **54 attacks** from either side, into a shield or as a Fork, with a timeline and slow motion | `npm run build:game` |
| **`art-review.html`** | Every agent in the arena, side by side | `npm run build:art` |
| **`sound-lab.html`** | Plays every effect, element attack and music loop (also writes `battle-sounds.wav`) | `npm run build:sound` |

`npm run build` makes all of them.

---

<details>
<summary><strong>📡 LAN Wi-Fi Multiplayer &amp; Guest Tracker Pairing</strong> (click to expand)</summary>

<br />

1. **Host starts the game** (`npm start` or `Play.command`) and clicks **Create Room** to get a 6-character room code and one-click Wi-Fi invite link (`http://<host-lan-ip>:4321/?room=XXXXXX`).
2. **Friends on the same Wi-Fi** open the invite URL (or visit the host address, click **Join Room**, and enter the code — open rooms also appear for 1-click quick-join).
3. **Guest unlocks:** Guests who want their own work to unlock agents on the host can clone the repo (without `save.json`) and run the pairing command shown on their Progress page:
   ```bash
   node server/track.js http://<host-ip>:4321 <your-pairing-key>
   ```
   The first run counts from that moment on. After that, the tracker catches up on what you did while it was closed, and nothing counts twice. It remembers its place in `~/.battle-agents` on your own computer (set `BATTLE_AGENTS_HOME` to move it), which holds counts and log positions but no prompt text or pairing key. Run one tracker per player on each computer; a second one won't start. Guest profiles tie to their browser cookie, and rooms reset cleanly when the host stops.

</details>

<details>
<summary><strong>🗂️ Project Architecture &amp; File Map</strong> (click to expand)</summary>

<br />

```text
Battle-Agents/
├── client/                # Browser game (plain ES modules, no framework)
│   ├── index.html, style.css, bits.ttf
│   ├── app.js             # State, the Arena and Progress pages, dialogs and hotkeys
│   ├── landing.js, agents-page.js, ui.js  # The other two pages, and shared HTML helpers
│   ├── practice.js        # Offline solo engine used by the standalone build
│   ├── art/               # sheets.js (loads the sprites), arena.js (the two fighters), minis.js (cards), field.js (valley), demo.js (single moves)
│   ├── audio/             # cues.js (plays everything), effects.js, music.js and *-audio.js (the sounds), synth.js, attack-sounds.js (timing)
│   ├── fx/                # attacks.js (plays the 54 attacks), vfx.js (ambience, damage numbers, fireworks)
│   └── labs/              # Entry points for the Attack Lab, Art Review and Sound Lab
├── server/                # Node-only code
│   ├── server.js          # HTTP server, rooms and API
│   ├── save.js            # Loads, repairs and upgrades save.json
│   ├── tracker.js, antigravity.js  # Counts prompts, tokens and days in the three tools
│   └── guest.js, track.js, position.js # Tracker for Wi-Fi guests, and where it remembers its place
├── shared/                # Pure logic imported by both browser and server
│   ├── agents.js          # The 18 agents: families, elements, moves and stats
│   ├── turns.js           # Turns, shields, Fork, switching and element strengths
│   ├── matchups.js        # The six-element chart
│   ├── achievements.js    # The 37 achievements and what they unlock
│   └── cpu.js             # CPU opponents and the Gauntlet Ladder
├── tools/                 # Build scripts (Vite) that write the standalone pages to dist/
│   └── art/               # Python scripts that draw the sprites
├── docs/                  # Architecture, art style guide, and the log of the original build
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

Run the full native Node test suite (covers turns, Fork, switching, achievements, CPU play, attack timing, audio cues, save upgrades, usage tracking and Wi-Fi rooms):

```bash
npm test
```

### Development

| Command | What it does |
| :--- | :--- |
| `npm start` | Run the game server on port 4321 (no install needed) |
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
