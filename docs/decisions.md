# Decisions

Why the game works the way it does. Each entry says what was decided, the reason, and what was turned down. Add new ones at the top of their section, with the date. The numbers themselves are in [settings.md](settings.md).

## The game

### Music plays everywhere, and Settings turns it off (2026-12-29)

Robert asked for a soundtrack for the game, everywhere but especially in fights (2026-12-26). So every page has music, and in a fight it follows what happens: calmer while you choose, everything during the attacks. He heard the first three songs, liked the style, and asked for many more (2026-12-27). So every arena has a song in a style of its own, and six notes that all 20 songs share hold them together.

Robert decided on 2026-12-29 that the music is on by default, and that its controls belong in the settings, where most games have them. So a gear at the top of every page opens Settings, with a volume for the music and one for the sound effects. Turned down: a button for the music at the top of every page, and the switches and the volume in the bar under the fight. The price is that a page makes sound after the first click, and turning it off takes two presses.

The game starts from what a browser had saved before there were settings, but not from everything:

- **The old music switch doesn't count.** It belonged to other, older music, which was off until someone turned it on. So "off" says nothing about these songs.
- **The old sound switch counts for the sound effects only.** It was never about the music.
- **The old volume counts for both,** because someone chose it. The sliders in Settings follow a curve that suits ears, so what used to be 20% is now 50%. It sounds the same.

### Players can send each other emotes, but only ours (2026-12-26)

Robert asked for emotes and remarks in fights, like in Clash Royale, in every kind of fight, and for a computer that uses them too. There are ten faces and ten remarks, and nobody can write their own. So nobody can send anything nasty, and nothing has to be moderated.

An emote changes nothing in a fight, and the game keeps none. What the computer says never depends on what it has picked, so it gives nothing away. Beta, the opponent in the tutorial, is always kind, and quiet while a tip waits for a press.

Some teasing is part of the fun. For anyone who doesn't like it, one switch mutes the other side, and the browser remembers it. A pause between two emotes stops anyone from flooding a fight.

### Every fight is in a random place (2026-12-26)

Robert asked for cool random backgrounds for the fights, each one different. A fight now takes place in one of the stages in `client/art/stages/`, such as a neon city, a pirate ship or a desk seen by something very small.

The fight's code picks the stage. That makes it random, and still the same for both players and after a reload, without the server knowing about it. A stage changes nothing in the rules. The tutorial stays in the valley, because a first fight has enough to look at.

### A newcomer fights first and reads later (2026-12-26)

Robert asked for a game that is simple to understand, with the same rules. A test with a newcomer's eyes found two dozen places where that failed. So visitors now start with a fight instead of a login, the moves have the same three names on every agent, and a defeat says what to do better. Claude also put the first ranked win before connecting a coding tool, because installing something is hard to ask of someone who doesn't know yet whether the game is fun. The price is that work before connecting never counts. Robert and Maverick haven't confirmed this order yet.

An invite link shows the name of whoever waits in that room, also to people who aren't logged in. Someone who doesn't know who is asking won't log in. Only people with the link can ask, guessing codes is limited like joining, and it says nothing else about the player.

### Each league has its own valley (2026-12-24, changed 2026-12-26)

The valley around your team shows your league: sunny in Bronze, snow at night in Diamond, purple woods in Champion. Climbing should change what you see, not only a number. All six are the same picture in other colours. Fights took place there too, until they got their own stages.

### The leaderboard has its own page and a podium (2026-12-24)

It used to be a table under the leagues. Robert asked for something cooler. The best three now stand on a podium with the agent they put in front, and a line says how many trophies the next place takes. A place that nobody holds yet is shown as free, because a new game has few players and an empty table looks dead. The agent in front of a team is therefore public. It isn't a pick: what someone plays in a round stays secret until the reveal.

### Agents get stronger, and leagues keep it fair (2026-12-24)

Agents gain health and damage as you level them up. We first planned for unlocked agents to be different but not stronger. Robert wanted a game like Clash Royale, where your characters keep improving, because players need something to work towards.

Trophies make that fair. A stronger team wins more, gains trophies, and then meets stronger teams.

### You unlock an agent with tokens and a league (2026-12-24)

Each of the five agents in a family needs two things: new tokens in that family's coding tool, and a league. Tokens alone would reward whoever pays for the biggest plan. Fights alone would ignore the coding, which is the point of the game.

