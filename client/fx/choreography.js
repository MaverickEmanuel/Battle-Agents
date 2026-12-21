import {sprite} from '../art/sprites.js'
import {cast as tides} from './fire-water.js'
import {cast as wild} from './wild.js'
import {cast as arcane} from './arcane.js'

const hues=['#ff7f23','#39ceff','#95f34d','#ffe438','#b081ff','#ed954a','#99eeff','#ff68aa']
const tips=[[39,22],[39,22],[42,25],[32,21],[46,19],[49,24],[30,19],[39,22]]
export const poses=[0,1,2,6,3,4,5,0]
export const poseTimes=[0,.055,.165,.24,.32,.475,.62,.84]
export function phaseAt(t){
 return t<.02?0:t<.1?1:t<.21?2:t<.29?6:t<.415?3:t<.55?4:t<.71?5:0
}
// Map sprite coordinates to the effects layer without stretching the projectile.
export function measure(holder,layer,side){
 const r=holder.getBoundingClientRect(),c=layer.getBoundingClientRect()
 const unit=Math.min(r.width,r.height)/40
 return (x,y)=>[
  Math.round(400*((side?c.right-r.right:r.left-c.left)+r.width/2+(x-20)*unit)/c.width),
  Math.round(150*(r.top-c.top+r.height/2+(y-20)*unit)/c.height)
 ]
}
export function paint(c,id,move,t,side=0,map=(x,y)=>[53+1.95*x,46.5+1.95*y]){

 c.save()
 if(side){c.translate(400,0);c.scale(-1,1)}
 try{
  const cast=id<2?tides:[2,3,7].includes(id)?wild:arcane
  if(move===1){
   c.fillStyle='rgba(15,13,44,'+(.36*Math.sin(Math.PI*t))+')'
   c.fillRect(0,0,400,150)
   c.fillStyle=hues[id]
   for(let i=0;i<24;i++){
    let x=(i*177+Math.floor(460*t))%448-48
    c.globalAlpha=.52*Math.sin(Math.PI*t)
    c.fillRect(x,i%2?136+i%11:10+i%12,10+i%6*5,1)
   }
   c.globalAlpha=1
  }
  const guard=move===2
  const [sx,sy]=map(...tips[id])
  const phase=phaseAt(t)
  const tip=phase===6&&move===1?({2:[40,15],4:[38,6],5:[40,13]})[id]:null
  const [mx,my]=tip?map(...tip):[sx,sy]
  if(t>.11&&t<.37&&!guard){
   const charge=Math.min(1,(t-.11)/.18,(.37-t)/.08)
   c.fillStyle=hues[id]
   for(let j=0;j<10;j++){
    const a=j*2.4+t*5,d=(1-charge)*(24+j%5*4)
    c.fillRect(Math.round(mx+d*Math.cos(a)),Math.round(my+d*Math.sin(a)),2,2)
   }
   if(t>.21){
    const r=Math.round((move===1?8:4)*charge)
    c.fillRect(mx-r,my-1,r*2,3)
    c.fillRect(mx-1,my-r,3,r*2)
    c.fillStyle='#fffde2'
    c.fillRect(mx-1,my-1,3,3)
   }
  }
  if(t<.29)return
  const start=guard?0:id<2?.11:[2,3,7].includes(id)?.07:.1
  const v=t<.64?start+(t-.29)/.35*(.62-start):.62+(t-.64)*.38/.36
  if(guard){
   // A short counter shot explains the guard's chip damage.
   const [gx,gy]=map(...[[40,21],[40,21],[40,20],[33,23],[41,15],[42,20],[31,24],[40,21]][id])
   const u=Math.max(0,Math.min(1,(t-.43)/.21))
   if(t>.43&&t<.66)for(let k=0;k<9;k++){
    const f=Math.max(0,u-k*.025)
    const size=9-k
    c.fillStyle=k===0?'#fff':hues[id]
    c.fillRect(Math.round(gx+(308-gx)*f),Math.round(gy+(87-gy)*f-9*Math.sin(Math.PI*f)-size/2),size,size)
   }
  }
  cast(c,id,move,v,sx,sy)
 }finally{c.restore()}
}

export async function perform({scene,id,move,side,impact,sound,onFrame,slow=false,posesOnly=false}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const duration=reduced?460:[1140,1550,1180][move]*(slow?2.5:1)
 const actors=scene.querySelectorAll('.fighter:not(.echo) svg')
 const actor=actors[side],target=actors[1-side]
 const layer=document.createElement('canvas')
 layer.width=400;layer.height=150;layer.className='swarm'
 layer.setAttribute('aria-hidden','true')
 scene.append(layer)
 const c=layer.getContext('2d')
 c.imageSmoothingEnabled=false
 const map=measure(actor.parentElement,layer,side)
 let landed=false
 const start=performance.now()
 sound((reduced?0:move===2?.43:.29)*duration/1000)
 const holder=actor.parentElement
 let lastPose=-1
 function pose(t){
  const frame=phaseAt(t)
  if(frame===lastPose)return
  lastPose=frame
  if(!frame)holder.replaceChildren(actor)
  else{
   holder.innerHTML=sprite(id,frame,move)
   holder.firstChild.style.animation='none'
  }
 }
 await new Promise((resolve,reject)=>{
  function frame(now){
   try{
    const t=Math.min(1,Math.max(0,(now-start)/duration))
    onFrame?.(t)
    c.clearRect(0,0,400,150)
    if(!reduced){pose(t);if(!posesOnly)paint(c,id,move,t,side,map)}
    if(!landed&&t>=.64){
     landed=true
     impact()
     if(!reduced&&!posesOnly)target.animate([{transform:'translateX(-4%)',filter:'brightness(1.8)'},{transform:'translateX(-'+(move===1?19:10)+'%) rotate(8deg)',offset:.26},{transform:'none'}],{duration:duration*.33})
    }
    if(t<1)requestAnimationFrame(frame)
    else resolve()
   }catch(error){reject(error)}
  }
  requestAnimationFrame(frame)
 }).finally(()=>{holder.replaceChildren(actor);layer.remove()})
}
