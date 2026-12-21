// Builds dist/sound-lab.html (SFX tester) and dist/battle-sounds.wav.
import fs from 'node:fs'
import path from 'node:path'
import {dist,read,write} from './lib.js'
import {names,stereo,rate} from '../client/audio/cues.js'
const data=[]
for(let i=0;i<names.length;i++){
 const [l,r]=stereo(i,true)
 for(let j=0;j<l.length;j++)data.push(l[j],r[j])
 for(let j=0;j<rate*.36;j++)data.push(0)
}
const wav=Buffer.alloc(44+data.length*2)
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22)
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32)
wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40)
data.forEach((v,i)=>wav.writeInt16LE(Math.round(v*.2*32767),44+i*2))
fs.mkdirSync(dist,{recursive:true})
fs.writeFileSync(path.join(dist,'battle-sounds.wav'),wav)
write('sound-lab.html',`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Battle Agents Sound Lab</title>
<style>body{background:#20263f;color:ivory;font:bold 17px monospace;max-width:750px;margin:8vh auto;padding:20px}h1{color:#ffda53}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px}button{background:#fffbe8;color:#20263f;font:inherit;border:0;border-radius:7px;box-shadow:0 4px #999484;padding:18px;cursor:pointer}button:hover,button:focus{background:#ffda53}button:active{transform:translateY(3px)}.volume{display:flex;align-items:center;gap:12px;margin:24px 0}#volume{width:min(55vw,340px);accent-color:#ffda53}</style>
<h1>BATTLE AGENTS / SOUND LAB</h1><p>Stereo edition 03 · Start with your volume low.</p><label class="volume">Volume <input id="volume" type="range" min="0" max="100" value="20"><span id="level">20%</span></label><p><label><input type=checkbox id=power checked> Power attacks</label></p><main>${names.map((n,i)=>'<button onclick="quiet();cue('+i+',document.getElementById(&quot;power&quot;).checked)">'+n+'</button>').join('')}<button onclick="quiet()">Stop</button></main>
<script>${['element-audio','mystic-audio','cues'].map(n=>read('client/audio/'+n+'.js').replace(/^import .*$/gm,'').replaceAll('export ','')).join('\n')}
bindVolume()</script>`)
console.log('Peak',data.reduce((m,n)=>Math.max(m,Math.abs(n)),0))
