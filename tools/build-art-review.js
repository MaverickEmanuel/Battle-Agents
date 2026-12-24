// Builds dist/art-review.html: sprite and valley gallery.
import {bundle, read, write, inlineStyle, spriteScript, stylesheetTag} from './lib.js'

const js = await bundle('client/labs/art-review.js')
const extra = ' .card{background:var(--white)} '
const head = read('client/index.html').split('<header>')[0]
  .replace(stylesheetTag, () => '<style>' + inlineStyle() + extra + '</style>')
write('art-review.html', head +
`<header><div class="wrap row"><strong>Swarm<em>Brawl</em></strong>Art review</div></header>
<main class=wrap><div class="row title"><h1>Pixel Valley</h1><button class=plain style="color:var(--soft)" onclick="document.querySelector('.arena').toggleAttribute('hidden')">Toggle fighters</button></div>
<section><div class=scene><canvas></canvas><div id=stage></div></div><div id=controls><button data-side="0"></button><button data-side="1"></button></div></section>
<div class="row title"><h2>All agents</h2>Pick an agent to place it in the scene.</div><div id=cards></div></main>
${spriteScript()}<script>${js}</script></html>`)
