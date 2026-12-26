<div align="center">

<img src="assets/hero-banner.png" alt="SwarmBrawl: Code. Unlock. Climb the league." width="100%" />

<br />

# ⚔️ SWARMBRAWL

### **Code with your AI tools. Unlock their fighters. Climb the league.**

<p>
  <img src="https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22+" />
  <img src="https://img.shields.io/badge/Runtime%20Dependencies-ZERO-ff9d33?style=for-the-badge" alt="Zero Runtime Dependencies" />
  <img src="https://img.shields.io/badge/Graphics-Canvas%202D%20Pixel%20Art-21a7e2?style=for-the-badge" alt="Canvas 2D pixel art" />
  <img src="https://img.shields.io/badge/Audio-Web%20Audio%20Chiptune-9c5cff?style=for-the-badge" alt="Web Audio Chiptune" />
  <a href="https://github.com/MaverickEmanuel/Battle-Agents/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/MaverickEmanuel/Battle-Agents/ci.yml?branch=main&style=for-the-badge&label=CI" alt="CI status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-ffda54?style=for-the-badge" alt="MIT License" /></a>
</p>

<p>
  <a href="#-how-it-works">How it works</a> •
  <a href="#-play">Play</a> •
  <a href="#-unlock-agents">Unlock</a> •
  <a href="#-meet-the-18-agents">Agents</a> •
  <a href="#-team-fights">Fights</a> •
  <a href="#-documentation">Docs</a> •
  <a href="#-behind-the-scenes">Behind the scenes</a>
</p>

</div>

---

**SwarmBrawl** is a pixel-art battle game for people who code with AI. Its 18 fighters come in three families: **Claude**, **Codex** and **Antigravity**. The work you do in Claude Code, Codex and Antigravity unlocks that tool's fighters. Lead a team of three against other players, win trophies and coins, and level your fighters up.

## 🕹️ How it works

1. **Connect your coding tool.** One command installs a small plugin that counts your new tokens. It never sends your prompts.
2. **Fight.** Pick a move in secret, then both moves happen at once. Ranked wins pay trophies and coins.
3. **Unlock and level up.** Tokens and trophies unlock new agents. Coins make them stronger.
4. **Climb.** Six leagues, from Bronze to Champion, with a world leaderboard and one for each country.

[How to play](docs/how-to-play.md) explains all of it.

## 🎬 In Action

<div align="center">
  <img src="assets/battle-demo.gif" alt="A team fight: both sides pick in secret, then the two moves are revealed and play out" width="84%" />
  <br />
  <sub><em>Both sides pick in secret, then the two moves are revealed together. All 54 attacks are drawn by hand, pixel by pixel.</em></sub>
</div>

<br />

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshot-lobby.png" alt="The arena: league, coins, three ways to fight and the player's agents" width="100%" />
      <br />
      <sub><strong>Arena.</strong> Choose your team of three and how to fight.</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshot-battle.png" alt="A fight of three against three in progress" width="100%" />
      <br />
      <sub><strong>Fights.</strong> Secret picks, and the health, context and level of all six agents.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshot-agents.png" alt="The Agents page with the stats, level and family of Detective" width="100%" />
      <br />
      <sub><strong>Agents.</strong> What each one can do, what it needs to unlock, and what the next level adds.</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshot-leagues.png" alt="The six leagues, each with its own valley and rewards" width="100%" />
      <br />
      <sub><strong>Leagues.</strong> Each has its own valley, pays more than the last, and opens new agents.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="assets/screenshot-leaderboard.png" alt="The Leaderboard page with the best three on a podium" width="100%" />
      <br />
      <sub><strong>Leaderboard.</strong> The best three on a podium, for the world and for each country.</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/screenshot-guide.png" alt="The How to play page with four steps and a stage to try moves" width="100%" />
      <br />
      <sub><strong>How to play.</strong> The rules in pictures, and a stage where you can try every pair of moves.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="assets/screenshot-progress.png" alt="The Progress page with counted tokens, connected computers and next goals" width="50%" />
      <br />
      <sub><strong>Progress.</strong> What your coding tools have counted, and what comes next.</sub>
    </td>
  </tr>
</table>

---

## ⚡ Play

