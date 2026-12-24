// The small animated fighters of mini() in ui.js. One loop redraws whichever are on the page.
export {mini} from '../ui.js'
import {drawable,idleFrame,idleStrip,still} from './sheets.js'
const calm=matchMedia('(prefers-reduced-motion: reduce)')
requestAnimationFrame(function tick(now){
 for(const c of document.querySelectorAll('canvas.mini')){
  const id=c.dataset.agent,moving=!calm.matches&&!('still' in c.dataset),img=moving?idleStrip(id):still(id)
  const f=moving?idleFrame(id,now):0
  if(!drawable(img)||c.shown===f)continue
  const g=c.getContext('2d')
  g.clearRect(0,0,40,40)
  g.drawImage(img,f*40,0,40,40,0,0,40,40)
  c.shown=f
 }
 requestAnimationFrame(tick)
})
