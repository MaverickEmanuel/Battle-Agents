import {readFileSync as read,writeFileSync} from 'node:fs'
const src=f=>read(f,'utf8')
writeFileSync('Art Review.html',src('index.html').split('<header>')[0].replace('<link rel=stylesheet href="/style.css">','<style>'+src('style.css').replace('bits.ttf','data:font/ttf;base64,'+read('bits.ttf').toString('base64'))+' .card{background:var(--white)} #cards{grid-template-columns:repeat(4,1fr)}.card svg{max-width:160px} @media(max-width:600px){#cards{grid-template-columns:repeat(2,1fr)}} </style>')+
`<header><div class="wrap row"><strong>Battle <em>Agents</em></strong>Art review</div></header>
<main class=wrap><div class="row title"><h1>Pixel Valley</h1><button class=plain onclick="stage.hidden=!stage.hidden">Toggle fighters</button></div>
<section><div class=scene><canvas></canvas><div id=stage></div></div><div id=controls><button onclick="side=0;paint()">Left fighter</button><button onclick="side=1;paint()">Right fighter</button></div></section>
<div class="row title"><h2>All agents</h2>Pick an agent to place it in the scene.</div><div id=cards></div></main>
<script>`+['field','catch','agents','sprites'].map(n=>src(n+'.js').replace(/^import .*$/gm,'').replaceAll('export ','')).join('\n')+`
let pair=[0,1],side=0
draw(document.querySelector('canvas'))
function paint(){
stage.innerHTML=pair.map((i,k)=>'<div class="fighter '+(k?'right':'')+'">'+sprite(i)+'</div>').join('')
Array.from(controls.children).forEach((b,i)=>{b.className=i===side?'gold':'';b.textContent=(i?'Right / ':'Left / ')+agents[pair[i]].name})
cards.innerHTML=agents.map((a,i)=>'<button class="card '+(pair[side]===i?'selected':'')+'" onclick="pair[side]='+i+';paint()">'+sprite(i)+'<b>0'+(i+1)+' '+a.name+'</b><small>'+a.type+'</small></button>').join('')
}
paint()</script></html>`)
