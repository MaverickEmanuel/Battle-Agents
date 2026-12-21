<div align="center">

<img src="assets/hero-banner.png" alt="Battle Agents — Prompt. Catch. Duel." width="100%" />

<br />

# ⚔️ BATTLE AGENTS

### **Prompt your AI coding agents. Catch wild elemental fighters. Duel solo or over Wi-Fi.**

<p>
  <img src="https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22+" />
  <img src="https://img.shields.io/badge/Runtime%20Dependencies-ZERO-ff9d33?style=for-the-badge" alt="Zero Runtime Dependencies" />
  <img src="https://img.shields.io/badge/Graphics-Canvas%202D%20%2B%20Pixel%20SVG-21a7e2?style=for-the-badge" alt="Canvas 2D + Pixel SVG" />
  <img src="https://img.shields.io/badge/Audio-Web%20Audio%20Chiptune-9c5cff?style=for-the-badge" alt="Web Audio Chiptune" />
  <a href="https://github.com/MaverickEmanuel/Battle-Agents/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/MaverickEmanuel/Battle-Agents/ci.yml?branch=main&style=for-the-badge&label=CI" alt="CI status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-ffda54?style=for-the-badge" alt="MIT License" /></a>
</p>

<p>
  <a href="#-in-action">In Action</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-prompt-to-catch-engine">Prompt-to-Catch</a> •
  <a href="#-meet-the-8-battle-agents">Roster</a> •
  <a href="#-tactical-combat--elemental-web">Combat</a> •
  <a href="#-zero-dependency-craft--built-in-labs">Dev Labs</a> •
  <a href="#-behind-the-scenes">AI Swarm Story</a>
</p>

</div>

---

**Battle Agents** is a zero-dependency retro 16-bit pixel-art creature battler built for developers who live in AI coding agents. While the local server runs, every real prompt you send to **Codex**, **Claude Code**, or **Antigravity** automatically rolls a wild encounter to catch rarer, stronger elemental fighters — then pits them against a tactical 3-tier CPU Gauntlet or friends on your local Wi-Fi.

## 🎬 In Action

<div align="center">
  <img src="assets/battle-demo.gif" alt="Battle Agents live gameplay demo showing Kindle vs Frostwing elemental VFX, shields, and alternating turns" width="84%" />
  <br />
  <sub><em>Strict alternating turns, 24 choreographed pixel VFX attacks, live damage previews, floating combat tags, and Guard +26 counterplay.</em></sub>
</div>

<br />

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshot-lobby.png" alt="Battle Agents Arena Lobby and 8-Fighter Roster" width="100%" />
      <br />
      <sub><strong>Battle Arena &amp; Roster</strong> — Pick your fighter, scout elemental matchups, and choose Spar / Rival / Boss AI or Gauntlet Ladder.</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshot-battle.png" alt="Active battle HUD with active turn highlight, shields, cooldowns, and turn log" width="100%" />
      <br />
      <sub><strong>Live Tactical HUD</strong> — Active-turn glow, Guard shields, recharge timers, one-per-duel switching, and live combat telemetry.</sub>
    </td>
  </tr>
</table>

---

## ⚡ Quick Start

Play in **3 seconds** with zero installation, or launch the full Node.js server to unlock live prompt-catching and LAN Wi-Fi multiplayer.

### 🕹️ Option 1 — Offline Solo Practice (single HTML file)

```bash
git clone https://github.com/MaverickEmanuel/Battle-Agents.git
cd Battle-Agents
npm install && npm run build
open dist/battle-agents.html   # or double-click it
```

The build produces one self-contained file that runs in Chrome, Safari, or Firefox with no server.

- All **8 elemental fighters** are unlocked immediately for solo duels and Gauntlet practice.
- Practice scores persist for your browser session without touching your main save.

### 🚀 Option 2 — Full Mode (Prompt Catching + LAN Wi-Fi Multiplayer)

Requires **Node.js 22+**. The game server has zero runtime npm packages, so there is nothing to install to play.

