// Builds dist/sound-lab.html (plays every sound) and dist/battle-sounds.wav (all the effects in a row).
import fs from 'node:fs'
import path from 'node:path'
import {bundle,dist,write} from './lib.js'
import {TYPES} from '../shared/matchups.js'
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
write('sound-lab.html',`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Battle Agents Sound Lab</title>
<style>body{background:#20263f;color:ivory;font:bold 17px monospace;max-width:850px;margin:5vh auto;padding:20px}h1,h2{color:#ffda53}h2{margin:32px 0 12px}.pads{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}button{background:#fffbe8;color:#20263f;font:inherit;border:0;border-radius:7px;box-shadow:0 4px #999484;padding:16px;cursor:pointer}button:hover,button:focus,[aria-pressed=true]{background:#ffda53}button:active{transform:translateY(3px)}.volume{display:flex;align-items:center;gap:12px;margin:24px 0}#volume{width:min(55vw,340px);accent-color:#ffda53}</style>
<h1>BATTLE AGENTS / SOUND LAB</h1><p>Start with your volume low.</p><label class="volume">Volume <input id="volume" type="range" min="0" max="100" value="20"><span id="level">20%</span></label><button data-stop>Stop</button>
<h2>Effects</h2><div class=pads id=effects></div><h2>Element attacks</h2><p><label>Play as <select id=kind><option value=quick>Quick attack<option value=power selected>Power move<option value=repeat>Later shots of a volley</select></label></p><div class=pads id=elements></div><h2>Music</h2><div class=pads id=songs></div>
<script>${js}</script>`)
