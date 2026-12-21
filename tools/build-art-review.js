// Builds dist/art-review.html: sprite and valley gallery.
import {bundle, read, write, inlineStyle, stylesheetTag} from './lib.js'

const js = await bundle('client/labs/art-review.js')
const extra = ' .card{background:var(--white)} #cards{grid-template-columns:repeat(4,1fr)}.card svg{max-width:160px} @media(max-width:600px){#cards{grid-template-columns:repeat(2,1fr)}} '
const head = read('client/index.html').split('<header>')[0]
  .replace(stylesheetTag, () => '<style>' + inlineStyle() + extra + '</style>')
write('art-review.html', head +
`<header><div class="wrap row"><strong>Battle <em>Agents</em></strong>Art review</div></header>
<main class=wrap><div class="row title"><h1>Pixel Valley</h1><button class=plain onclick="stage.hidden=!stage.hidden">Toggle fighters</button></div>
<section><div class=scene><canvas></canvas><div id=stage></div></div><div id=controls><button data-side="0"></button><button data-side="1"></button></div></section>
<div class="row title"><h2>All agents</h2>Pick an agent to place it in the scene.</div><div id=cards></div></main>
<script>${js}</script></html>`)
