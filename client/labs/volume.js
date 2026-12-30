// The one slider of a lab, for everything in it.
import {setVolume} from '../audio/cues.js'

export function bindVolume(){
 const slider=document.getElementById('volume')
 function update(){
  setVolume('music',+slider.value)
  setVolume('effects',+slider.value)
  slider.style.setProperty('--level',slider.value+'%')
  document.getElementById('level').textContent=slider.value+'%'
 }
 update()
 slider.addEventListener('input',update)
}