```bash
git clone https://github.com/MaverickEmanuel/Battle-Agents.git
cd Battle-Agents
npm start
```

> **macOS shortcut:** Double-click [`Play.command`](Play.command) to launch the server automatically and keep the terminal window open.

Then open **`http://127.0.0.1:4321`** in your browser:
1. Click your player badge in the top-right to set your callsign.
2. Start with **Kindle** (Fire) and **Torrent** (Water) — keep coding with Codex, Claude Code, or Antigravity to catch the other 6 wild agents!
3. Battle the CPU (`+10 pts` per win) or click **Create Room** to challenge anyone on the same Wi-Fi (`+30 pts` per win).

---

## 🎯 Prompt-to-Catch Engine

Every time you send a real prompt while coding, Battle Agents silently rolls a wild encounter in the background — no manual check-ins, no duplicate waste, and **rarer agents pack stronger battle stats**.

| Supported AI Tool | Local Source Watched | Filtering |
| :--- | :--- | :--- |
| **Codex** | `~/.codex/sessions/**/*.jsonl` | Counts new human prompts; ignores subagent threads & system wrappers |
| **Claude Code** | `~/.claude/history.jsonl` | Counts new prompts; skips `/` slash commands |
| **Antigravity** | `~/.gemini/antigravity-cli/brain/*/transcript.jsonl` | Counts new user prompts; ignores system & tool events |

- **15.0% combined catch chance per prompt** when all 6 wild agents are uncaught (`6% + 4% + 2.2% + 1.6% + 0.8% + 0.4%`).
- **Zero duplicate waste:** Already-caught agents are removed from the wild pool; every catch triggers a celebratory toast, unlock VFX burst, and chiptune fanfare.

> [!NOTE]
> **Privacy & Local-First Guarantee**
> Battle Agents tracks **only prompt counts and event identifiers** using byte offsets — **zero prompt text is ever saved or transmitted**. Guest trackers send only prompt counts and a private pairing key to your local LAN host. Keep `save.json` private (it is gitignored by default) and run this casual HTTP game only on trusted local Wi-Fi.

---

## 👾 Meet the 8 Battle Agents

All 8 fighters are hand-authored on a crisp **40×40 pixel grid** with bespoke attack poses and elemental VFX.

