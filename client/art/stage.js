// The place behind the fighters during a fight. Without one, or if it can't be loaded, the league's valley shows.
import {stageOf,STAGES} from './stages/index.js'
import {createPen,H,W} from './stages/pen.js'

const FRAME=70
// onPlace(on): called when a stage covers the valley, and when it goes.
export function createStage(scene,{onPlace=()=>{}}={}){
 const canvas=document.createElement('canvas'),sign=document.createElement('b')
 canvas.className='stage-art';canvas.width=W;canvas.height=H;canvas.hidden=true;canvas.setAttribute('aria-hidden','true')
 sign.className='stage-name';sign.hidden=true;sign.setAttribute('aria-hidden','true')
 scene.querySelector('canvas').after(canvas);scene.append(sign)
 const g=canvas.getContext('2d'),calm=matchMedia('(prefers-reduced-motion: reduce)')
 const base=createPen(),pen=createPen(),image=new ImageData(new Uint8ClampedArray(pen.pixels.buffer),W,H)
 let code=null,stage=null,began=0,drawn=0
 function draw(t){pen.copy(base);stage.live(pen,t);g.putImageData(image,0,0)}
 // next: the fight's code, or null outside a fight.
 return async function show(next){
  if(next===code)return
  const was=stage
  code=next;stage=null
  if(next==null){
   canvas.hidden=sign.hidden=true
   if(was)onPlace(false)
   return
  }
  const {name,load}=STAGES[stageOf(next)]
  try{
   const loaded=(await load()).default
   if(code!==next)return
   loaded.still(base)
   stage=loaded
   draw(0)
  }catch(error){
   if(code!==next)return
   stage=null;canvas.hidden=sign.hidden=true;onPlace(false)
   return console.warn('Could not load the stage.',error)
  }
  began=drawn=performance.now()
  sign.textContent=name
  // Showing them again starts their entrance again.
  for(const el of [canvas,sign]){el.hidden=true;void el.offsetWidth;el.hidden=false}
  onPlace(true)
  requestAnimationFrame(function tick(now){
   if(code!==next)return
   if(now-drawn>=FRAME&&scene.clientWidth&&!calm.matches){drawn=now;draw(now-began)}
   requestAnimationFrame(tick)
  })
 }
}
