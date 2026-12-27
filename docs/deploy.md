# Run the online game

How to look after the live game, and how to put one online yourself.

## The live game

| | |
|---|---|
| Address | [swarmbrawl.fly.dev](https://swarmbrawl.fly.dev) |
| Runs on | One machine in Robert's Fly account. The GitHub login app is Robert's too. |
| Costs | A few dollars a month at most. The machine sleeps when nobody plays or codes. |
| Who can log in | Only the GitHub names in `PLAYERS`. Everyone else can practice. |
| New versions | Every merge to `main`, once the checks pass |
| What changed | [Changes](changes.md) |
| Something is wrong | Run `fly status`, then `fly logs` |
| The key for deploys ends | 26 December 2027. [Make a new one](#give-github-the-key-to-deploy) before that day. |
| Still to do | [Card #30](https://github.com/MaverickEmanuel/Battle-Agents/issues/30) |

The game keeps all its data in one SQLite file on one disk. Run exactly one machine. A second machine would get its own disk, and players would see two different games.

## Deploy a new version

Merge to `main`. GitHub runs the checks, and when they pass it deploys. Changes to only the docs or the README pictures don't deploy. The game is away for a few seconds. Open pages reconnect, and unfinished fights continue where they were.

The **Actions** tab on GitHub shows each deploy. If one fails, the job's log says why, and **Re-run failed jobs** tries again.

To deploy by hand, run `fly deploy --ha=false` from an up-to-date `main`.

## Let someone in, or shut them out

```bash
fly secrets set PLAYERS=<name>,<name>
```

Write every name, not only the new one. This replaces the whole list and restarts the game. Fly doesn't show the list again, so keep a copy where you both can find it. Whoever is no longer on it is logged out. Their account stays, and works again once they are back on the list.

`*` lets everyone in. Before you do that, slow down players who trade wins: two friends can give each other trophies by leaving at once, and `sameFoeADay` in `shared/settings.js` only limits how often.

## Before you invite players

First finish the list in [card #30](https://github.com/MaverickEmanuel/Battle-Agents/issues/30). It has what is still missing for a public game, such as a way to delete an account.

`fly.toml` is set up for testing at the lowest cost. The machine sleeps when no page is open and nobody is coding, and the first visit after that takes a few seconds. Each reply in a connected coding tool wakes it for a few minutes. Set `auto_stop_machines = "off"` and `min_machines_running = 1`, then deploy.

The disk starts at 1 GB. It can grow with `fly volumes extend <volume id> --size <GB>`, but it can never shrink.

## Go back to an earlier day

Fly copies the disk every day and keeps each copy for 14 days. A restore loses everything after the copy.

1. Find the disk, then the copy to go back to.

   ```bash
   fly volumes list
   fly volumes snapshots list <volume id>
   ```

2. Remove the machine. The disk stays, so you can still return to it.

   ```bash
   fly scale count 0
   ```

3. Start a new machine on a new disk made from the copy.

   ```bash
   fly scale count 1 --with-new-volumes --from-snapshot <snapshot id>
   ```

4. End all logins. The copy also brings back the ones that players have ended since.

   ```bash
   fly ssh console -C "node -p \"new (require('node:sqlite').DatabaseSync)('/data/battle.db').prepare('DELETE FROM sessions').run()\""
   ```

   `changes` in the answer is how many logins it ended. Everyone logs in again and keeps their progress. Connection keys go back to the day of the copy too, so a player who replaced theirs since then has to do it again on the Progress page.

5. Check the game. When all is well, delete the old disk with `fly volumes destroy <volume id>`. This cannot be undone.

Practice this once before you invite players.

## Put your own game online

These steps take the game from this repository to a public address. You need a [Fly.io](https://fly.io) organization with a card on it, and a GitHub account that can register an OAuth app. The live game has already been through them.

1. Install the Fly command line tool and log in.

   ```bash
   brew install flyctl
   fly auth login
   ```

2. Choose an app name. It becomes the address, `https://<name>.fly.dev`. Create the app in your organization.

   ```bash
   fly apps create <name> --org <organization>
   ```

3. In `fly.toml`, set `app` to that name and `PUBLIC_URL` to that address.

4. On GitHub, open **Settings**, **Developer settings**, **OAuth Apps** and click **New OAuth App**. To let more than one person manage it, register it under a GitHub organization instead. Fill in these values.

   | Field | Value |
   |---|---|
   | Homepage URL | `https://<name>.fly.dev` |
   | Authorization callback URL | `https://<name>.fly.dev/login/callback` |

5. Click **Generate a new client secret**. Give both values to Fly, together with the GitHub names of the people who may log in. The game refuses to start without that list. This command reads from the keyboard, so the secret stays out of your shell history. Paste the three lines, then press Control-D.

   ```bash
   fly secrets import --stage
   GITHUB_CLIENT_ID=<client id>
   GITHUB_CLIENT_SECRET=<client secret>
   PLAYERS=<name>,<name>
   ```

6. Deploy. `--ha=false` stops Fly from adding a second machine.

   ```bash
   fly deploy --ha=false
   ```

7. Check the result.

   ```bash
   fly status                               # one machine, one passing check
   curl https://<name>.fly.dev/health       # battle-agents-v2
   ```

   Open the address, log in with GitHub, and finish a fight from two different networks.

## Give GitHub the key to deploy

GitHub needs a key from Fly, saved in the repository as the secret `FLY_API_TOKEN`. Someone with access to both the Fly app and the repository runs this once. The key goes straight from Fly to GitHub and is never shown.

```bash
fly tokens create deploy --app <name> --name github-actions --expiry 8760h | gh secret set FLY_API_TOKEN --repo <owner>/<repository>
```

The key can only manage this one app. It stops working after a year (8760 hours), and then deploys fail until you run the command again. To take the key back sooner, find its ID with `fly tokens list --app <name>` and run `fly tokens revoke <id>`.

## Use your own domain

1. Run `fly certs add <domain>` and add the DNS records it prints.
2. Set `PUBLIC_URL` in `fly.toml` to the new address and deploy.
3. Change both URLs in the GitHub OAuth app. Until you do, nobody can log in.

Links to the old address keep working. The game sends them to the new one.

## Run the online game on your own computer

`npm run online` starts the game in online mode with a stand-in for GitHub, so you can log in as anyone without an OAuth app. Never point a public address at it.