<table>
  <thead>
    <tr>
      <th align="center">Sprite</th>
      <th>Agent</th>
      <th>Element</th>
      <th>Rarity &amp; Odds</th>
      <th align="center">SPD</th>
      <th>Signature Moves</th>
      <th>Strong (+20%) / Weak (-15%)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="assets/sprites/kindle.png" alt="Kindle" width="56" /></td>
      <td><strong>Kindle</strong></td>
      <td>🔥 Fire</td>
      <td>Starter <em>(Owned)</em></td>
      <td align="center"><code>84</code></td>
      <td>Spark Bite · Ember Rush · Flame Coil</td>
      <td>▲ Leaf, Ice<br />▼ Water, Earth</td>
    </tr>
    <tr>
      <td align="center"><img src="assets/sprites/torrent.png" alt="Torrent" width="56" /></td>
      <td><strong>Torrent</strong></td>
      <td>💧 Water</td>
      <td>Starter <em>(Owned)</em></td>
      <td align="center"><code>54</code></td>
      <td>Jet Shot · Tidal Slam · Shell Guard</td>
      <td>▲ Fire, Earth<br />▼ Leaf, Volt</td>
    </tr>
    <tr>
      <td align="center"><img src="assets/sprites/sprig.png" alt="Sprig" width="56" /></td>
      <td><strong>Sprig</strong></td>
      <td>🌿 Leaf</td>
      <td>🟢 Common · <strong>6%</strong></td>
      <td align="center"><code>71</code></td>
      <td>Vine Snap · Briar Burst · Root Wrap</td>
      <td>▲ Water, Spirit<br />▼ Fire, Ice</td>
    </tr>
    <tr>
      <td align="center"><img src="assets/sprites/voltik.png" alt="Voltik" width="56" /></td>
      <td><strong>Voltik</strong></td>
      <td>⚡ Volt</td>
      <td>🔵 Uncommon · <strong>4%</strong></td>
      <td align="center"><code>98</code></td>
      <td>Arc Fang · Thunder Dive · Static Veil</td>
      <td>▲ Water, Rose<br />▼ Earth, Spirit</td>
    </tr>
    <tr>
      <td align="center"><img src="assets/sprites/wisp.png" alt="Wisp" width="56" /></td>
      <td><strong>Wisp</strong></td>
      <td>👻 Spirit</td>
      <td>🟣 Rare · <strong>2.2%</strong></td>
      <td align="center"><code>90</code></td>
      <td>Hex Touch · Night Rift · Fade</td>
      <td>▲ Ice, Volt<br />▼ Leaf, Rose</td>
    </tr>
    <tr>
      <td align="center"><img src="assets/sprites/crag.png" alt="Crag" width="56" /></td>
      <td><strong>Crag</strong></td>
      <td>🪨 Earth</td>
      <td>🟣 Rare · <strong>1.6%</strong></td>
      <td align="center"><code>38</code></td>
      <td>Stone Fist · Fault Line · Granite Wall</td>
      <td>▲ Fire, Volt<br />▼ Water, Rose</td>
    </tr>
    <tr>
      <td align="center"><img src="assets/sprites/frostwing.png" alt="Frostwing" width="56" /></td>
      <td><strong>Frostwing</strong></td>
      <td>❄️ Ice</td>
      <td>🩷 Epic · <strong>0.8%</strong></td>
      <td align="center"><code>69</code></td>
      <td>Cold Claw · Blizzard · Ice Mirror</td>
      <td>▲ Leaf, Rose<br />▼ Fire, Spirit</td>
    </tr>
    <tr>
      <td align="center"><img src="assets/sprites/bloom.png" alt="Bloom" width="56" /></td>
      <td><strong>Bloom</strong></td>
      <td>🌹 Rose</td>
      <td>🟡 Mythic · <strong>0.4%</strong></td>
      <td align="center"><code>78</code></td>
      <td>Thorn Lash · Petal Storm · Rose Ward</td>
      <td>▲ Earth, Spirit<br />▼ Volt, Ice</td>
    </tr>
  </tbody>
</table>

<details>
<summary><strong>📊 Full Move Damage &amp; Cooldown Table</strong> (click to expand)</summary>

<br />

All fighters start at **100 HP**. Basic moves always have `0` cooldown; Guard moves deal neutral elemental damage and raise a **26-damage shield** against the next incoming hit.

| Agent | Basic Move (DMG / CD) | Power Move (DMG / CD) | Guard Move (DMG / Shield / CD) |
| :--- | :--- | :--- | :--- |
| **Kindle** | Spark Bite (`21` / `0t`) | Ember Rush (`36` / `2t`) | Flame Coil (`8` / `🛡 26` / `2t`) |
| **Torrent** | Jet Shot (`17` / `0t`) | Tidal Slam (`39` / `3t`) | Shell Guard (`12` / `🛡 26` / `1t`) |
| **Sprig** | Vine Snap (`18` / `0t`) | Briar Burst (`34` / `2t`) | Root Wrap (`11` / `🛡 26` / `1t`) |
| **Voltik** | Arc Fang (`24` / `0t`) | Thunder Dive (`32` / `1t`) | Static Veil (`5` / `🛡 26` / `3t`) |
| **Wisp** | Hex Touch (`22` / `0t`) | Night Rift (`40` / `2t`) | Fade (`11` / `🛡 26` / `2t`) |
| **Crag** | Stone Fist (`19` / `0t`) | Fault Line (`45` / `3t`) | Granite Wall (`14` / `🛡 26` / `1t`) |
| **Frostwing** | Cold Claw (`23` / `0t`) | Blizzard (`43` / `2t`) | Ice Mirror (`13` / `🛡 26` / `2t`) |
| **Bloom** | Thorn Lash (`25` / `0t`) | Petal Storm (`44` / `2t`) | Rose Ward (`14` / `🛡 26` / `1t`) |

