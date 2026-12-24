// The ground under the page: measures where the texts stand, has the rock drawn around them, and sends tokens down the cable.
import {clamp} from './home-paint.js'
import {LIP,paintEarth} from './home-rock.js'

const SPEED=230,PULSES=7 // CSS pixels a second, and how many tokens are on their way at once
export function createEarth(root){
 const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion: reduce)')
 const depths=$('.depths')
 let runs=[],late=0,size='',awake=false,u=0,dpr=1

 function measure(){
  const base=root.getBoundingClientRect()
  const box=el=>{const r=el.getBoundingClientRect();return {x:(r.left-base.left)/u,y:(r.top-base.top)/u+LIP,w:r.width/u,h:r.height/u}}
  const W=Math.ceil(base.width/u),H=Math.ceil(base.height/u)+LIP,mid=b=>b.x+b.w/2
  const road=box($('.stairs')),vault=box($('.vault')),caves=$$('.cave').map(box),steps=$$('.steps li').map(box)
  const digs=[{kind:'stairs',seed:21,...road,steps:$$('.stairs li').map(li=>{const b=box(li);return {...b,shield:box(li.firstChild).h,floor:b.y+b.h,league:li.dataset.league}})}]
  for(const [i,el] of $$('.cave').entries()){
   const rows=new Map(),b=caves[i]
   for(const c of el.querySelectorAll('.family-row canvas')){const at=box(c),y=Math.round(at.y+at.h*.985);rows.set(y,[...rows.get(y)??[],mid(at)])}
   const shelves=[...rows].map(([y,xs],n)=>{const gap=xs[1]-xs[0];return {y,n:n*3,gaps:xs.slice(0,-1).map(x=>x+gap/2)}})
   digs.push({kind:'home',seed:40+i*3,family:el.dataset.family,...b,shelves,lift:clamp(box(el.querySelector('canvas')).h-41,0,14),lamps:(b.w>220?[.5,.82]:[.8]).map(t=>b.x+b.w*t)})
  }
  // The cable goes down between the steps, along the edge of the page, and into the gold.
  const roomy=road.x>20,edge=roomy?Math.round(road.x-14):2,drop=edge+(roomy?30:0),down=Math.round(W/2),last=steps.at(-1),turn=Math.round((last.y+last.h+road.y)/2-6),bend=8
  const team=box($('.starters')),go=box($('.vault-go'))
  digs.push({kind:'vault',seed:70,keep:drop,round:26,open:60,...vault,h:vault.h+30,floor:team.y+team.h*.985,go})
  const path=[[down,LIP+4],[down,turn-bend],[down-bend,turn],[edge+bend,turn],[edge,turn+bend],[edge,Math.round(vault.y-10)],[drop,Math.round(vault.y+20)],[drop,Math.round(vault.y+vault.h*.6)]]
  const along=path.slice(1).map(([x,y],i)=>{const [a,b]=path[i];return {x:Math.min(a,x)-4,y:Math.min(b,y)-4,w:Math.abs(a-x)+8,h:Math.abs(b-y)+8}})
  return {W,H,digs,path,stone:road.y-26,deep:caves.at(-1).y+caves.at(-1).h+14,quiet:[...$$('.bare,.safe,.steps li').map(box),...along]}
 }
 function draw(){
  const now=[root.clientWidth,root.clientHeight,u].join()
  if(!root.clientWidth||now===size)return
  size=now
  const plan=measure(),{art,spots}=paintEarth(plan)
  Object.assign(art.style,{width:art.width*u+'px',height:art.height*u+'px',top:-LIP*u+'px'})
  depths.style.setProperty('--u',Math.round(u*dpr)/dpr+'px')
  depths.replaceChildren(art,...spots.map(([x,y],i)=>{
   const spark=document.createElement('i')
   spark.className='glint';spark.style.cssText='left:'+x*u+'px;top:'+(y-LIP)*u+'px;animation-delay:'+-(i*37%40)/10+'s'
   return spark
  }))
  for(const a of runs)a.cancel()
  runs=[]
  if(calm.matches)return
  const far=[0]
  for(const [i,[x,y]] of plan.path.entries())if(i)far.push(far[i-1]+Math.hypot(x-plan.path[i-1][0],y-plan.path[i-1][1]))
  const total=far.at(-1),steps=plan.path.map(([x,y],i)=>({transform:'translate('+x*u+'px,'+(y-LIP)*u+'px)',offset:far[i]/total}))
  runs=Array.from({length:PULSES},(_,i)=>{
   const dot=document.createElement('i'),duration=total*u/SPEED*1000
   dot.className='pulse';depths.append(dot)
   const run=dot.animate(steps,{duration,iterations:Infinity,delay:-duration*i/PULSES})
   if(!awake)run.pause()
   return run
  })
 }
 // First the banner gets its picture, because this one is out of view. After that only when the size has settled.
 const later=()=>{clearTimeout(late);if(u)late=setTimeout(draw,size?140:20)}
 new ResizeObserver(later).observe(root)
 return {
  layout(pixel,ratio){u=pixel;dpr=ratio;later()},
  wake(on){awake=on;for(const run of runs)if(on)run.play();else run.pause()}
 }
}
