// Builds dist/sound-lab.html (plays every sound) and dist/battle-sounds.wav (all the effects in a row).
import fs from 'node:fs'
import path from 'node:path'
import {bundle,dist,write} from './lib.js'
import {TYPES} from '../shared/agents.js'
import {renderElement} from '../client/audio/element-audio.js'
import {EFFECTS,renderEffect} from '../client/audio/effects.js'
import {SR as rate} from '../client/audio/synth.js'
const data=[]
for(const [l,r] of [...TYPES.map(type=>renderElement(type,'power')),...Object.keys(EFFECTS).map(renderEffect)]){
 for(let j=0;j<l.length;j++)data.push(l[j],r[j])
 for(let j=0;j<rate*.36;j++)data.push(0,0)
}
const wav=Buffer.alloc(44+data.length*2)
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22)
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32)
wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40)
data.forEach((v,i)=>wav.writeInt16LE(Math.round(v*.2*32767),44+i*2))
fs.mkdirSync(dist,{recursive:true})
fs.writeFileSync(path.join(dist,'battle-sounds.wav'),wav)
const js=await bundle('client/labs/sound-lab.js')
write('sound-lab.html',`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>SwarmBrawl Sound Lab</title>
<style>body{background:#20263f;color:ivory;font:bold 17px monospace;max-width:980px;margin:5vh auto;padding:20px}h1,h2{color:#ffda53}h2{margin:40px 0 12px}h3{margin:0;font-size:22px}
.pads,.songs{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}.songs{grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px}
button{background:#fffbe8;color:#20263f;font:inherit;border:3px solid #0d1122;box-shadow:4px 4px #0d1122;padding:13px;cursor:pointer}button:hover,button:focus-visible,[aria-pressed=true]{background:#ffda53}button:active{transform:translate(3px,3px);box-shadow:1px 1px #0d1122}
.song{background:#2d3558;border:3px solid #0d1122;box-shadow:7px 7px #0d1122;padding:18px;display:flex;flex-direction:column;gap:12px}.song p{margin:0;flex:1}.song .facts{color:#b9c2ea;font-size:14px;flex:none}.song.on{background:#3a4470}.song.on [data-play]{background:#ffda53}
.parts{display:flex;position:relative;border:3px solid #0d1122}.parts button{box-shadow:none;border:0;border-right:2px solid #0d1122;padding:9px 0;min-width:0;overflow:hidden;font-size:11px;letter-spacing:-.6px}.parts button:last-of-type{border-right:0}.parts button:active{transform:none}.now{position:absolute;top:-6px;bottom:-6px;width:5px;margin-left:-2px;background:#ff5fa2;outline:2px solid #0d1122;display:none;pointer-events:none}.on .now{display:block}
.mix{display:flex}.mix button{flex:1;font-size:13px;padding:10px 4px;margin-left:-3px;box-shadow:none}.mix button:first-child{margin-left:0}.mix button:active{transform:none}
.hint{color:#b9c2ea;font-size:15px;line-height:1.5}.volume{display:flex;align-items:center;gap:12px;margin:24px 0}#volume{width:min(55vw,340px);accent-color:#ffda53}select{font:inherit}</style>
<h1>SWARMBRAWL / SOUND LAB</h1><p>Start with your volume low.</p><label class="volume">Volume <input id="volume" type="range" min="0" max="100" value="20"><span id="level">20%</span></label><button data-stop>Stop everything</button>
<h2>Songs</h2><p class=hint>Press a part of a song to go there. In a fight the music follows what happens: switch between the three while it plays. Every sound further down can be played over a song.</p><div class=songs id=songs></div><p class=hint id=planned></p>
<h2>Element attacks</h2><p><label>Play as <select id=kind><option value=quick>Quick attack<option value=power selected>Power move<option value=repeat>Later shots of a volley</select></label></p><div class=pads id=elements></div><h2>Effects</h2><div class=pads id=effects></div><h2>What the game plays today</h2><div class=pads id=loops></div>
<script>${js}</script>`)
