# How to play

You use your coding tools as usual. That unlocks agents. You fight with a team of three, win trophies and coins, and climb six leagues.

## Join

1. Open the game and press **Log in with GitHub**. The game sees your public GitHub name and nothing else.
2. Choose a player name. You can also pick a country, which puts you on that country's leaderboard.
3. Play the practice fight. It takes a few minutes and teaches the three moves.
4. Open **Connect** and paste the line for the coding tool you use most. The plugin it installs also counts the other two. The page says "Connected" when it first hears from your computer.

While we test, only people on a list can log in. [Deploy](deploy.md#let-someone-in-or-shut-them-out) says how to add someone. Everyone else can still play practice fights without an account.

## Fight

Each side has three agents. Both players pick a move in secret, and then both moves happen at once.

| Move | What it does |
|---|---|
| **Quick** | A small hit. Smashes a Shield for extra damage. |
| **Power** | A big hit. A Shield stops it. |
| **Shield** | Stops a Power and hits back. Loses to a Quick. |

Every move also fills the agent's context. When it is full, the agent sits out a round and takes more damage for the rest of the fight, so change agents before that happens. **How fights work** on the Arena page has the details.

There are three kinds of fight:

| Kind | Against | Trophies | Coins | Levels |
|---|---|---|---|---|
| **Ranked** | Someone close to your trophies, or the computer if nobody turns up | Yes | Yes | Your own |
| **Friend** | Whoever has your room code | No | No | Everyone at level 1 |
| **Practice** | The computer, at the difficulty you choose | No | A few | Your own |

## Climb the leagues

A ranked win gives trophies and a loss takes some away. Beating someone with more trophies than you is worth more. Losing costs less in the lower leagues. Once you reach a league you stay in it, even after a losing streak.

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

If nobody close to you is looking for a fight, a computer opponent steps in. It is worth half as much, and only your first few fights a day against it move your trophies. The Arena page shows how many you have left.

## Unlock agents

There are 18 agents in three families. You start with one from each family: Barista, Tracer and Astronomer. The other five in a family unlock in order, and each one needs two things.

<!-- table:unlocks -->
| Agent | Claude | Codex | Antigravity | New tokens | League |
| --- | --- | --- | --- | --- | --- |
| First | Headphones | Gamer | Boombox | 1 million | Bronze |
| Second | Detective | Night-shift | Probe | 15 million | Silver |
| Third | Hard-hat | Janitor | Gardener | 45 million | Gold |
| Fourth | Rocket | Courier | Pilot | 90 million | Platinum |
| Fifth | Scholar | Scientist | Matcha | 150 million | Diamond |
<!-- /table -->

- **Tokens** must come from that family's own coding tool. Claude agents need Claude Code, Codex agents need Codex, and Antigravity agents need Antigravity.
- **Only new tokens count.** Your tool resends the whole conversation with every message, and that part is left out.
- **There is a daily maximum** for each tool, so one huge day can't replace many normal ones.

The **Agents** page shows both needs for every locked agent and how far along you are. A new agent joins at the level of the weakest agent in your team, so you can use it right away.

## Level up

Coins pay for levels. Each level gives an agent more health and more damage.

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

You earn coins in these ways:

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

Losing a fight never costs coins.

## Badges

Badges mark goals such as using a tool seven days in a row or winning ten fights in a row. Each one pays coins once and gives you a title to wear next to your name. The **Progress** page lists them all.