</details>

---

## ⚔️ Tactical Combat & Elemental Web

Battle Agents looks like a nostalgic handheld classic, but plays like a sharp turn-based mind game:

- **⚡ Speed Opens, Turns Alternate:** Higher `SPD` acts first (ties go to host). Every move immediately hands initiative to the opponent; knockouts end the match on the spot (40-turn cap goes to higher HP).
- **🛡️ Guard & `Fork` Counter-Move:** Every agent's 3rd move deals neutral damage and raises a **26-point shield**. **Block an enemy's Power Attack to unlock `Fork`** — a one-turn ghost copy of their Power Attack that keeps its original element!
- **🔄 One Free Switch Per Duel:** On your turn, swap once into any unlocked agent to flip a bad elemental matchup. Your HP, cooldowns, and turn carry over so you can strike immediately.
- **🤖 3 CPU AI Tiers & Gauntlet Ladder:** Test builds against `Spar`, `Rival`, or `Boss` tactical AI, pick a specific matchup, or climb the rotating Gauntlet Ladder for win streaks.
- **⌨️ Snappy Keyboard Controls:** Press `1`, `2`, or `3` to fire moves instantly, and `Enter` to start a duel or jump straight into a rematch.

### Strictly Antisymmetric 8-Type Matchup Web

Every element deals **`+20%` Super Effective** damage to exactly **2 types** and **`-15%` Resisted** damage to exactly **2 types** (arrows point to Super Effective `+20%` targets):

```mermaid
flowchart LR
    Fire["🔥 Fire"] --> Leaf["🌿 Leaf"]
    Fire --> Ice["❄️ Ice"]
    Water["💧 Water"] --> Fire
    Water --> Earth["🪨 Earth"]
    Leaf --> Water
    Leaf --> Spirit["👻 Spirit"]
    Volt["⚡ Volt"] --> Water
    Volt --> Rose["🌹 Rose"]
    Earth --> Fire
    Earth --> Volt
    Ice --> Leaf
    Ice --> Rose
    Spirit --> Ice
    Spirit --> Volt
    Rose --> Earth
    Rose --> Spirit
```

---

## 🛠️ Zero-Dependency Craft & Built-in Labs

Built entirely from scratch using **Node.js 22 built-ins**, **Vanilla ES Modules**, **HTML5 Canvas 2D**, **crisp inline pixel SVGs**, and **procedural Web Audio synthesis** — zero frameworks, zero runtime npm packages, zero external audio assets required at runtime.

- **24 Choreographed Elemental Animations** — Wind-up poses, bespoke projectiles, screen shake, floating damage badges, shield flashes, ghost `Fork` echoes, and victory fireworks.
- **Procedural 8-Bit Audio Engine** — Synthesized lobby & battle chiptune BGM (`audio.js`) paired with per-element attack cues (`cues.js`, `element-audio.js`, `mystic-audio.js`) and live volume control.
- **4 Standalone Interactive Labs** — Run `npm run build`, then open any file in `dist/` straight in Chrome to explore the game's craft:

| Output (in `dist/`) | What It Does | Build Command |
| :--- | :--- | :--- |
| **`battle-agents.html`** | Self-contained offline solo practice with all 8 agents unlocked | `npm run build:game` |
| **`attack-lab.html`** | Interactive choreography lab to preview all **24 move animations** | `npm run build:game` |
| **`art-review.html`** | Pixel sprite & valley arena gallery | `npm run build:art` |
| **`sound-lab.html`** | Synthesized elemental SFX & audio cue tester (also writes `battle-sounds.wav`) | `npm run build:sound` |

`npm run build` makes all of them.

---

<details>
<summary><strong>📡 LAN Wi-Fi Multiplayer &amp; Guest Tracker Pairing</strong> (click to expand)</summary>

<br />

