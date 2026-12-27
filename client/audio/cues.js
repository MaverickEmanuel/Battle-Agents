// Plays every sound in the game through one volume control. The sounds themselves are drawn in code by
// element-audio.js (attacks), effects.js (everything else) and music.js (songs). player.js says which song plays.
import {TYPES} from '../../shared/agents.js'
import {KINDS,renderElement} from './element-audio.js'
import {EFFECTS,renderEffect} from './effects.js'
import {drawInPieces,MIX} from './music.js'
import {createPlayer} from './player.js'
import {SONGS} from './songs/index.js'
import {SR} from './synth.js'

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
 // Asleep, or interrupted by a phone call.
 if(context.state!=='running')context.resume().catch(()=>{})
}
function bufferOf([l,r]){
 const b=context.createBuffer(2,l.length,SR)
 b.getChannelData(0).set(l);b.getChannelData(1).set(r)
 return b
}
// Draws the sounds one by one after the first click, so none has to be made in the middle of an animation.
async function warmUp(){
 const jobs=Object.keys(EFFECTS).map(id=>[id,()=>renderEffect(id)])
 for(const type of TYPES)for(const kind of KINDS)jobs.push([type+kind,()=>renderElement(type,kind)])
 for(const [key,make] of jobs){
  await new Promise(r=>setTimeout(r,20))
  if(!buffers.has(key))buffers.set(key,bufferOf(make()))
 }
}
// Browsers stay silent until the first click or key press. Sounds from before then would all burst out at once.
const allowed=()=>navigator.userActivation?.hasBeenActive!==false
function start(key,make,{gain=1,delay=0,rate=1,tune=false}={}){
 if(!allowed())return
 try{
  open()
  let b=buffers.get(key)
  if(!b)buffers.set(key,b=bufferOf(make()))
  const s=context.createBufferSource(),g=context.createGain(),now=context.currentTime
  const at=tune?Math.max(now+delay,tuneEnds):now+delay
  s.buffer=b;s.playbackRate.value=rate;g.gain.value=gain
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
// An element's attack sound. kind: quick, power or repeat.
export const cue=(type,kind='quick')=>start(type+kind,()=>renderElement(type,kind))
// Any other sound, by its name in EFFECTS. delay is in seconds. rate: more than 1 is higher and faster.
export const effect=(id,options)=>start(id,()=>renderEffect(id),{...options,tune:EFFECTS[id].tune})

// How fast songs rise and fade, and how fast a layer comes up for an attack and goes back down after it. All are the time
// for two thirds of the way, in seconds.
const FADE=.35,UP=.2,DOWN=.6
function glide({gain},to,time){
 gain.cancelScheduledValues(context.currentTime)
 gain.setTargetAtTime(to,context.currentTime,time)
}
// Draws a song into the memory the browser plays from. An offline context gives that out, also before the first press.
let memory
export async function record(id,wanted=()=>true){
 const {default:song}=await SONGS[id].load(),buffers=[]
 memory??=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,SR)
 const {seconds,layers}=await drawInPieces(song,(channels,length)=>{
  const b=memory.createBuffer(channels,length,SR)
  buffers.push(b)
  return Array.from({length:channels},(_,c)=>b.getChannelData(c))
 },async()=>{
  await new Promise(r=>setTimeout(r))
  if(!wanted())throw Error('Nobody wants this song any more')
 })
 return {seconds,parts:Object.keys(layers).map((layer,i)=>[layer,buffers[i]])}
}
// Plays a song from a second on, over and over. All layers start at the same moment, so they stay in time.
export function sing({seconds,parts},{from=0,mood}){
 try{
  open()
  const at=context.currentTime+.05,all=context.createGain()
  all.gain.value=0;all.connect(musicBus)
  const layers=parts.map(([layer,buffer])=>{
   const s=context.createBufferSource(),g=context.createGain()
   s.buffer=buffer;s.loop=true;g.gain.value=MIX[mood][layer]
   s.connect(g);g.connect(all);s.start(at,from)
   return {layer,s,g}
  })
  glide(all,1,FADE)
  return {
   place:()=>(from+Math.max(0,context.currentTime-at))%seconds,
   mix(next){
    if(next===mood)return
    for(const {layer,g} of layers)glide(g,MIX[next][layer],MIX[next][layer]>MIX[mood][layer]?UP:DOWN)
    mood=next
   },
   fade(up){glide(all,up?1:0,FADE)},
   stop(){for(const {s} of layers)s.stop();all.disconnect()}
  }
 }catch{return null/* audio unavailable: the game goes on in silence */}
}
// The music of the game. It starts at the player's first press. unless: off for those who have never chosen.
export function createMusic({unless=false}={}){
 const key='agentLeagueBgm',player=createPlayer({draw:record,play:sing,gone:FADE*6000})
 let on=!unless
 try{on=(localStorage.getItem(key)??String(on))!=='false'}catch{/* storage unavailable */}
 const keep=()=>{try{localStorage.setItem(key,String(on))}catch{/* storage unavailable: ignore */}}
 const listen=()=>player.set({heard:!!context&&!document.hidden})
 function wake(){
  if(!on||!allowed())return
  try{open();listen()}catch{/* audio unavailable: ignore */}
 }
 // On the window, so a press on the music button has done its work before.
 for(const press of ['click','keydown'])addEventListener(press,wake)
 document.addEventListener('visibilitychange',()=>document.hidden?listen():wake())
 player.set({on})
 return {
  get on(){return on},
  // The answer of songFor() in soundtrack.js.
  play:player.set,
  toggle(){
   on=!on
   keep()
   player.set({on})
  },
  // What it is now is the player's own choice from here on.
  keep
 }
}
