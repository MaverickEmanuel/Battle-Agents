// Builds dist/battle-agents.html (offline solo game) and dist/attack-lab.html.
import {bundle, read, write, inlineStyle, spriteScript, stylesheetTag} from './lib.js'

const js = await bundle('client/app.js', {OFFLINE_BUILD: 'true'})
const html = read('client/index.html')
  .replace(/<script id="boot">[\s\S]*?<\/script>/, '')
  .replace(stylesheetTag, () => '<style>' + inlineStyle() + '</style>')
  .replace(/<script type=module[\s\S]*?<\/script>/, () => spriteScript() + '<script>' + js + '</script>')
  .replace('Battle Arena', 'Solo Practice')
write('battle-agents.html', html)

const lab = await bundle('client/labs/showcase.js')
const head = html.slice(0, html.indexOf('<nav>'))
const volume = html.match(/<label class="volume">.*?<\/label>/)[0]
write('attack-lab.html', head + 'Attack Lab</div></header><main class=wrap><div class="row title"><h1>Attack Lab</h1>' + volume + '</div>' +
  '<section><div class=scene><canvas></canvas><div id=stage></div></div><div id=controls></div></section>' +
  '<div class="scrub"><label for="timeline" id="step">Ready</label><input id="timeline" type="range" min="0" max="1000" value="0" aria-label="Attack timeline">' +
  '<label>Show <select id="mode"><option value="plain">On its own</option><option value="shield">Into a shield</option><option value="fork">As a Fork (power only)</option></select></label>' +
  '<label><input type="checkbox" id="side"> From the right</label><label><input type="checkbox" id="slow"> Slow motion</label></div>' +
  '<p>Choose an agent and a move. Drag the timeline to look at any moment.</p><div id=cards></div></main>' + spriteScript() + '<script>' + lab + '</script></html>')