1. **Host starts the game** (`npm start` or `Play.command`) and clicks **Create Room** to get a 6-character room code and one-click Wi-Fi invite link (`http://<host-lan-ip>:4321/?room=XXXXXX`).
2. **Friends on the same Wi-Fi** open the invite URL (or visit the host address, click **Join Room**, and enter the code — open rooms also appear for 1-click quick-join).
3. **Guest Prompt Catching:** Guests who want their own Codex / Claude Code / Antigravity prompts to catch wild agents on the host can clone the repo (without `save.json`) and run the pairing command displayed under their prompt counter:
   ```bash
   # Standard guest tracker (Codex, Claude Code & Antigravity)
   node server/guest.js http://<host-ip>:4321 <your-pairing-key>

   # Or the full standalone CLI tracker with status output
   node server/track.js http://<host-ip>:4321 <your-pairing-key>
   ```
   Use only one tracker per player. Guest profiles tie to their browser cookie, and rooms reset cleanly when the host stops.

</details>

<details>
<summary><strong>🗂️ Project Architecture &amp; File Map</strong> (click to expand)</summary>

<br />

```text
Battle-Agents/
├── client/                # Browser game (plain ES modules, no framework)
│   ├── index.html, style.css, bits.ttf
│   ├── app.js             # UI controller, turn choreography, modals & hotkeys
│   ├── practice.js        # Offline solo engine used by the standalone build
│   ├── art/               # sprites.js (40×40 pixel SVGs), poses-*.js, field.js (Canvas valley)
│   ├── audio/             # audio.js (chiptune BGM), cues.js + *-audio.js (per-element SFX)
│   ├── fx/                # vfx.js, choreography.js + fire-water/wild/arcane attack casts
│   └── labs/              # Entry points for Attack Lab and Art Review
├── server/                # Node-only code
│   ├── server.js          # HTTP server, rooms, API & save persistence
│   ├── tracker.js         # Real-time Codex, Claude Code & Antigravity prompt watcher
│   └── guest.js, track.js # LAN guest prompt sync CLIs
├── shared/                # Pure logic imported by both browser and server
│   ├── agents.js          # 8 fighter definitions, move pools & base stats
│   ├── turns.js           # Strict alternating turns, speed initiative, Guard, Fork & switching
│   ├── matchups.js        # 8-type antisymmetric matchup chart
│   ├── catch.js           # Weighted per-prompt wild drop engine & rarity tiers
│   └── cpu.js, combat-kit.js  # 3-tier tactical CPU AI, Gauntlet ladder & Antigravity log parser
├── tools/                 # Build scripts (Vite) that write the standalone pages to dist/
├── docs/build-log.md      # The multi-agent swarm coordination log
├── assets/                # README banner, demo GIF, screenshots, roster & sprites
└── *.test.js              # 23 native node:test tests, beside the code they cover
```

</details>

---

## 🤖 Behind the Scenes

Battle Agents has a fun meta origin: not only do your AI coding prompts catch fighters inside the game, **the game itself was co-built by a multi-agent swarm** of **Codex** and **Gemini (Antigravity)** specialist agents coordinating through a shared workspace contract — splitting pixel VFX choreography, procedural chiptune audio, tactical CPU AI, and cross-tool prompt tracking without clobbering each other's modules.

Curious how they coordinated? Check out the preserved build log in [`docs/build-log.md`](docs/build-log.md).

---

## 🧪 Running Tests

Run the full native Node test suite (covers combat turns, Fork counter-moves, switching, rarity catch math, CPU AI, audio cues, sprite poses, prompt watchers, and multiplayer server flows):

```bash
npm test
```

### Development

| Command | What it does |
| :--- | :--- |
| `npm start` | Run the game server on port 4321 (no install needed) |
| `npm run dev` | Vite dev server with hot reload; proxies the API to `npm start` |
| `npm run lint` | ESLint |
| `npm run build` | Build the standalone pages into `dist/` |

<div align="center">

<br />

<img src="assets/roster.png" alt="Battle Agents Full Pixel Roster" width="76%" />

<br /><br />

<sub>Built with pure Node.js, Canvas 2D, Web Audio, and a lot of AI prompts • Licensed under <a href="LICENSE">MIT</a></sub>

</div>