There is nothing to install except [Node.js 22.13 or newer](https://nodejs.org).

### 🚀 On your own computer

```bash
git clone https://github.com/MaverickEmanuel/Battle-Agents.git
cd Battle-Agents
npm start
```

Open **`http://127.0.0.1:4321`** and press **Play**. On a Mac you can double-click [`Play.command`](Play.command) instead.

This game reads the coding tools' logs on your computer, so your own work counts without a plugin. Friends on the same Wi-Fi can join with a room code or an invite link.

### 🌍 Online

An online game has accounts, ranked fights between players everywhere, and the leaderboards. Players log in with GitHub.

- **Try it on your own computer:** run `npm run online` and open **`http://127.0.0.1:4400`**. A stand-in for GitHub lets you log in as anyone.
- **Put it on the internet:** follow the [deploy guide](docs/deploy.md).

### 📄 In one file, without a server

```bash
npm install && npm run build
open dist/swarmbrawl.html
```

All 18 agents are open for practice against the computer. Nothing is saved when you close the page.

---

## 🎯 Unlock Agents

There are no random drops. You start with one agent from each family. The others need new tokens in that family's own tool, and a league:

<!-- table:unlocks -->
| Agent | Claude | Codex | Antigravity | New tokens | League |
| --- | --- | --- | --- | --- | --- |
| First | Headphones | Gamer | Boombox | 1 million | Bronze |
| Second | Detective | Night-shift | Probe | 15 million | Silver |
| Third | Hard-hat | Janitor | Gardener | 45 million | Gold |
| Fourth | Rocket | Courier | Pilot | 90 million | Platinum |
| Fifth | Scholar | Scientist | Matcha | 150 million | Diamond |
<!-- /table -->

Only new tokens count, not what your tool reads again from its cache, and there is a daily maximum. [Counting usage](docs/tracking.md) has the details.

> [!NOTE]
> **Privacy**
> SwarmBrawl reads your coding tools' logs on your own computer. It sends counts of prompts and tokens, the day, a scrambled id for each conversation and your connection key. **It never saves or sends your prompts.** Keep `save.db` private, and share a local game only on Wi-Fi you trust.

---

## 👾 Meet the 18 Agents

Every agent is placed pixel by pixel on a **40×40 grid**, with an idle loop and three attacks of its own. The first in each family is a starter. The others unlock in this order.

### Claude

| | Agent | Element | Moves |
| :---: | :--- | :--- | :--- |
| <img src="assets/sprites/clawd/barista.png" alt="Barista" width="64" /> | **Barista** | ☕ Caffeinated | Espresso Shot · Boil Over · Steam Screen |
| <img src="assets/sprites/clawd/headphones.png" alt="Headphones" width="64" /> | **Headphones** | 🎧 Focus | Sharp Note · Bass Drop · Noise Cancelling |
| <img src="assets/sprites/clawd/detective.png" alt="Detective" width="64" /> | **Detective** | 🐛 Debug | Close Inspection · Burning Clue · Undercover |
| <img src="assets/sprites/clawd/hardhat.png" alt="Hard-hat" width="64" /> | **Hard-hat** | 🧹 Refactor | Wrench Toss · Wrecking Ball · Brick Up |
| <img src="assets/sprites/clawd/rocket.png" alt="Rocket" width="64" /> | **Rocket** | 🚀 Ship | Booster Bump · Twin Launch · Retro Burn |
| <img src="assets/sprites/clawd/scholar.png" alt="Scholar" width="64" /> | **Scholar** | 🔬 Research | Paper Cut · Heavy Reading · Hardcover |

### Codex

| | Agent | Element | Moves |
| :---: | :--- | :--- | :--- |
| <img src="assets/sprites/codex/tracer.png" alt="Tracer" width="64" /> | **Tracer** | 🐛 Debug | Breakpoint · Bug Swarm · High Beam |
| <img src="assets/sprites/codex/gamer.png" alt="Gamer" width="64" /> | **Gamer** | 🎧 Focus | Rapid Fire · Block Drop · Pause |
| <img src="assets/sprites/codex/nightshift.png" alt="Night-shift" width="64" /> | **Night-shift** | ☕ Caffeinated | Kick the Can · Caffeine Rush · Family Size |
| <img src="assets/sprites/codex/janitor.png" alt="Janitor" width="64" /> | **Janitor** | 🧹 Refactor | Dust Bunny · Twister · Wet Floor |
| <img src="assets/sprites/codex/courier.png" alt="Courier" width="64" /> | **Courier** | 🚀 Ship | Surprise Package · Special Delivery · Return to Sender |
| <img src="assets/sprites/codex/scientist.png" alt="Scientist" width="64" /> | **Scientist** | 🔬 Research | Bubble Trouble · Chain Reaction · Crystal Growth |

### Antigravity

| | Agent | Element | Moves |
| :---: | :--- | :--- | :--- |
| <img src="assets/sprites/spark/astronomer.png" alt="Astronomer" width="64" /> | **Astronomer** | 🔬 Research | Home Run · Black Hole · Moon Phase |
| <img src="assets/sprites/spark/boombox.png" alt="Boombox" width="64" /> | **Boombox** | 🎧 Focus | Eject · Max Volume · Disco Ball |
| <img src="assets/sprites/spark/probe.png" alt="Probe" width="64" /> | **Probe** | 🐛 Debug | Target Lock · Orbital Strike · Decoy |
| <img src="assets/sprites/spark/gardener.png" alt="Gardener" width="64" /> | **Gardener** | 🧹 Refactor | Quick Trim · Flytrap · Sunflower |
| <img src="assets/sprites/spark/pilot.png" alt="Pilot" width="64" /> | **Pilot** | 🚀 Ship | Corkscrew · Bombs Away · Loop the Loop |
| <img src="assets/sprites/spark/matcha.png" alt="Matcha" width="64" /> | **Matcha** | ☕ Caffeinated | Whisk Fling · Tea Time · Singing Bowl |

<details>
<summary><strong>📊 Full Move Table</strong> (click to expand)</summary>

<br />

Everyone starts at level 1 with **100 health**. A Quick does 1.25 times its damage into a Shield. Each level adds 5% to health and damage.

<!-- table:moves -->
| Agent | Quick | Power | Shield, hits back for |
| --- | --- | --- | --- |
| Barista | Espresso Shot 16 | Boil Over 32 | Steam Screen 13 |
| Headphones | Sharp Note 17 | Bass Drop 38 | Noise Cancelling 10 |
| Detective | Close Inspection 20 | Burning Clue 32 | Undercover 14 |
| Hard-hat | Wrench Toss 21 | Wrecking Ball 39 | Brick Up 16 |
| Rocket | Booster Bump 15 | Twin Launch 42 | Retro Burn 8 |
| Scholar | Paper Cut 18 | Heavy Reading 38 | Hardcover 17 |
| Tracer | Breakpoint 19 | Bug Swarm 41 | High Beam 10 |
| Gamer | Rapid Fire 17 | Block Drop 41 | Pause 8 |
| Night-shift | Kick the Can 17 | Caffeine Rush 39 | Family Size 8 |
| Janitor | Dust Bunny 21 | Twister 44 | Wet Floor 14 |
| Courier | Surprise Package 14 | Special Delivery 46 | Return to Sender 5 |
| Scientist | Bubble Trouble 19 | Chain Reaction 40 | Crystal Growth 13 |
| Astronomer | Home Run 18 | Black Hole 31 | Moon Phase 12 |
| Boombox | Eject 18 | Max Volume 35 | Disco Ball 10 |
| Probe | Target Lock 20 | Orbital Strike 32 | Decoy 7 |
| Gardener | Quick Trim 21 | Flytrap 37 | Sunflower 12 |
| Pilot | Corkscrew 13 | Bombs Away 41 | Loop the Loop 5 |
| Matcha | Whisk Fling 19 | Tea Time 31 | Singing Bowl 10 |
<!-- /table -->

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
- **🤖 The computer:** `Boss` plays a mix that is hard to exploit and learns your habits. `Rival` picks at random a quarter of the time, and `Spar` half the time. In a ranked fight it steps in when no player is waiting.
- **🎓 Tutorial:** Your first solo fight teaches all this against `Beta`, an opponent that leaks its plans. It takes about seven rounds, never counts towards anything, and can be skipped. You can replay it from the Arena page.
- **⌨️ Keyboard:** `Q`, `W` and `E` use your moves, `C` opens the Change screen, and `1` to `3` choose an agent. `Enter` starts a fight or a rematch. On the Agents page, `1` to `3` play attacks and the arrow keys change agent.

Each agent has one of six elements: ☕ Caffeinated, 🎧 Focus, 🐛 Debug, 🚀 Ship, 🔬 Research or 🧹 Refactor. They set its sounds and colours, and count towards some badges. They don't change damage.

---

## 🛠️ Zero-Dependency Craft & Built-in Labs

Built entirely from scratch using **Node.js 22 built-ins**, **Vanilla ES Modules**, **Canvas 2D**, and **procedural Web Audio synthesis** — zero frameworks, zero runtime npm packages, no audio files.

- **54 hand-drawn attacks:** Each agent performs its own quick, power and shield moves, drawn on whole screen pixels so they stay sharp.
- **Procedural 8-Bit Audio Engine** — Lobby and battle music (`music.js`), 21 effects from shield clangs to victory fanfares (`effects.js`) and per-element attack sounds (`element-audio.js`, `coffee-audio.js`), all drawn in code, timed to each launch and hit, with live volume control.
- **5 Standalone Interactive Labs** — Run `npm run build`, then open any file in `dist/` straight in Chrome to explore the game's craft:

| Output (in `dist/`) | What It Does | Build Command |
| :--- | :--- | :--- |
| **`swarmbrawl.html`** | Self-contained offline solo practice with all 18 agents unlocked | `npm run build:game` |
| **`attack-lab.html`** | Plays all **54 attacks** from either side, alone or into a shield, with a timeline and slow motion | `npm run build:game` |
| **`art-review.html`** | Every agent in the arena, side by side | `npm run build:art` |
| **`team-fights.html`** | The tuning lab: team fights with every number in the rules open to change | `npm run build:team` |
| **`sound-lab.html`** | Plays every effect, element attack and music loop (also writes `battle-sounds.wav`) | `npm run build:sound` |

`npm run build` makes all of them.

---

## 📚 Documentation

| Page | What it answers |
| :--- | :--- |
| [How to play](docs/how-to-play.md) | How do I join, fight, unlock and level up? |
| [Settings](docs/settings.md) | What is every number in the game, and how do I change one? |
| [Counting usage](docs/tracking.md) | What is counted and sent, and what stops cheating? |
| [Architecture](docs/architecture.md) | How does the code fit together? |
| [Decisions](docs/decisions.md) | Why does the game work this way? |
| [Deploy](docs/deploy.md) | How do I run it online, and who may log in? |
| [Art style](docs/art-style.md) | How are the agents drawn? |

---

## 🤖 Behind the Scenes

SwarmBrawl has a fun meta origin: not only does your AI coding unlock fighters inside the game, **the first version was itself co-built by a multi-agent swarm** of **Codex** and **Gemini (Antigravity)** specialist agents coordinating through a shared workspace contract — splitting pixel VFX choreography, procedural chiptune audio, tactical CPU AI, and cross-tool prompt tracking without clobbering each other's modules.

The 18 agents and their attacks came later, and replaced the original eight. [`docs/art-style.md`](docs/art-style.md) explains how they are drawn.

Curious how the swarm coordinated? Check out the preserved build log in [`docs/build-log.md`](docs/build-log.md).

---

## 🧪 Development

| Command | What it does |
| :--- | :--- |
| `npm start` | Run the game server on port 4321 (no install needed) |
| `npm run online` | Run an online game on port 4400, with a stand-in for GitHub (no install needed) |
| `npm run dev` | Vite dev server with hot reload; proxies the API and sprites to `npm start` |
| `npm test` | Run every test |
| `npm run lint` | ESLint |
| `npm run build` | Build the standalone pages into `dist/` |
| `npm run docs` | Fill the tables in this README and `docs/` with the numbers the game uses |

Want to help? [`CONTRIBUTING.md`](CONTRIBUTING.md) covers setup, safe testing and pull requests.

<div align="center">

<br />

<img src="assets/roster.png" alt="SwarmBrawl Full Pixel Roster" width="76%" />

<br /><br />

<sub>Built with pure Node.js, Canvas 2D, Web Audio, and a lot of AI prompts • Licensed under <a href="LICENSE">MIT</a></sub>

</div>
