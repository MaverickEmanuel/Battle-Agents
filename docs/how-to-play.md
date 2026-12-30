# How to play

You use your coding tools as usual. That unlocks agents, the 18 fighters of this game. You fight with a team of three, win trophies and coins, and climb six leagues.

The game has the same guide with pictures, and a small stage where you can try every pair of moves. Press **?** at the top of any page, or open [swarmbrawl.fly.dev/#guide](https://swarmbrawl.fly.dev/#guide).

## The short version

Both sides pick a move in secret. Quick beats Shield, Shield beats Power, and Power beats Quick. Knock out all three agents of the other side to win.

1. **Code.** Work in Claude Code, Codex or Antigravity. New tokens count by themselves.
2. **Unlock.** Each new agent asks for two things: work in its own tool, and a league to reach.
3. **Fight.** Bring three agents, and guess what the other side picks.
4. **Climb.** Trophies take you up the leagues. Coins make your agents stronger.

## Join the online game

1. Open the game and press **Log in with GitHub**. The game sees your public GitHub name and nothing else.
2. Choose a player name. You can also pick a country, which puts you on that country's leaderboard.
3. Press **Start** next to **Learn the rules**. A short fight shows you how, in about two minutes. You find it again under **Practice**.
4. Win a ranked fight. That brings your first trophies.
5. Open **Connect** and paste the line for the coding tool you use most. The plugin it installs also counts the other two. The page says "Connected" when it first hears from your computer.

For now, only invited people can log in. Everyone else can practice without an account: press **Play now**.

**On your own computer** there is no login and nothing to connect. Press **Play** and choose a name. Your coding counts while the game runs.

## Fight

Each side has three agents. Knock out all three to win. Both players pick a move in secret, and then both moves happen at once.

| Move | What it does |
|---|---|
| **Quick** | A small hit. Smashes a Shield for extra damage. |
| **Power** | A big hit. A Shield stops it. |
| **Shield** | Stops a Power and hits back. Loses to a Quick. |

If both sides attack, both attacks land, and the Power hurts more. So each move beats one other: Quick beats Shield, Shield beats Power, and Power beats Quick.

<!-- table:context -->
| What an agent does | Context blocks, of 4 |
| --- | --- |
| Quick | +1 |
| Power | +2 |
| Shield | +2 |
| Rests on the bench | −1 |
<!-- /table -->

Every move also fills the agent's context, the purple blocks under its HP. When all are full, the agent compacts: it sits out a round, comes back empty, and takes 25% more damage for the rest of the fight. Its card then says "takes +25%", and every time it sits out adds another 25%. Change agents before that happens. Resting on the bench clears blocks again. Your last agent has nobody to change with, so it never sits out.

Good to know:

- **Changing agents is free.** It isn't a move, and the other side only finds out at the reveal.
- **You have <!-- number:pick -->20<!-- /number --> seconds to pick** against another player. After your pick, the clock shows how long the other one has. If you miss one, the game plays a random move for you. If you miss two in a row, you lose.
- **A knocked out agent still gets its attack in** if both sides attacked. If the last two agents fall in the same round, the one that had more HP before that round wins.
- **Nobody can see your pick early.** It isn't sent to the other side before the reveal.
- **The keyboard works too:** **Q**, **W** and **E** for the three moves, **C** to change agents, and **1**, **2** and **3** to choose one. **T** opens the emotes.

**Say something.** The round button at the bottom left of the fight has ten faces and ten remarks, from "Good luck!" to "Works on my machine". One press sends it, and it appears over your agent on both screens. You can use it in every fight, also while a round plays and on the result. The computer has something to say too. If you would rather not see it, switch on **Mute the other side** in the same menu. Your browser remembers that.

Every fight is in a random place. It looks different, but the rules are the same everywhere.

**Music.** It plays from your first click on, and in a fight it rises with the attacks. To turn it down or off, press the gear at the top of any page. That opens **Settings**, with a switch and a slider for the music, and the same for the sound effects. Your browser remembers both.

There are three kinds of fight:

| Kind | Against | Trophies | Coins | Levels |
|---|---|---|---|---|
| **Ranked** | Someone close to your trophies, or the computer if nobody turns up | Yes | Yes | Your own |
| **Friend** | Whoever has your link or room code | No | No | Everyone at level 1 |
| **Practice** | The computer, at the difficulty you choose | No | A few | Your own |

The computer plays at three strengths. **Easy** is Spar, who picks at random half of the time. **Medium** is Rival, who does so a quarter of the time and learns your habits. **Hard** is Boss, who learns your habits too and always plays its best.

**Invite a friend.** Press **Play a friend**, create a room and send the link. Your friend sees your name and the rules in one line, and can practice first. If they are in a fight, your invite waits until it is over. After the fight, press **Fight again**. Your friend sees that you want another one, and joins with the same button.

**After a defeat** the first line says what cost you the fight most often, and what to pick instead.

## Climb the leagues

A ranked win gives trophies and a loss takes some away. Beating someone with more trophies than you is worth more. Losing costs less in the lower leagues. Once you reach a league you stay in it, even after a losing streak. Each league has its own valley.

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

If nobody close to you is looking for a fight, a computer opponent steps in. It is worth half as much, and only your first <!-- number:computerADay -->10<!-- /number --> fights a day against it move your trophies. The Arena page shows how many you have left.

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

Coins pay for levels. Each level gives an agent more HP and more damage.

<!-- table:levels -->
| Level | Coins | Coins in total | HP | Damage |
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

## All the moves

This is the damage at level 1. Every agent starts with the same HP. A Quick into a Shield does 25% more, and each level adds 5%.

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

## Badges

Badges mark goals such as using a tool seven days in a row or winning ten fights in a row. For days or wins in a row, the game shows how many you have now, and your best. Each badge pays coins once and gives you a title to wear next to your name. The **Progress** page lists them all.

## The leaderboard

The **Leaderboard** page shows the best three on a podium, everyone below them, and how many trophies you need for the next place. You are on it after your first ranked win. Choose a country in your account to be on that country's list too.

## Questions

**Do I need all three coding tools?** No. One is enough to play and to climb. But a family only unlocks with its own tool.

**Does using more tokens make me win?** No. Tokens unlock agents, and there is a daily maximum. Fights are won by what you pick.

**Does the game see my prompts or my code?** No. A small plugin on your computer counts, and only the counts are sent. [Counting usage](tracking.md) lists everything that leaves your computer.

**What do I lose when I lose?** Some trophies. Never coins, never agents, and never a league you have reached.

**Nobody is online. Can I still climb?** Yes. The computer steps in after a few seconds. The first <!-- number:computerADay -->10<!-- /number --> of those fights each day move your trophies.

**What do Debug, Ship and the other labels mean?** They are elements. An element sets how an agent looks and sounds, and some badges ask for all six. It doesn't change the damage.
