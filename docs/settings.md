# Settings

The numbers you are most likely to change, where they live, and how to change one. The rest are in `shared/settings.js`, each with a comment.

## Change a number

1. Edit the number in the file named above its table.
2. Run `npm run docs` to rewrite the tables on this page and in [How to play](how-to-play.md).
3. Run `npm run lint`, `npm test` and `npm run build`. Some tests contain today's numbers on purpose. If one fails only because of your change, put the new number in that test. If the test about the tables fails, you forgot step 2.
4. If you changed leagues, levels, coins or unlocks, run `node tools/simulate-climb.js`. It plays a weak, an average and a strong player for months and prints when each one reaches each league.
5. Deploy. Nothing in the database changes. Players keep what they already have, and the new numbers apply from their next fight or report.

## Leagues

`LEAGUES` in `shared/settings.js`.

<!-- table:leagues -->
| League | From | An even win | An even loss | Coins for reaching it |
| --- | --- | --- | --- | --- |
| Bronze | 0 trophies | +30 | −8 | None |
| Silver | 300 trophies | +30 | −15 | 200 |
| Gold | 700 trophies | +30 | −23 | 400 |
| Platinum | 1,200 trophies | +30 | −27 | 700 |
| Diamond | 1,800 trophies | +30 | −30 | 1,200 |
| Champion | 2,500 trophies | +30 | −30 | 2,000 |
<!-- /table -->

## What a ranked fight is worth

`TROPHIES` in `shared/settings.js`. The winner gets the stake, plus one trophy for each `per` trophies the loser is ahead, or minus one for each they are behind. The loser pays the share that their own league sets.

<!-- table:trophies -->
| Setting | Value | Meaning |
| --- | --- | --- |
| `stake` | 30 | Trophies for beating a player who has as many as you |
| `cpuStake` | 15 | The same against the computer |
| `per` | 10 | Trophies of difference that change the stake by one |
| `least` | 5 | The smallest stake |
| `most` | 55 | The largest stake |
<!-- /table -->

## Levels

`LEVELS` in `shared/settings.js`.

<!-- table:levels -->
| Level | Coins | Coins in total | Health | Damage |
| --- | --- | --- | --- | --- |
| 1 | None | None | 100 | +0% |
| 2 | 50 | 50 | 105 | +5% |
| 3 | 100 | 150 | 110 | +10% |
| 4 | 200 | 350 | 115 | +15% |
| 5 | 300 | 650 | 120 | +20% |
| 6 | 450 | 1,100 | 125 | +25% |
| 7 | 650 | 1,750 | 130 | +30% |
| 8 | 850 | 2,600 | 135 | +35% |
| 9 | 1,100 | 3,700 | 140 | +40% |
| 10 | 1,300 | 5,000 | 145 | +45% |
<!-- /table -->

One level on all three agents wins about 61% of fights between equal players. Five levels win about 93%. We measured this with the computer fighting itself, 6,000 to 9,000 fights for each gap.

## Coins

`COINS` in `shared/settings.js`. Fight days start at midnight UTC. Coding days are the player's own.

<!-- table:coins -->
| For | Coins |
| --- | --- |
| A ranked win | 10 in Bronze, 12 in Silver, 14 in Gold, 16 in Platinum, 18 in Diamond, 20 in Champion |
| Your first ranked win of the day | 25 more |
| A practice win | 1 on Spar, 2 on Rival, 4 on Boss |
| Coding | 1 for every 100,000 new tokens, at most 50 a day |
| Reaching a league | 200 for Silver, 400 for Gold, 700 for Platinum, 1,200 for Diamond, 2,000 for Champion |
| Most from fights in a day | 200 |
<!-- /table -->

## Usage and unlocks

`USAGE` and `UNLOCKS` in `shared/settings.js`.

<!-- table:usage -->
| Setting | Value | Meaning |
| --- | --- | --- |
| `tokensADay` | 5 million | New tokens that count for each coding tool in a day |
| `window` | 14 days | How old a report may be. A computer that was offline catches up within this time |
| `logFree` | 7 days | After this long without a report, another computer may continue a session log |
<!-- /table -->

<!-- table:unlocks -->
| Agent | Claude | Codex | Antigravity | New tokens | League |
| --- | --- | --- | --- | --- | --- |
| First | Headphones | Gamer | Boombox | 1 million | Bronze |
| Second | Detective | Night-shift | Probe | 15 million | Silver |
| Third | Hard-hat | Janitor | Gardener | 45 million | Gold |
| Fourth | Rocket | Courier | Pilot | 90 million | Platinum |
| Fifth | Scholar | Scientist | Matcha | 150 million | Diamond |
<!-- /table -->

The goals come from one real user: 45 days of Claude Code logs, with work on 25 of those days. With the daily maximum, that user reaches the five token goals on day 1, 11, 31, 61 and 101. Check them again when more people play.

## Finding an opponent

`MATCH` in `shared/settings.js`.

<!-- table:match -->
| Setting | Value | Meaning |
| --- | --- | --- |
| `window` | 100 trophies | How far apart two players may be at first |
| `widen` | 40 trophies | How much that grows with each second of waiting |
| `widest` | 400 trophies | Where it stops growing |
| `wait` | 10 seconds | Until the computer opponent steps in |
| `sameFoeADay` | 5 | Ranked fights a day between the same two players |
| `computerADay` | 10 | Ranked fights a day against the computer that move your trophies. Later ones pay coins only |
| `pick` | 20 seconds | Time to pick a move against another player. Whoever is late gets a random move, and loses after two in a row |
<!-- /table -->

## The computer opponent

`CPU` in `shared/settings.js`. It gets stronger with your trophies.

<!-- table:computer -->
| Your trophies | How it plays |
| --- | --- |
| From 0 | Spar, the easiest |
| From 300 | Rival |
| From 1,200 | Boss, the hardest |

Its agents gain one level for every 280 trophies you have, up to level 10.
<!-- /table -->

## The rules of a round

`RULES` in `shared/fight.js`, and the damage of each move in `shared/agents.js`. Try other values with `node tools/simulate-team-fights.js --hp=120` before changing them.

<!-- table:rules -->
| Setting | Value | Meaning |
| --- | --- | --- |
| `hp` | 100 | Health of a level 1 agent |
| `blocks` | 4 | Context blocks an agent has before it has to compact |
| `quickFill` | 1 | Blocks a Quick fills |
| `powerFill` | 2 | Blocks a Power fills |
| `shieldFill` | 2 | Blocks a Shield fills |
| `rest` | 1 | Blocks an agent on the bench gets back each round |
| `smash` | 125% | Damage of a Quick that hits a Shield |
| `wear` | 25% | Extra damage an agent takes for the rest of the fight, each time it compacts |
| `maxRounds` | 60 | Rounds before a fight ends |
<!-- /table -->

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

## Settings of an online game

These are environment variables, not numbers in the code. [Deploy](deploy.md) says how to set them.

| Variable | What it does |
|---|---|
| `PUBLIC_URL` | The game's address. Setting it turns online mode on. |
| `PLAYERS` | GitHub names that may log in, separated by commas. `*` lets everyone in. Online mode refuses to start without it. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | The GitHub login app. Keep them secret. |
| `IP_HEADER` | The header in which a proxy passes on the visitor's address. |
| `SAVE` | The database file. `save.db` if not set. |
| `PORT` | The port. `4321` if not set. |
| `TEST_GAME` | `1` stops a local game from reading your real logs. |
