// Plays every sound in the game through one volume control. The sounds themselves are drawn in code by
// element-audio.js and mystic-audio.js (attacks), effects.js (everything else) and music.js.
import {elementsA} from './element-audio.js'
import {elementsB} from './mystic-audio.js'
import {EFFECTS,renderEffect} from './effects.js'
import {renderSong} from './music.js'
import {SR} from './synth.js'
export const rate=SR
// Which element cue each fighter element uses, until they get sounds of their own.
export const SOUNDS={Ship:0,Caffeinated:1,Debug:3,Focus:4,Refactor:5,Research:6}
export const stereo=(id,power=false)=>(id<4?elementsA:elementsB)(id,power,rate)

let context,output,musicBus,volume=.2,tuneEnds=0
const live=new Set(),buffers=new Map()
export function bindVolume(){
 const slider=document.getElementById('volume'),level=document.getElementById('level')
 const key='agentLeagueVolume'
 try{
  const saved=localStorage.getItem(key)
  if(saved!==null&&/^([0-9]{1,2}|100)$/.test(saved))slider.value=saved
 }catch{/* storage or audio unavailable: ignore */}
 function update(){
  volume=Number(slider.value)/100
  level.textContent=slider.value+'%'
  slider.setAttribute('aria-valuetext',level.textContent)
  if(output)output.gain.setTargetAtTime(volume,context.currentTime,.009)
 }
 update()
 slider.addEventListener('input',()=>{
  update()
  try{localStorage.setItem(key,slider.value)}catch{/* storage or audio unavailable: ignore */}
 })
}
export function quiet(){
 for(const source of live)source.stop()
 live.clear()
 tuneEnds=0
 if(musicBus){
  musicBus.gain.cancelScheduledValues(context.currentTime)
  musicBus.gain.setTargetAtTime(1,context.currentTime,.05)
 }
}
function open(){
 if(!context){
  context=new (window.AudioContext||window.webkitAudioContext)()
  output=context.createGain()
  output.gain.value=volume
  output.connect(context.destination)
  musicBus=context.createGain()
  musicBus.connect(output)
  warmUp()
 }
 if(context.state==='suspended')context.resume().catch(()=>{})
}
function bufferOf([l,r]){
 const b=context.createBuffer(2,l.length,rate)
 b.getChannelData(0).set(l);b.getChannelData(1).set(r)
 return b
}
const attackKey=(id,power)=>id+(power?'p':'q')
// Draws the sounds one by one after the first click, so none has to be made in the middle of an animation.
async function warmUp(){
 const jobs=Object.keys(EFFECTS).map(id=>[id,()=>renderEffect(id)])
 for(const id of Object.values(SOUNDS))for(const power of [false,true])jobs.push([attackKey(id,power),()=>stereo(id,power)])
 for(const [key,make] of jobs){
  await new Promise(r=>setTimeout(r,20))
  if(!buffers.has(key))buffers.set(key,bufferOf(make()))
 }
}
// Browsers stay silent until the first click or key press. Sounds from before then would all burst out at once.
const allowed=()=>navigator.userActivation?.hasBeenActive!==false
function start(key,make,{gain=1,delay=0,tune=false}={}){
 if(!allowed())return
 try{
  open()
  let b=buffers.get(key)
  if(!b)buffers.set(key,b=bufferOf(make()))
  const s=context.createBufferSource(),g=context.createGain(),now=context.currentTime
  const at=tune?Math.max(now+delay,tuneEnds):now+delay
  s.buffer=b;g.gain.value=gain
  s.connect(g);g.connect(output)
  live.add(s);s.onended=()=>live.delete(s)
  s.start(at)
  if(tune){
   // The last part of a tune is its fading tail, which the next one may overlap.
   tuneEnds=at+b.duration*.7
   musicBus.gain.cancelScheduledValues(now)
   musicBus.gain.setTargetAtTime(.12,now,.04)
   musicBus.gain.setTargetAtTime(1,tuneEnds,.35)
  }
 }catch{/* storage or audio unavailable: ignore */}
}
// An element's attack sound.
export const cue=(id,power=false)=>start(attackKey(id,power),()=>stereo(id,power))
// Any other sound, by its name in EFFECTS. delay is in seconds.
export const effect=(id,options)=>start(id,()=>renderEffect(id),{...options,tune:EFFECTS[id].tune})

export function createMusic(){
 const key='agentLeagueBgm'
 let on=false,song='lobby',playing=null,source=null
 try{on=localStorage.getItem(key)==='true'}catch{/* storage or audio unavailable: ignore */}
 const songs=new Map()
 // Draws one bar at a time, so a duel doesn't freeze while its music is being made.
 function load(id){
  if(!songs.has(id))songs.set(id,(async()=>{
   const work=renderSong(id)
   let step
   while(!(step=work.next()).done)await new Promise(r=>setTimeout(r))
   return bufferOf(step.value)
  })())
  return songs.get(id)
 }
 function stop(){
  source?.stop()
  source=playing=null
 }
 async function play(){
  if(!on||playing===song)return
  stop()
  const mine=playing=song
  try{
   open()
   const buffer=await load(mine)
   if(!on||playing!==mine||source)return
   source=context.createBufferSource()
   source.buffer=buffer;source.loop=true
   source.connect(musicBus)
   source.start()
   load(mine==='lobby'?'battle':'lobby').catch(()=>{})
  }catch{playing=null}
 }
 return {
  get on(){return on},
  start(){play()},
  toggle(){
   on=!on
   try{localStorage.setItem(key,String(on))}catch{/* storage or audio unavailable: ignore */}
   if(on)play();else stop()
  },
  setBattle(battle){
   song=battle?'battle':'lobby'
   if(playing)play()
  }
 }
}
