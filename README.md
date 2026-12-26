<div align="center">

<img src="assets/hero-banner.png" alt="SwarmBrawl: Your coding unlocks the fighters. Your picks win the fights." width="100%" />

# SwarmBrawl

### Code with your AI tools. Unlock their fighters. Climb the league.

<p>
  <a href="https://github.com/MaverickEmanuel/Battle-Agents/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/MaverickEmanuel/Battle-Agents/ci.yml?branch=main&style=for-the-badge&label=CI" alt="CI status" /></a>
  <img src="https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22+" />
  <img src="https://img.shields.io/badge/Runtime%20Dependencies-ZERO-ff9d33?style=for-the-badge" alt="Zero runtime dependencies" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-ffda54?style=for-the-badge" alt="MIT License" /></a>
</p>

<p>
  <a href="https://swarmbrawl.fly.dev"><strong>Play in your browser</strong></a> •
  <a href="docs/how-to-play.md">How to play</a> •
  <a href="#play">Run it yourself</a> •
  <a href="CONTRIBUTING.md">Change it</a> •
  <a href="docs/README.md">All docs</a>
</p>

</div>

**SwarmBrawl** is a pixel-art battle game for people who code with AI. Its 18 fighters, called agents, come in three families: **Claude**, **Codex** and **Antigravity**. The work you do in Claude Code, Codex and Antigravity unlocks that tool's agents. Lead a team of three against other players, win trophies and coins, and make your agents stronger.

<div align="center">
  <img src="assets/battle-demo.gif" alt="A team fight: both sides pick in secret, then the two moves are revealed and play out" width="84%" />
  <br />
  <sub>Both sides pick in secret, then the two moves are revealed together.</sub>
</div>

## How it works

1. **Connect your coding tool.** One command installs a small plugin that counts your new tokens. It never sends your prompts.
2. **Fight.** Pick a move in secret, then both moves happen at once. Ranked wins pay trophies and coins.
3. **Unlock and level up.** Tokens and trophies unlock new agents. Coins make them stronger.
4. **Climb.** Six leagues, from Bronze to Champion, with a world leaderboard and one for each country.

A fight comes down to three moves. **Quick beats Shield, Shield beats Power, and Power beats Quick.** [How to play](docs/how-to-play.md) has the rest.

## Play

| You want to | Do this |
|---|---|
| Try a fight | Open [swarmbrawl.fly.dev](https://swarmbrawl.fly.dev) and press **Play now**. You need no account, and nothing is saved. |
| Fight other players and keep your progress | Log in there with GitHub. For now, only invited people can. |
| Play on your own computer, alone or over Wi-Fi | Start your own game, as shown below. Your coding counts by itself. |
| Practice without internet | Build the offline page, as shown below. |

**Your own game** needs [Node.js 22.13 or newer](https://nodejs.org) and nothing else:

```bash
git clone https://github.com/MaverickEmanuel/Battle-Agents.git
cd Battle-Agents
npm start
```

Open `http://127.0.0.1:4321` and press **Play**. On a Mac you can double-click [`Play.command`](Play.command) instead. Friends on the same Wi-Fi can join with a room code or an invite link. Share the game only on Wi-Fi you trust, and keep `save.db` private, because it holds the players' keys.

**The offline page** is one file with all 18 agents open for practice:

```bash
npm install && npm run build
open dist/swarmbrawl.html
```

> [!NOTE]
> **Your prompts never leave your computer.** The plugin sends counts, never what you or the AI wrote. [Here is everything it sends](docs/tracking.md#what-is-sent). A game on your own computer sends nothing.

## Meet the agents

| | Starter | First | Second | Third | Fourth | Fifth |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Claude** | <img src="assets/sprites/clawd/barista.png" alt="" width="64" /><br />Barista | <img src="assets/sprites/clawd/headphones.png" alt="" width="64" /><br />Headphones | <img src="assets/sprites/clawd/detective.png" alt="" width="64" /><br />Detective | <img src="assets/sprites/clawd/hardhat.png" alt="" width="64" /><br />Hard-hat | <img src="assets/sprites/clawd/rocket.png" alt="" width="64" /><br />Rocket | <img src="assets/sprites/clawd/scholar.png" alt="" width="64" /><br />Scholar |
| **Codex** | <img src="assets/sprites/codex/tracer.png" alt="" width="64" /><br />Tracer | <img src="assets/sprites/codex/gamer.png" alt="" width="64" /><br />Gamer | <img src="assets/sprites/codex/nightshift.png" alt="" width="64" /><br />Night-shift | <img src="assets/sprites/codex/janitor.png" alt="" width="64" /><br />Janitor | <img src="assets/sprites/codex/courier.png" alt="" width="64" /><br />Courier | <img src="assets/sprites/codex/scientist.png" alt="" width="64" /><br />Scientist |
| **Antigravity** | <img src="assets/sprites/spark/astronomer.png" alt="" width="64" /><br />Astronomer | <img src="assets/sprites/spark/boombox.png" alt="" width="64" /><br />Boombox | <img src="assets/sprites/spark/probe.png" alt="" width="64" /><br />Probe | <img src="assets/sprites/spark/gardener.png" alt="" width="64" /><br />Gardener | <img src="assets/sprites/spark/pilot.png" alt="" width="64" /><br />Pilot | <img src="assets/sprites/spark/matcha.png" alt="" width="64" /><br />Matcha |

You start with one agent from each family. The others unlock in order. Each needs new tokens in its family's own coding tool, and a league to reach. There are no random drops. [What each one needs](docs/how-to-play.md#unlock-agents) and [what each one can do](docs/how-to-play.md#all-the-moves) are in How to play.

Every agent is drawn pixel by pixel on a 40×40 grid and has three attacks of its own. The sounds and the places you fight in are made in code too, without image or audio files.

## What it looks like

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
      <sub><strong>Fights.</strong> Secret picks in one of 13 places, and the HP, blocks and level of all six agents.</sub>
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
      <img src="assets/screenshot-guide.png" alt="The How to play page with the three rules and a stage to try moves" width="100%" />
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

## Change it

The game is plain JavaScript with no runtime dependencies. [CONTRIBUTING.md](CONTRIBUTING.md) shows how to set up, test and share a change, and [the recipes](docs/architecture.md#recipes) cover the common ones. To put your own copy online, follow [Deploy](docs/deploy.md).

A team of coding agents built the first version. Their [notes](docs/build-log.md) are still here.

<div align="center">

<img src="assets/roster.png" alt="All 18 agents" width="76%" />

<sub>Licensed under <a href="LICENSE">MIT</a></sub>

</div>
