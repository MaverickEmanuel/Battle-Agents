# SwarmBrawl tracker

This plugin counts what you do in Claude Code, Codex and Antigravity, so your work unlocks fighters in SwarmBrawl. It runs for a moment when a session starts and after each reply. Nothing stays open.

You need [Node 22](https://nodejs.org) or newer. If a version manager gives you Node, set one for your whole computer, not only for some projects: the plugin runs outside of them.

## Connect

Open the **Connect** page of the game and copy the line for the tool you use. The game's address and your key are already in it. On Windows, paste it in PowerShell.

Installing it in the tool you use most is enough. Each time that tool runs, the plugin also counts what you did in the other two. You can install it in all three as well, and nothing counts twice.

**Claude Code** (2.1.275 or newer)

```sh
claude plugin install swarmbrawl --marketplace MaverickEmanuel/Battle-Agents --config key=KEY --config game=ADDRESS
```

**Codex**

```sh
codex plugin marketplace add MaverickEmanuel/Battle-Agents; codex plugin add swarmbrawl@swarmbrawl; node "$HOME/.codex/.tmp/marketplaces/swarmbrawl/plugin/bin/connect.js" ADDRESS KEY
```

Then start Codex, type `/hooks` and allow the two SwarmBrawl hooks. Codex doesn't run them before that.

After an update that changes a hook, Codex asks again and doesn't run it until you allow it. Type `/hooks` and allow both SwarmBrawl hooks once more.

**Antigravity**

```sh
agy plugin install https://github.com/MaverickEmanuel/Battle-Agents/tree/main/plugin; node "$HOME/.gemini/config/plugins/swarmbrawl/bin/connect.js" ADDRESS KEY
```

Counting starts when you connect. What you did before doesn't count. Restart sessions that were already open, because they don't run the plugin yet.

**Another computer:** paste the same line there. The game adds your computers together.

**A new key:** if you ask the game for a new key, copy the new line and paste it on each computer.

## What it sends

For each conversation and day:

- the tool, the day, and whether it was between midnight and 4 am
- how many prompts you sent
- how many new tokens were used: input, output and what was written to the cache, but not what was read from it
- a scrambled form of the conversation's id, so a log folder you sync between computers counts once

It also sends your key, a random id for this computer and its operating system. It never sends your prompts, the replies, file names or your computer's name.

What it needs to remember is in `~/.swarmbrawl`: your key, that random id, how far it has read, and counts that are still waiting to be sent.

## Without a network

The counts wait on your computer and go out with a later reply. The game accepts them for 14 days.

## Disconnect

Remove the plugin from each tool that has it:

```sh
claude plugin uninstall swarmbrawl
codex plugin remove swarmbrawl@swarmbrawl
agy plugin uninstall swarmbrawl
```

Then delete the folder `~/.swarmbrawl`. If you connect this computer again later, first ask the game for a new key on the Progress page. Without that, conversations you go on with don't count for a week.

## Without the plugin

If you'd rather not install anything in your tools, download this repository and keep this running while you work:

```sh
node plugin/bin/watch.js ADDRESS KEY
```

It counts the same things. After a break it catches up on what you did in between.
