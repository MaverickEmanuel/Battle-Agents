import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const read=f=>fs.readFileSync(f,'utf8')
const js=execFileSync('esbuild',['app.js','--bundle','--format=iife','--minify','--define:OFFLINE_BUILD=true'],{encoding:'utf8'})
const css=read('style.css').replace('bits.ttf','data:font/ttf;base64,'+fs.readFileSync('bits.ttf').toString('base64'))
const html=read('index.html').replace(/<script id="boot">[\s\S]*?<\/script>/,'').replace('<link rel=stylesheet href="/style.css">',()=>'<style>'+css+'</style>').replace(/<script type=module[\s\S]*?<\/script>/,()=>'<script>'+js+'</script>').replace('Battle Arena','Solo Practice')
fs.writeFileSync('Battle Agents.html',html)
const preview=execFileSync('esbuild',['showcase.js','--bundle','--format=iife','--minify'],{encoding:'utf8'})
const head=html.slice(0,html.indexOf('<button data-do="board"'))
fs.writeFileSync('Attack Lab.html',head+'Attack Lab</div></header><main class=wrap><div class="row title"><h1>Attack Lab</h1>'+html.match(/<label class="volume">.*?<\/label>/)[0]+'</div><section><div class=scene><canvas></canvas><div id=stage></div></div><div id=controls></div></section><div class="scrub"><label for="timeline" id="step">Ready</label><input id="timeline" type="range" min="0" max="100" value="0" aria-label="Attack timeline"><label><input type="checkbox" id="slow"> Slow motion</label><label><input type="checkbox" id="clean"> Poses only</label></div><p>Choose an agent and a move. Drag the timeline to inspect the cast.</p><div id=cards></div></main><script>'+preview+'</script></html>')
