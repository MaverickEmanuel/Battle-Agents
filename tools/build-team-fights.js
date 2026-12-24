// Builds dist/team-fights.html: the tuning lab. Team fights with the live rules, where every number can be changed.
import {bundle, read, write, inlineStyle, spriteScript, stylesheetTag} from './lib.js'

const js = await bundle('client/labs/team-fights/page.js')
const extra = `
main{padding-bottom:40px}
header .row{height:46px}
.title{margin:12px 0 10px}
.scene{aspect-ratio:400/135}
#say{background:var(--ink);color:#fff;text-align:center;padding:6px;min-height:30px}
#moves{display:flex;flex-wrap:wrap;gap:8px;padding:8px 12px 10px;background:var(--ink)}
#moves .pick{min-height:0}
.rules{margin:14px 0;line-height:1.5}
details{border:3px solid var(--ink);border-radius:8px;padding:12px;background:var(--white);color:var(--ink)}
summary{cursor:pointer}
#settings{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin:12px 0}
#settings label{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px}
select,#settings input{font:inherit;width:auto;margin:0;padding:5px;border:2px solid var(--ink);border-radius:6px;background:#fff;max-width:150px}
#settings input{width:76px}
.tools{display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:13px}
.tools button{padding:7px 12px}
`
const head = read('client/index.html').split('<header>')[0]
  .replace(/<script id="boot">[\s\S]*?<\/script>/, '')
  .replace(/<title>.*?<\/title>/, '<title>Team fight tuning lab</title>')
  .replace(stylesheetTag, () => '<style>' + inlineStyle() + extra + '</style>')
write('team-fights.html', head +
`<header><div class="wrap row"><strong>Swarm<em>Brawl</em></strong>Tuning lab</div></header>
<main class=wrap><div class="row title"><h1>Team fight</h1><div class=tools>
<label>CPU <select id=difficulty><option value=spar>Spar</option><option value=rival>Rival</option><option value=boss>Boss</option></select></label>
<label>Speed <select id=speed><option value=1>Normal</option><option value=1.6>Fast</option><option value=2.5>Very fast</option></select></label>
<button id=restart>New match</button></div></div>
<section><div class=scene><canvas></canvas><div id=reveal hidden></div><div id=stand hidden>Last stand!</div><div id=picker hidden></div></div><div id=say role=status></div>
<div class=teams><div class=side><h2>You</h2><div class=team id=team0></div></div>
<div class=side><h2>CPU</h2><div class=team id=team1></div></div></div>
<div id=moves></div></section>
<p class=rules>Your agent stays in until you change it, or it compacts or falls. If both sides attack, both attacks land, and Power hits hardest. Shield stops Power and hits back. Quick smashes Shield for extra damage. The purple blocks on a move are the context it fills, and resting clears it. A full agent compacts: it sits out one round and returns empty, but takes more damage for the rest of the match. This adds up each time.</p>
<div class="row title"><h2>Past rounds</h2></div><div class=log-box id=history></div>
<details><summary>Change the rules (starts a new match)</summary><div id=settings></div><button id=reset>Back to the starting rules</button></details>
</main>${spriteScript()}<script>${js}</script></html>`)
