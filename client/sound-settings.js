// The volumes in the Settings dialog: what this browser remembers, what the player changes, and what the rows show.
import {effect,setVolume,volumes} from './audio/cues.js'
import {DEFAULT,firstLevel,readVolumes} from './audio/volume.js'
import {glyph} from './icons.js'
import {store} from './store.js'
import {write} from './ui.js'

const $=s=>document.querySelector(s)
// The arrow keys pass every level on their way to 0. Below this one, nobody would hear that it is on again.
const AUDIBLE=20
const DRAWINGS={music:['music','silence'],effects:['sound','mute']} // on, off
export function createSoundSettings(){
 // Where a volume goes back to when it is switched on.
 const before={}
 for(const [name,level] of Object.entries(readVolumes(store.get))){
  setVolume(name,level)
  before[name]=level||firstLevel(store.get)||DEFAULT
 }
 // The row stays as it is, or a drag would break off.
 function show(name){
  const level=volumes[name],text=level?level+'%':'Off',slider=$('#'+name),row=slider.closest('.sound-row'),button=row.querySelector('button')
  slider.value=level
  slider.style.setProperty('--level',level+'%')
  slider.setAttribute('aria-valuetext',text)
  row.querySelector('.level').textContent=text
  write(button,glyph(DRAWINGS[name][level?0:1]))
  button.setAttribute('aria-checked',level>0)
 }
 function set(name,level){
  setVolume(name,level)
  store.set(name,level)
  show(name)
 }
 return {
  // Fills the rows of a new dialog.
  show(){for(const name in volumes)show(name)},
  set,
  // The player has let go of a slider.
  settle(name){
   if(volumes[name]>=AUDIBLE)before[name]=volumes[name]
   if(name==='effects')effect('tap')
  },
  flip(name){
   const level=volumes[name]
   if(level)before[name]=level
   set(name,level?0:before[name])
   // Not at once, as the volume takes a moment to come up.
   if(name==='effects')effect('tap',{delay:.04})
  }
 }
}
