// Builds dist/team-fights.html: the playable 3v3 prototype (issue #15). Separate from the live game.
import {bundle, read, write, inlineStyle, spriteScript, stylesheetTag} from './lib.js'

const js = await bundle('client/labs/team-fights/page.js')
const extra = `
main{padding-bottom:40px}
header .row{height:46px}
.title{margin:12px 0 10px}
.scene{aspect-ratio:400/135}
#reveal .hidden-pick{margin-left:auto}
#say{background:var(--ink);color:#fff;text-align:center;padding:6px;min-height:30px}
#reveal{position:absolute;z-index:5;top:8%;left:0;right:0;display:flex;justify-content:space-between;padding:0 12%}
#reveal[hidden]{display:none}
#reveal span{display:flex;flex-direction:column;align-items:center;gap:4px;font:24px bits;background:var(--white);border:4px solid var(--ink);border-radius:8px;padding:8px 18px}
#reveal small{font:bold 12px Arial}
#reveal .m0,.m0 b{background:#cfe4ff}#reveal .m1,.m1 b{background:var(--gold)}#reveal .m2,.m2 b{background:#c9f2d3}#reveal .m3,.m3 b{background:#94efef}
.teams{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:8px 12px;background:var(--white)}
.side{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:6px 10px;font-size:13px}
.side h2{font-size:14px;width:32px}
.side>span{grid-column:2}.side>span:empty{display:none}
.fork-held{background:#94efef;border:2px solid var(--ink);border-radius:6px;padding:2px 8px}
.num{min-width:17px;text-align:right}
.hp .wear{font:bold 11px Arial}
.team{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.fighter{display:flex;align-items:center;gap:6px;padding:3px 6px;box-shadow:none;border-width:2px;border:3px solid var(--ink);border-radius:8px;background:#fffef4;min-width:0;opacity:1}
.fighter:disabled{opacity:1}
.fighter.on{background:#fff0a8;outline:3px solid #ffb92b}
.fighter.compacting{background:#dfe1ea}.fighter.compacting canvas{opacity:.45}
.fighter.down{opacity:.35}
.fighter canvas.mini{width:40px;height:40px}
#stand{position:absolute;z-index:5;top:34%;left:22%;font:28px bits;color:var(--gold);paint-order:stroke fill;-webkit-text-stroke:6px var(--ink)}
#stand.right{left:auto;right:22%}#stand[hidden]{display:none}
#picker{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#131b35e0;color:#fff}
#picker[hidden]{display:none}
#picker>b{font:20px bits}
#picker .team{width:min(720px,94%)}
#picker .fighter{color:var(--ink);cursor:pointer;padding:10px}
#picker .fighter:disabled{cursor:default}
#picker .fighter.down{opacity:.45}
#picker .fighter canvas.mini{width:80px;height:80px}
#picker [data-back]{color:var(--ink);padding:7px 14px}
.change{background:#a5f0d8}
.info{display:flex;flex-direction:column;gap:3px;width:100%;text-align:left}
.info b{font:12px bits;overflow:hidden;text-overflow:ellipsis}
.hp{display:flex;align-items:center;gap:6px;font-size:12px;white-space:nowrap}
.info small{font-size:12px}
.wear{display:block;color:#a31f35}
.ctx{display:flex;gap:3px}
.ctx i{flex:1;height:8px;border:2px solid var(--ink);border-radius:2px;background:#fff}
.ctx i.full{background:#7a5cd6}
kbd{font:bold 11px monospace;border:1px solid #20263f88;border-radius:3px;padding:0 4px}
#moves{display:flex;flex-wrap:wrap;gap:8px;padding:8px 12px 10px;background:var(--ink)}
#moves .pick{min-height:0}
.line{display:flex;align-items:center;justify-content:center;gap:7px}
.cost{display:flex;gap:2px}
.cost i{width:12px;height:8px;border:2px solid var(--ink);border-radius:2px;background:#7a5cd6}
.cost.full{font:bold 11px Arial;color:#fff;background:#a31f35;border-radius:4px;padding:2px 5px}
.pick{flex:1 1 130px;flex-direction:column;gap:3px;padding:6px 6px 8px;font:16px bits}
.pick small{font:bold 12px Arial}
.pick:disabled{opacity:.5}
.rules{margin:14px 0;line-height:1.5}
.log-box{overflow-x:auto;margin-bottom:18px}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #20263f33;font-weight:normal}
th{font-weight:bold}th small{display:block;font-weight:normal}
td b{padding:1px 6px;border-radius:4px}
td.won:after{content:' ✓';font-weight:bold}
details{border:3px solid var(--ink);border-radius:8px;padding:12px;background:var(--white)}
summary{cursor:pointer}
#settings{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin:12px 0}
#settings label{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px}
select,#settings input{font:inherit;width:auto;margin:0;padding:5px;border:2px solid var(--ink);border-radius:6px;background:#fff;max-width:150px}
#settings input{width:76px}
.tools{display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:13px}
.tools button{padding:7px 12px}
@media(max-width:800px){.scene{aspect-ratio:1.85}kbd{display:none}.teams{grid-template-columns:minmax(0,1fr);gap:6px;padding:6px}.side{gap:4px 6px}.side h2{font-size:12px;width:26px}.team{gap:4px}.team>div.fighter{flex-direction:row;padding:3px 4px}.team>div.fighter canvas.mini{display:none}.fighter,#picker .fighter{padding:5px;gap:4px;flex-direction:column}#picker{gap:6px}#picker>b{font-size:14px}#picker .fighter canvas.mini{width:40px;height:40px}#picker [data-back]{padding:3px 10px;font-size:13px}#stand{font-size:18px;left:6%}#stand.right{right:6%}.info b,#picker .info b{font-size:10.5px;letter-spacing:-.3px}.info small{font-size:11px}.hp{font-size:11px;gap:3px}#reveal{padding:0 4%}#reveal span{font-size:16px;padding:6px 10px}.pick{flex-basis:40%}.line{font-size:13px;gap:5px;white-space:nowrap}.pick small{font-size:11px}}
`
const head = read('client/index.html').split('<header>')[0]
  .replace(/<script id="boot">[\s\S]*?<\/script>/, '')
  .replace(/<title>.*?<\/title>/, '<title>3v3 prototype</title>')
  .replace(stylesheetTag, () => '<style>' + inlineStyle() + extra + '</style>')