The first agent takes a day or two, so a new player gets a quick win. The fifth takes three months or more.

### A family needs its own coding tool (2026-12-24)

You unlock Claude agents with Claude Code, Codex agents with Codex, and Antigravity agents with Antigravity. Using one never helps another.

The three starters are the exception. Everyone gets one from each family, because a fight needs a team of three and a new player should be able to fight before connecting anything.

### Coins come mostly from winning (2026-12-24)

Coins pay for levels. Most come from fights, and a small daily amount comes from coding. If most came from tokens, the most expensive subscription would win, and so would anyone who fakes a report.

Coins are never sold for money.

### You never drop out of a league (2026-12-24)

A loss can take you down to the start of your league, but not below it. Unlocks depend on leagues, so losing one would feel like losing an agent you were promised.

### A computer opponent steps in when nobody is waiting (2026-12-24)

You are matched with whoever is closest to your trophies. If nobody is close, a computer opponent at your level steps in and is worth half as much. Without it, the first players would wait forever. The game always calls it "Computer", so nobody thinks they beat a person.

We match by closest trophies and not strictly by league. Two players on either side of a league's edge are a fair match, and a small league could be empty.

### Fights with a friend are even and pay nothing (2026-12-24)

In a private room everyone fights at level 1. Rooms give no trophies and no coins, because two friends could otherwise take turns losing.

### The name is SwarmBrawl for now (2026-12-24)

Other products are already called Battle Agents. SwarmBrawl is the working name until Maverick has weighed in. The repository, `/health` and `Play.command` still use the old name inside.

### The current characters stay for now (2026-12-23)

The three families resemble the mascots of real products. That is fine for a test between friends. Look at it again before a public launch or before anyone pays for anything.

## Counting usage

### A plugin counts, and nothing stays running (2026-12-24)

Each coding tool can run a small program when a session starts and after each reply. Ours reads the new lines in the tool's own logs, adds up the counts, and sends them. Before this, players needed a copy of the repository and a terminal window that stayed open.

### Only new tokens count (2026-12-24)

Coding tools resend the whole conversation with every message. In Robert's logs, 96% of all tokens were the tool rereading what it had already read. We count input, output and cache writes, and leave out cache reads.

### A daily maximum (2026-12-24)

We can't stop someone from changing the numbers their own computer sends. Signing the numbers wouldn't help, because the key would be on the same computer. Anthropic doesn't let other apps use a player's Claude login, and we found no official way to look up a personal ChatGPT plan's tokens.

So the server limits what a fake number can win. Each coding tool counts up to a maximum per day. Someone who claims a billion tokens gets the same as someone who worked all day, and still has to wait the same number of days and win the same fights.

### No leaderboard for tokens (2026-12-24)

Cheaters would win it. Tokens show on your own progress page only.

### Several computers add up on the server (2026-12-24)

Install the plugin on each computer with the same account. The daily maximum is for the account, so more computers don't raise it. If two computers share a synced log folder, the server credits each session to the first computer that reported it, so it counts once.

## Accounts and hosting

### Merging puts the game online (2026-12-24)

GitHub deploys `main` to Fly.io as soon as the checks pass. Robert wants what is merged to be what people play, without a step that someone can forget. GitHub builds the game itself, so a deploy adds nothing to the Fly bill. Anyone who can merge can therefore change the live game, and an unfinished change should stay on its branch.

### Only people on a list can log in while we test (2026-12-24)

The server reads GitHub names from the `PLAYERS` setting and turns everyone else away. Their keys stop counting too. A name belongs to the first GitHub account that logs in with it, because GitHub lets anyone take a name that someone else gave up. A public game without that setting refuses to start, so a forgotten setting can't open the game to strangers.

### Country is optional and players choose it themselves (2026-12-24)

Guessing it from an internet address is wrong for anyone with a VPN, and means keeping data we don't need. You can change it once a month, so nobody hops to an easier leaderboard.

### GitHub is the only login (2026-12-23)

Players are developers, so they have an account. We ask GitHub for no permissions beyond the public profile, use its answer once, and never store its token.

### One server and one SQLite file on Fly.io (2026-12-23)

Live fights need one place that knows both picks. One small machine is enough for the first few hundred players and costs a few dollars a month at most. While we test, it sleeps when nobody has the page open and nobody is coding. Each reply in a coding tool wakes it for a few minutes. Even if it never sleeps, it costs about $4.40 a month.
