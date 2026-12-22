// Small animated fighters for cards, lists and dialogs. One loop redraws whichever are on the page.
import {drawable,idleFrame,idleStrip,still} from './sheets.js'
const calm=matchMedia('(prefers-reduced-motion: reduce)')
export const mini=(id,{asleep=false}={})=>'<canvas class="mini" width="40" height="40" data-agent="'+id+'"'+(asleep?' data-still':'')+' aria-hidden="true"></canvas>'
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