write('team-fights.html', head +
`<header><div class="wrap row"><strong>Battle <em>Agents</em></strong>3v3 prototype</div></header>
<main class=wrap><div class="row title"><h1>Team fight</h1><div class=tools>
<label>CPU <select id=difficulty><option value=easy>Easy</option><option value=normal>Normal</option></select></label>
<label>Speed <select id=speed><option value=1>Normal</option><option value=1.6>Fast</option><option value=2.5>Very fast</option></select></label>
<button id=restart>New match</button></div></div>
<section><div class=scene><canvas></canvas><div id=reveal hidden></div><div id=stand hidden>Last stand!</div><div id=picker hidden></div></div><div id=say role=status></div>
<div class=teams><div class=side><h2>You</h2><div class=team id=team0></div><span id=fork0></span></div>
<div class=side><h2>CPU</h2><div class=team id=team1></div><span id=fork1></span></div></div>
<div id=moves></div></section>
<p class=rules>Your agent stays in until you change it, or it compacts or falls. Quick smashes Shield for extra damage. Shield stops Power and hits back. Power beats Quick. The same attack from both sides lands on both. The purple blocks on a move are the context it fills, and resting clears it. A full agent compacts: it sits out one round and returns empty, but takes more damage for the rest of the match. This adds up each time.</p>
<div class="row title"><h2>Past rounds</h2></div><div class=log-box id=history></div>
<details><summary>Change the rules (starts a new match)</summary><div id=settings></div><button id=reset>Back to the starting rules</button></details>
</main>${spriteScript()}<script>${js}</script></html>`)
