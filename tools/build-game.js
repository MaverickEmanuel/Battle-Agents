// Builds dist/battle-agents.html (offline solo game) and dist/attack-lab.html.
import {bundle, read, write, inlineStyle, stylesheetTag} from './lib.js'

const js = await bundle('client/app.js', {OFFLINE_BUILD: 'true'})
const html = read('client/index.html')
  .replace(/<script id="boot">[\s\S]*?<\/script>/, '')
  .replace(stylesheetTag, () => '<style>' + inlineStyle() + '</style>')
  .replace(/<script type=module[\s\S]*?<\/script>/, () => '<script>' + js + '</script>')
  .replace('Battle Arena', 'Solo Practice')
write('battle-agents.html', html)

const lab = await bundle('client/labs/showcase.js')
const head = html.slice(0, html.indexOf('<button data-do="board"'))
const volume = html.match(/<label class="volume">.*?<\/label>/)[0]
write('attack-lab.html', head + 'Attack Lab</div></header><main class=wrap><div class="row title"><h1>Attack Lab</h1>' + volume + '</div>' +
  '<section><div class=scene><canvas></canvas><div id=stage></div></div><div id=controls></div></section>' +
  '<div class="scrub"><label for="timeline" id="step">Ready</label><input id="timeline" type="range" min="0" max="100" value="0" aria-label="Attack timeline">' +
  '<label><input type="checkbox" id="slow"> Slow motion</label><label><input type="checkbox" id="clean"> Poses only</label></div>' +
  '<p>Choose an agent and a move. Drag the timeline to inspect the cast.</p><div id=cards></div></main><script>' + lab + '</script></html>')
